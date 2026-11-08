"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import { romanizeHindi } from "@/lib/hindi-romanization";
import type { Assessment, CareerReport, User } from "@/lib/types";
import { SchoolReportCharts } from "@/components/report-charts";
import { CareerRoadmapExplorer } from "@/components/career-roadmap-explorer";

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

export function SchoolReportView({ user, assessment, report, lang, pdfLoading, guidePrice, launchOfferActive, regularPrice, onDownload }: Props) {
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null; phone: string | null; email: string | null } | null>(null);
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
  const signals = [
    ...(hinglish ? report.strengthsHi : report.strengths).slice(0, 2),
    ...report.miScores.slice(0, 1).map((score) => `${hinglish ? romanizeHindi(score.labelHi) : score.label} response signal`),
    ...report.streamScores.slice(0, 1).map((score) => `${hinglish ? romanizeHindi(score.labelHi) : score.label} interest signal`),
  ].filter((item, index, all) => all.indexOf(item) === index).slice(0, 4);
  const paths = report.topCareers.slice(0, 3);
  const guidePageFor = (index: number) => junior ? [4, 5, 6][index] || 4 : [5, 6, 7][index] || 5;
  const title = junior ? "Class 9–10 Stream Discovery Report" : "Class 11–12 Course & Career Planning Report";
  const actionPlan = junior
    ? [
        ["This week", "List the subjects and stream combinations your school offers; mark what you want to understand better."],
        ["Next 2 weeks", "Compare two options using interest, recent classwork, course prerequisites and available support."],
        ["By day 30", "Discuss your questions with a teacher or counsellor and choose one small subject-related activity to try."],
      ]
    : [
        ["This week", "Choose up to three courses or pathways to investigate from your interests and current subjects."],
        ["Next 2 weeks", "Check each course’s current eligibility, entrance requirements, dates and fees on official sources."],
        ["By day 30", "Compare the verified options with a trusted adviser and make a flexible preparation checklist."],
      ];
  const actionPlanHi = junior
    ? [["Is hafte", "School ke subjects aur stream combinations ki list banayein; jo samajhna hai use mark karein."], ["Agle 2 hafte", "Do options ko interest, recent classwork, course prerequisites aur available support ke basis par compare karein."], ["30 din tak", "Teacher ya counsellor se sawal discuss karein aur ek chhoti subject-related activity try karein."]]
    : [["Is hafte", "Interests aur current subjects se jude teen tak courses ya pathways investigate karne ke liye chunein."], ["Agle 2 hafte", "Official sources par eligibility, entrance requirements, dates aur fees verify karein."], ["30 din tak", "Verified options ko trusted adviser ke saath compare karke flexible preparation checklist banayein."]];

  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{title}</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div>
      <div className="flex flex-wrap items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "Preparing PDF…" : "Download result PDF"}</button><Link href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"} className="btn-primary px-5 py-2.5 text-sm font-extrabold">{assessment.guideUnlocked ? "Open your guidebook →" : `Get guidebook · ₹${guidePrice}${launchOfferActive ? ` (was ₹${regularPrice})` : ""}`}</Link></div>
    </div>
    <article data-report-pdf className="mx-auto max-w-5xl space-y-6 rounded-3xl bg-white p-5 text-slate-900 shadow-xl sm:p-8 md:p-10">
      <header className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-6 text-white sm:p-8"><div className="flex items-center gap-3">{institution?.logoUrl ? <img src={institution.logoUrl} crossOrigin="anonymous" alt={`${institution.name} logo`} className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : null}<div><p className="text-xs font-bold uppercase tracking-widest">{institution?.name || user.schoolName?.trim() || "Brainorax"} · {junior ? "Class 9–10" : "Class 11–12"}</p><h2 className="mt-2 text-2xl font-black">{label("Your career discovery snapshot", "Aapka career discovery snapshot")}</h2></div></div><p className="mt-2 text-sm">{user.name} · {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p><p className="mt-4 max-w-3xl text-sm leading-relaxed">{label("This snapshot reflects the choices in your completed assessment. It is a starting point for exploration, not a fixed decision.", "Yeh snapshot aapke assessment ke selected answers ko dikhata hai. Ise exploration ki shuruaat samjhein, final faisla nahi.")}</p>{institution && (institution.phone || institution.email) ? <p className="mt-4 border-t border-white/20 pt-3 text-xs">{[institution.phone, institution.email].filter(Boolean).join(" · ")}</p> : null}</header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><p className="text-xs font-bold uppercase tracking-wide text-indigo-700">{label("Assessment snapshot", "Assessment snapshot")}</p><p className="mt-2 text-2xl font-black">{Object.keys(assessment.answers || {}).length}</p><p className="mt-1 text-sm">{label("responses recorded", "answers record hue")}</p></div>
        <div className="rounded-2xl border border-cyan-100 bg-cyan-50 p-5 sm:col-span-2"><p className="text-xs font-bold uppercase tracking-wide text-cyan-800">{label("Answer-based insights", "Aapke answers se dikhne wale themes")}</p>{signals.length ? <ul className="mt-3 flex flex-wrap gap-2">{signals.map((signal) => <li key={signal} className="rounded-full border border-cyan-200 bg-white px-3 py-1.5 text-sm">{signal}</li>)}</ul> : <p className="mt-2 text-sm">{label("Your assessment themes are ready to explore below.", "Aapke assessment themes neeche explore karne ke liye diye hain.")}</p>}<p className="mt-3 text-xs leading-relaxed text-slate-600">{label("These are descriptive signals from selected responses, not a diagnosis or measure of ability.", "Yeh selected answers se aaye descriptive signals hain; diagnosis ya ability ka measure nahi.")}</p></div>
      </section>

      <SchoolReportCharts miScores={report.miScores} streamScores={report.streamScores} hinglish={hinglish} />

      <CareerRoadmapExplorer user={user} assessment={assessment} report={report} institution={institution} />

      <section className="space-y-4"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{label("Options to explore", "Explore karne layak options")}</p><h3 className="mt-1 text-xl font-black">{junior ? label("Keep a few Class 11 pathways open", "Class 11 ke kuch pathways explore karein") : label("Compare courses and directions before deciding", "Faisle se pehle courses aur directions compare karein")}</h3><p className="mt-1 text-sm text-slate-600">{label("Your assessment surfaced these areas for further research. They are prompts, not rankings or predictions.", "Assessment ne in areas ko aage research ke liye dikhaya hai. Yeh prompts hain, ranking ya prediction nahi.")}</p></div>
        <div className="grid gap-4">{paths.map((path, index) => <article key={path.title} className="rounded-2xl border border-slate-200 p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wider text-indigo-700">{label("Explore option", "Explore karne layak option")} {index + 1}</p><Link href={assessment.guideUnlocked ? `/guide#school-guide-page-${guidePageFor(index)}` : "/pay?kind=guide"} className="text-sm font-bold text-indigo-700 underline">{assessment.guideUnlocked ? label("Open related worksheet", "Related worksheet kholein") : label("Unlock related worksheet", "Related worksheet unlock karein")} →</Link></div><h4 className="mt-2 text-lg font-black">{hinglish ? romanizeHindi(path.titleHi) : path.title}</h4><p className="mt-2 text-sm leading-relaxed text-slate-700">{hinglish ? romanizeHindi(path.reasonHi) : path.reason}</p><p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">{label("Try exploring", "Explore karke dekhein")}</p><p className="mt-1 text-sm">{(hinglish ? path.learnHi : path.learn)?.slice(0, 2).join(" · ") || label("Read about the day-to-day work and learning route.", "Daily work aur learning route ke baare mein padhein.")}</p></article>)}</div>
      </section>

      <section className="rounded-3xl border border-violet-200 bg-violet-50 p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-widest text-violet-700">{label("Category-specific action plan", "Aapki class ke liye action plan")}</p><h3 className="mt-1 text-xl font-black">{junior ? label("Explore subjects before choosing a stream", "Stream choose karne se pehle subjects explore karein") : label("Turn course research into a flexible plan", "Course research ko flexible plan mein badlein")}</h3><ol className="mt-4 space-y-3">{actionPlan.map(([when, action], index) => <li key={when} className="flex gap-3 rounded-2xl border border-violet-100 bg-white p-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-black text-white">{index + 1}</span><div><p className="text-xs font-bold uppercase text-violet-700">{hinglish ? actionPlanHi[index][0] : when}</p><p className="mt-1 text-sm leading-relaxed">{hinglish ? actionPlanHi[index][1] : action}</p></div></li>)}</ol><Link href={assessment.guideUnlocked ? "/guide#school-guide-page-14" : "/pay?kind=guide"} className="mt-4 inline-flex rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white">{label("Open the 30-day worksheet", "30-day worksheet kholein")} →</Link></section>

      <footer className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-600"><h3 className="font-black text-slate-900">{label("Limitations and verification", "Limitations aur details verify karein")}</h3><p className="mt-2">{label("This assessment is exploratory guidance, not a validated psychological, academic-ability or admission measure. It cannot guarantee a stream, course, job or outcome. Course eligibility, entrance exams, dates and fees can change; verify them with current official sources and discuss important choices with a trusted teacher, counsellor or adviser.", "Yeh assessment exploratory guidance hai; validated psychological, academic-ability ya admission test nahi. Yeh stream, course, job ya outcome ki guarantee nahi deta. Eligibility, entrance exams, dates aur fees badal sakte hain; current official sources se verify karein aur important choices trusted teacher, counsellor ya adviser se discuss karein.")}</p></footer>
    </article>
  </AppShell>;
}
