"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";
import { getInstitutionPlanAmount, getInstitutionPlanBaseAmount, getInstitutionPlanTaxAmount, SCHOOL_PLANS } from "@/lib/b2b-plans";

type UpgradeInfo = { school: { id: string; name: string; institutionType: "school" | "college" | "university" | "institute"; status: string; demoExpiresAt: string | null; demoExpired: boolean; subscriptionEndsAt: string | null; subscriptionExpired: boolean; renewal: boolean } };
type Checkout = { schoolId: string; institutionName: string; email: string; phone: string; planName: string; orderId: string; amount: number; currency: string; keyId: string };
type CouponQuote = { discountPercent: number; originalAmount: number; discountedAmount: number };

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const current = document.getElementById("razorpay-checkout-script") as HTMLScriptElement | null;
    if (current) {
      current.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      current.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function SchoolUpgradePage() {
  const router = useRouter();
  const [info, setInfo] = useState<UpgradeInfo["school"] | null>(null);
  const [planCode, setPlanCode] = useState<string>(SCHOOL_PLANS[0].code);
  const [loading, setLoading] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponQuote, setCouponQuote] = useState<CouponQuote | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [complimentaryCode, setComplimentaryCode] = useState("");
  const [complimentaryBusy, setComplimentaryBusy] = useState(false);

  useEffect(() => {
    api<UpgradeInfo>("/api/school/upgrade").then((result) => setInfo(result.school)).catch((cause) => {
      setError(cause instanceof Error ? cause.message : "Could not load the institution workspace.");
    });
  }, []);

  async function pay() {
    setLoading(true); setError(""); setNotice("");
    try {
      const result = await api<Checkout>("/api/school/upgrade", { method: "POST", body: JSON.stringify({ planCode, couponCode: couponQuote ? couponCode : "" }) });
      if (!await loadRazorpay() || !window.Razorpay) throw new Error("Secure checkout could not load. Check your connection and retry.");
      const checkout = new window.Razorpay({
        key: result.keyId,
        order_id: result.orderId,
        amount: result.amount,
        currency: result.currency || "INR",
        name: "Brainorax",
        description: `${result.planName} · annual institution workspace`,
        prefill: { name: result.institutionName, email: result.email, contact: result.phone },
        notes: { schoolId: result.schoolId },
        theme: { color: "#5638ed" },
        handler: async (payment: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          setLoading(true);
          try {
            await api("/api/school/payment/verify", { method: "POST", body: JSON.stringify({ schoolId: result.schoolId, ...payment }) });
            router.replace("/school/dashboard");
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Payment was taken but workspace activation needs a retry. Contact support with your payment ID.");
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      checkout.on("payment.failed", (event: { error?: { description?: string } }) => {
        setError(event.error?.description || "Payment failed. Your workspace is unchanged; you can retry.");
        setLoading(false);
      });
      checkout.open();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start payment.");
      setLoading(false);
    }
  }

  async function applyCoupon() {
    setCouponBusy(true); setError(""); setNotice("");
    try {
      const result = await api<CouponQuote>("/api/school/coupon", { method: "POST", body: JSON.stringify({ planCode, code: couponCode, institutionType: info?.institutionType }) });
      setCouponQuote(result);
    } catch (cause) {
      setCouponQuote(null);
      setError(cause instanceof Error ? cause.message : "Could not validate this institution coupon.");
    } finally { setCouponBusy(false); }
  }

  async function applyComplimentaryPass() {
    setComplimentaryBusy(true); setError(""); setNotice("");
    try {
      const result = await api<{ redirect: string }>("/api/school/complimentary/apply", { method: "POST", body: JSON.stringify({ planCode, code: complimentaryCode }) });
      router.replace(result.redirect || "/school/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not activate this complimentary school pass.");
    } finally { setComplimentaryBusy(false); }
  }

  const selectedAmount = getInstitutionPlanAmount(planCode, info?.institutionType || "school");
  const payableAmount = couponQuote && couponQuote.originalAmount === selectedAmount ? couponQuote.discountedAmount : selectedAmount;

  async function checkPaymentStatus() {
    setCheckingPayment(true); setError(""); setNotice("");
    try {
      const result = await api<{ active: boolean; state: string }>("/api/school/payment/status", { method: "POST" });
      if (result.active) {
        router.replace("/school/dashboard");
        return;
      }
      setNotice(result.state === "no_pending_order"
        ? "No pending school payment was found. Select a plan and continue checkout."
        : result.state === "expired"
          ? "The previous annual term has ended. Choose a plan and renew this workspace to restore access."
        : "Payment is not confirmed yet. Wait briefly, then check again—please do not pay twice while it is processing.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not confirm payment status right now.");
    } finally {
      setCheckingPayment(false);
    }
  }

  return <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950 dark:bg-[#070b14] dark:text-white"><SiteNav /><main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10"><section className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-950 sm:p-9">
    <Link href="/school/dashboard" className="text-xs font-bold text-indigo-700 dark:text-cyan-300">← Back to school dashboard</Link>
    <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Continue your institution workspace</p>
    <h1 className="mt-2 text-3xl font-black">{info?.demoExpired ? "Your 48-hour demo has ended" : info?.renewal ? "Renew your institution plan" : "Choose an annual plan"}</h1>
    <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{info ? `${info.name} stays yours. Choose a plan and complete secure payment to ${info.renewal ? "renew access to" : "activate"} the existing workspace, principal account, logo, and saved roster.` : "Sign in with the principal email and password used to create the demo. After payment, this same workspace is activated."}</p>
    {info?.demoExpiresAt ? <p className="mt-3 text-xs text-slate-500">Demo ended: {new Date(info.demoExpiresAt).toLocaleString()}</p> : null}
    {info?.subscriptionExpired && info.subscriptionEndsAt ? <p className="mt-3 text-xs text-slate-500">Previous annual term ended: {new Date(info.subscriptionEndsAt).toLocaleString()}</p> : null}
    <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">{info?.renewal ? "Each plan term lasts one year from confirmed payment. Expired workspaces pause learner and staff access; this principal-only page renews the same workspace and retains its roster and branding." : "The 48-hour full-product trial includes up to 2 teachers and 3 students. Each student can complete one full assessment; staff can view the result and career guidebook. Trial downloads and printing are disabled and watermarked. After 48 hours, access pauses; upgrading keeps this workspace and its roster."}</p>
    <p className="mt-5 text-xs leading-5 text-slate-500">School plan totals already include 18% GST. College, university, and institute prices use the same higher-education rates, with GST added at checkout.</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{SCHOOL_PLANS.filter((plan) => plan.code !== "custom").map((plan) => { const institutionType = info?.institutionType || "school"; const base = getInstitutionPlanBaseAmount(plan.code, institutionType) || 0; const gst = getInstitutionPlanTaxAmount(base); const amount = getInstitutionPlanAmount(plan.code, institutionType) || 0; const gstLabel = institutionType === "school" ? "GST 18% · included" : "GST 18% · added"; return <button type="button" key={plan.code} onClick={() => { setPlanCode(plan.code); setCouponQuote(null); }} className={`rounded-2xl border p-4 text-left ${planCode === plan.code ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-700"}`}><span className="font-black">{plan.name}</span><span className="mt-3 block text-xs text-slate-500">Base plan fee · ₹{base.toLocaleString("en-IN")}</span><span className="mt-1 block text-xs text-slate-500">{gstLabel} · ₹{gst.toLocaleString("en-IN")}</span><span className="mt-3 block border-t border-slate-200 pt-3 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-700">Total · annual, incl. GST</span><span className="mt-0.5 block text-2xl font-black text-indigo-700 dark:text-cyan-300">₹{amount.toLocaleString("en-IN")}</span><span className="mt-2 block text-xs leading-5 text-slate-500">{plan.description}</span></button>; })}<Link href="/school/register/apply?plan=custom" className="rounded-2xl border border-indigo-200 p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:hover:bg-slate-900"><span className="font-black">600+ students · Custom</span><span className="mt-3 block text-xl font-black text-indigo-700 dark:text-cyan-300">Request a quote</span><span className="mt-2 block text-xs leading-5 text-slate-500">For 600 or more students; applicable GST is included in the final quote.</span></Link></div>
    <div className="mt-5 rounded-2xl border border-indigo-200 p-4 dark:border-indigo-900"><label className="block text-xs font-bold">Institution discount coupon (optional · 50% off)<input value={couponCode} onChange={(event) => { setCouponCode(event.target.value.toUpperCase()); setCouponQuote(null); }} maxLength={16} autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm uppercase tracking-wider dark:border-slate-700 sm:max-w-sm" placeholder="Enter discount coupon" /></label><div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" disabled={couponBusy || !couponCode.trim()} onClick={() => void applyCoupon()} className="rounded-xl border border-indigo-300 px-4 py-2 text-xs font-bold text-indigo-700 disabled:opacity-50 dark:border-cyan-700 dark:text-cyan-200">{couponBusy ? "Checking…" : "Apply discount coupon"}</button>{couponQuote && couponQuote.originalAmount === selectedAmount ? <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">50% applied · ₹{couponQuote.originalAmount.toLocaleString("en-IN")} → ₹{couponQuote.discountedAmount.toLocaleString("en-IN")}</p> : null}</div></div>
    <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"><p className="text-sm font-black text-emerald-900 dark:text-emerald-100">Have a complimentary school access pass?</p><p className="mt-1 text-xs leading-5 text-emerald-800 dark:text-emerald-200">SCHFREE passes activate the selected eligible plan at no charge. They are separate from discount coupons.</p><label className="mt-3 block text-xs font-bold">School complimentary pass<input value={complimentaryCode} onChange={(event) => setComplimentaryCode(event.target.value.toUpperCase())} maxLength={19} autoCapitalize="characters" autoComplete="off" className="mt-2 w-full rounded-xl border border-emerald-300 bg-white px-3 py-3 text-sm uppercase tracking-wider dark:border-emerald-800 dark:bg-slate-950 sm:max-w-sm" placeholder="SCHFREE + 12 characters" /></label><button type="button" disabled={complimentaryBusy || !info || !complimentaryCode.trim()} onClick={() => void applyComplimentaryPass()} className="mt-3 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white disabled:cursor-wait disabled:opacity-50">{complimentaryBusy ? "Activating pass…" : "Apply complimentary pass · no payment"}</button></div>
    {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
    {notice ? <p role="status" className="mt-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-100">{notice}</p> : null}
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"><button type="button" disabled={loading || !info} onClick={() => void pay()} className="btn-primary px-6 py-3 text-sm font-bold disabled:opacity-50">{loading ? "Opening secure checkout…" : `Pay ₹${payableAmount?.toLocaleString("en-IN")} including GST & activate workspace`}</button><button type="button" disabled={checkingPayment || !info} onClick={() => void checkPaymentStatus()} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold disabled:opacity-50 dark:border-slate-700">{checkingPayment ? "Checking payment…" : "I’ve paid · Check status"}</button><Link href="/school/register/apply" className="text-center text-sm font-bold text-indigo-700 dark:text-cyan-300">Register a different institution</Link></div>
  </section></main><SiteFooter /></div>;
}
