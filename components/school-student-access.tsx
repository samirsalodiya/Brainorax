"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";

type Access = { required: boolean; paid?: boolean; previewActive?: boolean; previewExpiresAt?: string | null; assessmentComplete?: boolean; amountPaise?: number; paymentMethod?: "razorpay" | "offline" | "both" };
type Checkout = { orderId: string; amount: number; currency: string; keyId: string; name: string };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export function SchoolStudentAccess({ schoolMember, onAccessChange }: { schoolMember: boolean; onAccessChange?: (access: Access) => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [access, setAccess] = useState<Access | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [offlineCode, setOfflineCode] = useState("");
  const [selectedMethod, setSelectedMethod] = useState<"choose" | "offline">("choose");
  const dialogRef = useRef<HTMLElement>(null);

  const loadAccess = useCallback(async () => {
    setChecking(true);
    setError("");
    try {
      const current = await api<Access>("/api/school/student-access");
      setAccess(current);
      onAccessChange?.(current);
    }
    catch (cause) {
      setAccess(null);
      onAccessChange?.({ required: true, paid: false });
      setError(cause instanceof Error ? cause.message : "Could not check your school payment status.");
    }
    finally { setChecking(false); }
  }, [onAccessChange]);

  const previewPages = ["/dashboard", "/dashboard/habits", "/school/habits", "/weekly-challenge", "/school/weekly-challenge", "/help"];
  const previewPageAllowed = previewPages.includes(pathname);
  const reportPage = pathname === "/report" || pathname === "/guide";
  const resultNeedsAssessment = Boolean(access && reportPage && !access.assessmentComplete);
  const paymentNeeded = Boolean(access?.required && !access.paid);
  const shouldShowAccessGate = Boolean(resultNeedsAssessment || (paymentNeeded && (!access?.previewActive || pathname === "/assessment" || !previewPageAllowed)));

  useEffect(() => { if (schoolMember) void loadAccess(); else setChecking(false); }, [schoolMember, loadAccess]);
  useEffect(() => {
    if (checking || !shouldShowAccessGate) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusable = () => [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])')];
    focusable()[0]?.focus();
    const keepFocusInside = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); return; }
      if (event.key !== "Tab") return;
      const controls = focusable();
      if (!controls.length) { event.preventDefault(); return; }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", keepFocusInside);
    return () => document.removeEventListener("keydown", keepFocusInside);
  }, [checking, shouldShowAccessGate, selectedMethod]);

  useEffect(() => {
    if (!access?.previewActive || !access.previewExpiresAt) return;
    const remaining = Date.parse(access.previewExpiresAt) - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0) { void loadAccess(); return; }
    const timeout = window.setTimeout(() => void loadAccess(), remaining + 250);
    return () => window.clearTimeout(timeout);
  }, [access?.previewActive, access?.previewExpiresAt, loadAccess]);

  async function payOnline() {
    setBusy(true); setError("");
    try {
      if (!window.Razorpay) await new Promise<void>((resolve, reject) => { const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = () => resolve(); script.onerror = () => reject(new Error("Could not load the payment gateway.")); document.body.appendChild(script); });
      const checkout = await api<Checkout>("/api/school/student-access/order", { method: "POST" });
      const modal = new window.Razorpay!({ key: checkout.keyId, order_id: checkout.orderId, amount: checkout.amount, currency: checkout.currency, name: checkout.name, description: "School student access", handler: async (result: RazorpayResult) => {
        try {
          await api("/api/school/student-access/verify", { method: "POST", body: JSON.stringify(result) });
          const unlocked = { required: false, paid: true, assessmentComplete: access?.assessmentComplete };
          setAccess(unlocked); onAccessChange?.(unlocked);
          if (pathname === "/assessment") window.location.reload();
        }
        catch (cause) { setError(cause instanceof Error ? cause.message : "Payment verification is pending. Please try again."); }
        finally { setBusy(false); }
      }, modal: { ondismiss: () => setBusy(false) } });
      modal.open();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start online payment."); setBusy(false); }
  }

  async function redeemOffline(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await api("/api/school/offline-payment-codes", { method: "PUT", body: JSON.stringify({ code: offlineCode }) });
      const unlocked = { required: false, paid: true, assessmentComplete: access?.assessmentComplete };
      setAccess(unlocked); onAccessChange?.(unlocked);
      if (pathname === "/assessment") window.location.reload();
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not verify this activation code."); }
    finally { setBusy(false); }
  }

  if (!schoolMember) return null;
  if (checking) return <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"><section role="status" className="rounded-2xl bg-white px-6 py-5 text-sm font-bold shadow-xl dark:bg-slate-900">Checking school access…</section></div>;
  if (error && !access) return <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"><section role="dialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-950"><h1 className="text-xl font-extrabold">School access check needed</h1><p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p><button type="button" onClick={() => void loadAccess()} className="btn-primary mt-4 w-full py-3 text-sm font-bold">Retry access check</button><button type="button" onClick={async () => { await api("/api/auth/logout", { method: "POST" }); router.replace("/school/member-login"); }} className="mt-3 w-full text-xs font-bold text-slate-500 hover:text-indigo-600">Sign out</button></section></div>;
  if (!access || !shouldShowAccessGate) return null;

  const onlineEnabled = access.paymentMethod !== "offline";
  const offlineEnabled = access.paymentMethod !== "razorpay";
  const canChoose = onlineEnabled && offlineEnabled;
  const showCodeForm = selectedMethod === "offline" || offlineEnabled && !onlineEnabled;

  return <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="school-access-title" className="w-full max-w-lg rounded-3xl border border-amber-300 bg-white p-5 shadow-2xl dark:border-amber-900 dark:bg-slate-950 sm:p-7">
      <p className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">School student access</p>
      <h1 id="school-access-title" className="mt-2 text-2xl font-extrabold">{resultNeedsAssessment ? "Complete your assessment first" : access.previewActive ? "Activate your assessment" : "Your 2-day preview has ended"}</h1>
      {resultNeedsAssessment ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Your report and Career Guidebook will be available after you complete the assessment.</p> : <>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Enter the one-time code from your school&apos;s receipt to unlock your assessment.</p>
        {!access.previewActive ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Your free access to Dashboard, Habit Tracker, Weekly Challenge and Help has ended.</p> : null}
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">School access fee: <strong>₹{((access.amountPaise || 0) / 100).toLocaleString("en-IN")}</strong></p>
      </>}
      {resultNeedsAssessment ? <button type="button" onClick={() => router.push("/assessment")} className="btn-primary mt-5 w-full px-4 py-3 text-sm font-bold">Open Assessment</button> : showCodeForm ? <form onSubmit={(event) => void redeemOffline(event)} className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/25">
        <p className="text-sm font-bold leading-6 text-emerald-950 dark:text-emerald-100">Enter the 12-character activation code printed on your receipt from the school.</p>
        <label className="mt-3 block text-xs font-bold text-slate-800 dark:text-slate-100">One-time student activation code
          <input required autoFocus autoComplete="off" maxLength={16} value={offlineCode} onChange={(event) => setOfflineCode(event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16))} className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-white px-3 py-3 uppercase tracking-widest dark:border-slate-700 dark:bg-slate-900" placeholder="SCH-XXXXXXXXXXXX" />
        </label>
        <button disabled={busy || offlineCode.length !== 16} className="btn-primary mt-3 w-full px-4 py-3 text-sm font-bold disabled:opacity-50">{busy ? "Verifying code…" : "Submit code and unlock dashboard"}</button>
        {canChoose ? <button type="button" onClick={() => { setSelectedMethod("choose"); setError(""); }} className="mt-3 w-full text-xs font-bold text-indigo-700 underline dark:text-cyan-300">← Back to payment choices</button> : null}
      </form> : <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {onlineEnabled ? <button type="button" disabled={busy} onClick={() => void payOnline()} className="rounded-2xl bg-indigo-600 p-4 text-left text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"><span className="block text-sm font-extrabold">{busy ? "Opening gateway…" : "Pay online"}</span><span className="mt-1 block text-xs leading-5 text-indigo-100">Continue to the secure school payment gateway.</span></button> : null}
        {offlineEnabled ? <button type="button" onClick={() => { setSelectedMethod("offline"); setError(""); }} className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left text-emerald-950 hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100"><span className="block text-sm font-extrabold">Pay offline</span><span className="mt-1 block text-xs leading-5 text-emerald-800 dark:text-emerald-200">Enter the one-time code from your school receipt.</span></button> : null}
      </div>}
      {error ? <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
      <button type="button" onClick={async () => { await api("/api/auth/logout", { method: "POST" }); router.replace("/school/member-login"); }} className="mt-4 w-full text-xs font-bold text-slate-500 hover:text-indigo-600">Sign out</button>
    </section>
  </div>;
}
