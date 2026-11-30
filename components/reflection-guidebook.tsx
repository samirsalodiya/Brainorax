"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import { useLanguage } from "@/components/language-context";
import type { User } from "@/lib/types";

type ReflectionModuleTheme = { label: string; count?: number; answered?: number; reflectionPrompt?: string; id?: string };
type ReflectionObservation = { questionId: string; prompt: string; selectedResponse: string };
type ReflectionModule = { id: string; title: string; answered: number; themes: ReflectionModuleTheme[]; observations: ReflectionObservation[] };
type ReflectionProfile = { disclaimer: string; modules: ReflectionModule[]; priorities?: unknown[]; nextActions?: string[] };

export function ReflectionGuidebook({ user, profile, category, onDownload, downloading }: { user: User; profile: ReflectionProfile; category: "businessowner" | "workingprofessional"; onDownload: () => void; downloading: boolean }) {
  const { lang } = useLanguage();
  const title = category === "businessowner" ? "Business Owners Reflection & Action Guide" : "Working Professionals Career Growth Guide";
  const label = category === "businessowner" ? "Business Owners" : "Working Professionals";
  const fixed = [title, "A practical workbook based on your selected assessment responses.", profile.disclaimer, "Your reflection themes", "Answered responses", "Use a theme to start a conversation or choose one small experiment. Counts show how often a theme appeared in your selected answers.", "A 30-day action plan", "Choose one priority, define a small action, and review what you learn. Adapt the steps to your circumstances.", "Week 1 · Notice", "Choose one theme that matters now. Write down one real example and what you would like to understand better.", "Week 2 · Explore", "Ask a trusted colleague, mentor, or business peer for a different perspective. Verify important information before acting.", "Week 3 · Try", "Test one low-risk change: a skill practice, workflow adjustment, customer conversation, delegation, or boundary.", "Week 4 · Review", "What changed? What did you learn? Continue or adjust the experiment and choose one next step.", "Reflection worksheet", "What matters most right now?", "What evidence or information do I need?", "Who can offer useful feedback?", "What is one action I can complete this week?", "Review date", "This guide supports reflection and planning. Outcomes depend on individual circumstances; use the pages to organize questions, experiments, and follow-up.", `Brainorax · ${label}`];
  const additionalPages = category === "businessowner" ? [
    ["1 · Customer and need snapshot", "Describe one customer group and a need you hear about. Use real conversations and keep personal customer details private. Worksheet: Customer group ____ | Need or task ____ | What I heard ____ | One question to validate ____."],
    ["2 · Make the offer easy to explain", "A clear description helps you check whether people understand what you provide. Worksheet: We help ____ with ____ by ____ | What is included ____ | What a customer can expect ____ | What I want to clarify ____."],
    ["3 · Customer feedback conversation", "Invite practical feedback with open questions and listen for patterns. Worksheet: What was useful? ____ | What could be clearer? ____ | What did you expect? ____ | One change to explore ____."],
    ["4 · Map one workflow", "Choose a routine process and note where information, time, or handoffs matter. Worksheet: Start ____ | Steps ____ | Handoff ____ | What works well ____ | One small improvement to test ____."],
    ["5 · Owner time and delegation map", "Review your week to find work that needs your attention and work that may be documented or shared. Worksheet: Must stay with me ____ | Can be documented ____ | Could be shared with support ____ | First conversation or checklist ____."],
    ["6 · Simple weekly business pulse", "Track a few measures that help you learn about activity. Choose measures that fit your business and use emerging patterns to decide what to explore next. Worksheet: Customer inquiries ____ | Follow-ups ____ | Work completed ____ | Costs to review ____ | One observation ____."],
    ["7 · 30-day experiment and follow-up", "Choose one manageable change, define what you want to learn, and review it with your team or trusted adviser. Worksheet: Change to try ____ | Starting point ____ | Check-in date ____ | What we noticed ____ | Continue, adjust, or explore ____."]
  ] : [
    ["1 · Work energy and priorities", "Notice which tasks feel meaningful, engaging, or ready for a fresh approach. Worksheet: Energising task ____ | Skill I used ____ | What supported me ____ | One thing to explore ____."],
    ["2 · Strengths and evidence map", "Collect examples of contributions you are comfortable sharing. Worksheet: Situation ____ | My contribution ____ | Strength or skill ____ | Evidence or feedback ____ | Next chance to practice ____."],
    ["3 · Choose a skill-growth sprint", "Pick one skill that connects with your interests and current opportunities. Worksheet: Skill ____ | Small weekly practice ____ | Resource or colleague ____ | Work sample or evidence ____ | Review date ____."],
    ["4 · Plan a feedback conversation", "A specific question can make feedback easier to use. Worksheet: Work area ____ | Example to discuss ____ | Question I will ask ____ | One idea I want to try ____ | Follow-up date ____."],
    ["5 · Focus and boundaries planner", "Plan your priorities and communicate what helps you do focused work. Worksheet: One priority ____ | Time to protect ____ | Support or information needed ____ | A respectful conversation to have ____."],
    ["6 · Career experiment", "Try a small, reversible step to learn more about a role, responsibility, or way of working. Worksheet: Question I want to explore ____ | Low-risk step ____ | Person to ask ____ | What I learned ____ | Next option ____."],
    ["7 · 30-day growth review", "Review learning and choose a next step that fits your goals and circumstances. Worksheet: What I tried ____ | Evidence of learning ____ | Feedback I received ____ | What I want to continue ____ | Next review date ____."]
  ];
  const detailTexts = profile.modules.flatMap((module) => [module.title, ...module.themes.flatMap((theme) => [theme.label, "reflectionPrompt" in theme ? theme.reflectionPrompt : `${theme.count} responses connected with this theme.`]), ...module.observations.slice(0, 3).flatMap((item) => [item.prompt, `Selected response: ${item.selectedResponse}`])]);
  const strings = [...fixed, ...additionalPages.flat(), ...detailTexts];
  const [translated, setTranslated] = useState<string[]>([]);
  const [ready, setReady] = useState(lang === "en");
  useEffect(() => {
    let active = true;
    if (lang === "en") { setTranslated([]); setReady(true); return; }
    setReady(false);
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: strings, target: lang }) }).then((response) => response.json()).then((data) => { if (active && Array.isArray(data.translations)) { setTranslated(data.translations); setReady(data.translations.length === strings.length); } }).catch(() => { if (active) setReady(false); });
    return () => { active = false; };
  // Profiles are immutable when the assessment is complete.
  }, [lang, user.id]);
  const t = (index: number) => translated[index] || strings[index];
  let cursor = fixed.length + additionalPages.length * 2;
  const modules = profile.modules.map((module) => {
    const moduleTitle = cursor++;
    const themes = module.themes.map((theme) => { const labelIndex = cursor++; const detailIndex = cursor++; return { theme, labelIndex, detailIndex }; });
    const observations = module.observations.slice(0, 3).map((item) => { const prompt = cursor++; const response = cursor++; return { item, prompt, response }; });
    return { module, moduleTitle, themes, observations };
  });
  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mx-auto mb-5 flex max-w-5xl flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">{label}</p><h1 className="text-2xl font-black text-slate-900 dark:text-white">{title}</h1></div><div className="flex flex-wrap items-center gap-2"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={downloading || !ready} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{downloading ? "Preparing PDF…" : !ready ? "Preparing selected language…" : "Download Guidebook PDF"}</button></div></div>
    <div className="track-guide-pages booklet-container mx-auto max-w-5xl space-y-5">
      <article className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-indigo-700">{t(23)}</p><h2 className="mt-10 text-4xl font-black">{t(0)}</h2><p className="mt-4 text-lg">{user.name}</p><p className="mt-8 rounded-2xl bg-indigo-50 p-5 text-sm leading-7">{t(1)} {t(2)}</p><h3 className="mt-10 text-xl font-bold">{t(3)}</h3><p className="mt-2 text-sm">{t(5)}</p><ul className="mt-4 list-disc space-y-2 pl-6">{profile.modules.map((module, index) => <li key={module.id}>{t(modules[index].moduleTitle)}</li>)}</ul></article>
      {modules.map(({ module, moduleTitle, themes, observations }, index) => <article key={module.id} className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-cyan-700">{label} · {index + 1}/{modules.length}</p><h2 className="mt-2 text-2xl font-black">{t(moduleTitle)}</h2><p className="mt-2 text-sm text-slate-600">{t(4)}: {module.answered}/20</p><div className="mt-6 space-y-3">{themes.map(({ theme, labelIndex, detailIndex }) => <div key={labelIndex} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold">{t(labelIndex)} <span className="text-xs font-normal text-slate-500">· {"answered" in theme ? theme.answered : theme.count}</span></h3><p className="mt-1 text-sm leading-6">{t(detailIndex)}</p></div>)}</div><h3 className="mt-7 font-bold">{t(16)}</h3><div className="mt-3 space-y-3">{observations.map(({ item, prompt, response }) => <div key={item.questionId} className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-semibold">{t(prompt)}</p><p className="mt-1 text-sm text-indigo-700">{t(response)}</p></div>)}</div><p className="mt-6 border-t pt-4 text-sm font-semibold">{t(17)}</p><p className="mt-2 border-b border-dashed border-slate-400 pb-3 text-sm">________________________________________________________</p></article>)}
      <article className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><h2 className="text-2xl font-black">{t(6)}</h2><p className="mt-2 text-sm">{t(7)}</p><div className="mt-6 space-y-4">{[[8, 9], [10, 11], [12, 13], [14, 15]].map(([heading, body]) => <div key={heading} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold">{t(heading)}</h3><p className="mt-2 text-sm leading-6">{t(body)}</p></div>)}</div><h3 className="mt-8 text-lg font-bold">{t(16)}</h3><ul className="mt-3 space-y-2 text-sm">{[17, 18, 19, 20, 21].map((index) => <li key={index} className="border-b border-dashed border-slate-300 pb-2">{t(index)}: _______________________________________</li>)}</ul><p className="mt-8 text-xs leading-6 text-slate-500">{t(22)}</p><p className="mt-5 text-xs text-slate-400">{t(23)} · {user.name}</p></article>
      {additionalPages.map((_, index) => { const base = fixed.length + index * 2; return <article key={index} className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-cyan-700">{label} · {index + 9}/15</p><h2 className="mt-5 text-2xl font-black">{t(base)}</h2><p className="mt-4 text-sm leading-7">{t(base + 1)}</p><div className="mt-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-5"><h3 className="font-bold">{lang === "hinglish" ? "Aapka worksheet" : "Your worksheet"}</h3><p className="mt-3 text-sm leading-8">{lang === "hinglish" ? "Apne jawab yahan likhein ya alag notes mein save karein." : "Write your notes here or save them in a separate journal."}</p><div className="mt-6 space-y-6">{[1, 2, 3, 4].map((line) => <div key={line} className="border-b border-dashed border-slate-400" />)}</div></div><p className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500">{lang === "hinglish" ? "Agla step: is worksheet se ek chhota action chunein aur apni suvidha ke hisaab se review date likhein." : "Follow-up: choose one small action from this worksheet and set a review date that works for you."}</p></article>; })}
    </div>
  </AppShell>;
}
