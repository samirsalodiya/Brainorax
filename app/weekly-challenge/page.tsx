"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { api } from "@/lib/auth-client";
import type { ChallengeLanguage, WeeklyChallengeQuestion } from "@/lib/weekly-challenge";

type Result = { id: string; week_key: string; score: number; total_questions: number; completed_at: string; challenge_version?: number };
type ChallengeData = { weekKey: string; isOpen: boolean; opensAt: string; closesAt: string; questionCount: number; isPublished: boolean; user: { id: string; name: string; role: string } | null; questions: WeeklyChallengeQuestion[]; results: Result[] | null; currentReview: Review[] | null };
type Review = { id: string; prompt: string; selected: string; selectedText: string; correct: string; correctText: string; isCorrect: boolean };
type PendingChallenge = { weekKey: string; answers: Record<string, string>; language: ChallengeLanguage };
const PENDING_CHALLENGE_KEY = "brainorax_weekly_challenge_pending";

export default function WeeklyChallengePage() {
  const [data, setData] = useState<ChallengeData | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [language, setLanguage] = useState<ChallengeLanguage>("en");
  const [result, setResult] = useState<Result | null>(null);
  const [review, setReview] = useState<Review[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  useEffect(() => {
    api<ChallengeData>("/api/community/weekly-challenge").then((value) => {
      setData(value);
      const existing = value.results?.find((item) => item.week_key === value.weekKey);
      if (existing) { setResult(existing); setReview(value.currentReview ?? []); }
      let pending: PendingChallenge | null = null;
      try {
        const saved = sessionStorage.getItem(PENDING_CHALLENGE_KEY);
        if (saved) pending = JSON.parse(saved) as PendingChallenge;
      } catch {}
      if (!pending || pending.weekKey !== value.weekKey) {
        if (pending) sessionStorage.removeItem(PENDING_CHALLENGE_KEY);
        return;
      }
      setAnswers(pending.answers);
      setLanguage(pending.language);
      setIndex(value.questions.length - 1);
      if (value.user && !existing) {
        setSaving(true);
        api<{ result: Result; review: Review[] }>("/api/community/weekly-challenge", {
          method: "POST", body: JSON.stringify({ answers: pending.answers, language: pending.language }),
        }).then((saved) => {
          setResult(saved.result); setReview(saved.review ?? []); sessionStorage.removeItem(PENDING_CHALLENGE_KEY);
        }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not save your result. Please try again."))
          .finally(() => setSaving(false));
      } else if (existing) {
        sessionStorage.removeItem(PENDING_CHALLENGE_KEY);
      }
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load the challenge."));
  }, []);

  const question = data?.questions[index];
  const completedCount = useMemo(() => Object.keys(answers).length, [answers]);
  const canSubmit = data && completedCount === data.questions.length;

  async function changeLanguage(next: ChallengeLanguage) {
    setLanguage(next);
    if (!result) return;
    try {
      const refreshed = await api<ChallengeData>(`/api/community/weekly-challenge?language=${next}`);
      setReview(refreshed.currentReview ?? []);
    } catch {}
  }

  async function submit() {
    if (!canSubmit || saving) return;
    if (!data?.user) {
      try { sessionStorage.setItem(PENDING_CHALLENGE_KEY, JSON.stringify({ weekKey: data?.weekKey, answers, language } satisfies PendingChallenge)); }
      catch {}
      setAuthPromptOpen(true);
      return;
    }
    setSaving(true); setError("");
    try {
      const response = await api<{ result: Result; review: Review[] }>("/api/community/weekly-challenge", {
        method: "POST", body: JSON.stringify({ answers, language }),
      });
      setResult(response.result); setReview(response.review ?? []);
      sessionStorage.removeItem(PENDING_CHALLENGE_KEY);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not save your result.";
      setError(message);
      if (message.toLowerCase().includes("already completed")) {
        const refreshed = await api<ChallengeData>("/api/community/weekly-challenge").catch(() => null);
        const existing = refreshed?.results?.find((item) => item.week_key === refreshed.weekKey);
        if (existing) setResult(existing);
      }
    } finally { setSaving(false); }
  }

  if (!data) return <div className="p-10 text-center font-bold text-indigo-600">Loading Sunday Brain Challenge…</div>;
  const dateLabel = new Date(data.opensAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" });

  const pageContent = <main className="mx-auto max-w-4xl py-4 sm:py-8">
      <section className="overflow-hidden rounded-[2rem] border border-indigo-200/70 bg-white/80 shadow-xl dark:border-indigo-900/60 dark:bg-slate-950/75">
        <div className="bg-gradient-to-r from-indigo-700 via-violet-600 to-cyan-600 px-5 py-7 text-white sm:px-8 sm:py-9">
          <p className="text-xs font-black uppercase tracking-[.18em] text-cyan-100">{language === "en" ? "Weekly Brain Challenge · 20 questions" : "Weekly Brain Challenge · 20 sawaal"}</p>
          <h1 className="mt-2 font-heading text-3xl font-black sm:text-4xl">{language === "en" ? "A fresh thinking challenge every Sunday" : "Har Sunday ek naya thinking challenge"}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">{language === "en" ? "Free for everyone—no login needed to take part. Answer 20 general reasoning questions; create an account after finishing to save and view your result in the dashboard. This is a learning activity, not a measure of intelligence or ability." : "Sabke liye free—participate karne ke liye login zaroori nahi. 20 general reasoning sawaalon ke jawab dein; finish karne ke baad account bana kar result dashboard mein save aur dekhein. Yeh learning activity hai, intelligence ya ability ka measure nahi."}</p>
        </div>

        <div className="p-5 sm:p-8">
          <div className="mb-5 flex justify-end"><div className="flex rounded-full border border-slate-200 p-1 dark:border-slate-700"><button onClick={() => void changeLanguage("en")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${language === "en" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>English</button><button onClick={() => void changeLanguage("hi")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${language === "hi" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>Hinglish</button></div></div>
          {data.user && result ? <div className="space-y-5">
            <div className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950/30"><p className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Your Sunday result · {dateLabel}</p><p className="mt-1 font-heading text-3xl font-black text-slate-900 dark:text-white">{result.score} / {result.total_questions}</p><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Your result is saved in your dashboard. Come back next Sunday for a new challenge.</p></div>
            {review.length ? <div><h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">Answer review</h2><div className="mt-3 space-y-2">{review.map((item, i) => <div key={item.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800"><p className="font-bold text-slate-900 dark:text-white">Q{i + 1}. {item.prompt}</p><p className="mt-1 text-slate-600 dark:text-slate-300">Your answer: {item.selectedText}</p><p className={`mt-1 font-semibold ${item.isCorrect ? "text-emerald-700 dark:text-emerald-300" : "text-indigo-700 dark:text-cyan-300"}`}>{item.isCorrect ? "Correct — nice work." : `Answer to review: ${item.correctText}`}</p></div>)}</div></div> : null}
            <Link href="/dashboard" className="inline-flex rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white">View dashboard →</Link>
          </div> : <>
          <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">{data.isOpen ? (language === "en" ? "Challenge is open" : "Challenge abhi open hai") : (language === "en" ? "Next Sunday session" : "Agla Sunday session")}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{language === "en" ? `Sunday · ${dateLabel} · 9:00 AM–9:00 PM IST · 20 questions · one saved attempt per week` : `Sunday · ${dateLabel} · 9:00 AM–9:00 PM IST · 20 sawaal · har hafte ek saved attempt`}</p></div>
            </div>

            {!data.isOpen ? <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">{language === "en" ? `The challenge opens on Sunday, ${dateLabel}, for a 12-hour session. Come back during the session to participate.` : `Challenge Sunday, ${dateLabel} ko 12 ghante ke liye open hoga. Participate karne ke liye session ke dauran wapas aayein.`}</div> : <>
              <div className="mt-6 flex items-center justify-between text-xs font-extrabold text-indigo-700 dark:text-cyan-300"><span>{language === "en" ? `QUESTION ${index + 1} OF ${data.questions.length}` : `SAWAAL ${index + 1} / ${data.questions.length}`}</span><span>{completedCount}/{data.questions.length} {language === "en" ? "answered" : "jawab diye"}</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all" style={{ width: `${(completedCount / data.questions.length) * 100}%` }} /></div>
              {question ? <div className="mt-5 rounded-2xl border-2 border-amber-500 bg-slate-950 px-5 py-6 text-center text-lg font-bold text-white sm:px-8">{question.prompt[language]}</div> : null}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">{question?.options.map((option, i) => <button key={option.id} onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))} className={`min-h-16 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition ${answers[question.id] === option.id ? "border-indigo-500 bg-indigo-100 text-indigo-950 dark:bg-indigo-950 dark:text-white" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"}`}><span className="mr-2 font-black text-cyan-600 dark:text-cyan-300">{String.fromCharCode(65 + i)}:</span>{option.text[language]}</button>)}</div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800"><button disabled={index === 0} onClick={() => setIndex((value) => value - 1)} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold disabled:opacity-40 dark:border-slate-700">{language === "en" ? "← Back" : "← Peechhe"}</button><p className="text-xs text-slate-500">{language === "en" ? "Your answers stay in this browser until you choose to save your result." : "Result save karne tak aapke answers isi browser mein rahenge."}</p>{index < data.questions.length - 1 ? <button onClick={() => setIndex((value) => value + 1)} className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white">{language === "en" ? "Next question →" : "Agla sawaal →"}</button> : <button disabled={!canSubmit || saving} onClick={() => void submit()} className="rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45">{language === "en" ? (data.user ? "Save my result" : "Finish challenge") : (data.user ? "Mera result save karein" : "Challenge poora karein")}</button>}</div>
            </>}
          </>}
          {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
        </div>
      </section>
      <section className="mt-5 rounded-3xl border border-violet-200 bg-white/85 p-5 shadow-lg dark:border-violet-900/50 dark:bg-slate-950/75 sm:p-7">
        <p className="text-xs font-black uppercase tracking-[.16em] text-violet-700 dark:text-violet-300">{language === "en" ? "Social offer · 50% off" : "Social offer · 50% chhoot"}</p>
        <h2 className="mt-2 font-heading text-2xl font-black text-slate-900 dark:text-white">{language === "en" ? "Follow, comment and get the campaign coupon" : "Follow karein, comment karein aur campaign coupon paayein"}</h2>
        <ol className="mt-4 grid gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:grid-cols-3">
          <li className="rounded-2xl bg-violet-50 p-4 dark:bg-violet-950/30"><b>1.</b> {language === "en" ? "Follow Brainorax on Instagram or Facebook." : "Instagram ya Facebook par Brainorax ko follow karein."}</li>
          <li className="rounded-2xl bg-violet-50 p-4 dark:bg-violet-950/30"><b>2.</b> {language === "en" ? "Comment “50% OFF” on the current challenge post." : "Current challenge post par “50% OFF” comment karein."}</li>
          <li className="rounded-2xl bg-violet-50 p-4 dark:bg-violet-950/30"><b>3.</b> {language === "en" ? "Check your inbox. If the code is not sent automatically, DM Brainorax “50% OFF”. Enter the active coupon at checkout." : "Apna DM check karein. Code automatically na aaye, toh Brainorax ko “50% OFF” DM karein. Checkout par active coupon daalein."}</li>
        </ol>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{language === "en" ? "Coupon availability and expiry depend on the active campaign." : "Coupon ki availability aur expiry active campaign par depend karti hai."}</p>
      </section>
      {authPromptOpen ? <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/65 p-4" role="dialog" aria-modal="true" aria-labelledby="challenge-result-title">
        <div className="w-full max-w-md rounded-3xl border border-indigo-200 bg-white p-6 shadow-2xl dark:border-indigo-900 dark:bg-slate-950 sm:p-7">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">{language === "en" ? "Challenge complete" : "Challenge poora hua"}</p><h2 id="challenge-result-title" className="mt-1 font-heading text-2xl font-black text-slate-900 dark:text-white">{language === "en" ? "Save your result" : "Apna result save karein"}</h2></div><button onClick={() => setAuthPromptOpen(false)} aria-label="Close" className="rounded-full border border-slate-300 px-3 py-1 font-bold dark:border-slate-700">×</button></div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{language === "en" ? "Create a free Brainorax account or log in to see your score and answer review in your dashboard. No payment is needed for this challenge." : "Dashboard mein score aur answer review dekhne ke liye free Brainorax account banayein ya login karein. Is challenge ke liye payment nahi chahiye."}</p>
          <div className="mt-5 grid gap-3"><Link href="/signup?next=%2Fweekly-challenge" className="rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-3 text-center text-sm font-extrabold text-white">{language === "en" ? "Register free and view result" : "Free register karke result dekhein"}</Link><Link href="/login?next=%2Fweekly-challenge" className="rounded-full border border-indigo-300 px-5 py-3 text-center text-sm font-extrabold text-indigo-700 dark:text-cyan-300">{language === "en" ? "Already registered? Log in" : "Pehle se account hai? Login karein"}</Link></div>
          <p className="mt-3 text-center text-[11px] text-slate-500">{language === "en" ? "Your answers are held in this browser while you sign in." : "Login ke dauran answers isi browser mein rahenge."}</p>
        </div>
      </div> : null}
    </main>;

  return data.user
    ? <AppShell name={data.user.name} role={data.user.role}>{pageContent}</AppShell>
    : <><SiteNav /><div className="flex-1">{pageContent}</div><SiteFooter /></>;
}
