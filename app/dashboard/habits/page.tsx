"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { HABIT_IDS, HABIT_TRACKS } from "@/lib/habit-tracker";
import type { HabitId, HabitTrack } from "@/lib/habit-tracker";
import type { GrowthTaskStatus } from "@/lib/daily-growth-tasks";
import { jsPDF } from "jspdf";

type Entry = { checkin_date: string; habits: Partial<Record<HabitId, boolean>>; updated_at: string };
type HabitsResponse = { month: string; today: string; enabled: boolean; track: HabitTrack | null; entries: Entry[] };
type GrowthResponse = { enabled: boolean; date?: string; task?: { id: string; en: string; hi: string; reflectionEn: string; reflectionHi: string } | null; entry?: { status: GrowthTaskStatus; reflection: string } | null };
const emptyHabits = (): Record<HabitId, boolean> => Object.fromEntries(HABIT_IDS.map((id) => [id, false])) as Record<HabitId, boolean>;
const currentMonth = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 7);
const EDIT_LOCK_MS = 12 * 60 * 60 * 1000;

function previousMonth(month: string, delta: number) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

export default function HabitTrackerPage() {
  const router = useRouter();
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState<HabitsResponse | null>(null);
  const [todayValues, setTodayValues] = useState<Record<HabitId, boolean>>(emptyHabits);
  const [savedTodayValues, setSavedTodayValues] = useState<Record<HabitId, boolean> | null>(null);
  const [savedUpdatedAt, setSavedUpdatedAt] = useState<string | null>(null);
  const [clockNow, setClockNow] = useState(0);
  const [editing, setEditing] = useState(true);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [growth, setGrowth] = useState<GrowthResponse | null>(null);
  const [growthStatus, setGrowthStatus] = useState<GrowthTaskStatus | "">("");
  const [growthReflection, setGrowthReflection] = useState("");
  const [growthSaving, setGrowthSaving] = useState(false);
  const [growthMessage, setGrowthMessage] = useState("");
  const [growthError, setGrowthError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await api<HabitsResponse>(`/api/community/habits?month=${month}`);
      setData(response);
      try {
        const growthResponse = await api<GrowthResponse>("/api/community/growth-task");
        setGrowth(growthResponse);
        setGrowthStatus(growthResponse.entry?.status ?? "");
        setGrowthReflection(growthResponse.entry?.reflection ?? "");
        setGrowthError("");
      } catch (reason) {
        setGrowthError(reason instanceof Error ? reason.message : "Could not load today’s growth task.");
      }
      const entry = response.entries.find((item) => item.checkin_date === response.today);
      const savedValues = entry ? { ...emptyHabits(), ...entry.habits } : null;
      setSavedTodayValues(savedValues);
      setSavedUpdatedAt(entry?.updated_at ?? null);
      setTodayValues(emptyHabits());
      setEditing(!savedValues);
    } catch (reason) {
      const text = reason instanceof Error ? reason.message : "Could not load your tracker.";
      if (text.toLowerCase().includes("sign in")) router.replace("/login?next=%2Fdashboard%2Fhabits");
      else setError(text);
    } finally { setLoading(false); }
  }, [month, router]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    setClockNow(Date.now());
    const timer = window.setInterval(() => setClockNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const metrics = useMemo(() => {
    const entries = data?.entries ?? [];
    const checks = entries.reduce((sum, entry) => sum + HABIT_IDS.filter((id) => entry.habits?.[id] === true).length, 0);
    // Older saved rows had five fields. Count only fields present in each row so legacy history stays accurate.
    const possible = entries.reduce((sum, entry) => sum + HABIT_IDS.filter((id) => typeof entry.habits?.[id] === "boolean").length, 0);
    const sectionsEngaged = data?.track ? HABIT_TRACKS[data.track].sections.filter((section) => section.habits.some((habit) => entries.some((entry) => entry.habits?.[habit.id]))).length : 0;
    return { days: entries.length, checks, possible, completion: possible ? Math.round((checks / possible) * 100) : 0, sectionsEngaged };
  }, [data]);

  async function saveToday() {
    if (!data?.enabled || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await api("/api/community/habits", { method: "PUT", body: JSON.stringify({ date: data.today, habits: todayValues }) });
      setMessage(language === "en" ? "Today's check-in is saved. You can edit it again today." : "Aaj ka check-in save ho gaya. Aap aaj ise phir edit kar sakte hain.");
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save today's check-in."); }
    finally { setSaving(false); }
  }

  async function saveGrowthTask() {
    if (!growth?.date || !growth.task || !growthStatus || growthSaving) return;
    setGrowthSaving(true); setGrowthError(""); setGrowthMessage("");
    try {
      await api("/api/community/growth-task", { method: "PUT", body: JSON.stringify({ date: growth.date, taskId: growth.task.id, status: growthStatus, reflection: growthReflection }) });
      setGrowthMessage(language === "en" ? "Your reflection is saved for today." : "Aaj ka reflection save ho gaya.");
      setGrowth((current) => current ? { ...current, entry: { status: growthStatus, reflection: growthReflection } } : current);
    } catch (reason) { setGrowthError(reason instanceof Error ? reason.message : "Could not save today’s task."); }
    finally { setGrowthSaving(false); }
  }

  function downloadMonthlyPdf() {
    if (!data?.track || !data.entries.length) return;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 15;
    const contentWidth = pageWidth - margin * 2;
    const monthName = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
    const stageName = HABIT_TRACKS[data.track].label;
    const copyEnglish = language === "en";
    const checkedTotal = metrics.checks;
    const possibleTotal = metrics.possible;

    pdf.setFillColor(28, 31, 75);
    pdf.roundedRect(margin, 14, contentWidth, 31, 4, 4, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("Brainorax", margin + 6, 24);
    pdf.setFontSize(12);
    pdf.text(copyEnglish ? "Monthly Habit Reflection" : "Monthly Habit Reflection · Hinglish", margin + 6, 33);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text(`${stageName}  ·  ${monthName}`, margin + 6, 40);

    pdf.setTextColor(30, 41, 59);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text(copyEnglish ? "Your month at a glance" : "Aapka mahina ek nazar mein", margin, 56);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(`${copyEnglish ? "Days with a saved check-in" : "Saved check-in wale din"}: ${metrics.days}`, margin, 64);
    pdf.text(`${copyEnglish ? "Habits checked" : "Checked habits"}: ${checkedTotal} / ${possibleTotal}`, margin, 71);
    pdf.text(`${copyEnglish ? "Recorded completion" : "Recorded completion"}: ${metrics.completion}%`, margin, 78);

    const daysInMonth = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
    const entriesByDate = new Map(data.entries.map((entry) => [entry.checkin_date, entry]));
    const chartTop = 88;
    const chartHeight = 38;
    const chartBottom = chartTop + chartHeight;
    const slot = contentWidth / daysInMonth;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text(copyEnglish ? "Daily check-in graph · share of available habits checked" : "Daily check-in graph · available habits mein se kitni checked", margin, 85);
    pdf.setDrawColor(203, 213, 225);
    pdf.line(margin, chartBottom, margin + contentWidth, chartBottom);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = `${month}-${String(day).padStart(2, "0")}`;
      const entry = entriesByDate.get(date);
      const available = entry ? HABIT_IDS.filter((id) => typeof entry.habits?.[id] === "boolean").length : 0;
      const value = entry ? HABIT_IDS.filter((id) => entry.habits?.[id] === true).length : 0;
      const barHeight = available ? (value / available) * chartHeight : 0;
      if (entry && value > 0) {
        const x = margin + (day - 1) * slot + Math.max(0.25, slot * 0.14);
        pdf.setFillColor(79, 70, 229);
        pdf.roundedRect(x, chartBottom - barHeight, Math.max(0.8, slot * 0.72), barHeight, 0.4, 0.4, "F");
      }
      if (day === 1 || day % 5 === 0 || day === daysInMonth) {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7);
        pdf.setTextColor(100, 116, 139);
        pdf.text(String(day), margin + (day - 0.5) * slot, chartBottom + 4, { align: "center" });
      }
    }

    let y = 141;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(30, 41, 59);
    pdf.text(copyEnglish ? "Six areas of your routine" : "Aapki routine ke chhe areas", margin, y);
    y += 9;
    const sections = HABIT_TRACKS[data.track].sections;
    for (const section of sections) {
      let checked = 0;
      let available = 0;
      for (const entry of data.entries) for (const habit of section.habits) {
        if (typeof entry.habits?.[habit.id] === "boolean") {
          available += 1;
          if (entry.habits[habit.id]) checked += 1;
        }
      }
      const title = copyEnglish ? section.en : section.hi;
      const label = available ? `${checked}/${available}` : (copyEnglish ? "No entries" : "No entries");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(51, 65, 85);
      pdf.text(title, margin, y);
      pdf.text(label, margin + contentWidth, y, { align: "right" });
      const ratio = available ? checked / available : 0;
      pdf.setFillColor(226, 232, 240);
      pdf.roundedRect(margin, y + 2, contentWidth, 3, 1.2, 1.2, "F");
      if (ratio > 0) {
        pdf.setFillColor(6, 182, 212);
        pdf.roundedRect(margin, y + 2, contentWidth * ratio, 3, 1.2, 1.2, "F");
      }
      y += 13;
    }

    y += 1;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(30, 41, 59);
    pdf.text(copyEnglish ? "A small reflection for next month" : "Agle mahine ke liye chhota reflection", margin, y);
    y += 7;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(71, 85, 105);
    const prompts = copyEnglish
      ? ["One routine I want to carry forward:", "One area I want to make time for:", "One small next step:"]
      : ["Ek routine jise main aage continue karna chahta/chahti hoon:", "Ek area jiske liye main waqt nikalunga/nikalungi:", "Mera ek chhota next step:"];
    for (const prompt of prompts) {
      pdf.text(prompt, margin, y);
      pdf.setDrawColor(203, 213, 225);
      pdf.line(margin, y + 4, margin + contentWidth, y + 4);
      y += 10;
    }
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    const note = copyEnglish
      ? "Personal reflection only—not a test, diagnosis, or measure of your worth. Unrecorded days do not cancel the steps you took."
      : "Yeh personal reflection hai—test, diagnosis ya aapki value ka measure nahi. Record na hue din aapke kiye steps ko kam nahi karte.";
    pdf.text(pdf.splitTextToSize(note, contentWidth), margin, 281);
    pdf.save(`Brainorax-Habit-Reflection-${month}.pdf`);
  }

  const copy = language === "en";
  const track = data?.track;
  const sections = track ? HABIT_TRACKS[track].sections : [];
  const canEditToday = data?.month === currentMonth();
  const editAvailableAt = savedUpdatedAt ? Date.parse(savedUpdatedAt) + EDIT_LOCK_MS : 0;
  const lockRemainingMs = savedUpdatedAt && Number.isFinite(editAvailableAt) ? (clockNow ? Math.max(0, editAvailableAt - clockNow) : EDIT_LOCK_MS) : 0;
  const lockHours = Math.floor(lockRemainingMs / 3_600_000);
  const lockMinutes = Math.ceil((lockRemainingMs % 3_600_000) / 60_000);
  const visibleCheckedCount = Object.values(editing ? todayValues : savedTodayValues ?? emptyHabits()).filter(Boolean).length;

  return <AppShell>
    <main className="mx-auto max-w-5xl px-3 py-4 sm:px-5 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">{copy ? "Daily Habits · Personal tracker" : "Daily Habits · Aapka personal tracker"}</p><h1 className="mt-1 font-heading text-3xl font-black text-slate-900 dark:text-white sm:text-4xl">{copy ? "Small steps, your pace" : "Chhote steps, aapki pace"}</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{copy ? "Six areas, five habits each. Check in privately—this is a reflection tool, not a test or a streak to maintain." : "Chhe areas, har ek mein paanch habits. Apna private check-in karein—yeh reflection tool hai, test ya streak nahi."}</p></div>
        <div className="flex rounded-full border border-slate-200 p-1 dark:border-slate-700"><button onClick={() => setLanguage("en")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${copy ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>English</button><button onClick={() => setLanguage("hi")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${!copy ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>Hinglish</button></div>
      </div>

      {error ? <p role="alert" className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
      {data?.enabled && growth?.enabled && growth.task ? <section className="mt-6 rounded-3xl border border-cyan-200 bg-gradient-to-br from-white via-cyan-50/70 to-indigo-50/70 p-4 shadow-lg dark:border-cyan-900/60 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/50 sm:p-7">
        <p className="text-xs font-black uppercase tracking-[.16em] text-cyan-700 dark:text-cyan-300">{copy ? `7-day growth cycle · ${growth.date}` : `7 din ka growth cycle · ${growth.date}`}</p>
        <h2 className="mt-1 font-heading text-2xl font-black text-slate-900 dark:text-white">Today’s Growth Task</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{copy ? "One small, stage-appropriate activity for today. It is separate from your habit checkboxes; choose what honestly fits your day." : "Aaj ke liye ek chhoti, aapki stage ke mutabik activity. Yeh habit checkboxes se alag hai—apne din ke hisaab se sachcha option chuniye."}</p>
        <div className="mt-4 rounded-2xl border border-cyan-100 bg-white/90 p-4 dark:border-slate-700 dark:bg-slate-900/80 sm:p-5"><p className="font-heading text-lg font-bold leading-relaxed text-slate-900 dark:text-white">{copy ? growth.task.en : growth.task.hi}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">{([
            ["done", copy ? "Done" : "Kar liya"], ["partial", copy ? "Partly done" : "Thoda kiya"], ["not_today", copy ? "Not today" : "Aaj nahi"],
          ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={growthStatus === value} onClick={() => { setGrowthStatus(value); setGrowthMessage(""); }} className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-bold transition ${growthStatus === value ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"}`}>{label}</button>)}</div>
          <label className="mt-4 block text-xs font-bold text-slate-600 dark:text-slate-300">{copy ? growth.task.reflectionEn : growth.task.reflectionHi}<textarea maxLength={300} value={growthReflection} onChange={(event) => setGrowthReflection(event.target.value)} placeholder={copy ? "Optional · up to 300 characters" : "Optional · 300 characters tak"} className="mt-2 min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal text-slate-900 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></label>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center"><button type="button" onClick={() => void saveGrowthTask()} disabled={!growthStatus || growthSaving} className="min-h-11 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">{growthSaving ? (copy ? "Saving…" : "Save ho raha hai…") : (growth.entry ? (copy ? "Update today’s reflection" : "Aaj ka reflection update karein") : (copy ? "Save today’s reflection" : "Aaj ka reflection save karein"))}</button>{growthMessage ? <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{growthMessage}</p> : null}</div>
          {growthError ? <p role="alert" className="mt-3 text-sm font-semibold text-rose-700 dark:text-rose-300">{growthError}</p> : null}
        </div>
      </section> : null}
      {loading ? <p className="mt-8 text-center font-bold text-indigo-600">{copy ? "Loading your private tracker…" : "Aapka private tracker load ho raha hai…"}</p> : data && !data.enabled ? <section className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-6 shadow-lg dark:border-amber-900 dark:bg-amber-950/30 sm:p-8"><p className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-200">{copy ? "Not enabled for this category yet" : "Yeh category abhi active nahi hai"}</p><h2 className="mt-2 font-heading text-2xl font-black text-slate-900 dark:text-white">{copy ? "Habit Tracker is currently for three learner stages" : "Habit Tracker abhi teen learner stages ke liye hai"}</h2><p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{copy ? "Available now for Class 9–10, Class 11–12, and After Graduate accounts. Other categories are paused for now and can be enabled when their habit set is ready." : "Abhi Class 9–10, Class 11–12 aur After Graduate accounts ke liye available hai. Baaki categories filhaal paused hain; unke habit sets ready hone par active kiye ja sakte hain."}</p></section> : data ? <>
        <section className="mt-6 rounded-3xl border border-indigo-100 bg-white/85 p-4 shadow-lg dark:border-indigo-900/50 dark:bg-slate-950/75 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-300">{copy ? `${HABIT_TRACKS[track!].label} · Today · ${data.today}` : `${HABIT_TRACKS[track!].label} · Aaj · ${data.today}`}</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">{copy ? "What did you make time for today?" : "Aaj aapne kin cheezon ke liye waqt nikala?"}</h2></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300">{visibleCheckedCount} / 30 {copy ? (editing ? "checked" : "saved") : (editing ? "tick kiye" : "save kiye")}</span></div>
          {!canEditToday ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">{copy ? "You are viewing a past month. Return to the current month to edit today's check-in." : "Aap pichhla mahina dekh rahe hain. Aaj ka check-in edit karne ke liye current month par aayein."}</p> : null}
          {!editing && canEditToday ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/25"><div><p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">{copy ? "Today's check-in is saved. The boxes are clear." : "Aaj ka check-in save ho gaya. Boxes clear hain."}</p>{lockRemainingMs > 0 ? <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">{copy ? `You can edit it in ${lockHours}h ${lockMinutes}m.` : `${lockHours}h ${lockMinutes}m baad aap ise edit kar sakte hain.`}</p> : <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">{copy ? "Your 12-hour edit window is open." : "Aapka 12-hour edit window khul gaya hai."}</p>}</div>{lockRemainingMs === 0 ? <button onClick={() => { setTodayValues(savedTodayValues ?? emptyHabits()); setEditing(true); setMessage(""); }} className="min-h-10 rounded-full border border-emerald-300 px-4 py-2 text-xs font-extrabold text-emerald-800 dark:border-emerald-800 dark:text-emerald-200">{copy ? "Edit today's check-in" : "Aaj ka check-in edit karein"}</button> : null}</div> : null}
          <div className="mt-4 space-y-3">
            {sections.map((section, index) => {
              const checked = section.habits.filter((habit) => todayValues[habit.id]).length;
              return <details key={section.id} open={index === 0} className="group rounded-2xl border border-slate-200 bg-white/70 open:border-indigo-200 dark:border-slate-800 dark:bg-slate-900/50 dark:open:border-indigo-800">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden"><span><span className="block font-heading text-base font-black text-slate-900 dark:text-white">{index + 1}. {copy ? section.en : section.hi}</span><span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{copy ? section.descriptionEn : section.descriptionHi}</span></span><span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300">{checked}/5</span></summary>
                <div className="grid gap-2 border-t border-slate-100 p-3 dark:border-slate-800 sm:grid-cols-2 sm:p-4">
                  {section.habits.map((habit) => <label key={habit.id} className={`flex min-h-14 items-start gap-3 rounded-xl border p-3 transition ${editing && canEditToday ? "cursor-pointer" : "cursor-default opacity-75"} ${todayValues[habit.id] ? "border-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/25" : "border-slate-200 dark:border-slate-800"}`}><input type="checkbox" checked={todayValues[habit.id]} disabled={!editing || !canEditToday} onChange={(event) => { setMessage(""); setTodayValues((value) => ({ ...value, [habit.id]: event.target.checked })); }} className="mt-0.5 h-5 w-5 shrink-0 accent-indigo-600"/><span className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-white">{copy ? habit.en : habit.hi}</span></label>)}
                </div>
              </details>;
            })}
          </div>
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center">{editing && canEditToday ? <button onClick={() => void saveToday()} disabled={saving} className="min-h-11 w-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60 sm:w-auto">{saving ? (copy ? "Saving…" : "Save ho raha hai…") : (copy ? "Save today’s check-in" : "Aaj ka check-in save karein")}</button> : null}{message ? <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{message}</p> : editing && canEditToday ? <p className="text-xs text-slate-500">{copy ? "You can update today's check-in until the day ends." : "Aaj ka check-in din khatam hone tak update kar sakte hain."}</p> : null}</div>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white/85 p-4 shadow-lg dark:border-slate-800 dark:bg-slate-950/75 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">{copy ? "Monthly reflection" : "Monthly reflection"}</p><h2 className="mt-1 font-heading text-2xl font-black text-slate-900 dark:text-white">{copy ? `Your ${new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })} summary` : `${new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })} ka summary`}</h2></div><div className="flex flex-wrap items-center gap-2"><button onClick={downloadMonthlyPdf} disabled={!data.entries.length} className="min-h-10 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45">{copy ? "Download monthly PDF" : "Monthly PDF download karein"}</button><button aria-label={copy ? "Previous month" : "Pichhla mahina"} onClick={() => setMonth((value) => previousMonth(value, -1))} className="h-10 w-10 rounded-full border border-slate-300 font-bold dark:border-slate-700">←</button><button aria-label={copy ? "Next month" : "Agla mahina"} disabled={month >= currentMonth()} onClick={() => setMonth((value) => previousMonth(value, 1))} className="h-10 w-10 rounded-full border border-slate-300 font-bold disabled:opacity-40 dark:border-slate-700">→</button></div></div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><Metric label={copy ? "Days checked in" : "Check-in wale din"} value={metrics.days}/><Metric label={copy ? "Habits checked" : "Habits checked"} value={`${metrics.checks}/${metrics.possible}`}/><Metric label={copy ? "Monthly completion" : "Monthly completion"} value={`${metrics.completion}%`}/></div>
          <p className="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-100">{copy ? "This summary includes only check-ins you saved. A missed day is simply unrecorded; it does not undo the steps you did take." : "Yeh summary sirf aapke saved check-ins dikhati hai. Miss hua din bas record nahi hota—usse aapke kiye hue steps kam nahi hote."}</p>
          <h3 className="mt-6 font-heading text-lg font-black text-slate-900 dark:text-white">{copy ? "Recorded days" : "Recorded days"}</h3>
          {data.entries.length ? <div className="mt-3 space-y-2">{[...data.entries].reverse().map((entry) => { const count = HABIT_IDS.filter((id) => entry.habits?.[id] === true).length; const available = HABIT_IDS.filter((id) => typeof entry.habits?.[id] === "boolean").length; return <div key={entry.checkin_date} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"><time className="text-sm font-bold text-slate-800 dark:text-slate-100">{entry.checkin_date}</time><span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{count}/{available} {copy ? "habits checked" : "habits checked"}</span></div>; })}</div> : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">{copy ? "No check-ins recorded this month yet. Start with any small step that feels right for you." : "Is mahine abhi check-in nahi hai. Apne hisaab se kisi chhote step se shuru karein."}</p>}
        </section>
      </> : null}
    </main>
  </AppShell>;
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><p className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p><p className="mt-2 font-heading text-2xl font-black text-indigo-700 dark:text-cyan-300">{value}</p></div>;
}
