"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import {
  ASSESSMENT_REGULAR_PRICE, SCHOOL_COMBO_REGULAR_PRICE,
  RETEST_PRICE, SCHOOL_RETEST_PRICE, getAssessmentPrice, getComboPrice, getGuidePrice, isLaunchOfferActive,
} from "@/lib/referral";
import type { Assessment, PaymentKind, Track, User } from "@/lib/types";
import { trackMetaEvent } from "@/lib/meta-pixel";

/* ── Razorpay window type ──────────────────────────────────── */
declare global {
  interface Window {
    Razorpay: new (opts: Record<string, unknown>) => {
      open(): void;
      on(event: string, handler: (event: { error?: { description?: string } }) => void): void;
    };
  }
}

type RazorpayPaymentResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};


type Me = {
  user: User | null;
  assessment?: Assessment;
  referrerName?: string;
  unusedCredit?: boolean;
  track?: Track;
};

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-script")) return resolve(true);
    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function PayInner() {
  const router = useRouter();
  const params = useSearchParams();
  const requestedKind = (params.get("kind") as PaymentKind) || "assessment";
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [freeAccessCode, setFreeAccessCode] = useState("");
  const [freeCodeLoading, setFreeCodeLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: 40 | 50; originalPrice: number; discountedPrice: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  // Direct assessment checkout includes the result and guidebook.
  const kind: PaymentKind = requestedKind === "assessment" ? "combo" : requestedKind;

  const basePrice =
    kind === "combo" ? getComboPrice(Boolean(me?.user?.schoolId)) :
    kind === "guide" ? getGuidePrice(Boolean(me?.user?.schoolId)) :
    kind === "retest" ? (me?.user?.schoolId ? SCHOOL_RETEST_PRICE : RETEST_PRICE) :
    getAssessmentPrice();
  const price = appliedCoupon?.discountedPrice ?? basePrice;
  const regularPrice =
    kind === "combo" ? (me?.user?.schoolId ? SCHOOL_COMBO_REGULAR_PRICE : getComboPrice()) :
    kind === "guide" ? getGuidePrice(Boolean(me?.user?.schoolId)) :
    kind === "retest" ? (me?.user?.schoolId ? SCHOOL_RETEST_PRICE : RETEST_PRICE) :
    ASSESSMENT_REGULAR_PRICE;
  const savings = regularPrice - price;
  const discountPercent = appliedCoupon ? `${appliedCoupon.discountPercent}% COUPON` : savings > 0 ? `${Math.round((savings / regularPrice) * 100)}% OFF` : "REGULAR PRICE";
  const title =
    kind === "combo" ? "🔥 Super Saver Combo: Full Assessment + Career Guide Book" :
    kind === "guide" ? (me?.track === "jobseeker" ? "Job Seeker Career Discovery Guidebook PDF" : "Career Guidance Booklet PDF") :
    kind === "retest" ? "Retest Unlock" : "Full Assessment & Stream Report";

  useEffect(() => {
    if (requestedKind === "retest" && getAssessmentPrice() === 0) {
      router.push("/assessment?new=1");
      return;
    }
    api<Me>("/api/me").then((d) => {
      if (!d.user) return router.push("/login");
      if (d.track === "parents" || d.track === "jobseeker") return router.replace("/dashboard");
      if (requestedKind !== "guide" && requestedKind !== "retest" && d.unusedCredit)
        return router.push("/assessment");
      setMe(d);
    });
  }, [router, requestedKind]);

  const handlePay = useCallback(async () => {
    if (!me?.user) return;
    setLoading(true);
    setError("");

    try {
      // Step 1: Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Razorpay SDK failed to load. Please check your connection.");

      // Step 2: Create order on server
      const order = await api<{
        orderId: string; amount: number; currency: string;
        keyId: string; userName: string; userPhone: string; kind: string;
      }>("/api/pay/order", {
        method: "POST",
        body: JSON.stringify({ kind, referralCode: referralCode.trim().toUpperCase(), couponCode: appliedCoupon?.code || "" }),
      });

      // Step 3: Open Razorpay checkout popup
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Brainorax",
        description: title,
        image: "https://www.brainorax.com/icon-192.png",
        prefill: {
          name: order.userName,
          contact: order.userPhone,
        },
        theme: { color: "#4f46e5" },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError("Payment cancelled. Please try again.");
          },
        },
        handler: async function (response: RazorpayPaymentResponse) {
          // Step 4: Verify payment on server
          try {
            const result = await api<{ redirect?: string }>("/api/pay/verify", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                kind,
                upiId: `${me?.user?.phone}@upi`,
              }),
            });
            // Purchase is counted only after the server confirms Razorpay capture.
            const eventKey = `brainorax-meta-purchase:${response.razorpay_payment_id}`;
            let alreadyTracked = false;
            try { alreadyTracked = window.sessionStorage.getItem(eventKey) === "sent"; } catch {}
            if (!alreadyTracked) {
              trackMetaEvent("Purchase", { value: order.amount / 100, currency: order.currency }, response.razorpay_payment_id);
              try { window.sessionStorage.setItem(eventKey, "sent"); } catch {}
            }
            // Step 5: Redirect on success
            if (kind === "retest") router.push("/assessment?new=1");
            else router.push(result.redirect || "/assessment");
          } catch {
            setError("Payment was received but verification failed. Please contact support@brainorax.com");
            setLoading(false);
          }
        },
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.");
      setLoading(false);
    }
  }, [kind, me?.user, referralCode, appliedCoupon, router]);

  const applyCoupon = useCallback(async () => {
    setCouponLoading(true);
    setError("");
    setAppliedCoupon(null);
    try {
      const result = await api<{ ok: boolean; code: string; discountPercent: 40 | 50; originalPrice: number; discountedPrice: number }>("/api/pay/coupon", {
        method: "POST",
        body: JSON.stringify({ code: couponCode.trim().toUpperCase(), kind }),
      });
      setAppliedCoupon(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not apply this coupon.");
    } finally {
      setCouponLoading(false);
    }
  }, [couponCode, kind]);

  const handleFreeAccessCode = useCallback(async () => {
    const code = freeAccessCode.trim().toUpperCase();
    if (code.length !== 6) {
      setError("Enter the 6-character free access code from Brainorax.");
      return;
    }
    setFreeCodeLoading(true);
    setError("");
    try {
      const result = await api<{ ok: boolean; redirect?: string }>("/api/pay/freecode", {
        method: "POST",
        body: JSON.stringify({ code, kind }),
      });
      if (!result.ok) throw new Error("This code could not be applied.");
      router.replace(result.redirect || "/assessment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not apply this free access code.");
    } finally {
      setFreeCodeLoading(false);
    }
  }, [freeAccessCode, kind, router]);

  if (!me?.user) return <div className="p-10 text-center">Loading…</div>;
  const trackLabel =
    me.track === "jobseeker"
      ? "Job Seeker Career Discovery · 120 job-search reflection questions"
      : me.track === "graduate"
      ? "After Graduate · 120 career planning questions"
      : me.track === "senior"
        ? "Class 11-12 · 100 career questions"
        : "Class 9-10 · 100 stream questions";

  return (
    <AppShell name={me.user.name} role={me.user.role}>
      <div className="mx-auto max-w-lg rounded-[32px] bg-white p-8 shadow-xl dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">

        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">
            🔒 Secure Checkout via Razorpay
          </p>
          <span className="px-3 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-950 uppercase tracking-wider shadow-sm">
            {isLaunchOfferActive() && savings > 0 ? `🎉 LAUNCH OFFER · ${discountPercent}` : discountPercent}
          </span>
        </div>

        <h1 className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
          {title}
        </h1>

        {/* Price Row */}
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-4xl font-black text-indigo-600 dark:text-cyan-400 font-heading">₹{price}</span>
          {savings > 0 && <>
            <span className="text-2xl line-through text-slate-400 font-bold">₹{regularPrice}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              Save ₹{savings}
            </span>
          </>}
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
          {trackLabel}. Instant unlock after payment.
        </p>

        {/* Referrer */}
        {me.referrerName && kind === "combo" ? (
          <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            🎁 Referred by {me.referrerName}
          </p>
        ) : null}

        {(kind === "guide" || kind === "combo") && !me.user.referredByCode ? (
          <label className="mt-5 block text-sm font-bold text-slate-700 dark:text-slate-200">
            Referral code <span className="font-normal text-slate-500">(optional)</span>
            <input
              value={referralCode}
              onChange={(event) => setReferralCode(event.target.value.toUpperCase())}
              maxLength={24}
              autoCapitalize="characters"
              autoComplete="off"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold uppercase tracking-wider text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              placeholder="Enter code before paying"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">A qualifying referral earns ₹11 once per referred account.</span>
          </label>
        ) : null}

        {kind === "combo" ? (
          <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <label htmlFor="discount-coupon" className="block text-sm font-bold text-slate-800 dark:text-slate-100">
              Have a 40% or 50% campaign coupon?
              <span className="mt-1 block text-xs font-normal text-slate-600 dark:text-slate-400">Enter a coupon shared by Brainorax to reduce this bundle price.</span>
            </label>
            <div className="mt-3 flex gap-2">
              <input id="discount-coupon" value={couponCode} onChange={(event) => { setCouponCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)); setAppliedCoupon(null); }} maxLength={6} autoCapitalize="characters" autoComplete="off" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono font-bold tracking-[0.2em] text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white" placeholder="6-character coupon" />
              <button type="button" onClick={applyCoupon} disabled={couponLoading || couponCode.length !== 6} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50">{couponLoading ? "Checking…" : appliedCoupon ? "Applied" : "Apply coupon"}</button>
            </div>
            {appliedCoupon && <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{appliedCoupon.discountPercent}% off applied. You save ₹{appliedCoupon.originalPrice - appliedCoupon.discountedPrice}.</p>}
          </div>
        ) : null}

        {kind !== "retest" ? (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
            <label htmlFor="free-access-code" className="block text-sm font-bold text-slate-800 dark:text-slate-100">
              Have a free access code?
              <span className="mt-1 block text-xs font-normal text-slate-600 dark:text-slate-400">Enter a single-use code given by the Brainorax team to unlock this offer without payment.</span>
            </label>
            <div className="mt-3 flex gap-2">
              <input
                id="free-access-code"
                value={freeAccessCode}
                onChange={(event) => setFreeAccessCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
                maxLength={6}
                autoCapitalize="characters"
                autoComplete="off"
                aria-label="6-character free access code"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono font-bold tracking-[0.2em] text-slate-900 outline-none focus:ring-2 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                placeholder="6-character code"
              />
              <button
                type="button"
                onClick={handleFreeAccessCode}
                disabled={freeCodeLoading || freeAccessCode.length !== 6}
                className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {freeCodeLoading ? "Checking…" : "Apply code"}
              </button>
            </div>
          </div>
        ) : null}

        {/* Error */}
        {error ? (
          <p className="mt-3 text-sm text-red-600 font-semibold rounded-xl bg-red-50 px-4 py-3 border border-red-200">
            ⚠️ {error}
          </p>
        ) : null}

        {/* Pay Button */}
        <div className="mt-6">
          <button
            onClick={handlePay}
            disabled={loading}
            className="btn-primary w-full py-4 text-base md:text-lg font-black shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <>
                <span className="animate-spin inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                Opening Razorpay...
              </>
            ) : (
              <>💳 Pay ₹{price}{savings > 0 ? ` — Save ₹${savings}` : ""}</>
            )}
          </button>
        </div>

        {/* Payment Methods Icons */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {["UPI", "GPay", "PhonePe", "Paytm", "Debit Card", "Net Banking"].map((m) => (
            <span
              key={m}
              className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-zinc-700"
            >
              {m}
            </span>
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-violet-400">
          🔒 Payments secured by Razorpay · PCI-DSS Certified · RBI Authorized
        </p>
        <p className="mt-1 text-center text-[10px] text-slate-400">
          Guidance only. Not a final decision.
        </p>
      </div>
    </AppShell>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
      <PayInner />
    </Suspense>
  );
}
