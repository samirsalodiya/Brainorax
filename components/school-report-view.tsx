"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import { romanizeHindi } from "@/lib/hindi-romanization";
import type { Assessment, CareerReport, NamedScore, User } from "@/lib/types";
import { getStudentPracticeIdeas, normalizeStudySignal } from "@/lib/student-practice-plan";

type Props = {
  user: User;
  assessment: Assessment;
  report: CareerReport;
  lang: string;
  pdfLoading: boolean;
  guidePrice: number;
  launchOfferActive: boolean;
  regularPrice: number;
  onDownload: () => void;
};

const STREAM_OPTIONS: Record<string, { title: string; subjects: string[]; reason: string; research: string }> = {
  science: { title: "Science", subjects: ["Physics", "Chemistry", "Mathematics and/or Biology", "Computer Science where available"], reason: "Compare the score with your interest in experiments, quantitative problems, and the day-to-day work in these subjects.", research: "Read your board's current subject combinations and compare one chapter from the required subjects." },
  commerce: { title: "Commerce", subjects: ["Accountancy", "Business Studies", "Economics", "Mathematics / Applied Mathematics where offered"], reason: "Check whether accounts, economics, organizing information, and numerical work feel engaging in actual lessons.", research: "Compare the official school syllabus and prerequisites for two commerce courses you may consider." },
  arts: { title: "Arts and humanities", subjects: ["History", "Political Science", "Languages", "Economics / Psychology where offered"], reason: "Explore how reading, evidence, writing, society, and discussion feature in the subjects available at your school.", research: "Review your board's subject options and try a short lesson from two subjects before deciding." },
  diploma: { title: "Diploma and applied study", subjects: ["Applied Mathematics / Science foundations", "Technical or vocational subjects", "Workshop practice and safety", "Communication"], reason: "Check whether you prefer learning by applying concepts in supervised practical work alongside classroom study.", research: "Find recognized local diploma options and verify entry class, eligibility, total fees, and practical hours with the institution." },
};

function scoreLabel(score: NamedScore, hinglish: boolean) {
  const normalized = normalizeStudySignal(score);
  return hinglish ? romanizeHindi(normalized.labelHi) : normalized.label;
}

function ScoreBar({ score, hinglish }: { score: NamedScore; hinglish: boolean }) {
  const value = Math.max(0, Math.min(100, score.value));
  return <div className="rounded-xl border border-slate-200 bg-white p-3">
    <div className="mb-2 flex items-center justify-between gap-2 text-sm"><span className="font-bold">{scoreLabel(score, hinglish)}</span><span className="font-black tabular-nums text-indigo-700">{value}/100</span></div>
    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500" style={{ width: `${value}%` }} /></div>
  </div>;
}

export function SchoolReportView({ user, assessment, report, lang, pdfLoading, guidePrice, launchOfferActive, regularPrice, onDownload }: Props) {
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null } | null>(null);
  useEffect(() => {
    if (!user.schoolId || !["student", "teacher", "school"].includes(user.role)) return;
    let active = true;
    fetch("/api/account/institution").then((response) => response.ok ? response.json() : null).then((data) => {
      if (active) setInstitution(data?.institution || null);
    }).catch(() => { if (active) setInstitution(null); });
    return () => { active = false; };
  }, [user.schoolId, user.role]);
  const junior = assessment.track === "junior";
  const hinglish = lang === "hinglish";
  const label = (english: string, hindi: string) => hinglish ? romanizeHindi(hindi) : english;
  const normalizedMi = report.miScores.map(normalizeStudySignal);
  const highestMi = Math.max(...normalizedMi.map((score) => score.value), -1);
  const strongestSignals = normalizedMi.filter((score) => score.value === highestMi).slice(0, 2);
  const rankedStreams = [...report.streamScores].sort((a, b) => b.value - a.value || a.key.localeCompare(b.key));
  const studyOptions = rankedStreams.slice(0, 3).map((score) => ({ score, option: STREAM_OPTIONS[score.key] })).filter((item) => item.option);
  const practiceIdeas = getStudentPracticeIdeas(report.miScores);
  const title = junior ? "Class 9–10 Stream Discovery Report" : "Class 11–12 Course & Career Planning Report";

  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{title}</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div>
      <div className="flex flex-wrap items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "Preparing PDF…" : "Download result PDF"}</button><Link href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"} className="btn-primary px-5 py-2.5 text-sm font-extrabold">{assessment.guideUnlocked ? "Open your guidebook →" : `Get guidebook · ₹${guidePrice}${launchOfferActive ? ` (was ₹${regularPrice})` : ""}`}</Link></div>
    </div>
    <article data-report-pdf className="mx-auto max-w-5xl space-y-5 text-slate-900">
      <section data-result-page className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
        <header className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-6 text-white"><div className="flex items-center gap-3">{institution?.logoUrl ? <img src={institution.logoUrl} crossOrigin="anonymous" alt={`${institution.name} logo`} className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : null}<div><p className="text-xs font-bold uppercase tracking-widest">{institution?.name || user.schoolName?.trim() || "Brainorax"} · {junior ? "Class 9–10" : "Class 11–12"}</p><h2 className="mt-2 text-2xl font-black">{label("Assessment snapshot", "Assessment snapshot")}</h2></div></div><p className="mt-2 text-sm">{user.name} · {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p><p className="mt-3 text-sm leading-relaxed">{label("This report summarizes choices in your completed assessment. Use it as a starting point for exploration, not as a fixed decision.", "Yeh report aapke completed assessment ke selected answers ka summary hai. Ise exploration ki shuruaat samjhein, final faisla nahi.")}</p></header>
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-indigo-700">{label("Assessment completion", "Assessment completion")}</p><p className="mt-1 text-2xl font-black">{Object.keys(assessment.answers || {}).length} <span className="text-sm font-semibold">{label("responses recorded", "answers record hue")}</span></p><p className="mt-1 text-xs text-slate-600">{label("Scores are descriptive signals from selected answers; they are not marks or ability ratings.", "Scores selected answers se descriptive signals hain; yeh marks ya ability ratings nahi hain.")}</p></section>
        <section><h3 className="text-lg font-black">{label("Four subject and stream interest signals", "Chaar subject aur stream interest signals")}</h3><p className="mb-3 text-xs text-slate-600">{label("Compare these response patterns with your experience and the subjects available at your school.", "In response patterns ko apne experience aur school mein available subjects se compare karein.")}</p><div className="grid gap-3 sm:grid-cols-2">{rankedStreams.map((score) => <ScoreBar key={score.key} score={score} hinglish={hinglish} />)}</div></section>
        <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4"><h3 className="font-black">{label("Strongest study response signals", "Strongest study response signals")}</h3><div className="mt-2 flex flex-wrap gap-2">{strongestSignals.map((score) => <span key={score.key} className="rounded-full bg-white px-3 py-1.5 text-sm font-extrabold text-cyan-900">{scoreLabel(score, hinglish)} · {score.value}/100</span>)}</div><p className="mt-3 text-sm leading-relaxed">{label("These response patterns can suggest study activities to explore. They do not measure intelligence, talent, learning capacity, or suitability for a profession.", "Yeh response patterns explore karne ke liye study activities suggest kar sakte hain. Yeh intelligence, talent, learning capacity ya profession ki suitability measure nahi karte.")}</p></section>
        <p className="text-right text-xs font-semibold text-slate-500">1 / 3</p>
      </section>

      <section data-result-page className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
        <header className="border-b border-slate-200 pb-4"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">{institution?.name || "Brainorax"} · {label("Study planning", "Study planning")}</p><h2 className="mt-1 text-2xl font-black">{label("Study options to research", "Research ke liye study options")}</h2><p className="mt-2 text-sm text-slate-600">{label("Options are connected to your stream-interest scores. They are prompts to compare, not admission or success predictions.", "Options aapke stream-interest scores se linked hain. Inhe compare karne ke prompts samjhein, admission ya success prediction nahi.")}</p></header>
        <ol className="space-y-3">{studyOptions.map(({ score, option }, index) => <li key={score.key} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="flex justify-between gap-2"><h3 className="font-black">{index + 1}. {label(option.title, option.title)}</h3><span className="font-black text-indigo-700">{score.value}/100</span></div><p className="mt-2 text-sm leading-relaxed text-slate-700">{label(`This option is in your top three stream-interest signals (${score.value}/100).`, `Yeh option aapke top teen stream-interest signals mein hai (${score.value}/100).`)} {option.reason}</p><p className="mt-2 text-sm"><strong>{label("Subjects to check:", "Check karne ke subjects:")}</strong> {option.subjects.join(" · ")}</p><p className="mt-2 rounded-xl border border-indigo-100 bg-white p-3 text-sm leading-relaxed"><strong>{label("Next research step:", "Agla research step:")}</strong> {option.research}</p></li>)}</ol>
        <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed"><strong>{label("Before choosing:", "Choose karne se pehle:")}</strong> {label("Ask your school which combinations are offered, verify current eligibility with official sources, and discuss options with a teacher or counsellor.", "School se available combinations poochhein, official sources par current eligibility verify karein, aur teacher ya counsellor se discuss karein.")}</aside><p className="text-right text-xs font-semibold text-slate-500">2 / 3</p>
      </section>

      <section data-result-page className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl sm:p-8">
        <header className="border-b border-slate-200 pb-4"><p className="text-xs font-bold uppercase tracking-widest text-cyan-700">{label("Practice, not prediction", "Practice, prediction nahi")}</p><h2 className="mt-1 text-2xl font-black">{label("A practical skill plan for the next 30 days", "Agale 30 din ka practical skill plan")}</h2><p className="mt-2 text-sm text-slate-600">{label("Use a strongest study signal to choose a subject-based activity, plus one broadly useful digital research skill. Adjust the activities to your needs.", "Strongest study signal se ek subject-based activity chunein aur ek useful digital research skill add karein. Activities apni zarurat ke hisaab se badal sakte hain.")}</p></header>
        <div className="grid gap-3">{practiceIdeas.map((idea, index) => <article key={idea.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-black">{index + 1}. {idea.title}</h3><span className="text-xs font-bold text-indigo-700">{idea.signal}</span></div><p className="mt-2 text-sm leading-relaxed text-slate-700">{idea.why}</p><p className="mt-2 text-sm"><strong>{label("Skills:", "Skills:")}</strong> {idea.skills.join(" · ")}</p><p className="mt-2 text-sm leading-relaxed"><strong>{label("Mini project:", "Mini project:")}</strong> {idea.project}</p></article>)}</div>
        <section className="rounded-2xl bg-slate-900 p-4 text-white"><h3 className="font-black">{label("Four-week action plan", "Chaar hafton ka action plan")}</h3><ol className="mt-3 grid gap-2 sm:grid-cols-2">{[0, 1, 2, 3].map((week) => <li key={week} className="rounded-xl border border-white/10 bg-white/5 p-3"><strong>{label(`Week ${week + 1}`, `Hafta ${week + 1}`)}</strong><p className="mt-1 text-sm leading-relaxed text-slate-200">{practiceIdeas.map((idea) => idea.weeks[week]).join(" ")}</p></li>)}</ol></section>
        <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">{label("This exploratory assessment is based on selected responses; it is not a validated psychological test, diagnosis, exam result, admission decision, or guarantee of career fit. Verify subject availability and eligibility with your board and institutions.", "Yeh exploratory assessment selected answers par based hai; yeh validated psychological test, diagnosis, exam result, admission decision ya career-fit guarantee nahi. Subject availability aur eligibility board/institution se verify karein.")}</p><p className="text-right text-xs font-semibold text-slate-500">3 / 3</p>
      </section>
    </article>

  </AppShell>;
}
