"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { api } from "@/lib/auth-client";
import { habitTrackForProfile } from "@/lib/habit-tracker";
import { practiceTrackFor } from "@/lib/weekly-practice";
import type { User } from "@/lib/types";
import type { PracticeStatus } from "@/lib/weekly-practice";

type Entry = { status: PracticeStatus; reflection: string; updatedAt: string };
type PracticeTrack = "class_9_10" | "class_11_12" | "after_graduate";
type Data = { today: string; weekKey: string; weekEnd: string; dayIndex: number; topic: string; track: PracticeTrack | null; enabled: boolean; content: { trackLabel: string; topic: string; scenario: string; task: string; prompts: string[]; learning: string } | null; entries: Record<string, Entry>; user?: { name: string; role: string } | null };
const life365CourseUrl = "/life365/Brainorax_January_16H_Unlock.html";
const afterGraduateCourseUrl = "/life365/Brainorax_After_Graduation_January_Same_Design.html";
const staffLife365CourseUrl = "/life365/LIFE365_30_Day_Challenge_FINAL_ALIGNED_STORIES.html";
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const statusCopy: Record<PracticeStatus, string> = { done: "Yes, I tried it", partly: "I tried part of it", not_yet: "Not today" };
const tracks: Array<{ id: PracticeTrack; label: string; description: string }> = [
  { id: "class_9_10", label: "Class 9–10", description: "School life, friendships, and early choices" },
  { id: "class_11_12", label: "Class 11–12", description: "Study plans, subject choices, and exams" },
  { id: "after_graduate", label: "After Graduate", description: "Further study, job search, and early work" },
];

export default function WeeklyChallengePage({ initialUser }: { initialUser?: User | null } = {}) {
  const [data, setData] = useState<Data | null>(null);
  const [status, setStatus] = useState<PracticeStatus>("done");
  const [reflection, setReflection] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [requestedTrack, setRequestedTrack] = useState<PracticeTrack | null>(null);
  const [courseFrameHeight, setCourseFrameHeight] = useState(0);
  const courseFrameHost = useRef<HTMLDivElement>(null);
  const staffLife365Course = data?.user?.role === "school" || data?.user?.role === "teacher";
  const useLife365Course = staffLife365Course || (data?.user?.role === "student" && (data.track === "class_9_10" || data.track === "class_11_12" || data.track === "after_graduate"));
  const activeCourseUrl = staffLife365Course
    ? staffLife365CourseUrl
    : `${data?.track === "after_graduate" ? afterGraduateCourseUrl : life365CourseUrl}?track=${encodeURIComponent(data?.track || "class_9_10")}`;
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      let initialTrack: PracticeTrack | null = null;
      try {
        const fromUrl = new URLSearchParams(window.location.search).get("track");
        const fromStorage = window.localStorage.getItem("brainorax_weekly_practice_track");
        const profileTrack = initialUser?.role === "student"
          ? practiceTrackFor(habitTrackForProfile(initialUser.classGrade, initialUser.role))
          : null;
        const candidate = profileTrack ?? fromUrl ?? fromStorage;
        if (tracks.some((item) => item.id === candidate)) initialTrack = candidate as PracticeTrack;
      } catch {}
      setRequestedTrack(initialTrack);
      const result = await api<Data>(`/api/community/weekly-challenge/practice${initialTrack ? `?track=${initialTrack}` : ""}`);
      setData(result);
      if (result.track) setRequestedTrack(result.track);
      const saved = result.entries[result.today];
      if (saved) { setStatus(saved.status); setReflection(saved.reflection); }
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load this week's practice."); }
    finally { setLoading(false); }
  }, [initialUser]);
  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!useLife365Course || !courseFrameHost.current) return;
    const host = courseFrameHost.current;
    const updateHeight = () => {
      const height = Math.round(host.getBoundingClientRect().height);
      if (height > 0) setCourseFrameHeight(height);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(host);
    window.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [useLife365Course]);

  async function save() {
    if (!data?.enabled || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await api<Data>("/api/community/weekly-challenge/practice", { method: "POST", body: JSON.stringify({ date: data.today, status, reflection, track: data.track }) });
      setData(result); setMessage("Aaj ka practice check-in save ho gaya.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save your check-in."); }
    finally { setSaving(false); }
  }

  async function chooseTrack(track: PracticeTrack) {
    setRequestedTrack(track); setLoading(true); setError(""); setMessage("");
    try {
      window.localStorage.setItem("brainorax_weekly_practice_track", track);
      const result = await api<Data>(`/api/community/weekly-challenge/practice?track=${track}`);
      setData(result);
      const saved = result.entries[result.today];
      setStatus(saved?.status ?? "done"); setReflection(saved?.reflection ?? "");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not open this category's plan."); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="p-10 text-center font-bold text-indigo-600">Loading your weekly practice…</div>;
  if (useLife365Course && data?.user) return <AppShell name={data.user.name} role={data.user.role} fullHeight>
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      <div ref={courseFrameHost} className="min-h-0 w-full flex-1 overflow-hidden">
        <iframe
          title={staffLife365Course ? "LIFE365 · School and partner professional development challenge" : data.track === "after_graduate" ? "Brainorax LIFE365 · January after-graduation course" : "Brainorax LIFE365 · January personality development course"}
          src={activeCourseUrl}
          className="block w-full min-h-0 border-0 bg-white"
          style={{ height: courseFrameHeight > 0 ? `${courseFrameHeight}px` : "calc(100dvh - 3.5rem)" }}
        />
      </div>
    </div>
  </AppShell>;
  const content = <main className="mx-auto max-w-4xl px-3 py-5 sm:px-5 sm:py-9">
    <section className="overflow-hidden rounded-[2rem] border border-indigo-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
      <div className="bg-gradient-to-r from-indigo-800 via-violet-700 to-cyan-700 px-5 py-7 text-white sm:px-8 sm:py-9">
        <p className="text-xs font-black uppercase tracking-[.18em] text-cyan-100">Weekly Challenge · {data?.content?.trackLabel ?? "Personal practice"}</p>
        <h1 className="mt-2 font-heading text-3xl font-black sm:text-4xl">{data?.topic ?? "A weekly practice plan"}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90">{data?.content?.learning ?? "A short, practical reflection for your week."}</p>
        {data ? <p className="mt-4 text-xs font-bold text-white/80">Sunday {data.weekKey} – Saturday {data.weekEnd} · Day {data.dayIndex + 1} of 7</p> : null}
      </div>
      {!data?.enabled ? <div className="p-6 sm:p-8"><p className="font-heading text-xl font-black text-slate-900 dark:text-white">Choose the learner category for this practice plan</p><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">The weekly activity stays open every day. Choose a category to load its examples and tasks.</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{tracks.map((item) => <button key={item.id} type="button" onClick={() => void chooseTrack(item.id)} className={`rounded-2xl border p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 ${requestedTrack === item.id ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-200 dark:border-slate-700"}`}><span className="block font-extrabold text-slate-900 dark:text-white">{item.label}</span><span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">{item.description}</span></button>)}</div>{!data?.user ? <Link className="mt-5 inline-flex rounded-full border border-indigo-300 px-5 py-2.5 text-sm font-bold text-indigo-700 dark:text-cyan-300" href="/login?next=%2Fweekly-challenge">Sign in to save private check-ins</Link> : null}</div> : <div className="space-y-5 p-5 sm:p-8">
        {data.user && (data.user.role === "school" || data.user.role === "teacher") ? <label className="flex flex-wrap items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-200">Practice category<select value={data.track ?? ""} onChange={(event) => { const value = event.target.value; if (tracks.some((item) => item.id === value)) void chooseTrack(value as PracticeTrack); }} className="rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">{tracks.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label> : null}
        <article className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 dark:border-indigo-900 dark:bg-indigo-950/30"><p className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-cyan-300">A short story to think about</p><p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-200">{data.content?.scenario}</p></article>
        <article className="rounded-2xl border border-cyan-100 bg-cyan-50/70 p-5 dark:border-cyan-900 dark:bg-cyan-950/25"><p className="text-xs font-black uppercase tracking-wider text-cyan-800 dark:text-cyan-300">{days[data.dayIndex]} · Today’s small task</p><p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-200">{data.content?.task}</p></article>
        <section className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800"><h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">Your private check-in</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{data.content?.prompts[0]}</p><div className="mt-3 grid gap-2 sm:grid-cols-3">{(Object.keys(statusCopy) as PracticeStatus[]).map((value) => <button key={value} type="button" onClick={() => setStatus(value)} aria-pressed={status === value} className={`rounded-xl border px-3 py-3 text-sm font-bold ${status === value ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200"}`}>{statusCopy[value]}</button>)}</div><label htmlFor="weekly-reflection" className="mt-5 block text-sm font-bold text-slate-700 dark:text-slate-200">{data.content?.prompts[1]} <span className="font-normal text-slate-500">(optional)</span></label><textarea id="weekly-reflection" maxLength={300} value={reflection} onChange={(event) => setReflection(event.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="A short note for yourself…" /><p className="mt-1 text-right text-xs text-slate-500">{reflection.length}/300</p><button type="button" disabled={saving} onClick={() => void save()} className="mt-3 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-600 px-6 py-3 text-sm font-extrabold text-white disabled:opacity-50">{saving ? "Saving…" : data.entries[data.today] ? "Update today’s check-in" : "Save today’s check-in"}</button>{message ? <p role="status" className="mt-3 text-sm font-bold text-emerald-700 dark:text-emerald-300">{message}</p> : null}</section>
        <WeeklyReport data={data} />
      </div>}
      {error ? <p role="alert" className="mx-5 mb-5 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200 sm:mx-8">{error}</p> : null}
    </section>
  </main>;

  return data?.user ? <AppShell name={data.user.name} role={data.user.role}>{content}</AppShell> : <><SiteNav /><div className="flex-1">{content}</div><SiteFooter /></>;
}

function WeeklyReport({ data }: { data: Data }) {
  const recorded = Object.values(data.entries);
  const tried = recorded.filter((entry) => entry.status === "done").length;
  const partial = recorded.filter((entry) => entry.status === "partly").length;
  const reflections = recorded.filter((entry) => entry.reflection.trim());
  return <section className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">Your weekly reflection</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">Progress across 7 days</h2></div><span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-black text-violet-800 dark:bg-violet-950 dark:text-violet-200">{recorded.length}/7 days recorded</span></div>
    <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/30"><p className="text-xl font-black text-emerald-700 dark:text-emerald-300">{tried}</p><p className="text-xs text-slate-600 dark:text-slate-300">Tried</p></div><div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/30"><p className="text-xl font-black text-amber-700 dark:text-amber-300">{partial}</p><p className="text-xs text-slate-600 dark:text-slate-300">Partly tried</p></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><p className="text-xl font-black text-slate-700 dark:text-slate-200">{reflections.length}</p><p className="text-xs text-slate-600 dark:text-slate-300">Notes saved</p></div></div>
    <div className="mt-4 grid grid-cols-7 gap-2">{days.map((day, index) => { const date = new Date(`${data.weekKey}T00:00:00Z`); date.setUTCDate(date.getUTCDate() + index); const key = date.toISOString().slice(0, 10); const entry = data.entries[key]; return <div key={key} className={`rounded-xl p-2 text-center ${entry ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-slate-50 dark:bg-slate-900"}`}><p className="text-[10px] font-bold text-slate-500">{day.slice(0, 3)}</p><p className="mt-1 text-lg">{entry ? (entry.status === "done" ? "✓" : entry.status === "partly" ? "◐" : "·") : "—"}</p></div>; })}</div>
    {reflections.length ? <div className="mt-4 space-y-2">{days.map((day, index) => { const date = new Date(`${data.weekKey}T00:00:00Z`); date.setUTCDate(date.getUTCDate() + index); const key = date.toISOString().slice(0, 10); const entry = data.entries[key]; return entry?.reflection ? <article key={key} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="text-xs font-black text-indigo-700 dark:text-cyan-300">{day}</p><p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{entry.reflection}</p></article> : null; })}</div> : null}
    <p className="mt-4 text-xs leading-relaxed text-slate-500">This is a private self-report, not a score, streak, or judgement. Missed days are not treated as failure. A new topic starts each Sunday.</p>
  </section>;
}
