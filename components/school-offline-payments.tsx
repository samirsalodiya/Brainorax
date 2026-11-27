"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import { jsPDF } from "jspdf";

type Student = { id: string; name: string; category: string; role: "student" | "teacher" };
type Receipt = { id: string; receiptNumber: string; studentName: string; category: string; amountPaise: number; paymentMethod: string; paymentReference: string; confirmedAt: string };
const paymentMethodLabels: Record<string, string> = { upi: "UPI", cash: "Cash", bank_transfer: "Bank transfer", cheque: "Cheque", other: "Other" };

export function SchoolOfflinePayments({ students }: { students: Student[] }) {
  const [studentId, setStudentId] = useState("");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState(0);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [schoolName, setSchoolName] = useState("");
  const [receiptError, setReceiptError] = useState("");

  const loadReceipts = useCallback(async () => {
    try {
      const result = await api<{ schoolName: string; receipts: Receipt[] }>("/api/school/offline-payment-codes");
      setSchoolName(result.schoolName);
      setReceipts(result.receipts);
      setReceiptError("");
    } catch (cause) {
      setReceiptError(cause instanceof Error ? cause.message : "Could not load confirmed receipts.");
    }
  }, []);

  useEffect(() => { void loadReceipts(); }, [loadReceipts]);

  function downloadReceipt(receipt: Receipt) {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    pdf.setFillColor(30, 41, 99);
    pdf.rect(0, 0, pageWidth, 43, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(19);
    pdf.text(schoolName || "Institution", 18, 20, { maxWidth: pageWidth - 36 });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("OFFICIAL PAYMENT RECEIPT", 18, 31);
    pdf.setTextColor(30, 41, 59);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.text("Skill Test Fees", 18, 61);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Receipt no. ${receipt.receiptNumber}`, 18, 69, { maxWidth: pageWidth - 36 });
    pdf.text(`Confirmed ${new Date(receipt.confirmedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`, 18, 75);
    pdf.setDrawColor(226, 232, 240);
    pdf.line(18, 83, pageWidth - 18, 83);

    const rows: Array<[string, string]> = [
      ["Student name", receipt.studentName],
      ["Category / class", receipt.category],
      ["Fee description", "Skill Test Fees"],
      ["Payment method", paymentMethodLabels[receipt.paymentMethod] || receipt.paymentMethod],
      ["Transaction / receipt reference", receipt.paymentReference],
    ];
    let y = 98;
    for (const [label, value] of rows) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(label, 18, y);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(30, 41, 59);
      const lines = pdf.splitTextToSize(value || "—", pageWidth - 80);
      pdf.text(lines, 82, y);
      y += Math.max(14, lines.length * 5 + 7);
      pdf.setDrawColor(241, 245, 249);
      pdf.line(18, y - 5, pageWidth - 18, y - 5);
    }
    pdf.setFillColor(238, 242, 255);
    pdf.roundedRect(18, y + 2, pageWidth - 36, 25, 3, 3, "F");
    pdf.setTextColor(67, 56, 202);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text("AMOUNT RECEIVED", 24, y + 12);
    pdf.setFontSize(16);
    pdf.text(`INR ${(receipt.amountPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, pageWidth - 24, y + 19, { align: "right" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Payment confirmed by the institution. Please retain this receipt for your records.", 18, 270, { maxWidth: pageWidth - 36 });

    const safe = (value: string) => value.normalize("NFKD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "Student";
    pdf.save(`${safe(receipt.studentName)}_${safe(receipt.category)}_Skill-Test-Fees.pdf`);
  }

  async function issue(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setCode("");
    try {
      const result = await api<{ code: string; amountPaise: number; receiptNumber: string }>("/api/school/offline-payment-codes", { method: "POST", body: JSON.stringify({ studentId, paymentMethod: method, paymentReference: reference, confirmed }) });
      setCode(result.code); setAmount(result.amountPaise); setMessage(`Payment confirmed · Receipt ${result.receiptNumber}. Download it below. Share the one-time access code privately with the student.`); setReference(""); setConfirmed(false); await loadReceipts();
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Could not issue access code."); }
    finally { setBusy(false); }
  }
  const eligible = students.filter((student) => student.role === "student");
  return <form onSubmit={issue} className="mt-5 rounded-2xl border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-950">
    <h2 className="font-extrabold">Students · record offline payment</h2>
    <p className="mt-1 text-xs leading-5 text-slate-500">Verify the receipt first. The generated code is tied to one student, works once, and grants access until the earlier of six months or the school plan expiry.</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      <label className="text-xs font-bold">Student<select required value={studentId} onChange={(event) => setStudentId(event.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900"><option value="">Choose student</option>{eligible.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.category}</option>)}</select></label>
      <label className="text-xs font-bold">Offline payment type<select value={method} onChange={(event) => setMethod(event.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900"><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="cheque">Cheque</option><option value="other">Other</option></select></label>
      <label className="text-xs font-bold md:col-span-2">Actual payment reference (UPI / UTR / cash receipt)<input required minLength={3} maxLength={120} value={reference} onChange={(event) => setReference(event.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900" placeholder="Enter the reference from the real payment receipt" /></label>
    </div>
    <label className="mt-3 flex items-start gap-2 text-xs"><input type="checkbox" required checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /><span>I have personally verified the school’s receipt for the configured student fee.</span></label>
    <button disabled={busy || eligible.length === 0} className="btn-primary mt-3 px-4 py-2.5 text-xs font-bold disabled:opacity-50">{busy ? "Issuing…" : "Confirm receipt & issue student code"}</button>
    {code ? <div className="mt-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/30"><p className="text-xs font-bold">One-time student access code · fee ₹{(amount / 100).toLocaleString("en-IN")}</p><code className="mt-1 block select-all text-lg font-black tracking-widest">{code}</code><button type="button" onClick={() => void navigator.clipboard.writeText(code)} className="mt-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">Copy access code</button><p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200">The student enters this at the school access payment prompt after signing in.</p></div> : null}
    {message ? <p role="status" className="mt-2 text-xs text-slate-600 dark:text-slate-300">{message}</p> : null}
    <section className="mt-5 border-t border-emerald-100 pt-4 dark:border-emerald-900">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-extrabold">Confirmed student receipts</h3><p className="mt-1 text-xs text-slate-500">Download the PDF after confirming a student’s offline payment.</p></div><button type="button" onClick={() => void loadReceipts()} className="rounded-xl border px-3 py-2 text-xs font-bold">Refresh</button></div>
      {receiptError ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{receiptError}</p> : receipts.length ? <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">{receipts.map((receipt) => <li key={receipt.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold">{receipt.studentName} <span className="font-normal text-slate-500">· {receipt.category}</span></p><p className="mt-1 text-xs text-slate-500">{receipt.receiptNumber} · Skill Test Fees · ₹{(receipt.amountPaise / 100).toLocaleString("en-IN")} · {new Date(receipt.confirmedAt).toLocaleDateString("en-IN")}</p></div><button type="button" onClick={() => downloadReceipt(receipt)} className="btn-primary px-3 py-2 text-xs font-bold">Download PDF</button></li>)}</ul> : <p className="mt-3 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800">No offline payments have been confirmed yet.</p>}
    </section>
  </form>;
}
