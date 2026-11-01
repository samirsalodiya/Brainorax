"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";

type HabitId = "reading" | "learning" | "movement" | "social_media" | "daily_plan";
type Entry = { checkin_date: string; habits: Record<HabitId, boolean>; updated_at: string };
type HabitsResponse = { month: string; today: string; entries: Entry[] };
const HABITS: Array<{ id: HabitId; en: string; hi: string; hint: string }> = [
  { id: "reading", en: "I spent time reading today", hi: "Aaj maine padhne ke liye waqt nikala", hint: "Choose a reading goal that feels realistic for you." },
  { id: "learning", en: "I practised a skill or learned something", hi: "Aaj maine kisi skill ki practice ki ya kuch naya seekha", hint: "A small practice session counts." },
  { id: "movement", en: "I moved my body or took a refreshing break", hi: "Aaj maine thodi movement ya refreshing break li", hint: "A walk, stretch, sport or rest break is fine." },
  { id: "social_media", en: "I used social media within the limit I chose", hi: "Maine social media apni chuni hui limit ke andar use kiya", hint: "Set a personal limit that fits your day." },
  { id: "daily_plan", en: "I completed one small priority from my plan", hi: "Maine apne plan ka ek chhota zaroori kaam poora kiya", hint: "One useful step is enough." },
];
const currentMonth = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 7);

function previousMonth(month: string, delta: number) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

export default function HabitTrackerPage() {
  const router = useRouter();
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState<HabitsResponse | null>(null);
  const [todayValues, setTodayValues] = useState<Record<HabitId, boolean>>({ reading: false, learning: false, movement: false, social_media: false, daily_plan: false });
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await api<HabitsResponse>(`/api/community/habits?month=${month}`);
      setData(response);
      const entry = response.entries.find((item) => item.checkin_date === response.today);
      if (entry) setTodayValues(entry.habits);
      else setTodayValues({ reading: false, learning: false, movement: false, social_media: false, daily_plan: false });
    } catch (reason) {
      const text = reason instanceof Error ? reason.message : "Could not load your tracker.";
      if (text.toLowerCase().includes("sign in")) router.replace("/login?next=%2Fdashboard%2Fhabits");
      else setError(text);
    } finally { setLoading(false); }
  }, [month, router]);

  useEffect(() => { void load(); }, [load]);

  const metrics = useMemo(() => {
    const entries = data?.entries ?? [];
    const checks = entries.reduce((sum, entry) => sum + HABITS.filter((habit) => entry.habits?.[habit.id]).length, 0);
    const possible = entries.length * HABITS.length;
    const completion = possible ? Math.round((checks / possible) * 100) : 0;
    const currentStreak = (() => {
      const dates = new Set(entries.map((entry) => entry.checkin_date));
      let cursor = new Date(`${data?.today ?? `${month}-01`}T00:00:00Z`);
      if (!dates.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1);
      let count = 0;
      while (dates.has(cursor.toISOString().slice(0, 10))) { count++; cursor.setUTCDate(cursor.getUTCDate() - 1); }
      return count;
    })();
    return { days: entries.length, checks, possible, completion, currentStreak };
  }, [data, month]);

  async function saveToday() {
    if (!data || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await api("/api/community/habits", { method: "PUT", body: JSON.stringify({ date: data.today, habits: todayValues }) });
      setMessage("Today's check-in is saved. You can update it again today.");
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save today's check-in."); }
    finally { setSaving(false); }
  }

  return <AppShell>
    <main className="mx-auto max-w-5xl py-4 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Daily 50 · Your personal habit tracker</p><h1 className="mt-1 font-heading text-3xl font-black text-slate-900 dark:text-white sm:text-4xl">Small steps, your pace</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">Check in each evening. This is a private reflection tool—not a test or a streak you have to maintain.</p></div>
        <div className="flex rounded-full border border-slate-200 p-1 dark:border-slate-700"><button onClick={() => setLanguage("en")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${language === "en" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>English</button><button onClick={() => setLanguage("hi")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${language === "hi" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>Hinglish</button></div>
      </div>

      {error ? <p role="alert" className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
      {loading ? <p className="mt-8 text-center font-bold text-indigo-600">Loading your private tracker…</p> : data ? <>
        <section className="mt-6 rounded-3xl border border-indigo-100 bg-white/85 p-5 shadow-lg dark:border-indigo-900/50 dark:bg-slate-950/75 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-300">Today · {data.today}</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">What did you make time for today?</h2></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300">{Object.values(todayValues).filter(Boolean).length} of 5 checked</span></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {HABITS.map((habit) => <label key={habit.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${todayValues[habit.id] ? "border-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/25" : "border-slate-200 hover:border-indigo-300 dark:border-slate-800"}`}><input type="checkbox" checked={todayValues[habit.id]} onChange={(event) => setTodayValues((value) => ({ ...value, [habit.id]: event.target.checked }))} className="mt-1 h-5 w-5 accent-indigo-600"/><span><span className="block text-sm font-bold text-slate-900 dark:text-white">{language === "en" ? habit.en : habit.hi}</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{habit.hint}</span></span></label>)}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3"><button onClick={() => void saveToday()} disabled={saving} className="rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{saving ? "Saving…" : "Save today’s check-in"}</button>{message ? <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{message}</p> : <p className="text-xs text-slate-500">You can update today’s check-in until the day ends.</p>}</div>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-lg dark:border-slate-800 dark:bg-slate-950/75 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">Monthly reflection</p><h2 className="mt-1 font-heading text-2xl font-black text-slate-900 dark:text-white">Your {new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })} summary</h2></div><div className="flex items-center gap-2"><button aria-label="Previous month" onClick={() => setMonth((value) => previousMonth(value, -1))} className="rounded-full border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">←</button><button aria-label="Next month" disabled={month >= currentMonth()} onClick={() => setMonth((value) => previousMonth(value, 1))} className="rounded-full border border-slate-300 px-3 py-2 font-bold disabled:opacity-40 dark:border-slate-700">→</button></div></div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4"><Metric label="Days checked in" value={metrics.days}/><Metric label="Habit check-ins" value={`${metrics.checks}/${metrics.possible}`}/><Metric label="Monthly completion" value={`${metrics.completion}%`}/><Metric label="Current run" value={`${metrics.currentStreak} days`}/></div>
          <p className="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-100">This summary reflects only the days you checked in. A missed day is simply unrecorded; it does not undo the steps you did take.</p>
          <h3 className="mt-6 font-heading text-lg font-black text-slate-900 dark:text-white">Recorded days</h3>
          {data.entries.length ? <div className="mt-3 space-y-2">{[...data.entries].reverse().map((entry) => <div key={entry.checkin_date} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"><time className="text-sm font-bold text-slate-800 dark:text-slate-100">{entry.checkin_date}</time><span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{HABITS.filter((habit) => entry.habits?.[habit.id]).length} of 5 habits checked</span></div>)}</div> : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">No check-ins recorded for this month yet. You can begin with one small step today.</p>}
        </section>
      </> : null}
    </main>
  </AppShell>;
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><p className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p><p className="mt-2 font-heading text-2xl font-black text-indigo-700 dark:text-cyan-300">{value}</p></div>;
}
