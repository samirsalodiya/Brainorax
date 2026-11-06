"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";
import { SCHOOL_PLANS } from "@/lib/b2b-plans";

const categories = ["Class 9–10", "Class 11–12", "After Graduate"];
type Details = Record<string, string>;
type CheckoutResponse = { custom?: boolean; message?: string; schoolId?: string; orderId?: string; amount?: number; currency?: string; keyId?: string; institutionName?: string; contactName?: string; email?: string; phone?: string; planName?: string };
type CouponQuote = { discountPercent: number; originalAmount: number; discountedAmount: number };

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.getElementById("razorpay-checkout-script") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => { existing.remove(); resolve(false); }, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => { script.remove(); resolve(false); };
    document.body.appendChild(script);
  });
}

export default function InstitutionRegistrationPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPlans, setShowPlans] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [details, setDetails] = useState<Details | null>(null);
  const [planCode, setPlanCode] = useState<string>(SCHOOL_PLANS[0].code);
  const [customSeats, setCustomSeats] = useState("1000");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponQuote, setCouponQuote] = useState<CouponQuote | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [complimentaryCode, setComplimentaryCode] = useState("");

  async function uploadLogoIfSelected() {
    if (!logoFile) return true;
    const form = new FormData();
    form.set("logo", logoFile);
    await api("/api/school/branding", { method: "POST", body: form });
    return true;
  }

  useEffect(() => {
    const requestedPlan = new URLSearchParams(window.location.search).get("plan");
    if (requestedPlan && SCHOOL_PLANS.some((plan) => plan.code === requestedPlan)) setPlanCode(requestedPlan);
  }, []);

  function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (selected.length === 0) { setError("Choose at least one assessment category."); return; }
    if (data.get("password") !== data.get("confirmPassword")) { setError("The principal passwords do not match."); return; }
    const values = Object.fromEntries([...data.entries()].filter(([, value]) => typeof value === "string").map(([key, value]) => [key, String(value)]));
    setDetails(values);
    setError("");
    setCheckoutError("");
    if (values.demoPass?.trim()) {
      setLoading(true);
      void api<{ redirect: string }>("/api/school/demo/redeem", {
        method: "POST",
        body: JSON.stringify({ ...values, categories: selected }),
      }).then(async (result) => {
        router.replace(result.redirect);
      }).catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Could not activate the school demo.");
        setLoading(false);
      });
      return;
    }
    setShowPlans(true);
  }

  async function continueToPayment() {
    if (!details) {
      setCheckoutError("Your school details could not be read. Close this window, complete the form and choose a plan again.");
      return;
    }
    setLoading(true); setError(""); setCheckoutError(""); setNotice("");
    try {
      const result = await api<CheckoutResponse>("/api/school/register", {
        method: "POST",
        body: JSON.stringify({ ...details, categories: selected, planCode, couponCode: couponQuote ? couponCode : "", expectedStudents: planCode === "custom" ? Number(customSeats) : undefined }),
      });
      if (result.custom) {
        setShowPlans(false);
        setNotice(result.message || "Custom plan request received. Brainorax will review it and share a six-month quote and payment steps using the contact details you provided. This step is handled manually; the workspace activates after payment is verified.");
        setLoading(false);
        return;
      }
      if (!result.orderId || !result.keyId || !result.schoolId) throw new Error("Checkout order was not created.");
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) throw new Error("Razorpay checkout could not load. Please check your connection and retry.");
      const checkout = new window.Razorpay({
        key: result.keyId, order_id: result.orderId, amount: result.amount,
        currency: result.currency || "INR", name: "Brainorax", description: `${result.planName} · six-month school workspace`,
        prefill: { name: result.contactName, email: result.email, contact: result.phone },
        notes: { schoolId: result.schoolId }, theme: { color: "#5638ed" },
        handler: async (payment: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          setLoading(true);
          try {
            await api("/api/school/payment/verify", { method: "POST", body: JSON.stringify({ schoolId: result.schoolId, ...payment }) });
            let brandingFailed = false;
            try { await uploadLogoIfSelected(); } catch { brandingFailed = Boolean(logoFile); }
            router.replace(`/school/dashboard${brandingFailed ? "?branding=upload-failed" : ""}`);
          } catch (cause) { setError(cause instanceof Error ? cause.message : "Payment confirmation could not be completed."); setLoading(false); }
        },
        modal: { ondismiss: () => setLoading(false) },
      }) as unknown as { open: () => void; on: (name: string, callback: (event: { error?: { description?: string } }) => void) => void };
      checkout.on("payment.failed", (event) => { setError(event.error?.description || "Payment failed. You can retry checkout with the same school details."); setLoading(false); });
      checkout.open();
      setShowPlans(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not continue to checkout.";
      setError(message);
      setCheckoutError(message);
      setLoading(false);
    }
  }

  async function startSelfServeDemo() {
    if (!details) { setCheckoutError("Complete the institution details first."); return; }
    setLoading(true); setError(""); setCheckoutError("");
    try {
      const result = await api<{ redirect: string }>("/api/school/demo/register", {
        method: "POST",
        body: JSON.stringify({ ...details, categories: selected }),
      });
      router.replace(result.redirect);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not start the school demo.";
      setError(message); setCheckoutError(message); setLoading(false);
    }
  }

  async function applyCoupon() {
    setCouponBusy(true); setCheckoutError("");
    if (/^[A-Z0-9]{6}$/i.test(couponCode.trim())) {
      setCouponQuote(null);
      setCheckoutError("This looks like a learner free-access code (6 characters). Learner codes are for assessments; school plans use a separate institution coupon or an SCHFREE complimentary pass.");
      setCouponBusy(false);
      return;
    }
    try {
      const result = await api<CouponQuote>("/api/school/coupon", { method: "POST", body: JSON.stringify({ planCode, code: couponCode }) });
      setCouponQuote(result);
    } catch (cause) {
      setCouponQuote(null);
      setCheckoutError(cause instanceof Error ? cause.message : "Could not validate this institution coupon.");
    } finally { setCouponBusy(false); }
  }

  async function activateWithComplimentaryPass() {
    if (!details) { setCheckoutError("Complete the institution details first."); return; }
    if (!/^SCHFREE[A-F0-9]{12}$/.test(complimentaryCode.trim().toUpperCase())) {
      setCheckoutError(/^[A-Z0-9]{6}$/i.test(complimentaryCode.trim())
        ? "This is a learner free-access code, not a school pass. Get a six-month institution pass from Admin → School Partners → Plans & seats; those passes start with SCHFREE."
        : "Use the school complimentary pass issued from Admin → School Partners → Plans & seats. It starts with SCHFREE; learner free-access codes and coupons are different.");
      return;
    }
    setLoading(true); setCheckoutError(""); setError("");
    try {
      const result = await api<{ redirect: string }>("/api/school/complimentary/redeem", {
        method: "POST",
        body: JSON.stringify({ ...details, categories: selected, planCode, code: complimentaryCode }),
      });
      let brandingFailed = false;
      try { await uploadLogoIfSelected(); } catch { brandingFailed = Boolean(logoFile); }
      setShowPlans(false);
      router.replace(`${result.redirect}${brandingFailed ? "?branding=upload-failed" : ""}`);
    } catch (cause) {
      setCheckoutError(cause instanceof Error ? cause.message : "Could not activate this complimentary plan pass.");
      setLoading(false);
    }
  }

const selectedPlan = SCHOOL_PLANS.find((plan) => plan.code === planCode);
  const payableAmount = couponQuote && couponQuote.originalAmount === selectedPlan?.amount ? couponQuote.discountedAmount : selectedPlan?.amount;
  const hasExistingAccountError = (message: string) => /already (?:uses|has)|account already/i.test(message);

  return <><SiteNav /><main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-8 sm:py-12">
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950 sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/school/register" className="text-xs font-bold text-indigo-600">← School plans</Link><Link href="/school" className="text-xs font-bold text-indigo-600">Already registered? School sign in →</Link></div>
      <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-cyan-700 dark:text-cyan-300">Institution onboarding</p>
      <h1 className="mt-2 text-3xl font-black">Create your school or college workspace</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Enter your institution and principal details, then choose either a 48-hour demo or a six-month plan. You may pay now or upgrade the same workspace later; verified payment activates it automatically.</p>
      {notice ? <p role="status" className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">{notice}</p> : null}
      {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}{hasExistingAccountError(error) ? <> <Link href="/school" className="font-black underline">Open school sign-in</Link></> : null}</p> : null}
      <form onSubmit={submitDetails} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold">Institution name<input required name="institutionName" maxLength={140} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="e.g. Sunrise College" /></label>
        <label className="text-xs font-bold">Institution type<select required name="institutionType" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="school">School</option><option value="college">College</option><option value="university">University</option></select></label>
        <label className="text-xs font-bold">Principal / coordinator name<input required name="contactName" maxLength={100} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Work email<input required type="email" name="email" autoComplete="email" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Principal contact phone<input required name="phone" inputMode="numeric" pattern="[0-9+() -]{10,18}" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="10-digit mobile number" /></label>
        <label className="text-xs font-bold">Principal dashboard password<input required type="password" name="password" minLength={8} maxLength={128} autoComplete="new-password" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="At least 8 characters" /></label>
        <label className="text-xs font-bold">Confirm password<input required type="password" name="confirmPassword" minLength={8} maxLength={128} autoComplete="new-password" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold sm:col-span-2">Institution logo (optional · WebP, up to 2 MB)<input type="file" accept="image/webp,.webp" onChange={(event) => setLogoFile(event.target.files?.[0] || null)} className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-bold dark:border-slate-700 dark:file:bg-slate-800" /><span className="mt-1 block font-normal text-slate-500">Configure the logo from your dashboard after a paid plan is active. The 48-hour trial does not upload or change your logo.</span></label>
        <label className="text-xs font-bold sm:col-span-2">Institution demo pass (optional)<input name="demoPass" autoCapitalize="characters" maxLength={15} className="mt-1.5 w-full rounded-xl border border-indigo-200 bg-indigo-50/50 px-3 py-3 text-sm uppercase tracking-wider dark:border-indigo-900 dark:bg-indigo-950/20" placeholder="Enter a pass if Brainorax gave you one" /><span className="mt-1 block font-normal text-slate-500">A demo pass also gives 48 hours and up to 3 teacher plus 3 student accounts. You can start a demo without a pass on the next step.</span></label>
        <fieldset className="sm:col-span-2"><legend className="text-xs font-bold">Assessment categories</legend><div className="mt-2 flex flex-wrap gap-2">{categories.map((category) => <label key={category} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs dark:border-slate-700"><input type="checkbox" checked={selected.includes(category)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, category] : current.filter((value) => value !== category))} />{category}</label>)}</div></fieldset>
        <label className="text-xs font-bold sm:col-span-2">Rollout notes (optional)<textarea name="message" maxLength={1000} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="Pilot batch, expected start date…" /></label>
        <button disabled={loading} className="btn-primary py-3 text-sm font-bold disabled:opacity-60 sm:col-span-2">{loading ? "Setting up workspace…" : "Continue · Choose a plan or activate demo"}</button>
      </form>
      <p className="mt-4 text-[11px] leading-5 text-slate-500">Plan prices cover six months of access and renew every six months. No referral code is used for school plans. Teachers and students will join through institution-issued links and set their own passwords.</p>
    </section>
  </main><SiteFooter />
    {showPlans ? <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !loading) setShowPlans(false); }}><section role="dialog" aria-modal="true" aria-labelledby="school-plan-title" className="my-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-950 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600">Demo or six-month access</p><h2 id="school-plan-title" className="mt-1 text-2xl font-black">Choose how to continue</h2><p className="mt-2 text-sm text-slate-500">Start a no-payment 48-hour demo, or purchase a six-month plan now. A demo workspace can be upgraded later with the same principal login.</p></div><button type="button" disabled={loading} onClick={() => setShowPlans(false)} aria-label="Close" className="rounded-full border px-3 py-1">×</button></div><div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{SCHOOL_PLANS.map((plan) => <button type="button" key={plan.code} onClick={() => { setPlanCode(plan.code); setCouponQuote(null); setCheckoutError(""); }} className={`rounded-2xl border p-4 text-left transition ${planCode === plan.code ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-700"}`}><span className="text-sm font-black">{plan.name}</span><span className="mt-3 block text-2xl font-black text-indigo-700 dark:text-cyan-300">{plan.amount ? `₹${plan.amount.toLocaleString("en-IN")}` : "Custom"}</span><span className="mt-1 block text-xs text-slate-500">{plan.amount ? "/ 6 months" : "Request a six-month quote"}</span><span className="mt-3 block text-xs leading-5 text-slate-500">{plan.description}</span></button>)}</div>{planCode === "custom" ? <><label className="mt-4 block max-w-xs text-xs font-bold">Expected capacity (1,000+ students)<input type="number" min={1000} max={100000} value={customSeats} onChange={(event) => setCustomSeats(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="At least 1,000" /></label><p className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">Custom plans are reviewed by Brainorax. We will share the six-month quote and payment steps; workspace access starts after payment is verified.</p></> : <div className="mt-4 rounded-2xl border border-indigo-200 p-4 dark:border-indigo-900"><label className="block text-xs font-bold">Institution coupon (optional)<input value={couponCode} onChange={(event) => { setCouponCode(event.target.value.toUpperCase()); setCouponQuote(null); }} maxLength={16} autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm uppercase tracking-wider dark:border-slate-700 sm:max-w-sm" placeholder="Enter institution coupon" /></label><p className="mt-2 text-xs leading-5 text-slate-500">Institution coupons are separate from 6-character learner free-access codes. For complimentary six-month school access, use the SCHFREE pass below.</p><div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" disabled={couponBusy || !couponCode.trim()} onClick={() => void applyCoupon()} className="rounded-xl border border-indigo-300 px-4 py-2 text-xs font-bold text-indigo-700 disabled:opacity-50 dark:border-cyan-700 dark:text-cyan-200">{couponBusy ? "Checking…" : "Apply coupon"}</button>{couponQuote && couponQuote.originalAmount === selectedPlan?.amount ? <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">50% applied · ₹{couponQuote.originalAmount.toLocaleString("en-IN")} → ₹{couponQuote.discountedAmount.toLocaleString("en-IN")}</p> : null}</div></div>}{planCode !== "custom" ? <div className="mt-4 rounded-2xl border border-emerald-200 p-4 dark:border-emerald-900"><label className="block text-xs font-bold">School / college / university complimentary pass<input value={complimentaryCode} onChange={(event) => setComplimentaryCode(event.target.value.toUpperCase())} maxLength={19} autoComplete="off" className="mt-2 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm uppercase tracking-wider dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:max-w-sm" placeholder="SCHFREE…" /></label><p className="mt-2 text-xs leading-5 text-slate-500">Get this pass from Admin → School Partners → Plans & seats. It is separate from learner Free Access Codes (for example, 6-character assessment codes) and activates the selected six-month institution plan without payment.</p><button type="button" disabled={loading || !complimentaryCode.trim()} onClick={() => void activateWithComplimentaryPass()} className="mt-3 rounded-xl border border-emerald-300 px-4 py-2 text-xs font-bold text-emerald-800 disabled:opacity-50 dark:border-emerald-700 dark:text-emerald-200">{loading ? "Activating…" : "Redeem complimentary pass"}</button></div> : null}{checkoutError ? <p role="alert" className="mt-4 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{checkoutError}{hasExistingAccountError(checkoutError) ? <> <Link href="/school" className="font-black underline">Go to school sign-in</Link></> : null}</p> : null}<div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between"><button type="button" disabled={loading} onClick={() => void startSelfServeDemo()} className="rounded-xl border border-indigo-300 px-5 py-3 text-sm font-bold text-indigo-700 disabled:opacity-60 dark:border-cyan-700 dark:text-cyan-200">{loading ? "Setting up workspace…" : "Start 48-hour demo · pay later"}</button><div className="flex flex-col-reverse gap-3 sm:flex-row"><button type="button" disabled={loading} onClick={() => setShowPlans(false)} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold dark:border-slate-700">Back to details</button><button type="button" disabled={loading} onClick={() => void continueToPayment()} className="btn-primary px-6 py-3 text-sm font-bold disabled:opacity-60">{loading ? "Preparing secure checkout…" : planCode === "custom" ? "Send custom plan request" : `Pay ₹${payableAmount?.toLocaleString("en-IN")} & activate`}</button></div></div></section></div> : null}
  </>;
}
