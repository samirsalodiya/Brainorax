"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type TeacherBalance = {
  teacherId: string;
  teacherName: string;
  approvedStudents: number;
  pendingAmountPaise: number;
  paidAmountPaise: number;
  pendingStudents: number;
  paidStudents: number;
};
type Settlement = { id: string; teacherId: string; principalName: string; amountPaise: number; paidAt: string };
type FeeSummary = {
  studentAccessMode: "free" | "paid";
  studentFeePaise: number;
  teachers: TeacherBalance[];
  settlements: Settlement[];
};

const inr = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

export function SchoolTeacherFeesPanel({ isPrincipal }: { isPrincipal: boolean }) {
  const [summary, setSummary] = useState<FeeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyTeacherId, setBusyTeacherId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      const result = await api<FeeSummary>("/api/school/teacher-fees", { cache: "no-store" });
      setSummary(result);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load teacher remittance balances.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  async function acceptPayment(teacher: TeacherBalance) {
    if (!isPrincipal || teacher.pendingAmountPaise <= 0) return;
    const amount = inr(teacher.pendingAmountPaise);
    if (!window.confirm(`Confirm that ${teacher.teacherName} deposited ${amount} at the school? This records the pending teacher balance as received.`)) return;
    setBusyTeacherId(teacher.teacherId);
    setError("");
    setMessage("");
    try {
      await api("/api/school/teacher-fees", {
        method: "POST",
        body: JSON.stringify({ teacherId: teacher.teacherId }),
      });
      await refresh();
      setMessage(`${amount} received from ${teacher.teacherName} and marked as settled.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not accept this teacher payment.");
    } finally {
      setBusyTeacherId("");
    }
  }

  const pendingTotal = summary?.teachers.reduce((sum, teacher) => sum + teacher.pendingAmountPaise, 0) || 0;
  const paidTotal = summary?.teachers.reduce((sum, teacher) => sum + teacher.paidAmountPaise, 0) || 0;

  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">Offline teacher remittance</p><h2 className="mt-1 font-extrabold text-slate-900 dark:text-white">Teacher deposits to school</h2><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Each student a teacher allows adds the configured school fee to that teacher&apos;s balance. The principal records it here when the teacher deposits it.</p></div>
      {summary ? <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">Fee per allowed student: {inr(summary.studentFeePaise)}</span> : null}
    </div>
    {summary?.studentAccessMode === "free" ? <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">This school has free student access, so no teacher remittance is due.</p> : null}
    {error ? <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
    {message ? <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{message}</p> : null}
    {loading ? <p className="mt-4 text-xs text-slate-500">Loading teacher balances…</p> : summary?.teachers.length ? <>
      <div className="mt-4 grid gap-2 sm:grid-cols-2"><article className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30"><p className="text-xs font-bold text-amber-800 dark:text-amber-200">Pending deposits</p><p className="mt-1 text-2xl font-extrabold text-amber-950 dark:text-amber-100">{inr(pendingTotal)}</p></article><article className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30"><p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">Accepted by school</p><p className="mt-1 text-2xl font-extrabold text-emerald-950 dark:text-emerald-100">{inr(paidTotal)}</p></article></div>
      <div className="mt-4 space-y-2">{summary.teachers.map((teacher) => <article key={teacher.teacherId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><div><p className="text-sm font-bold text-slate-900 dark:text-slate-100">{teacher.teacherName}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{teacher.pendingStudents} student{teacher.pendingStudents === 1 ? "" : "s"} unpaid · {teacher.paidStudents} settled</p><p className="mt-1 text-xs text-amber-800 dark:text-amber-200">To deposit: <strong>{inr(teacher.pendingAmountPaise)}</strong></p></div><div className="flex items-center gap-2">{teacher.paidAmountPaise > 0 ? <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">Accepted: {inr(teacher.paidAmountPaise)}</span> : null}{isPrincipal && teacher.pendingAmountPaise > 0 ? <button type="button" disabled={Boolean(busyTeacherId)} onClick={() => void acceptPayment(teacher)} className="btn-primary px-3 py-2 text-xs font-bold disabled:cursor-wait disabled:opacity-60">{busyTeacherId === teacher.teacherId ? "Recording…" : "Accept payment"}</button> : teacher.pendingAmountPaise === 0 ? <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">No amount due</span> : <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">Pending school receipt</span>}</div></article>)}</div>
      {summary.settlements.length ? <details className="mt-4 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">Recent accepted deposits ({summary.settlements.length})</summary><div className="mt-3 space-y-2">{summary.settlements.slice(0, 8).map((settlement) => <p key={settlement.id} className="flex flex-wrap justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"><span>{summary.teachers.find((teacher) => teacher.teacherId === settlement.teacherId)?.teacherName || "Teacher"} · accepted by {settlement.principalName}</span><span>{inr(settlement.amountPaise)} · {new Date(settlement.paidAt).toLocaleDateString("en-IN")}</span></p>)}</div></details> : null}
    </> : !loading && summary?.studentAccessMode !== "free" ? <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">No teacher accounts have recorded student approvals yet.</p> : null}
  </section>;
}
