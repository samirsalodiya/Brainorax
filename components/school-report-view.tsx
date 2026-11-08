"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import { romanizeHindi } from "@/lib/hindi-romanization";
import type { Assessment, CareerReport, User } from "@/lib/types";
import { SchoolReportCharts } from "@/components/report-charts";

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
  const title = junior ? "Class 9–10 Stream Discovery Report" : "Class 11–12 Course & Career Planning Report";

  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{title}</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div>
      <div className="flex flex-wrap items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "Preparing PDF…" : "Download result PDF"}</button><Link href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"} className="btn-primary px-5 py-2.5 text-sm font-extrabold">{assessment.guideUnlocked ? "Open your guidebook →" : `Get guidebook · ₹${guidePrice}${launchOfferActive ? ` (was ₹${regularPrice})` : ""}`}</Link></div>
    </div>
    <article data-report-pdf className="mx-auto max-w-5xl space-y-6 rounded-3xl bg-white p-5 text-slate-900 shadow-xl sm:p-8 md:p-10">
      <header className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-6 text-white sm:p-8"><div className="flex items-center gap-3">{institution?.logoUrl ? <img src={institution.logoUrl} crossOrigin="anonymous" alt={`${institution.name} logo`} className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : null}<div><p className="text-xs font-bold uppercase tracking-widest">{institution?.name || user.schoolName?.trim() || "Brainorax"} · {junior ? "Class 9–10" : "Class 11–12"}</p><h2 className="mt-2 text-2xl font-black">{label("Your career discovery snapshot", "Aapka career discovery snapshot")}</h2></div></div><p className="mt-2 text-sm">{user.name} · {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p><p className="mt-4 max-w-3xl text-sm leading-relaxed">{label("This snapshot reflects the choices in your completed assessment. It is a starting point for exploration, not a fixed decision.", "Yeh snapshot aapke assessment ke selected answers ko dikhata hai. Ise exploration ki shuruaat samjhein, final faisla nahi.")}</p>{institution && (institution.phone || institution.email) ? <p className="mt-4 border-t border-white/20 pt-3 text-xs">{[institution.phone, institution.email].filter(Boolean).join(" · ")}</p> : null}</header>

      <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><p className="text-xs font-bold uppercase tracking-wide text-indigo-700">{label("Assessment snapshot", "Assessment snapshot")}</p><p className="mt-2 text-2xl font-black">{Object.keys(assessment.answers || {}).length}</p><p className="mt-1 text-sm">{label("responses recorded · these are exploration signals, not a fixed decision", "answers record hue · yeh exploration signals hain, final faisla nahi")}</p>{signals.length > 0 && <p className="mt-3 text-sm text-slate-700">{signals.slice(0, 2).join(" · ")}</p>}</section>

      <SchoolReportCharts miScores={report.miScores} streamScores={report.streamScores} hinglish={hinglish} />

      <section className="space-y-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{label("Career options", "Career options")}</p><h3 className="mt-1 text-lg font-black">{label("Three ideas to research next", "Research ke liye teen ideas")}</h3></div><ol className="grid gap-2 sm:grid-cols-3">{paths.map((path, index) => <li key={path.title} className="rounded-xl border border-slate-200 bg-slate-50 p-3"><span className="text-[10px] font-bold uppercase text-indigo-700">{label("Explore", "Explore karein")} {index + 1}</span><h4 className="mt-1 text-sm font-extrabold">{hinglish ? romanizeHindi(path.titleHi) : path.title}</h4><p className="mt-1 text-xs leading-5 text-slate-600">{hinglish ? romanizeHindi(path.reasonHi) : path.reason}</p></li>)}</ol><Link href="/guide" className="inline-flex text-sm font-bold text-indigo-700 underline">{label("Open Career Guide to explore a path step by step", "Career Guide kholkar raasta step-by-step explore karein")} →</Link></section>

      <details className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600"><summary className="cursor-pointer font-bold text-slate-800">{label("About this result", "Is result ke baare mein")}</summary><p className="mt-2">{label("This assessment is exploratory guidance, not a validated ability, admission or job-prediction measure. Verify current course and eligibility details with official sources.", "Yeh assessment exploratory guidance hai, validated ability, admission ya job prediction measure nahi. Course aur eligibility ki current details official sources se verify karein.")}</p></details>
    </article>
  </AppShell>;
}
