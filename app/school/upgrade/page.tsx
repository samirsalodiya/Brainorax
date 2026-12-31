"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";
import { getInstitutionPlanAmount, getInstitutionPlanBaseAmount, getInstitutionPlanTaxAmount, SCHOOL_PLANS } from "@/lib/b2b-plans";

type UpgradeInfo = { school: { id: string; name: string; institutionType: "school" | "college" | "university" | "institute"; status: string; demoExpiresAt: string | null; demoExpired: boolean; subscriptionEndsAt: string | null; subscriptionExpired: boolean; renewal: boolean; canManagePlan: boolean; partnerPlanRequest: null | { id: string; planCode: string; seats: 150 | 400 | 600; status: string; expiresAt: string }; partnerPricing: null | { name: string; active: boolean; gatewayReady: boolean; prices: Record<150 | 400 | 600, number | null> } } };
type Checkout = { schoolId: string; institutionName: string; email: string; phone: string; planName: string; orderId: string; amount: number; currency: string; keyId: string };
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
  const customPlanDialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<UpgradeInfo["school"] | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [planCode, setPlanCode] = useState<string>(SCHOOL_PLANS[0].code);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [partnerBusy, setPartnerBusy] = useState(false);
  const [complimentaryCode, setComplimentaryCode] = useState("");
  const [complimentaryBusy, setComplimentaryBusy] = useState(false);
  const [partnerActivationCode, setPartnerActivationCode] = useState("");

  useEffect(() => {
    let active = true;
    api<UpgradeInfo>("/api/school/upgrade").then((result) => {
      if (!active) return;
      setInfo(result.school);
      if (result.school.partnerPlanRequest) setPlanCode(result.school.partnerPlanRequest.planCode);
      setCheckingAccess(false);
    }).catch((cause) => {
      if (!active) return;
      if (cause instanceof Error && cause.message === "Principal login required.") {
        router.replace(`/school?next=${encodeURIComponent("/school/upgrade")}`);
        return;
      }
      setError(cause instanceof Error ? cause.message : "Could not load the institution workspace.");
      setCheckingAccess(false);
    });
    return () => { active = false; };
  }, [router]);

  async function applyComplimentaryPass() {
    setComplimentaryBusy(true); setError(""); setNotice("");
    try {
      const result = await api<{ redirect: string }>("/api/school/complimentary/apply", { method: "POST", body: JSON.stringify({ planCode, code: complimentaryCode }) });
      router.replace(result.redirect || "/school/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not activate this complimentary school pass.");
    } finally { setComplimentaryBusy(false); }
  }

  async function pay() {
    setLoading(true); setError(""); setNotice("");
    try {
      const result = await api<Checkout>("/api/school/upgrade", { method: "POST", body: JSON.stringify({ planCode }) });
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

  async function requestPartnerPlan() {
    setPartnerBusy(true); setError(""); setNotice("");
    try {
      const result = await api<{ requestId: string; planCode: string; planName: string; seats: 150 | 400 | 600; status: string; expiresAt: string; message: string }>("/api/school/upgrade", { method: "POST", body: JSON.stringify({ planCode }) });
      setInfo((current) => current ? { ...current, partnerPlanRequest: { id: result.requestId, planCode: result.planCode, seats: result.seats, status: result.status, expiresAt: result.expiresAt } } : current);
      setNotice(result.message);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create the school plan request."); }
    finally { setPartnerBusy(false); }
  }

  async function payPartnerPlan() {
    setPartnerBusy(true); setError(""); setNotice("");
    try {
      if (!info?.partnerPlanRequest) throw new Error("There is no funded school plan to pay for yet.");
      const result = await api<Checkout & { seats: number; checkoutName: string }>("/api/school/partner-checkout", { method: "POST", body: JSON.stringify({ activationCode: partnerActivationCode }) });
      if (!await loadRazorpay() || !window.Razorpay) throw new Error("Secure checkout could not load. Retry.");
      const checkout = new window.Razorpay({ key: result.keyId, order_id: result.orderId, amount: result.amount, currency: result.currency || "INR", name: result.checkoutName, description: `School plan · ${result.seats} students`, prefill: { name: result.institutionName, email: result.email, contact: result.phone }, notes: { schoolId: result.schoolId }, theme: { color: "#5638ed" }, handler: async (payment: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        try { await api("/api/school/partner-checkout/verify", { method: "POST", body: JSON.stringify(payment) }); router.replace("/school/dashboard"); }
        catch (cause) { setError(cause instanceof Error ? cause.message : "Payment confirmed but activation needs a retry."); setPartnerBusy(false); }
      }, modal: { ondismiss: () => setPartnerBusy(false) } });
      checkout.on("payment.failed", (event: { error?: { description?: string } }) => { setError(event.error?.description || "Payment failed; no plan was activated."); setPartnerBusy(false); });
      checkout.open();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start partner checkout."); setPartnerBusy(false); }
  }

  const payableAmount = getInstitutionPlanAmount(planCode, info?.institutionType || "school");
  const partnerPricing = info?.partnerPricing || null;
  const partnerPlanLocked = Boolean(info?.partnerPlanRequest && info.partnerPlanRequest.status !== "requested");

  if (checkingAccess) return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-sm text-slate-600 dark:bg-[#070b14] dark:text-slate-300">Loading institution plan proposal…</main>;

  return <main className="flex min-h-screen items-center bg-slate-50 px-4 py-8 text-slate-950 dark:bg-[#070b14] dark:text-white"><section className="mx-auto w-full max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-950 sm:p-9">
    <Link href="/school/dashboard" className="text-xs font-bold text-indigo-700 dark:text-cyan-300">← Back to school dashboard</Link>
    <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Continue your institution workspace</p>
    <h1 className="mt-2 text-3xl font-black">{info?.demoExpired ? "Your 48-hour demo has ended" : info?.renewal ? "Renew your institution plan" : "Choose an annual plan"}</h1>
    <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{info ? `${info.name} stays yours. Choose a plan and complete secure payment to ${info.renewal ? "renew access to" : "activate"} the existing workspace, principal account, logo, and saved roster.` : "Sign in with the principal email and password used to create the demo. After payment, this same workspace is activated."}</p>
    {info?.demoExpiresAt ? <p className="mt-3 text-xs text-slate-500">Demo ended: {new Date(info.demoExpiresAt).toLocaleString()}</p> : null}
    {info?.subscriptionExpired && info.subscriptionEndsAt ? <p className="mt-3 text-xs text-slate-500">Previous annual term ended: {new Date(info.subscriptionEndsAt).toLocaleString()}</p> : null}
    <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">{info?.renewal ? "Each plan term lasts one year from confirmed payment. Expired workspaces pause learner and staff access; this principal-only page renews the same workspace and retains its roster and branding." : "The 48-hour full-product trial includes up to 2 teachers and 3 students. Each student can complete one full assessment; staff can view the result and career guidebook. Trial downloads and printing are disabled and watermarked. After 48 hours, access pauses; upgrading keeps this workspace and its roster."}</p>
    {partnerPricing ? <>
      <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4 text-sm leading-6 text-cyan-950 dark:border-cyan-900 dark:bg-cyan-950/30 dark:text-cyan-100"><p className="font-black">Partner-managed school plan · {partnerPricing.name}</p><p className="mt-1 text-xs">Choose 150, 400, or 600 learners. Your selection is saved to your school account and sent to your partner for approval. Offline plan payments are not accepted.</p></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">{([150, 400, 600] as const).map((seats) => {
        const price = partnerPricing.prices[seats];
        const plan = SCHOOL_PLANS.find((item) => item.seats === seats);
        return <button type="button" key={seats} disabled={partnerPlanLocked} onClick={() => plan && setPlanCode(plan.code)} className={`rounded-2xl border p-4 text-left dark:border-slate-700 disabled:cursor-not-allowed disabled:opacity-70 ${plan?.code === planCode ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 dark:bg-indigo-950/30" : "border-slate-200"}`}>
          <span className="font-black">{seats} students</span>
          <span className="mt-3 block text-xs text-slate-500">Partner price shown at checkout</span>
          <span className="mt-0.5 block text-lg font-black text-indigo-700 dark:text-cyan-300">{partnerPricing.active && price ? `₹${price.toLocaleString("en-IN")}` : "Ask partner"}</span>
        </button>;
      })}</div>
      {info?.partnerPlanRequest?.status === "requested" ? <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><p className="font-black">Plan request sent to your partner</p><p className="mt-1">Selected: {info.partnerPlanRequest.seats} students. Your partner must prepay Brainorax before the school payment button becomes available.</p><button type="button" disabled={partnerBusy || !info.canManagePlan || !partnerPricing.active || !info.demoExpired} onClick={() => void requestPartnerPlan()} className="mt-3 rounded-lg border border-amber-400 px-3 py-2 text-xs font-bold disabled:opacity-50">Update selected plan</button></div> : null}
      {info?.partnerPlanRequest && ["funded", "checkout_pending"].includes(info.partnerPlanRequest.status) ? <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"><p className="font-black">Partner approved and prepaid this plan</p><p className="mt-1">Your {info.partnerPlanRequest.seats}-student plan is ready. Enter the one-time 12-digit code provided by your partner, then pay securely through {partnerPricing.name} to activate this school workspace.</p><label className="mt-4 block text-xs font-bold">One-time partner school code<input inputMode="numeric" autoComplete="one-time-code" value={partnerActivationCode} onChange={(event) => setPartnerActivationCode(event.target.value.replace(/\D/g, "").slice(0, 12))} maxLength={12} placeholder="12-digit code" className="mt-2 block w-full rounded-xl border border-emerald-400 bg-white px-3 py-3 font-mono text-base tracking-[0.3em] dark:border-emerald-800 dark:bg-slate-950 sm:max-w-sm" /></label><button type="button" disabled={partnerBusy || !info.canManagePlan || !partnerPricing.gatewayReady || partnerActivationCode.length !== 12} onClick={() => void payPartnerPlan()} className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{partnerBusy ? "Opening partner checkout…" : `Pay ₹${(partnerPricing.prices[info.partnerPlanRequest.seats] || 0).toLocaleString("en-IN")} & activate`}</button></div> : null}
      {!info?.partnerPlanRequest ? <button type="button" disabled={partnerBusy || !info?.canManagePlan || !partnerPricing.active || !info?.demoExpired} onClick={() => void requestPartnerPlan()} className="mt-4 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{partnerBusy ? "Saving plan request…" : info?.demoExpired ? `Send ${SCHOOL_PLANS.find((item) => item.code === planCode)?.name || "selected plan"} request to partner` : "Plan selection opens after the demo ends"}</button> : null}
      {!partnerPricing.active || !partnerPricing.gatewayReady ? <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">Partner has not completed an active licence and gateway setup. Offline payment is unavailable.</p> : null}
    </> : <>
      <p className="mt-5 text-xs leading-5 text-slate-500">GST at 18% is added to each annual plan fee. Tax is rounded to the nearest rupee at checkout.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{SCHOOL_PLANS.filter((plan) => plan.code !== "custom").map((plan) => { const institutionType = info?.institutionType || "school"; const base = getInstitutionPlanBaseAmount(plan.code, institutionType) || 0; const gst = getInstitutionPlanTaxAmount(base); const amount = getInstitutionPlanAmount(plan.code, institutionType) || 0; return <button type="button" key={plan.code} onClick={() => { setPlanCode(plan.code); }} className={`rounded-2xl border p-4 text-left ${planCode === plan.code ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-700"}`}><span className="font-black">{plan.name}</span><span className="mt-3 block text-xs text-slate-500">Plan fee · ₹{base.toLocaleString("en-IN")}</span><span className="mt-1 block text-xs text-slate-500">GST 18% · + ₹{gst.toLocaleString("en-IN")}</span><span className="mt-3 block border-t border-slate-200 pt-3 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-700">Total payable · annual</span><span className="mt-0.5 block text-2xl font-black text-indigo-700 dark:text-cyan-300">₹{amount.toLocaleString("en-IN")}</span><span className="mt-2 block text-xs leading-5 text-slate-500">{plan.description}</span></button>; })}<button type="button" onClick={() => customPlanDialog.current?.showModal()} className="rounded-2xl border border-indigo-200 p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:hover:bg-slate-900"><span className="font-black">601+ students · Custom</span><span className="mt-3 block text-xl font-black text-indigo-700 dark:text-cyan-300">Request a quote</span><span className="mt-2 block text-xs leading-5 text-slate-500">For more than 600 students; GST will be shown separately in the quote.</span></button></div>
    </>}
    {info?.canManagePlan && !partnerPricing ? <div className="mt-5 rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
      <h2 className="text-sm font-black text-emerald-950 dark:text-emerald-100">Have a free school access pass?</h2>
      <p className="mt-1 text-xs leading-5 text-emerald-900 dark:text-emerald-200">Paste the complete Brainorax SCHFREE pass to activate the selected plan without payment.</p>
      <form onSubmit={(event) => { event.preventDefault(); void applyComplimentaryPass(); }}>
        <label className="mt-3 block text-xs font-bold">SCHFREE complimentary pass
          <input value={complimentaryCode} onChange={(event) => setComplimentaryCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 19))} maxLength={19} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="SCHFREE + 12 characters" className="mt-2 block w-full rounded-xl border border-emerald-400 bg-white px-3 py-3 text-sm font-bold uppercase tracking-wider dark:border-emerald-800 dark:bg-slate-950 sm:max-w-md" />
        </label>
        <p className="mt-1 text-[11px] text-emerald-800 dark:text-emerald-300">Use the full 19-character complimentary pass.</p>
        <button type="submit" disabled={complimentaryBusy || complimentaryCode.length !== 19} className="mt-3 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50">{complimentaryBusy ? "Activating pass…" : "Activate free school access"}</button>
      </form>
    </div> : null}
    {info && !info.canManagePlan ? <p className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm leading-6 text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-100">You can review the institution plan proposal here. Ask your principal to sign in to select a plan.</p> : null}
    {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
    {notice ? <p role="status" className="mt-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-100">{notice}</p> : null}
    {!partnerPricing ? <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"><button type="button" disabled={loading || !info?.canManagePlan} onClick={() => void pay()} className="btn-primary px-6 py-3 text-sm font-bold disabled:opacity-50">{loading ? "Opening secure checkout…" : `Pay ₹${payableAmount?.toLocaleString("en-IN")} (GST included in total) & activate workspace`}</button></div> : null}
    <dialog ref={customPlanDialog} aria-labelledby="custom-plan-title" className="m-auto h-[min(3in,90vh)] w-[min(2in,90vw)] rounded-2xl border border-slate-200 bg-white p-4 text-slate-950 shadow-xl backdrop:bg-slate-950/50 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
      <div className="flex h-full flex-col justify-center gap-4 text-center">
        <h2 id="custom-plan-title" className="text-lg font-bold">Contact your administrator</h2>
        <button type="button" autoFocus onClick={() => customPlanDialog.current?.close()} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700">Back</button>
      </div>
    </dialog>
  </section></main>;
}
