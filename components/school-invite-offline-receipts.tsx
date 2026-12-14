"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/auth-client";
import { jsPDF } from "jspdf";

type Invite = { id: string; role: "student" | "teacher"; default_category: string; payment_method?: string; max_uses: number; used_count: number; expires_at: string; revoked_at: string | null };
type Receipt = { code: string; amountPaise: number; schoolName: string; studentName: string; category: string; paymentMethod: string; paymentReference: string; receiptNumber: string; confirmedAt: string };

const paymentLabels: Record<string, string> = { cash: "Cash", upi: "UPI", bank_transfer: "Bank transfer", cheque: "Cheque", other: "Other" };

export function SchoolInviteOfflineReceipts({ invites }: { invites: Invite[] }) {
  const [currentTime, setCurrentTime] = useState(0);
  useEffect(() => {
    const updateClock = () => setCurrentTime(Date.now());
    updateClock();
    const interval = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(interval);
  }, []);
  const offlineInvites = useMemo(() => invites.filter((invite) => invite.role === "student" && invite.payment_method === "offline" && !invite.revoked_at && new Date(invite.expires_at).getTime() > currentTime), [invites, currentTime]);
  const [inviteId, setInviteId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentReference, setPaymentReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  async function issueReceipt(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setReceipt(null);
    try {
      const result = await api<Receipt>("/api/school/offline-invite-receipts", { method: "POST", body: JSON.stringify({ inviteId, studentName, paymentMethod, paymentReference, confirmed }) });
      setReceipt(result); setStudentName(""); setPaymentReference(""); setConfirmed(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not issue the offline receipt."); }
    finally { setBusy(false); }
  }

  function downloadReceipt(value: Receipt) {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const width = pdf.internal.pageSize.getWidth();
    pdf.setFillColor(30, 41, 99); pdf.rect(0, 0, width, 43, "F");
    pdf.setTextColor(255, 255, 255); pdf.setFont("helvetica", "bold"); pdf.setFontSize(19); pdf.text(value.schoolName || "School Payment Receipt", 18, 20, { maxWidth: width - 36 });
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.text("OFFLINE STUDENT ACCESS", 18, 31);
    pdf.setTextColor(30, 41, 59); pdf.setFont("helvetica", "bold"); pdf.setFontSize(15); pdf.text("Skill Test Fees", 18, 58);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.text(`Receipt no. ${value.receiptNumber}`, 18, 67); pdf.text(`Date: ${new Date(value.confirmedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`, 18, 74);
    pdf.setDrawColor(226, 232, 240); pdf.line(18, 82, width - 18, 82);
    const rows = [["Student name", value.studentName], ["Category / class", value.category], ["Payment method", paymentLabels[value.paymentMethod] || value.paymentMethod], ["Payment reference", value.paymentReference]];
    let y = 96;
    for (const [label, content] of rows) { pdf.setFont("helvetica", "normal"); pdf.setTextColor(100, 116, 139); pdf.text(label, 18, y); pdf.setFont("helvetica", "bold"); pdf.setTextColor(30, 41, 59); pdf.text(content, 80, y, { maxWidth: width - 98 }); y += 14; }
    pdf.setFillColor(238, 242, 255); pdf.roundedRect(18, y + 3, width - 36, 42, 3, 3, "F");
    pdf.setTextColor(67, 56, 202); pdf.setFont("helvetica", "bold"); pdf.setFontSize(10); pdf.text("ONE-TIME STUDENT ACTIVATION CODE", 24, y + 15);
    pdf.setFontSize(18); pdf.text(value.code, 24, y + 31);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(9); pdf.setTextColor(71, 85, 105); pdf.text("Enter this code on the student registration link. It can be used once.", 18, y + 58, { maxWidth: width - 36 });
    pdf.setFontSize(14); pdf.setFont("helvetica", "bold"); pdf.setTextColor(30, 41, 59); pdf.text(`Amount received: ₹${(value.amountPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, 18, y + 78);
    const safeName = value.studentName.normalize("NFKD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "Student";
    pdf.save(`${safeName}_${value.category.replace(/[^a-zA-Z0-9]+/g, "-")}_Skill-Test-Fees.pdf`);
  }

  return <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900 dark:bg-slate-950">
    <h2 className="font-extrabold text-slate-900 dark:text-white">Offline student receipts</h2>
    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Choose an offline student registration link and record the payment. The receipt PDF contains that student&apos;s one-time code for registration.</p>
    {offlineInvites.length ? <form onSubmit={(event) => void issueReceipt(event)} className="mt-4 space-y-3">
      <label className="block text-xs font-bold">Offline student registration link<select required value={inviteId} onChange={(event) => { setInviteId(event.target.value); setReceipt(null); }} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900"><option value="">Choose an offline link and category</option>{offlineInvites.map((invite) => <option key={invite.id} value={invite.id}>{invite.default_category} · {invite.max_uses - invite.used_count} registrations available</option>)}</select></label>
      <label className="block text-xs font-bold">Student name<input required maxLength={100} value={studentName} onChange={(event) => setStudentName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900" placeholder="Name for the receipt" /></label>
      <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-bold">Payment type<select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900"><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank_transfer">Bank transfer</option><option value="cheque">Cheque</option><option value="other">Other</option></select></label><label className="block text-xs font-bold">Receipt / transaction reference<input required minLength={3} maxLength={120} value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900" placeholder="Receipt number or UTR" /></label></div>
      <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300"><input type="checkbox" required checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1" /><span>I have verified that the school received the configured student fee.</span></label>
      <button disabled={busy || !inviteId} className="btn-primary px-4 py-3 text-xs font-bold disabled:opacity-50">{busy ? "Preparing receipt…" : "Confirm payment & prepare receipt"}</button>
    </form> : <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">Create an offline student invitation first; its registration link will appear here.</p>}
    {error ? <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
    {receipt ? <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30"><p className="text-xs font-bold text-emerald-900 dark:text-emerald-100">Receipt ready · {receipt.receiptNumber}</p><p className="mt-1 text-sm font-extrabold tracking-widest text-slate-900 dark:text-white">{receipt.code}</p><p className="mt-1 text-xs text-emerald-900 dark:text-emerald-100">This code is also printed in the PDF. Give that receipt to {receipt.studentName} for registration.</p><button type="button" onClick={() => downloadReceipt(receipt)} className="btn-primary mt-3 px-4 py-2.5 text-xs font-bold">Download receipt PDF</button></div> : null}
  </section>;
}
