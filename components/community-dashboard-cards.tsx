"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type Weekly = { weekKey: string; results: Array<{ id: string; week_key: string; score: number; total_questions: number; completed_at: string }> | null };
type Habits = { month: string; entries: Array<{ checkin_date: string; habits: Record<string, boolean> }> };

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
  const checked = habits?.entries.reduce((sum, entry) => sum + Object.values(entry.habits ?? {}).filter(Boolean).length, 0) ?? 0;
  const possible = (habits?.entries.length ?? 0) * 5;

  return <section className="mt-6 grid gap-5 md:grid-cols-2">
    <Link href="/weekly-challenge" className="group rounded-3xl border border-cyan-200 bg-gradient-to-br from-white to-cyan-50 p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl dark:border-cyan-900/60 dark:from-slate-950 dark:to-cyan-950/30 sm:p-6">
      <p className="text-xs font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Sunday Brain Challenge</p>
      <div className="mt-2 flex items-end justify-between gap-3"><div><h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">{latestResult ? `${latestResult.score}/${latestResult.total_questions} · ${latestResult.week_key}` : "20 questions · every Sunday"}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{latestResult ? "Your latest challenge result is saved." : "Try the weekly thinking challenge and save your result here."}</p></div><span className="text-2xl text-cyan-600 transition group-hover:translate-x-1 dark:text-cyan-300">→</span></div>
    </Link>
    <Link href="/dashboard/habits" className="group rounded-3xl border border-violet-200 bg-gradient-to-br from-white to-violet-50 p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl dark:border-violet-900/60 dark:from-slate-950 dark:to-violet-950/30 sm:p-6">
      <p className="text-xs font-black uppercase tracking-widest text-violet-700 dark:text-violet-300">Daily 50 Habit Tracker</p>
      <div className="mt-2 flex items-end justify-between gap-3"><div><h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">{habits ? `${checked}/${possible} habit check-ins this month` : "Your daily habits, your pace"}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Private daily check-ins and a monthly progress reflection.</p></div><span className="text-2xl text-violet-600 transition group-hover:translate-x-1 dark:text-violet-300">→</span></div>
    </Link>
  </section>;
}
