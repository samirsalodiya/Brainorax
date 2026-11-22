"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type MonthlyReportLink = {
  id: string;
  track: string;
  month_key: string;
  month_label: string;
  language: string;
  completed_days: number;
  created_at: string;
  updated_at: string;
};

export function MonthlyPersonalReports({ userId }: { userId: string }) {
  const [reports, setReports] = useState<MonthlyReportLink[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    const response = await fetch("/api/account/monthly-personal-reports", { cache: "no-store" });
    const result = await response.json() as { reports?: MonthlyReportLink[]; error?: string };
    if (!response.ok) throw new Error(result.error || "Could not load your monthly reports.");
    setReports(result.reports || []);
  }, []);

  useEffect(() => {
    let active = true;
    const onFocus = () => { void refresh().catch(() => undefined); };
    void refresh().catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load monthly reports."); }).finally(() => { if (active) setReady(true); });
    const onSaved = (event: Event) => {
      if ((event as CustomEvent<{ userId?: string }>).detail?.userId !== userId) return;
      void refresh().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not refresh monthly reports."));
    };
    window.addEventListener("brainorax:monthly-report-saved", onSaved);
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.removeEventListener("brainorax:monthly-report-saved", onSaved); window.removeEventListener("focus", onFocus); };
  }, [refresh, userId]);

  return <section className="mt-6 rounded-3xl border border-cyan-100 bg-white/85 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">LIFE365 · Personal growth</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">Monthly Personal Development Reports</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Your downloaded monthly progress reports, saved to your account.</p></div>
      <Link href="/weekly-challenge" className="text-xs font-bold text-indigo-700 hover:underline dark:text-cyan-300">Open Weekly Challenge →</Link>
    </div>
    {error ? <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" role="status">{error} <button type="button" onClick={() => { setReady(false); void refresh().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load monthly reports.")).finally(() => setReady(true)); }} className="font-bold underline">Retry</button></div> : null}
    {!ready ? <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading monthly reports…</p> : reports.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {reports.map((report) => <article key={report.id} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/60">
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">{report.month_label}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{report.track === "after_graduate" ? "After Graduate" : report.track === "class_11_12" ? "Class 11–12" : "Class 9–10"} · {report.completed_days}/30 days · {report.language}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Updated {new Date(report.updated_at).toLocaleDateString()}</p></div>
        <Link href={`/monthly-report/${encodeURIComponent(report.id)}`} className="shrink-0 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700">Open / Print PDF</Link>
      </article>)}
    </div> : ready && !error ? <p className="mt-3 rounded-2xl bg-cyan-50/70 p-4 text-sm leading-6 text-slate-600 dark:bg-slate-950/50 dark:text-slate-300">When you create a monthly LIFE365 report from Weekly Challenge, it will be saved here for you to reopen or print again.</p> : null}
  </section>;
}
