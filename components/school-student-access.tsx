"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

type Access = { required: boolean; paid?: boolean; amountPaise?: number; keyId?: string | null; paymentMethod?: "razorpay" | "offline" | "both" };
type Checkout = { orderId: string; amount: number; currency: string; keyId: string; name: string };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export function SchoolStudentAccess({ schoolMember }: { schoolMember: boolean }) {
  const router = useRouter();
  const [access, setAccess] = useState<Access | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [offlineCode, setOfflineCode] = useState("");
  const [selectedMethod, setSelectedMethod] = useState<"online" | "offline" | null>(null);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("school-payment");
    if (requested === "online" || requested === "offline") setSelectedMethod(requested);
  }, []);
  useEffect(() => { if (schoolMember) api<Access>("/api/school/student-access").then(setAccess).catch(() => setAccess(null)); }, [schoolMember]);
  if (!schoolMember || !access?.required) return null;
  if (access.paid) return null;
  async function pay() {
    setBusy(true); setMessage("");
    try {
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => { const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = () => resolve(); script.onerror = () => reject(new Error("Could not load Razorpay Checkout.")); document.body.appendChild(script); });
      }
      const checkout = await api<Checkout>("/api/school/student-access/order", { method: "POST" });
      const modal = new window.Razorpay!({ key: checkout.keyId, order_id: checkout.orderId, amount: checkout.amount, currency: checkout.currency, name: checkout.name, description: "School student access", handler: async (result: RazorpayResult) => {
        try { await api("/api/school/student-access/verify", { method: "POST", body: JSON.stringify(result) }); setAccess({ required: true, paid: true }); setMessage("Payment confirmed. Your school assessment access is active."); }
        catch (e) { setMessage(e instanceof Error ? e.message : "Payment verification is pending. Please retry shortly."); }
        finally { setBusy(false); }
      }, modal: { ondismiss: () => setBusy(false) } });
      modal.open();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not start the school payment."); setBusy(false); }
  }
  async function redeemCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try { await api("/api/school/offline-payment-codes", { method: "PUT", body: JSON.stringify({ code: offlineCode }) }); setAccess({ required: true, paid: true }); setMessage("School payment confirmed. Your six-month student access is active."); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : "Could not activate this code."); }
    finally { setBusy(false); }
  }
  const onlineEnabled = access.paymentMethod !== "offline";
  const offlineEnabled = access.paymentMethod !== "razorpay";
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="school-access-title" className="w-full max-w-lg rounded-3xl border border-amber-300 bg-white p-6 shadow-2xl dark:border-amber-900 dark:bg-slate-950">
    <p className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">School student access</p>
    <h2 id="school-access-title" className="mt-2 text-2xl font-extrabold">Activate access · ₹{((access.amountPaise || 0) / 100).toLocaleString("en-IN")}</h2>
    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{selectedMethod === "offline" ? "Pay your school directly, then enter the one-time activation code issued by your principal." : selectedMethod === "online" ? "Continue to your school’s secure online payment gateway." : "Choose one of the payment methods enabled by your school."}</p>
    {(!selectedMethod || selectedMethod === "online") && onlineEnabled ? <button disabled={busy} onClick={() => void pay()} className="btn-primary mt-5 w-full px-4 py-3 text-sm font-bold disabled:opacity-50">{busy ? "Opening secure checkout…" : "Pay school access fee online"}</button> : null}
    {(!selectedMethod || selectedMethod === "offline") && offlineEnabled ? <form onSubmit={(event) => void redeemCode(event)} className="mt-4 rounded-xl border p-3"><label className="block text-xs font-bold">One-time offline activation code<input required value={offlineCode} onChange={(event) => setOfflineCode(event.target.value.toUpperCase())} className="mt-2 w-full rounded-xl border px-3 py-2.5 uppercase tracking-widest dark:bg-slate-900" placeholder="SCH-XXXXXXXXXXXX" /></label><button disabled={busy} className="btn-primary mt-3 w-full px-4 py-3 text-sm font-bold disabled:opacity-50">{busy ? "Checking code…" : "Activate with offline code"}</button></form> : null}
    {selectedMethod && onlineEnabled && offlineEnabled ? <button type="button" onClick={() => setSelectedMethod(selectedMethod === "online" ? "offline" : "online")} className="mt-3 w-full text-xs font-bold text-indigo-700 underline dark:text-cyan-300">{selectedMethod === "online" ? "Use offline code instead" : "Choose online payment instead"}</button> : null}
    {message ? <p role="status" className="mt-3 text-xs text-slate-600 dark:text-slate-300">{message}</p> : null}
    <button onClick={() => router.replace("/dashboard")} className="mt-5 w-full rounded-xl border px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900">← Back to student dashboard</button>
    <button onClick={async () => { await api("/api/auth/logout", { method: "POST" }); router.replace("/school/member-login"); }} className="mt-3 w-full text-xs font-bold text-slate-500 hover:text-indigo-600">Sign out</button>
  </section></div>;
}
