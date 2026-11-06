"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

type Access = { required: boolean; paid?: boolean; amountPaise?: number; keyId?: string | null };
type Checkout = { orderId: string; amount: number; currency: string; keyId: string; name: string };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open(): void };
type RazorpayOptions = { key: string; order_id: string; amount: number; currency: string; name: string; description: string; handler(result: RazorpayResult); modal: { ondismiss?: () => void } };
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => RazorpayInstance } }

export function SchoolStudentAccess({ schoolMember }: { schoolMember: boolean }) {
  const router = useRouter();
  const [access, setAccess] = useState<Access | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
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
      const modal = new window.Razorpay!({ key: checkout.keyId, order_id: checkout.orderId, amount: checkout.amount, currency: checkout.currency, name: checkout.name, description: "School student access", handler: async (result) => {
        try { await api("/api/school/student-access/verify", { method: "POST", body: JSON.stringify(result) }); setAccess({ required: true, paid: true }); setMessage("Payment confirmed. Your school assessment access is active."); }
        catch (e) { setMessage(e instanceof Error ? e.message : "Payment verification is pending. Please retry shortly."); }
        finally { setBusy(false); }
      }, modal: { ondismiss: () => setBusy(false) } });
      modal.open();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not start the school payment."); setBusy(false); }
  }
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"><section role="dialog" aria-modal="true" aria-labelledby="school-access-title" className="w-full max-w-lg rounded-3xl border border-amber-300 bg-white p-6 shadow-2xl dark:border-amber-900 dark:bg-slate-950"><p className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">{"School student access"}</p><h2 id="school-access-title" className="mt-2 text-2xl font-extrabold">Activate access · ₹{((access.amountPaise || 0) / 100).toLocaleString("en-IN")}</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Your school requires its student access fee. Pay securely through your school’s Razorpay account. This fee is separate from Brainorax purchases.</p><button disabled={busy} onClick={() => void pay()} className="btn-primary mt-5 w-full px-4 py-3 text-sm font-bold disabled:opacity-50">{busy ? "Opening secure checkout…" : "Pay school access fee"}</button>{message ? <p role="status" className="mt-3 text-xs text-slate-600 dark:text-slate-300">{message}</p> : null}<button onClick={async () => { await api("/api/auth/logout", { method: "POST" }); router.replace("/school/member-login"); }} className="mt-4 w-full text-xs font-bold text-slate-500 hover:text-indigo-600">Sign out</button></section></div>;
}
