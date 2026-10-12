"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { ASSESSMENT_PRICE, GUIDE_PRICE, COMBO_PRICE, RETEST_PRICE, ASSESSMENT_REGULAR_PRICE, GUIDE_REGULAR_PRICE, COMBO_REGULAR_PRICE } from "@/lib/referral";
import type { Assessment, PaymentKind, Track, User } from "@/lib/types";

type Me = {
  user: User | null;
  assessment?: Assessment;
  referrerName?: string;
  unusedCredit?: boolean;
  track?: Track;
};

function PayInner() {
  const router = useRouter();
  const params = useSearchParams();
  const kind = (params.get("kind") as PaymentKind) || "assessment";
  const [me, setMe] = useState<Me | null>(null);
  const [upi, setUpi] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const price = kind === "combo" ? COMBO_PRICE : kind === "guide" ? GUIDE_PRICE : kind === "retest" ? RETEST_PRICE : ASSESSMENT_PRICE;
  const regularPrice = kind === "combo" ? COMBO_REGULAR_PRICE : kind === "guide" ? GUIDE_REGULAR_PRICE : ASSESSMENT_REGULAR_PRICE;
  const discountPercent = kind === "combo" ? "65% OFF" : kind === "guide" ? "50% OFF" : "72% OFF";
  const savings = regularPrice - price;
  const title =
    kind === "combo"
      ? "🔥 Super Saver Combo: Full Assessment + Career Guide Book"
      : kind === "guide"
      ? "Career Guidance Booklet PDF"
      : kind === "retest"
      ? "Retest Unlock"
      : "Full Assessment & Stream Report";

  useEffect(() => {
    api<Me>("/api/me").then((d) => {
      if (!d.user) return router.push("/login");
      if (kind !== "guide" && kind !== "retest" && d.unusedCredit) return router.push("/assessment");
      setMe(d);
      setUpi(`${d.user.phone}@upi`);
    });
  }, [router, kind]);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api<{ redirect?: string }>("/api/pay", {
        method: "POST",
        body: JSON.stringify({ kind, upiId: upi }),
      });
      if (kind === "retest") router.push("/assessment?new=1");
      else router.push(res.redirect || "/assessment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  if (!me?.user) return <div className="p-10 text-center">Loading…</div>;
  const trackLabel = me.track === "senior" ? "Class 11-12 · 100 career questions" : "Class 9-10 · 100 stream questions";

  return (
    <AppShell name={me.user.name} role={me.user.role}>
      <div className="mx-auto max-w-lg rounded-[32px] bg-white p-8 shadow-xl dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">
            Secure Checkout
          </p>
          <span className="px-3 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-950 uppercase tracking-wider shadow-sm">
            🎉 FESTIVE {discountPercent}
          </span>
        </div>
        <h1 className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
          {title}
        </h1>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-4xl font-black text-indigo-600 dark:text-cyan-400 font-heading">₹{price}</span>
          <span className="text-2xl line-through text-slate-400 font-bold">₹{regularPrice}</span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            Save ₹{savings}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
          {trackLabel}. Instant unlock after payment via UPI / QR.
        </p>
        {me.referrerName && kind === "assessment" ? (
          <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            Referred by {me.referrerName}
          </p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <form onSubmit={pay} className="mt-6 space-y-3">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
            UPI ID (verification)
            <input
              value={upi}
              onChange={(e) => setUpi(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-violet-100 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800"
              required
            />
          </label>
          <button disabled={loading} className="btn-primary w-full py-3.5 text-base md:text-lg font-bold shadow-lg shadow-indigo-500/25">
            {loading ? "Processing…" : `Pay ₹${price} (Save ₹${savings})`}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-violet-400">Guidance only. Not a final decision.</p>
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
