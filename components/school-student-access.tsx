"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";

type Access = { required: boolean; paid?: boolean; amountPaise?: number; keyId?: string | null; paymentMethod?: "razorpay" | "offline" | "both" };
type Checkout = { orderId: string; amount: number; currency: string; keyId: string; name: string };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export function SchoolStudentAccess({ schoolMember }: { schoolMember: boolean }) {
  const router = useRouter();
  const [access, setAccess] = useState<Access | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [offlineCode, setOfflineCode] = useState("");
  const [selectedMethod, setSelectedMethod] = useState<"online" | "offline" | null>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("method");
    if (requested === "online" || requested === "offline") setSelectedMethod(requested);
  }, []);
  useEffect(() => {
    if (!schoolMember) { setLoading(false); return; }
    api<Access>("/api/school/student-access").then(setAccess).catch((cause) => setError(cause instanceof Error ? cause.message : "Could not check school payment status.")).finally(() => setLoading(false));
  }, [schoolMember]);

  async function pay() {
    setBusy(true); setMessage(""); setError("");
    try {
      if (!window.Razorpay) await new Promise<void>((resolve, reject) => { const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = () => resolve(); script.onerror = () => reject(new Error("Could not load Razorpay Checkout.")); document.body.appendChild(script); });
      const checkout = await api<Checkout>("/api/school/student-access/order", { method: "POST" });
      const modal = new window.Razorpay!({ key: checkout.keyId, order_id: checkout.orderId, amount: checkout.amount, currency: checkout.currency, name: checkout.name, description: "School student access", handler: async (result: RazorpayResult) => {
        try { await api("/api/school/student-access/verify", { method: "POST", body: JSON.stringify(result) }); setAccess((current) => ({ ...current, required: true, paid: true })); setMessage("Payment confirmed. Your school assessment access is now active."); }
        catch (cause) { setError(cause instanceof Error ? cause.message : "Payment verification is pending. Please retry shortly."); }
        finally { setBusy(false); }
      }, modal: { ondismiss: () => setBusy(false) } });
      modal.open();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start the school payment."); setBusy(false); }
  }

  async function redeemCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    try { await api("/api/school/offline-payment-codes", { method: "PUT", body: JSON.stringify({ code: offlineCode }) }); setAccess((current) => ({ ...current, required: true, paid: true })); setMessage("Payment confirmed. Your student dashboard and assessment are now unlocked."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not activate this code."); }
    finally { setBusy(false); }
  }

  const onlineEnabled = access?.paymentMethod !== "offline";
  const offlineEnabled = access?.paymentMethod !== "razorpay";
  const showOnline = onlineEnabled && (!selectedMethod || selectedMethod === "online");
  const showOffline = offlineEnabled && (!selectedMethod || selectedMethod === "offline");

  return <section className="mx-auto w-full max-w-2xl rounded-3xl border border-indigo-100 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-950 sm:p-8">
    <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Student access</p>
    <h1 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">Complete your payment details</h1>
    {loading ? <p role="status" className="mt-4 text-sm text-slate-500">Checking your school payment status…</p> : !schoolMember ? <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">This payment page is only for registered school students.</p> : error && !access ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : access?.paid || access?.required === false ? <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"><p className="font-bold">Your school access is active.</p><p className="mt-1">You can continue to your student dashboard and assessment.</p></div> : access?.required ? <>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">School access fee: <strong>₹{((access.amountPaise || 0) / 100).toLocaleString("en-IN")}</strong>. Choose one of the methods enabled by your school.</p>
      <div className="mt-5 space-y-4">
        {showOnline ? <section className="rounded-2xl border border-indigo-100 p-4 dark:border-slate-800"><h2 className="font-extrabold">Online payment</h2><p className="mt-1 text-xs leading-5 text-slate-500">Pay securely through your school’s payment gateway. Access activates after payment verification.</p><button type="button" disabled={busy} onClick={() => void pay()} className="btn-primary mt-3 w-full px-4 py-3 text-sm font-bold disabled:opacity-50">{busy ? "Opening secure checkout…" : "Pay online"}</button></section> : null}
        {showOffline ? <form onSubmit={(event) => void redeemCode(event)} className="rounded-2xl border border-emerald-200 p-4 dark:border-emerald-900"><h2 className="font-extrabold">Offline payment</h2><p className="mt-1 text-xs leading-5 text-slate-500">Pay your school directly, then enter the one-time activation code printed on the receipt from your principal.</p><label className="mt-3 block text-xs font-bold">One-time activation code<input required value={offlineCode} onChange={(event) => setOfflineCode(event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16))} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 uppercase tracking-widest dark:bg-slate-900" placeholder="SCH-XXXXXXXXXXXX" /></label><button disabled={busy || offlineCode.length !== 16} className="btn-primary mt-3 w-full px-4 py-3 text-sm font-bold disabled:opacity-50">{busy ? "Verifying receipt code…" : "Confirm offline payment"}</button></form> : null}
        {selectedMethod && onlineEnabled && offlineEnabled ? <button type="button" onClick={() => { setSelectedMethod(selectedMethod === "online" ? "offline" : "online"); setError(""); }} className="w-full text-xs font-bold text-indigo-700 underline dark:text-cyan-300">{selectedMethod === "online" ? "Switch to offline payment" : "Switch to online payment"}</button> : null}
      </div>
    </> : !loading && !error ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">No school payment is required for this account.</p> : null}
    {message ? <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">{message}</p> : null}
    {error && access ? <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
    <button type="button" onClick={() => router.replace("/dashboard")} className="mt-5 w-full rounded-xl border px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900">← Back to student dashboard</button>
  </section>;
}
