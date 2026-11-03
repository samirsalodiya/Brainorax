"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type Weekly = { weekKey: string; isOpen: boolean; opensAt: string; results: Array<{ id: string; week_key: string; score: number; total_questions: number; completed_at: string }> | null };
type Habits = { month: string; enabled?: boolean; entries: Array<{ checkin_date: string; habits: Record<string, boolean> }> };

export function CommunityDashboardCards() {
  const [weekly, setWeekly] = useState<Weekly | null>(null);
  const [habits, setHabits] = useState<Habits | null>(null);
  useEffect(() => {
    const month = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 7);
    Promise.all([
      api<Weekly>("/api/community/weekly-challenge"),
      api<Habits>(`/api/community/habits?month=${month}`),
    ]).then(([weeklyData, habitData]) => { setWeekly(weeklyData); setHabits(habitData); }).catch(() => {});
  }, []);

  const latestResult = weekly?.results?.[0];
  const challengeDate = weekly?.opensAt ? new Date(weekly.opensAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }) : "Sunday";
  const checked = habits?.entries.reduce((sum, entry) => sum + Object.values(entry.habits ?? {}).filter(Boolean).length, 0) ?? 0;
  const possible = habits?.entries.reduce((sum, entry) => sum + Object.keys(entry.habits ?? {}).length, 0) ?? 0;

  return <section className="mt-6 grid gap-5 md:grid-cols-2">
    <Link href="/weekly-challenge" className="group rounded-3xl border border-cyan-200 bg-gradient-to-br from-white to-cyan-50 p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl dark:border-cyan-900/60 dark:from-slate-950 dark:to-cyan-950/30 sm:p-6">
      <p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Sunday Brain Challenge</p>
      <div className="mt-2 flex items-end justify-between gap-3"><div><h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">{latestResult ? `${latestResult.score}/${latestResult.total_questions} · ${latestResult.week_key}` : weekly?.isOpen ? "Challenge is live · 20 questions" : `Next Sunday · ${challengeDate}`}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{latestResult ? "Your latest challenge result is saved. Open the challenge for your review." : weekly?.isOpen ? "Open the same free challenge here or on the public website. No logout needed." : "The challenge opens Sunday, 9 AM–9 PM IST. Outside that window, see the next session notice."}</p></div><span className="text-2xl text-cyan-600 transition group-hover:translate-x-1 dark:text-cyan-300">→</span></div>
    </Link>
    {habits?.enabled === false ? <div aria-disabled="true" className="rounded-3xl border border-slate-200 bg-slate-100/70 p-5 opacity-70 dark:border-slate-800 dark:bg-slate-900/60 sm:p-6">
      <p className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">30 Habit Tracker · Not enabled</p>
      <div className="mt-2"><h2 className="font-heading text-xl font-black text-slate-700 dark:text-slate-200">Available for learner accounts</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in with a supported learner profile to use your category’s daily habit tracker.</p></div>
    </div> : <Link href="/dashboard/habits" className="group rounded-3xl border border-violet-200 bg-gradient-to-br from-white to-violet-50 p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl dark:border-violet-900/60 dark:from-slate-950 dark:to-violet-950/30 sm:p-6">
      <p className="text-xs font-black uppercase tracking-widest text-violet-700 dark:text-violet-300">30 Habit Tracker</p>
      <div className="mt-2 flex items-end justify-between gap-3"><div><h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">{habits ? `${checked}/${possible} habit check-ins this month` : "Your daily habits, your pace"}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Private daily check-ins and a monthly progress reflection.</p></div><span className="text-2xl text-violet-600 transition group-hover:translate-x-1 dark:text-violet-300">→</span></div>
    </Link>}
  </section>;
}
