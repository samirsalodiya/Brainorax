"use client";

import { Suspense, useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { waitForPdfImages } from "@/lib/pdf-assets";
import { ShareBar } from "@/components/share-bar";
import { BandLegend, HBarChart, ScoreTable, VBarChart } from "@/components/charts";
import { ThemeToggle } from "@/components/theme";
import { GraduateReportChart } from "@/components/report-charts";
import { useLanguage } from "@/components/language-context";
import { LanguageSelector } from "@/components/language-selector";
import { api } from "@/lib/auth-client";
import { getGuidePrice, isLaunchOfferActive, GUIDE_REGULAR_PRICE, getUserReferralCode } from "@/lib/referral";
import { waitForTranslationIdle } from "@/lib/translation-client";
import { romanizeHindi } from "@/lib/hindi-romanization";
import type { Assessment, GraduateProfile, JobSeekerProfile, ParentsProfile, User } from "@/lib/types";
import { getJobSeekerFocusAreas } from "@/lib/jobseeker-focus";
import { SchoolReportView } from "@/components/school-report-view";
import { ParentsPremiumReport } from "@/components/parents-premium-report";
import { PARENTS_QUESTIONS } from "@/lib/parents-question-bank";
import { parentAnswerPrompt, parentAnswerPromptHinglish, parentThemePrompt, parentThemePromptHinglish } from "@/lib/parents-reflection-copy";
import { parentGuideHinglish } from "@/lib/parents-guidebook-language";

function TrialDemoNotice({ active, lang }: { active: boolean; lang: string }) {
  if (!active) return null;
  const hindi = lang === "hindi";
  const hinglish = lang === "hinglish";
  const message = hindi
    ? "यह परिणाम आपके संस्थान के 48-hour free trial के दौरान बनाया गया है। यह आपके चुने गए उत्तरों पर आधारित demo preview है—paid report या अंतिम निर्णय नहीं।"
    : hinglish
      ? "Yeh result aapke institution ke 48-hour free trial mein bana hai. Yeh aapke selected answers ka demo preview hai—paid report ya final decision nahi."
      : "This result was created during your institution’s 48-hour free trial. It is a demo preview based on your selected answers—not a paid report or a final decision.";
  return <aside className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 print:border-slate-400 print:bg-white print:text-black"><p className="text-xs font-black uppercase tracking-wider">BRAINORAX · FREE 48-HOUR SCHOOL TRIAL · TEST DEMO</p><p className="mt-1 text-sm leading-relaxed">{message}</p></aside>;
}

function LegacyParentsReportView({ user, assessment, profile, lang, pdfLoading, onDownload }: { user: User; assessment: Assessment; profile: ParentsProfile; lang: string; pdfLoading: boolean; onDownload: () => void }) {
  const questionsPerModule = Math.max(1, Math.round(assessment.questionIds.length / profile.modules.length));
  const useHinglish = lang === "hinglish";
  const questionsById = new Map(PARENTS_QUESTIONS.map((question) => [question.id, question]));
  const monthPlan = [
    ["Week 1 · Listen", "Choose one theme and have a short, pressure-free conversation. Ask whether your child wants listening, ideas, or help."],
    ["Week 2 · Support", "Agree on one manageable support step around learning, wellbeing, or a family routine."],
    ["Week 3 · Explore", "Let your child choose one interest or question to explore together using a reliable source or small activity."],
    ["Week 4 · Review", "Ask what felt helpful, what should change, and what small next step your child would like."],
  ];
  const strings = [
    parentGuideHinglish("Parents Family Reflection Report"), parentGuideHinglish("Your family-support reflections"), parentGuideHinglish(profile.disclaimer),
    parentGuideHinglish("Module reflections"), parentGuideHinglish("Answered"), parentGuideHinglish("Selected responses"), parentGuideHinglish("Family conversation starters"),
    parentGuideHinglish("These are gentle suggestions. Choose what fits your family; no answer is a parenting grade."), "Brainorax · Parents",
    ...profile.modules.flatMap((module) => [parentGuideHinglish(module.title), ...module.themes.flatMap((theme) => [parentGuideHinglish(theme.label), parentThemePromptHinglish(theme.label)]), ...module.observations.flatMap((item) => {
      const question = questionsById.get(item.questionId);
      const answer = question?.options.find((option) => option.text === item.selectedResponse)?.textHinglish || item.selectedResponse;
      return [question?.questionTextHinglish || item.prompt, `Aapka answer: ${answer}`, parentAnswerPromptHinglish(item.themeLabel, answer)];
    })]),
    ...profile.nextActions.map(parentGuideHinglish), parentGuideHinglish("A supportive 30-day plan"), parentGuideHinglish("Choose a small step each week, then adjust it with your child."),
    ...monthPlan.flat().map(parentGuideHinglish), parentGuideHinglish("Use this plan flexibly. It is a conversation aid, not a measure of parenting quality or a diagnosis."), parentGuideHinglish("Open family guidebook"),
  ];
  const englishStrings = ["Parents Family Reflection Report", "Your family-support reflections", profile.disclaimer, "Module reflections", "Answered", "Selected responses", "Family conversation starters", "These are gentle suggestions. Choose what fits your family; no answer is a parenting grade.", "Brainorax · Parents", ...profile.modules.flatMap((module) => [module.title, ...module.themes.flatMap((theme) => [theme.label, parentThemePrompt(theme.label)]), ...module.observations.flatMap((item) => [item.prompt, `You selected: ${item.selectedResponse}`, parentAnswerPrompt(item.themeLabel, item.selectedResponse)])]), ...profile.nextActions, "A supportive 30-day plan", "Choose a small step each week, then adjust it with your child.", ...monthPlan.flat(), "Use this plan flexibly. It is a conversation aid, not a measure of parenting quality or a diagnosis.", "Open family guidebook"];
  const reportStrings = useHinglish ? strings : englishStrings;
  const guideCtaIndex = reportStrings.length - 1;
  const [translations, setTranslations] = useState<string[]>([]);
  const [ready, setReady] = useState(lang === "en" || useHinglish);
  useEffect(() => {
    let active = true;
    if (lang === "en" || useHinglish) { setTranslations([]); setReady(true); return; }
    setReady(false);
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: reportStrings, target: lang }) }).then((r) => r.json()).then((data) => { if (active && Array.isArray(data.translations)) { setTranslations(data.translations); setReady(data.translations.length === reportStrings.length); } }).catch(() => { if (active) setReady(true); });
    return () => { active = false; };
  // Completed report content is stable for this assessment.

  }, [assessment.id, lang]);
  const t = (index: number) => translations[index] || reportStrings[index];
  let cursor = 9;
  const modules = profile.modules.map((module) => { const title = cursor++; const themes = module.themes.map((theme) => { const label = cursor++; const prompt = cursor++; return { theme, label, prompt }; }); const observations = module.observations.map((item) => { const prompt = cursor++; const response = cursor++; const reflection = cursor++; return { item, prompt, response, reflection }; }); return { module, title, themes, observations }; });
  const actionsStart = cursor;
  const planStart = actionsStart + profile.nextActions.length + 2;
  return <AppShell name={user.name} role={user.role}><div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Parents</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div><div className="flex items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading || !ready} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "Generating…" : !ready ? "Preparing selected language…" : "Download Result PDF"}</button></div></div><article data-report-pdf className="space-y-6 rounded-3xl bg-white p-6 text-slate-900 shadow-xl dark:bg-slate-950 dark:text-slate-100 md:p-10"><header className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-7 text-white"><p className="text-xs font-bold uppercase tracking-widest">{t(8)}</p><h2 className="mt-2 text-2xl font-black">{t(0)}</h2><p className="mt-2 text-sm">{user.name} · {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p></header><section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 dark:border-indigo-900 dark:bg-slate-900"><h3 className="text-lg font-black">{t(1)}</h3><p className="mt-2 text-sm leading-relaxed">{t(2)}</p></section><section className="space-y-4"><h3 className="text-xl font-black">{t(3)}</h3><div className="grid gap-4 md:grid-cols-2">{modules.map(({ module, title, themes, observations }) => <div key={module.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"><div className="flex items-center gap-3"><span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-100 text-sm font-black text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300">{module.id.slice(-1)}</span><h4 className="font-extrabold">{t(title)}</h4></div><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t(4)}: {module.answered}/{questionsPerModule}</p><div className="mt-3 space-y-3">{themes.map(({ theme, label, prompt }) => <div key={theme.id} className="border-t border-slate-100 pt-3 dark:border-slate-700"><p className="text-sm font-bold">{t(label)} · {theme.answered}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t(prompt)}</p></div>)}{observations.map(({ item, prompt, response, reflection }) => <div key={item.questionId} className="border-t border-slate-100 pt-3 dark:border-slate-700"><p className="text-sm font-semibold">{t(prompt)}</p><p className="mt-1 text-sm text-indigo-700 dark:text-indigo-300">{t(response)}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t(reflection)}</p></div>)}</div></div>)}</div></section><section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5 dark:border-cyan-900 dark:bg-cyan-950/30"><h3 className="text-lg font-black">{t(6)}</h3><p className="mt-1 text-sm">{t(7)}</p><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">{profile.nextActions.map((_, i) => <li key={i}>{t(actionsStart + i)}</li>)}</ol></section><section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-900 dark:bg-slate-900"><h3 className="text-lg font-black">{t(actionsStart + profile.nextActions.length)}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t(actionsStart + profile.nextActions.length + 1)}</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{monthPlan.map(([label], index) => <div key={label} className="rounded-xl border border-indigo-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"><p className="text-sm font-black text-indigo-700 dark:text-cyan-300">{t(planStart + index * 2)}</p><p className="mt-2 text-sm leading-6">{t(planStart + index * 2 + 1)}</p></div>)}</div><p className="mt-4 text-xs leading-5 text-slate-600 dark:text-slate-300">{t(planStart + monthPlan.length * 2)}</p><Link href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"} className="btn-primary mt-5 inline-flex px-5 py-3 text-sm font-extrabold">{t(guideCtaIndex)} →</Link></section></article></AppShell>;
}

void LegacyParentsReportView;


function JobSeekerReportView({ user, assessment, profile, lang, pdfLoading, onDownload }: {
  user: User; assessment: Assessment; profile: JobSeekerProfile; lang: string; pdfLoading: boolean; onDownload: () => void;
}) {
  const focusAreas = getJobSeekerFocusAreas(profile);
  const [translations, setTranslations] = useState<string[]>([]);
  const strings = [
    "Job Seeker Career Discovery Report", "Your answer-based reflection", profile.disclaimer,
    "Module reflections", "Answered", "Skipped", "Selected answer evidence", "Suggested guidebook resources",
    "Practical next actions", "These are optional starting points. Choose what fits your situation and available time.",
    "Brainorax · Job Seeker Career Discovery", "No non-skipped answers recorded in this module.",
    "Your job-search snapshot",
    "These are practical areas to explore from the choices you selected—not a job match, score, or prediction.",
    "This report turns your selected responses into practical prompts and worksheets. Start with one area; adjust the plan to your experience, time, and current opportunities.",
    ...focusAreas.flatMap((area) => [area.title, `${area.evidenceCount} linked response signals`, area.description, area.action]),
    ...profile.modules.flatMap((module) => [module.title, ...module.observations.slice(0, 4).flatMap((item) => [item.prompt, `You selected: ${item.selectedResponse}`, ...item.themes])]),
    ...profile.priorities.map((item) => `${item.label} · ${item.evidenceCount} response${item.evidenceCount === 1 ? "" : "s"}`),
    ...profile.nextActions,
    "Optional support note",
    "If a topic from the optional reflection module feels personally heavy, you may choose to speak with someone you trust, a mentor, counsellor, or qualified professional. This is an optional support suggestion, not an emergency or mental-health assessment.",
  ];
  const [translationReady, setTranslationReady] = useState(lang === "en");
  useEffect(() => {
    let active = true;
    if (lang === "en") { setTranslations([]); setTranslationReady(true); return; }
    setTranslationReady(false);
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: strings, target: lang }) })
      .then((response) => response.json())
      .then((data) => { if (active && Array.isArray(data.translations)) { setTranslations(data.translations); setTranslationReady(data.translations.length === strings.length); } })
      .catch(() => { if (active) setTranslationReady(true); });
    return () => { active = false; };
  // Profile data is immutable after the assessment has been completed.

  }, [assessment.id, lang]);
  const t = (index: number) => translations[index] || strings[index] || "";
  const focusStart = 15;
  let cursor = focusStart + focusAreas.length * 4;
  const modules = profile.modules.map((module) => {
    const titleIndex = cursor++;
    const observations = module.observations.slice(0, 4).map((observation) => {
      const promptIndex = cursor++;
      const answerIndex = cursor++;
      const themeIndexes = observation.themes.map(() => cursor++);
      return { observation, promptIndex, answerIndex, themeIndexes };
    });
    return { module, titleIndex, observations };
  });
  const resourcesStart = cursor;
  const actionsStart = resourcesStart + profile.priorities.length;
  const supportStart = actionsStart + profile.nextActions.length;

  return <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Job Seeker Career Discovery</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div>
      <div className="flex flex-wrap items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading || !translationReady} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "Generating…" : !translationReady ? "Preparing selected language…" : "Download Result PDF"}</button><Link href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"} className="btn-primary px-5 py-2.5 text-sm font-extrabold">{assessment.guideUnlocked ? "Open Job Seeker Guidebook →" : `Get Job Seeker Guidebook · ₹${getGuidePrice(Boolean(user.schoolId))} →`}</Link></div>
    </div>
    <article data-report-pdf className="space-y-6 rounded-3xl bg-white p-6 text-slate-900 shadow-xl md:p-10">
      <header className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-7 text-white"><p className="text-xs font-bold uppercase tracking-widest">{t(10)}</p><h2 className="mt-2 text-2xl font-black">{t(0)}</h2><p className="mt-2 text-sm">{user.name} · {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p></header>
      <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><h3 className="text-lg font-black">{t(1)}</h3><p className="mt-2 text-sm leading-relaxed">{t(2)}</p></section>
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5"><h3 className="text-lg font-black">{t(12)}</h3><p className="mt-1 text-sm leading-relaxed">{t(13)}</p><p className="mt-3 rounded-xl border border-indigo-100 bg-white p-4 text-sm font-medium leading-relaxed">{t(14)}</p><div className="mt-4 grid gap-3 md:grid-cols-3">{focusAreas.map((area, index) => { const start = focusStart + index * 4; return <div key={area.id} className="rounded-xl border border-indigo-100 bg-white p-4"><h4 className="font-extrabold">{t(start)}</h4><p className="mt-1 text-xs font-semibold text-indigo-700">{t(start + 1)}</p><p className="mt-2 text-sm leading-relaxed">{t(start + 2)}</p><p className="mt-3 border-t border-slate-100 pt-3 text-sm font-semibold">{t(start + 3)}</p></div>; })}</div></section>
      <section className="space-y-4"><h3 className="text-xl font-black">{t(3)}</h3><div className="grid gap-4 md:grid-cols-2">{modules.map(({ module, titleIndex, observations }) => <div key={module.id} className="rounded-2xl border border-slate-200 p-5"><h4 className="font-extrabold">{t(titleIndex)}</h4><p className="mt-1 text-xs text-slate-500">{t(4)}: {module.answered}/20 · {t(5)}: {module.skipped}/20</p><div className="mt-3 space-y-3">{observations.map(({ observation, promptIndex, answerIndex, themeIndexes }) => <div key={observation.questionId} className="border-t border-slate-100 pt-3"><p className="text-sm font-semibold">{t(promptIndex)}</p><p className="mt-1 text-sm text-indigo-700">{t(answerIndex)}</p>{themeIndexes.length > 0 && <p className="mt-1 text-xs text-slate-500">{themeIndexes.map((index) => t(index)).join(" · ")}</p>}</div>)}{!observations.length && <p className="text-sm text-slate-500">{t(11)}</p>}</div></div>)}</div></section>
      <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5"><h3 className="text-lg font-black">{t(7)}</h3><ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{profile.priorities.map((item, index) => <li key={item.resourceId}>{t(resourcesStart + index)}</li>)}</ul><h3 className="mt-5 text-lg font-black">{t(8)}</h3><p className="mt-1 text-sm">{t(9)}</p><ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">{profile.nextActions.map((_, index) => <li key={index}>{t(actionsStart + index)}</li>)}</ol></section>
      {profile.supportPrompt && <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed"><h3 className="font-black">{t(supportStart)}</h3><p className="mt-2">{t(supportStart + 1)}</p></section>}
    </article>
  </AppShell>;
}

function GraduateReportView({
  user,
  assessment,
  profile,
  lang,
  pdfLoading,
  guidePrice,
  launchOfferActive,
  onDownload,
  trialDemo,
}: {
  user: User;
  assessment: Assessment;
  profile: GraduateProfile;
  lang: string;
  pdfLoading: boolean;
  guidePrice: number;
  launchOfferActive: boolean;
  onDownload: () => void;
  trialDemo: boolean;
}) {
  const [translations, setTranslations] = useState<string[]>([]);
  const [translationReady, setTranslationReady] = useState(lang === "en");
  const flatText = [
    "After Graduate Career Discovery Report",
    "Your response themes",
    "This is a descriptive summary of the choices you selected, not a score, diagnosis, employability rating, or job prediction.",
    "Module reflections",
    "Responses recorded",
    "Themes reflected in your choices",
    "Guidance priorities to explore",
    "Use these priorities as prompts for research, practice, and conversations with mentors or career advisers.",
    "Brainorax · After Graduate",
    ...profile.modules.flatMap((module) => [module.title, ...module.themes.map((theme) => theme.label)]),
    ...profile.priorities,
    profile.disclaimer,
    "The question bank and signal mappings are provisional and have not been validated as a psychometric or employability measure.",
    "No response themes recorded yet.",
  ];

  useEffect(() => {
    let active = true;
    if (lang === "en") {
      setTranslations([]);
      setTranslationReady(true);
      return;
    }
    setTranslationReady(false);
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: flatText, target: lang }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (active && Array.isArray(data.translations)) {
          setTranslations(data.translations);
          setTranslationReady(data.translations.length === flatText.length);
        }
      })
      .catch(() => { if (active) { setTranslations([]); setTranslationReady(true); } });
    return () => { active = false; };
  // flatText derives from the immutable report loaded for this assessment.

  }, [lang, assessment.id]);

  const hinglishLabels: Record<string, string> = {
    "After Graduate Career Discovery Report": "After Graduate Career Discovery Report",
    "Brainorax · After Graduate": "Brainorax · After Graduate",
    "Your response themes": "Aapke jawabon se saamne aaye themes",
    "This is a descriptive summary of the choices you selected, not a score, diagnosis, employability rating, or job prediction.": "Yeh aapke chune hue jawab ka summary hai—score, diagnosis, job-readiness rating ya job prediction nahi.",
    "Module reflections": "Har module ka reflection",
    "Responses recorded": "Jawab record hue",
    "Themes reflected in your choices": "Aapke choices mein dikhne wale themes",
    "Guidance priorities to explore": "Aage explore karne layak guidance priorities",
    "Use these priorities as prompts for research, practice, and conversations with mentors or career advisers.": "In priorities ko research, practice aur mentors/career advisers se baat shuru karne ke liye use karein.",
    "The question bank and signal mappings are provisional and have not been validated as a psychometric or employability measure.": "Question bank aur signal mapping abhi provisional hain; psychometric ya employability measure ke roop mein validate nahi hue.",
    "No response themes recorded yet.": "Abhi response themes record nahi hue.",
    "This is an exploratory reflection based on selected responses. The question bank and signal mappings are provisional and have not been validated as a psychometric or employability measure. Use these themes as prompts for further research and conversations, not as a job prediction or fixed label.": "Yeh aapke selected answers par based reflection hai. Question bank aur signal mapping abhi provisional hain, psychometric ya employability measure ke roop mein validate nahi hue. In themes ko aage research aur conversations ke prompts ki tarah use karein; yeh job prediction ya fixed label nahi hain.",
    "Interests, Strengths & Transferable Skills": "Interests, strengths aur kaam aane wali skills",
    "Academic Knowledge to Practical Skills": "Padhai ke gyaan ko practical skills se jodna",
    "Internship, Project & Professional Readiness": "Internship, projects aur professional readiness",
    "Skill-Gap Analysis & Learning Roadmap": "Skill gaps aur learning roadmap",
    "Career Directions & Specialization Discovery": "Career directions aur specialization explore karna",
    "Career Action Planning & Professional Readiness": "Career action plan aur professional readiness",
    "Clarity about possible entry-level roles": "Entry-level roles ke options par clarity",
    "Practical skills for a target role": "Target role ke liye practical skills",
    "Guidance for presenting projects or experience": "Projects ya experience ko present karne ki guidance",
    "A staged learning and application plan": "Learning aur applications ka step-by-step plan",
  };
  const hinglishSignal: Record<string, string> = {
    needs_role_application_clarity: "entry-level roles par clarity",
    prioritizes_practical_skill_development: "target role ke liye practical skills",
    needs_work_evidence_guidance: "projects aur experience ko dikhane ki guidance",
    needs_staged_career_action_plan: "step-by-step career action plan",
  };
  const t = (index: number) => {
    const source = flatText[index] || "";
    if (translations[index]) return translations[index];
    if (lang === "hinglish") {
      return hinglishLabels[source] || hinglishSignal[source] || source.replace(/_/g, " ");
    }
    return source;
  };
  let cursor = 9;
  const translatedModules = profile.modules.map((module) => {
    const titleIndex = cursor++;
    const themes = module.themes.map((theme) => ({ theme, textIndex: cursor++ }));
    return { module, titleIndex, themes };
  });
  const prioritiesStart = cursor;
  const totalAnswered = profile.modules.reduce((sum, module) => sum + module.answered, 0);
  const graduatePlan: Array<[string, string, number]> = lang === "hinglish" ? [
    ["Role research", "Do target roles ki recent job descriptions compare karein; common tasks aur required skills note karein.", 2],
    ["Skill evidence", "Ek priority skill chunein aur 2–4 hafton ka chhota work sample plan karein.", 3],
    ["Job-search routine", "Resume evidence, selected applications aur follow-ups ke liye weekly routine set karke review karein.", 7],
  ] : [
    ["Role research", "Compare recent job descriptions for two target roles; note common tasks and required skills.", 2],
    ["Skill evidence", "Choose one priority skill and plan a small work sample you can complete in two to four weeks.", 3],
    ["Job-search routine", "Set a weekly rhythm for resume evidence, selected applications and follow-ups, then review it.", 7],
  ];

  return (
    <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)}>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">After Graduate Career Lab</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelector shared />
          <ThemeToggle />
          <button onClick={onDownload} disabled={pdfLoading || !translationReady} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">
            {pdfLoading ? "Generating…" : !translationReady ? "Preparing selected language…" : "Download Result PDF"}
          </button>
          <Link href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"} className="btn-primary px-5 py-2.5 text-sm font-extrabold">
            Career Guide · ₹{guidePrice}{launchOfferActive ? ` (was ₹${GUIDE_REGULAR_PRICE})` : ""}
          </Link>
        </div>
      </div>

      <article data-report-pdf className="space-y-7 rounded-3xl bg-white p-6 text-slate-900 shadow-xl md:p-10">
        <TrialDemoNotice active={trialDemo} lang={lang} />
        <header className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-7 text-white">
          <p className="text-xs font-bold uppercase tracking-widest">{t(8)}</p>
          <h2 className="mt-2 text-2xl font-black">{t(0)}</h2>
          <p className="mt-2 text-sm">{user.name} · {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p>
        </header>
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
          <h3 className="text-lg font-black">{t(1)}</h3>
          <p className="mt-2 text-sm leading-relaxed">{t(2)}</p>
        </section>
        <section className="rounded-2xl border border-cyan-100 bg-cyan-50 p-5"><h3 className="text-lg font-black">{lang === "hinglish" ? "Assessment snapshot" : "Assessment snapshot"}</h3><p className="mt-2 text-sm">{totalAnswered} {lang === "hinglish" ? "responses record hue across" : "responses recorded across"} {profile.modules.length} {lang === "hinglish" ? "modules." : "modules."} {lang === "hinglish" ? "Neeche ke themes aapke selected answers se nikle descriptive signals hain." : "The themes below are descriptive signals from your selected responses."}</p></section>
        <GraduateReportChart profile={profile} hinglish={lang === "hinglish"} translateTheme={(label) => {
          for (const item of translatedModules.flatMap((module) => module.themes)) if (item.theme.label === label) return t(item.textIndex);
          return label;
        }} />
        <section className="space-y-4">
          <h3 className="text-xl font-black">{t(3)}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {translatedModules.map(({ module, titleIndex, themes }) => (
              <div key={module.id} className="rounded-2xl border border-slate-200 p-5">
                <h4 className="font-extrabold">{t(titleIndex)}</h4>
                <p className="mt-1 text-xs text-slate-500">{t(4)}: {module.answered}/20</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {themes.map(({ theme, textIndex }) => (
                    <li key={theme.label} className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                      <span>{t(textIndex)}</span><strong>{theme.count}</strong>
                    </li>
                  ))}
                  {!themes.length && <li className="text-slate-500">{t(flatText.length - 1)}</li>}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5">
          <h3 className="text-lg font-black">{t(5)}</h3>
          <p className="mt-1 text-sm">{t(6)}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {profile.priorities.map((priority, index) => <li key={priority}>{t(prioritiesStart + index)}</li>)}
          </ul>
          <p className="mt-3 text-sm">{t(7)}</p>
        </section>
        <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5"><h3 className="text-lg font-black">{lang === "hinglish" ? "Category-specific action plan" : "Category-specific action plan"}</h3><p className="mt-1 text-sm">{lang === "hinglish" ? "Ek waqt mein ek practical step chunein; apne time, experience aur current opportunities ke mutabik plan adjust karein." : "Choose one practical step at a time; adjust the plan to your time, experience and current opportunities."}</p><ol className="mt-4 space-y-3">{graduatePlan.map(([title, action, page]) => <li key={title} className="rounded-2xl border border-violet-100 bg-white p-4"><h4 className="font-extrabold">{title}</h4><p className="mt-1 text-sm leading-relaxed">{action}</p><Link href={assessment.guideUnlocked ? `/guide#graduate-guide-page-${page}` : "/pay?kind=guide"} className="mt-2 inline-block text-sm font-bold text-indigo-700 underline">{assessment.guideUnlocked ? (lang === "hinglish" ? "Related worksheet kholein" : "Open related worksheet") : (lang === "hinglish" ? "Related worksheet unlock karein" : "Unlock related worksheet")} →</Link></li>)}</ol></section>
        <footer className="rounded-2xl bg-slate-900 p-5 text-sm leading-relaxed text-white">
          {t(flatText.length - 3)} {t(flatText.length - 2)}
        </footer>
      </article>
      <div className="no-print mt-5"><ShareBar code={getUserReferralCode(user)} /></div>
    </AppShell>
  );
}

function PremiumSchoolReport({ user, assessment, lang, trialDemo, pdfLoading, onDownload, setLang }: { user: User; assessment: Assessment; lang: string; trialDemo: boolean; pdfLoading: boolean; onDownload: () => void; setLang: (code: "en" | "hi" | "hinglish") => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(900);
  useEffect(() => {
    const previousTitle = document.title;
    const completedAt = assessment.completedAt || assessment.createdAt;
    const dateStamp = new Date(completedAt).toISOString().slice(0, 10);
    document.title = `${user.name} - Skill Test - ${dateStamp}`;
    return () => { document.title = previousTitle; };
  }, [user.name, assessment.completedAt, assessment.createdAt]);
  const sendReportData = useCallback(() => {
    const payload = {
      type: "brainorax-premium-report-data",
      payload: {
        trialDemo,
        user: { name: user.name, classGrade: user.classGrade, schoolName: user.schoolName, role: user.role },
        assessment: {
          track: assessment.track,
          completedAt: assessment.completedAt || assessment.createdAt,
          questionIds: assessment.questionIds,
          answeredCount: assessment.questionIds.filter((questionId) => Boolean(assessment.answers[questionId])).length,
          report: assessment.report,
        },
        language: lang === "hi" ? "hi" : "en",
      },
    };
    frameRef.current?.contentWindow?.postMessage(payload, window.location.origin);
  }, [user.name, user.classGrade, user.role, assessment, lang, trialDemo]);

  useEffect(() => { sendReportData(); }, [sendReportData]);

  useEffect(() => {
    frameRef.current?.contentWindow?.postMessage({ type: "brainorax-report-pdf-status", pdfLoading }, window.location.origin);
  }, [pdfLoading]);

  useEffect(() => {
    const revealVisibleSections = () => {
      const frame = frameRef.current;
      const frameDocument = frame?.contentDocument;
      if (!frame || !frameDocument) return;
      const frameTop = frame.getBoundingClientRect().top;
      frameDocument.querySelectorAll<HTMLElement>(".reveal:not(.on)").forEach((section) => {
        const sectionTop = frameTop + section.getBoundingClientRect().top;
        const sectionBottom = sectionTop + section.getBoundingClientRect().height;
        if (sectionTop < window.innerHeight * 0.9 && sectionBottom > 64) section.classList.add("on");
      });
    };
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === "brainorax-report-language-changed") {
        const nextLanguage = event.data.language;
        if ((nextLanguage === "en" || nextLanguage === "hi") && nextLanguage !== lang) setLang(nextLanguage);
        return;
      }
      if (event.data?.type === "brainorax-download-result-pdf") {
        onDownload();
        return;
      }
      if (event.data?.type === "brainorax-report-height") {
        setFrameHeight(Math.max(600, Math.ceil(Number(event.data.height) || 0)));
        requestAnimationFrame(revealVisibleSections);
      }
      if (event.data?.type === "brainorax-report-rendered") requestAnimationFrame(revealVisibleSections);
    };
    window.addEventListener("message", handleMessage);
    window.addEventListener("scroll", revealVisibleSections, { passive: true });
    window.addEventListener("resize", revealVisibleSections);
    return () => {
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("scroll", revealVisibleSections);
      window.removeEventListener("resize", revealVisibleSections);
    };
  }, [lang, onDownload, setLang]);

  return <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)}>
    <div className="w-full">
      <iframe ref={frameRef} title="Personalized Class 9–12 human potential report" src="/reports/Brainorax_Premium_Report_Live_EnHi.html?embedded=1" onLoad={() => {
        sendReportData();
        const printButton = frameRef.current?.contentDocument?.querySelector<HTMLButtonElement>(".tools .hot");
        if (printButton) printButton.hidden = true;
      }} style={{ height: frameHeight }} className="block w-full border-0 bg-[#f3f5fb]" />
    </div>
  </AppShell>;
}

function ReportInner() {
  const router = useRouter();
  const params = useSearchParams();
  const assessmentId = params.get("assessmentId")?.trim() || "";
  const { lang, setLang } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [trialDemo, setTrialDemo] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [noReport, setNoReport] = useState(false);
  const [loadError, setLoadError] = useState("");
  const guidePrice = getGuidePrice(Boolean(user?.schoolId));
  const launchOfferActive = isLaunchOfferActive();

  useEffect(() => {
    const endpoint = assessmentId ? `/api/me?assessmentId=${encodeURIComponent(assessmentId)}` : "/api/me";
    api<{ user: User | null; assessment?: Assessment }>(endpoint).then((d) => {
      if (!d.user) return router.push("/login");
      setUser(d.user);
      if (!d.assessment || d.assessment.status !== "completed") {
        setNoReport(true);
        return;
      }
      if (d.assessment.track === "parents" || d.assessment.track === "jobseeker") {
        router.replace("/dashboard");
        return;
      }
      if (!d.assessment.report) {
        setLoadError("Your assessment is complete, but its report could not be prepared. Please refresh or contact your school administrator.");
        return;
      }
      setAssessment(d.assessment);
    }).catch((cause) => setLoadError(cause instanceof Error ? cause.message : "Could not load your report. Please try again."));
  }, [assessmentId, router]);

  useEffect(() => {
    fetch("/api/account/institution").then((response) => response.ok ? response.json() : null).then((data) => {
      const institution = data?.institution;
      setTrialDemo(Boolean(institution?.demoOnly));
    }).catch(() => setTrialDemo(false));
  }, []);

  const handlePdfDownload = useCallback(async () => {
    if (!user || !assessment) return;
    setPdfLoading(true);
    const safeName = user.name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || "Student";
    const testLabel = assessment.track === "parents" ? "Parent_Test"
      : assessment.track === "jobseeker" ? "Career_Test"
        : assessment.track === "graduate" ? "Graduate_Test" : "Skill_Test";
    const completedAt = assessment.completedAt || assessment.createdAt;
    const dateStamp = new Date(completedAt).toISOString().slice(0, 10);
    const pdfLanguage = lang === "hi" ? "hi" : "en";
    const filename = `BrainOrax_${testLabel}_${safeName}_${dateStamp}_${pdfLanguage}.pdf`;

    try {
      // Resolve the current server-side account mode at download time too, so a
      // newly-created demo session cannot miss its PDF watermark during loading.
      let isDemoAccount = trialDemo;
      try {
        const institutionResponse = await fetch("/api/account/institution", { cache: "no-store" });
        if (institutionResponse.ok) {
          const institutionData = await institutionResponse.json();
          isDemoAccount = Boolean(institutionData?.institution?.demoOnly);
        }
      } catch {
        // Keep the already-loaded account state as a safe fallback.
      }

      // Capture the translated report that the student is currently viewing.
      // Keeping this client-side also preserves Hindi and other Unicode glyphs in the PDF.
      const report = document.querySelector<HTMLElement>("[data-report-pdf]");
      const premiumFrame = document.querySelector<HTMLIFrameElement>('iframe[title="Personalized Class 9–12 human potential report"]');
      if (premiumFrame) {
        const expectedLanguage = pdfLanguage;
        const deadline = Date.now() + 45000;
        let premiumReportReady = false;
        while (Date.now() < deadline) {
          const frameDocument = premiumFrame.contentDocument;
          const frameLanguage = frameDocument?.getElementById("lang") as HTMLSelectElement | null;
          const frameReport = frameDocument?.querySelector<HTMLElement>(".wrap");
          if (frameLanguage?.value === expectedLanguage && frameReport && !frameDocument?.getElementById("report-language-status") && frameReport.style.visibility !== "hidden") {
            premiumReportReady = true;
            break;
          }
          await new Promise((resolve) => window.setTimeout(resolve, 100));
        }
        if (!premiumReportReady) throw new Error("The selected report language is still preparing. Please try the download again.");
      }
      const premiumReport = premiumFrame?.contentDocument?.querySelector<HTMLElement>(".wrap");
      const reportContent = report || premiumReport;
      if (!reportContent) throw new Error("Report content is unavailable");
      if (report) await waitForTranslationIdle(lang, [report]);
      await waitForPdfImages(reportContent);

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const addDemoWatermark = () => {
        if (!isDemoAccount) return;
        pdf.setTextColor(190, 198, 211);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(27);
        pdf.text("Brainorax", pageW / 2, pageH / 2 - 3, { align: "center", angle: -28 });
        pdf.setFontSize(12);
        pdf.text("A career Guide Academy", pageW / 2, pageH / 2 + 7, { align: "center", angle: -28 });
      };
      const resultPages = Array.from(reportContent.querySelectorAll<HTMLElement>("[data-result-page]"));
      if (resultPages.length) {
        for (const [index, pageElement] of resultPages.entries()) {
          const canvas = await html2canvas(pageElement, {
            scale: isMobile ? 1.3 : 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            windowWidth: Math.max(900, pageElement.scrollWidth),
          });
          if (index > 0) pdf.addPage();
          const margin = 8;
          const fit = Math.min((pageW - margin * 2) / canvas.width, (pageH - margin * 2) / canvas.height);
          const imageW = canvas.width * fit;
          const imageH = canvas.height * fit;
          pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", (pageW - imageW) / 2, (pageH - imageH) / 2, imageW, imageH);
          canvas.width = canvas.height = 0;
        }
      } else {
        // Capture complete report blocks independently and flow them onto pages.
        // Fixed-height slicing of one long canvas cut cards and graphs in half.
        reportContent.querySelectorAll<HTMLElement>(".reveal").forEach((section) => section.classList.add("on"));
        const blocks = Array.from(reportContent.children).flatMap((child) => {
          // The premium report lives in an iframe, so its elements belong to a
          // different JS realm and fail `instanceof HTMLElement` in this page.
          if (child.nodeType !== 1) return [];
          const element = child as HTMLElement;
          return element.id === "report"
            ? Array.from(element.children).filter((item) => item.nodeType === 1) as HTMLElement[]
            : [element];
        });
        if (!blocks.length) throw new Error("Report chapters could not be found. Refresh the report and try again.");
        const margin = 8;
        const contentWidth = pageW - margin * 2;
        const contentHeight = pageH - margin * 2;
        let cursorY = margin;
        let hasContent = false;

        for (const block of blocks) {
          const canvas = await html2canvas(block, {
            scale: isMobile ? 1.3 : 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            windowWidth: Math.max(900, reportContent.scrollWidth),
          });
          if (!canvas.width || !canvas.height) throw new Error("A report section could not be rendered. Please refresh and try again.");
          const widthScale = contentWidth / canvas.width;
          const heightScale = contentHeight / canvas.height;
          const fit = Math.min(widthScale, heightScale);
          const imageW = canvas.width * fit;
          const imageH = canvas.height * fit;
          if (hasContent && cursorY + imageH > pageH - margin) {
            pdf.addPage();
            cursorY = margin;
            hasContent = false;
          }
          pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", (pageW - imageW) / 2, cursorY, imageW, imageH);
          cursorY += imageH + 4;
          hasContent = true;
          canvas.width = canvas.height = 0;
        }
      }

      if (isDemoAccount) {
        for (let page = 1; page <= pdf.getNumberOfPages(); page += 1) {
          pdf.setPage(page);
          addDemoWatermark();
        }
      }
      pdf.save(filename);
    } catch (error) {
      console.error("Translated report PDF generation failed:", error);
      window.alert("The PDF could not be generated. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  }, [user, assessment, lang, trialDemo]);

  if (loadError) {
    return <AppShell name={user?.name} role={user?.role}><main className="mx-auto max-w-2xl px-4 py-12"><section role="alert" className="rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-xl dark:border-rose-900 dark:bg-slate-900"><h1 className="text-2xl font-black text-slate-950 dark:text-white">Report could not load</h1><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{loadError}</p><button type="button" onClick={() => window.location.reload()} className="btn-primary mt-6 px-5 py-3 text-sm font-bold">Try again</button></section></main></AppShell>;
  }

  // Show guide screen when test not completed yet
  if (noReport) {
    return (
      <AppShell name={user?.name} role={user?.role}>
      <div className="min-h-[65vh] flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 px-4 py-8">
        <div className="w-full max-w-md space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white text-3xl font-black mx-auto shadow-lg shadow-indigo-500/30">
              B
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white font-heading">
              Your Report is Almost Ready!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete 3 simple steps to unlock your personalized career report
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {[
              { n: 1, icon: "✅", color: "from-emerald-500 to-teal-400", badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20", time: "Done!", title: "Account Created", desc: "You are already logged in. Great start!" },
              { n: 2, icon: "⚡", color: "from-indigo-600 to-cyan-500", badge: "bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 border-indigo-500/20", time: ["After Graduate", "Job Seeker Career Discovery", "Business Owners"].includes(user?.classGrade || "") ? "120 questions" : "100 questions", title: "Complete the Assessment", desc: user?.classGrade === "Job Seeker Career Discovery" ? "Answer six modules about job preferences and preparation. Your result reflects selected responses; it is not a diagnosis, skill test, or hiring prediction." : user?.classGrade === "Business Owners" ? "Answer six business-owner reflection modules. Your result shows selected responses and related topics, not a business-performance score or diagnosis." : "Answer questions about your interests and preferences. Results are exploratory guidance, not a psychological diagnosis." },
              { n: 3, icon: "📥", color: "from-purple-600 to-pink-500", badge: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/20", time: "After completion", title: "View Your Result", desc: "Review your personalized result in your account and download the available result PDF." },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-3.5 rounded-2xl p-4 bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${s.color} text-white flex items-center justify-center font-black text-base shrink-0 shadow-md`}>
                  {s.n}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{s.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${s.badge}`}>{s.icon} {s.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="space-y-2.5">
            <Link
              href="/assessment"
              className="btn-primary w-full py-3.5 px-6 text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 text-center"
            >
              <span>🚀</span> Start / Continue Assessment →
            </Link>
          </div>

          {/* Reassurance */}
          <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
            🔒 Your data is safe · {user?.classGrade === "Job Seeker Career Discovery" || user?.classGrade === "Business Owners" ? `${user.classGrade} result is free during the launch offer` : "Free to start during the launch offer"}
          </p>
        </div>
      </div>
      </AppShell>
    );
  }

  if (!user || !assessment?.report) {
    return <div className="p-10 text-center font-bold text-indigo-600">Loading report…</div>;
  }

  if (assessment.track === "graduate" && assessment.report.graduateProfile) {
    return (
      <GraduateReportView
        user={user}
        assessment={assessment}
        profile={assessment.report.graduateProfile}
        lang={lang}
        pdfLoading={pdfLoading}
        guidePrice={guidePrice}
        launchOfferActive={launchOfferActive}
        onDownload={handlePdfDownload}
        trialDemo={trialDemo}
      />
    );
  }

  if (assessment.track === "jobseeker" && assessment.report.jobSeekerProfile) {
    return <JobSeekerReportView user={user} assessment={assessment} profile={assessment.report.jobSeekerProfile} lang={lang} pdfLoading={pdfLoading} onDownload={handlePdfDownload} />;
  }


  if (assessment.track === "parents" && assessment.report.parentsProfile) {
    return <ParentsPremiumReport user={user} assessment={assessment} profile={assessment.report.parentsProfile} lang={lang} pdfLoading={pdfLoading} onDownload={handlePdfDownload} />;
  }

  if (user.role === "student" && (assessment.track === "junior" || assessment.track === "senior") && assessment.report) {
    return <PremiumSchoolReport user={user} assessment={assessment} lang={lang} trialDemo={trialDemo} pdfLoading={pdfLoading} onDownload={handlePdfDownload} setLang={setLang} />;
  }

  if ((assessment.track === "junior" || assessment.track === "senior") && assessment.report) {
    return <SchoolReportView user={user} assessment={assessment} report={assessment.report} lang={lang} pdfLoading={pdfLoading} guidePrice={guidePrice} launchOfferActive={launchOfferActive} regularPrice={GUIDE_REGULAR_PRICE} onDownload={handlePdfDownload} />;
  }

  const r = assessment.report;
  const isHindiOrRegional = lang !== "en";
  const localizedHindi = (text: string) => lang === "hinglish" ? romanizeHindi(text) : text;

  return (
    <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)}>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
            {assessment.track === "junior" ? "Class 9-10 Stream Discovery Report" : "Class 11-12 Career Discovery Report"}
          </p>
          <h1 className="text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white mt-0.5">
            {user.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelector shared />
          <ThemeToggle />
          <button
            onClick={handlePdfDownload}
            disabled={pdfLoading}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs md:text-sm font-extrabold shadow-md flex items-center gap-2 cursor-pointer transition-all"
          >
            {pdfLoading ? "⏳ Generating…" : "📄 Download Test Result (PDF)"}
          </button>
          <Link
            href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"}
            className="btn-primary px-6 py-2.5 text-xs md:text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer"
          >
            📘 Unlock Full Career Booklet @ ₹{guidePrice}{launchOfferActive ? ` (was ₹${GUIDE_REGULAR_PRICE})` : ""}
          </Link>
        </div>
      </div>

      <article data-report-pdf className="space-y-8 rounded-[36px] glass bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl p-6 md:p-10 shadow-2xl dark:border-slate-800 print:shadow-none print:bg-white print:text-black">

        {/* Personalized Greeting Header */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 p-6 text-white shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-[11px] font-mono font-bold uppercase tracking-wider mb-2">
                Brainorax Assessment Result
              </span>
              <h2 className="text-2xl md:text-3xl font-black font-heading tracking-tight">
                Namaste, {user.name}! 🙏
              </h2>
              <p className="mt-1 text-xs md:text-sm text-indigo-100 max-w-2xl leading-relaxed">
                Here is your personalized career discovery snapshot based on your responses. Use it as one input alongside conversations with parents, teachers, and counselors.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-3 text-center shrink-0">
              <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-200 block">Class</span>
              <span className="font-extrabold text-sm text-white">Class {user.classGrade}{user.schoolName ? ` · ${user.schoolName}` : ""}</span>
            </div>
          </div>
        </div>

        {/* Intelligence Test Header Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 py-3.5 text-center text-xs font-black uppercase tracking-[0.25em] text-cyan-400 border border-indigo-500/30 shadow-md">
          Multiple Intelligence Test Results
        </div>

        {/* Horizontal Bar Chart for MI Scores */}
        <HBarChart title="Multiple Intelligence Profile (MI Test Result)" items={r.miScores} hindi={isHindiOrRegional} hinglish={lang === "hinglish"} />

        <div className="grid gap-6 md:grid-cols-[1fr_220px]">
          <ScoreTable title={isHindiOrRegional ? localizedHindi("इंटेलिजेंस टाइप") : "Intelligence Type"} items={r.miScores} hindi={isHindiOrRegional} hinglish={lang === "hinglish"} />
          <BandLegend />
        </div>

        {/* Learning Style & Stream Selection Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <ScoreTable title={isHindiOrRegional ? localizedHindi("लर्निंग स्टाइल") : "Learning Style"} items={r.learningStyle} hindi={isHindiOrRegional} hinglish={lang === "hinglish"} headerColor="from-amber-600 to-orange-600" />
            <VBarChart title="Learning Style Score" items={r.learningStyle} hindi={isHindiOrRegional} hinglish={lang === "hinglish"} />
          </div>
          <div className="space-y-4">
            <ScoreTable title={isHindiOrRegional ? localizedHindi("स्ट्रीम सिलेक्शन") : "Stream Selection"} items={r.streamScores} hindi={isHindiOrRegional} hinglish={lang === "hinglish"} headerColor="from-teal-600 to-emerald-600" />
            <VBarChart title="Stream Selection Score" items={r.streamScores} hindi={isHindiOrRegional} hinglish={lang === "hinglish"} />
          </div>
        </div>

        {/* Executive Summary */}
        <section className="glass rounded-3xl p-6 border border-indigo-100 dark:border-slate-800 space-y-2">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {isHindiOrRegional ? localizedHindi("सारांश") : "Executive Snapshot"}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {isHindiOrRegional ? localizedHindi(r.summaryHi) : r.summary}
          </p>
        </section>

        {/* Score Transparency & Meaning Callout */}
        <div className="rounded-3xl bg-indigo-50/90 dark:bg-slate-800/90 border border-indigo-200 dark:border-slate-700 p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-cyan-400 font-extrabold text-sm font-heading">
            <span>💡 Score Meaning & Self-Discovery Note</span>
          </div>
          <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Scores (e.g. Mindset 33/100 or Aptitude 30/100) are <strong>not marks or capacity limits</strong>. They summarize responses in this assessment and are exploratory guidance, not a validated psychological measure or diagnosis. A lower score does not mean you lack intelligence or capability.
          </p>
          <div className="grid gap-2 sm:grid-cols-3 pt-1 text-xs">
            <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl border border-indigo-100 dark:border-slate-700">
              <strong className="block text-indigo-600 dark:text-indigo-400 mb-0.5">Meaning</strong>
              Shows your current dominant problem-solving preferences.
            </div>
            <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl border border-indigo-100 dark:border-slate-700">
              <strong className="block text-indigo-600 dark:text-indigo-400 mb-0.5">Limitation</strong>
              This assessment does not predict exam results or guarantee career success.
            </div>
            <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl border border-indigo-100 dark:border-slate-700">
              <strong className="block text-indigo-600 dark:text-indigo-400 mb-0.5">Actionable Step</strong>
              Focus on 30-day mini career experiments before locking any subject choices.
            </div>
          </div>
        </div>

        {/* High-Impact Hero Curiosity Banner for Top 3 Categories & PDF Booklet */}
        <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 p-6 md:p-8 border border-indigo-500/40 shadow-2xl text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-xs font-mono text-cyan-300 font-bold uppercase tracking-wider">
              🎯 Top 3 Personalized Category Recommendation
            </div>
            <h3 className="text-xl md:text-2xl font-black font-heading leading-tight text-white">
              Explore these three categories from your assessment results
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-3xl">
              Kya aap jaan na chahte hain ki in 3 Categories ke liye Class 11-12 mein kon-kon se main subjects lene honge? College/Graduation ke 1st Year, 2nd Year aur 3rd Year mein kya-kya sikhaya jaata hai? Kaun-kaun se top colleges aur high-paying jobs milenge?
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={handlePdfDownload}
                disabled={pdfLoading}
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs md:text-sm font-extrabold shadow-lg flex items-center gap-2"
              >
                {pdfLoading ? "⏳ Generating…" : "📄 Free Test Result PDF"}
              </button>
              <Link
                href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"}
                className="btn-primary px-6 py-3 text-xs md:text-sm font-extrabold shadow-lg shadow-indigo-500/30"
              >
                📘 Unlock Full Career Booklet @ ₹{guidePrice}{launchOfferActive ? ` (was ₹${GUIDE_REGULAR_PRICE})` : ""}
              </Link>
            </div>
          </div>
        </div>

        {/* Top 3 Career & Stream Recommendations Grid */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {isHindiOrRegional ? localizedHindi("टॉप 3 सिफारिशें (मार्गदर्शन केवल)") : "Top 3 Personalized Career & Stream Recommendations"}
          </h3>
          <div className="grid gap-6">
            {r.topCareers.map((c, i) => (
              <div
                key={c.title}
                className="glass rounded-3xl border border-indigo-100 dark:border-slate-800 p-6 shadow-sm hover:border-indigo-500 transition-all space-y-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                    #{i + 1} Recommendation · {c.cluster}
                  </span>
                  <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    {c.match}% Match
                  </span>
                </div>
                <h4 className="text-xl font-black font-heading text-slate-900 dark:text-white">
                  {isHindiOrRegional ? localizedHindi(c.titleHi) : c.title}
                </h4>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isHindiOrRegional ? localizedHindi(c.reasonHi) : c.reason}
                </p>

                {/* 3 Strategic Explanation Sections */}
                <div className="grid gap-3 sm:grid-cols-3 pt-2 text-xs">
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-slate-800/70 p-3.5 border border-indigo-100 dark:border-slate-700">
                    <strong className="block text-indigo-700 dark:text-indigo-300 font-extrabold mb-1">🔍 Why this appeared</strong>
                    Matches {c.cluster} interest pattern & problem-solving responses.
                  </div>
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-slate-800/70 p-3.5 border border-indigo-100 dark:border-slate-700">
                    <strong className="block text-indigo-700 dark:text-indigo-300 font-extrabold mb-1">🧪 Try this mini experiment</strong>
                    {c.learn?.slice(0, 2).join(", ") || "Hands-on project & research."}
                  </div>
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-slate-800/70 p-3.5 border border-indigo-100 dark:border-slate-700">
                    <strong className="block text-indigo-700 dark:text-indigo-300 font-extrabold mb-1">📌 Before final decision</strong>
                    Verify Class 11 {c.cluster} subjects & discuss with teacher.
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Action Roadmap */}
        <section className="space-y-3">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {isHindiOrRegional ? localizedHindi("आगे का 3-स्टेप रोडमैप") : "Personal Growth Roadmap (30, 90 & 365 Days)"}
          </h3>
          <ol className="space-y-2.5">
            {(isHindiOrRegional ? r.roadmapHi : r.roadmap).map((step, idx) => (
              <li
                key={step}
                className="rounded-2xl bg-indigo-50/80 dark:bg-slate-800/80 border border-indigo-100/60 dark:border-slate-700 px-5 py-4 text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{isHindiOrRegional ? localizedHindi(step) : step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Parent & Teacher Guidance Section */}
        <div className="rounded-3xl bg-slate-900 text-white p-6 md:p-8 space-y-3 border border-slate-800 shadow-xl">
          <h4 className="text-base md:text-lg font-extrabold font-heading text-cyan-400">
            👨‍👩‍👧 Parent & Teacher Guidance Note
          </h4>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Support the student by encouraging practical exploration rather than forcing rigid career choices. Allow them to conduct 30-day mini career experiments, explore subject syllabus, and discuss interests openly without comparative pressure.
          </p>
        </div>

        {/* Guidance Disclaimer Note (Preserved Exactly as Requested) */}
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-5 py-4 text-xs font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
          This is for guidance purpose only. Brainorax does not lock your stream, college or job. Top 3 are recommendations. The full subject-to-job guide is available separately for ₹{guidePrice}{launchOfferActive ? ` (launch offer; regular ₹${GUIDE_REGULAR_PRICE})` : ""}. University recommendations will be added when partner institutes join.
        </div>

        {/* Report Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-white shadow-md">
          <span className="text-xs font-black uppercase tracking-widest font-heading">
            Career Guidance Report · Brainorax
          </span>
          <span className="text-xs font-semibold">brainorax.com · Generated from your responses</span>
        </div>
      </article>

      {/* Bottom Unlock PDF & Share Bar Grid */}
      <div className="no-print mt-6 grid gap-5 md:grid-cols-2">
        <div className="glass rounded-3xl p-6 border border-indigo-100 dark:border-slate-800 space-y-4">
          <p className="font-extrabold text-slate-900 dark:text-white text-base font-heading">
            Download Options
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Download your free 1-page Test Result summary, or unlock the ₹{guidePrice} Career Guide Booklet{launchOfferActive ? ` (launch offer; regular ₹${GUIDE_REGULAR_PRICE})` : ""} containing degree roadmaps, subject choices, and entrance exam guidance.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handlePdfDownload}
              disabled={pdfLoading}
              className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold shadow-md inline-flex items-center gap-2"
            >
              {pdfLoading ? "⏳ Generating…" : "📄 Download Test Result (PDF)"}
            </button>
            <Link
              href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"}
              className="btn-primary inline-flex px-6 py-2.5 text-xs font-extrabold shadow-md"
            >
              📘 Unlock Full Booklet @ ₹{guidePrice}
            </Link>
          </div>
        </div>
        <ShareBar code={getUserReferralCode(user)} />
      </div>
    </AppShell>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold text-indigo-600">Loading report…</div>}>
      <ReportInner />
    </Suspense>
  );
}

