"use client";

import { useState } from "react";
import { api } from "@/lib/auth-client";

type Student = { id: string; name: string; category: string; role: "student" | "teacher" };
export function SchoolOfflinePayments({ students }: { students: Student[] }) {
  const [studentId, setStudentId] = useState("");
  const [method, setMethod] = useState("upi");
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState(0);
  async function issue(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setCode("");
    try {
      const result = await api<{ code: string; amountPaise: number }>("/api/school/offline-payment-codes", { method: "POST", body: JSON.stringify({ studentId, paymentMethod: method, paymentReference: reference, confirmed }) });
      setCode(result.code); setAmount(result.amountPaise); setMessage("One-time code issued. Share it privately with this student; it is shown only once."); setReference(""); setConfirmed(false);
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
      <label className="text-xs font-bold md:col-span-2">Receipt / transaction reference<input required minLength={3} maxLength={120} value={reference} onChange={(event) => setReference(event.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900" placeholder="Receipt number or transaction reference" /></label>
    </div>
    <label className="mt-3 flex items-start gap-2 text-xs"><input type="checkbox" required checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /><span>I have personally verified the school’s receipt for the configured student fee.</span></label>
    <button disabled={busy || eligible.length === 0} className="btn-primary mt-3 px-4 py-2.5 text-xs font-bold disabled:opacity-50">{busy ? "Issuing…" : "Confirm receipt & issue student code"}</button>
    {code ? <div className="mt-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/30"><p className="text-xs font-bold">Access code · fee ₹{(amount / 100).toLocaleString("en-IN")}</p><code className="mt-1 block select-all text-lg font-black tracking-widest">{code}</code><button type="button" onClick={() => void navigator.clipboard.writeText(code)} className="mt-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">Copy code</button></div> : null}
    {message ? <p role="status" className="mt-2 text-xs text-slate-600 dark:text-slate-300">{message}</p> : null}
  </form>;
}
