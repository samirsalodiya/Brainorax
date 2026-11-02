"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import type { WeeklyChallengeQuestion } from "@/lib/weekly-challenge";

type EditorData = {
  weekKey: string;
  questions: WeeklyChallengeQuestion[];
  answerKey: Record<string, string>;
  publishedVersion: number;
  publishedAt: string | null;
  hasPublishedEdition: boolean;
};

export function AdminWeeklyChallenge() {
  const [data, setData] = useState<EditorData | null>(null);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try { setData(await api<EditorData>("/api/admin/weekly-challenge")); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load the challenge editor."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  function updateQuestion(updater: (question: WeeklyChallengeQuestion) => WeeklyChallengeQuestion) {
    setData((current) => current ? { ...current, questions: current.questions.map((question, index) => index === selected ? updater(question) : question) } : current);
  }

  function updateOption(optionIndex: number, language: "en" | "hi", text: string) {
    updateQuestion((question) => ({
      ...question,
      options: question.options.map((option, index) => index === optionIndex ? { ...option, text: { ...option.text, [language]: text } } : option),
    }));
  }

  async function submit(action: "save" | "publish") {
    if (!data) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await api<{ ok: boolean; action: string; weekKey: string; publishedVersion: number; notified: number }>("/api/admin/weekly-challenge", {
        method: "POST", body: JSON.stringify({ action, questions: data.questions, answerKey: data.answerKey }),
      });
      setMessage(action === "publish" ? `Published v${result.publishedVersion} for ${result.weekKey}; ${result.notified} learner accounts notified.` : `Draft saved for ${result.weekKey}.`);
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save the challenge."); }
    finally { setSaving(false); }
  }

  if (loading) return <section className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 text-sm text-slate-400">Loading Weekly Challenge editor…</section>;
  if (!data) return <section className="rounded-2xl border border-rose-900/70 bg-rose-950/30 p-6 text-sm text-rose-200">{error || "Challenge editor is unavailable."}<button onClick={() => void load()} className="ml-3 rounded-lg border border-rose-700 px-3 py-1 font-bold">Retry</button></section>;

  const question = data.questions[selected];
  if (!question) return null;
  const dateLabel = new Date(`${data.weekKey}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

  return <section className="rounded-2xl border border-cyan-900/60 bg-[#0d1322] p-4 shadow-xl sm:p-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-cyan-300">Content & publishing</p><h2 className="mt-1 font-heading text-xl font-black text-white">Sunday Brain Challenge</h2><p className="mt-1 text-xs text-slate-400">Edit 20 general questions, four options each, English and Hinglish. Saved results keep their original question version.</p></div>
      <div className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-xs"><p className="font-extrabold text-white">Next edition · {dateLabel}</p><p className="mt-1 text-slate-400">Sunday · 9:00 AM–9:00 PM IST</p><p className={`mt-1 font-bold ${data.hasPublishedEdition ? "text-emerald-300" : "text-amber-300"}`}>{data.hasPublishedEdition ? `Published v${data.publishedVersion}` : "No published edition yet · default set is active"}</p></div>
    </div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(14rem,0.75fr)_minmax(0,1.5fr)]">
      <div className="grid max-h-[28rem] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4 xl:grid-cols-2">
        {data.questions.map((item, index) => <button key={item.id} onClick={() => setSelected(index)} className={`rounded-xl border p-3 text-left transition ${selected === index ? "border-cyan-400 bg-cyan-950/50 text-white" : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600"}`}><span className="block text-[10px] font-black uppercase tracking-wide text-cyan-300">Question {index + 1}</span><span className="mt-1 block line-clamp-2 text-xs">{item.prompt.en}</span></button>)}
      </div>
      <div className="space-y-4">
        <label className="block text-xs font-bold text-slate-300">Question · English<textarea value={question.prompt.en} onChange={(event) => updateQuestion((item) => ({ ...item, prompt: { ...item.prompt, en: event.target.value } }))} maxLength={240} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white outline-none focus:border-cyan-500" /></label>
        <label className="block text-xs font-bold text-slate-300">Question · Hinglish<textarea value={question.prompt.hi} onChange={(event) => updateQuestion((item) => ({ ...item, prompt: { ...item.prompt, hi: event.target.value } }))} maxLength={240} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white outline-none focus:border-cyan-500" /></label>
        <div className="grid gap-2 sm:grid-cols-2"><span className="text-xs font-black uppercase tracking-wide text-slate-400 sm:col-span-2">Four answer choices · choose the answer key</span>
          {question.options.map((option, optionIndex) => <fieldset key={option.id} className={`rounded-xl border p-3 ${data.answerKey[question.id] === option.id ? "border-emerald-700 bg-emerald-950/20" : "border-slate-800 bg-slate-950/50"}`}>
            <label className="flex items-center gap-2 text-xs font-extrabold text-white"><input type="radio" name={`answer-${question.id}`} checked={data.answerKey[question.id] === option.id} onChange={() => setData((current) => current ? { ...current, answerKey: { ...current.answerKey, [question.id]: option.id } } : current)} />Option {String.fromCharCode(65 + optionIndex)} is answer key</label>
            <input aria-label={`Option ${String.fromCharCode(65 + optionIndex)} English`} value={option.text.en} onChange={(event) => updateOption(optionIndex, "en", event.target.value)} maxLength={160} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500" placeholder="English option" />
            <input aria-label={`Option ${String.fromCharCode(65 + optionIndex)} Hinglish`} value={option.text.hi} onChange={(event) => updateOption(optionIndex, "hi", event.target.value)} maxLength={160} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500" placeholder="Hinglish option" />
          </fieldset>)}
        </div>
      </div>
    </div>
    {(error || message) && <p role={error ? "alert" : "status"} className={`mt-4 rounded-xl p-3 text-xs font-semibold ${error ? "bg-rose-950/40 text-rose-200" : "bg-emerald-950/40 text-emerald-200"}`}>{error || message}</p>}
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4"><p className="text-[11px] text-slate-500">Publish sends an in-app bell notice. A live Sunday edition cannot be changed mid-session.</p><div className="flex gap-2"><button disabled={saving} onClick={() => void submit("save")} className="rounded-xl border border-slate-600 px-4 py-2 text-xs font-extrabold text-slate-200 disabled:opacity-50">{saving ? "Saving…" : "Save draft"}</button><button disabled={saving} onClick={() => void submit("publish")} className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50">Publish & notify</button></div></div>
  </section>;
}
