"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import { useLanguage } from "@/components/language-context";
import type { BusinessOwnerProfile, WorkingProfessionalProfile, User } from "@/lib/types";

type ReflectionProfile = BusinessOwnerProfile | WorkingProfessionalProfile;

export function ReflectionGuidebook({ user, profile, category, onDownload, downloading }: { user: User; profile: ReflectionProfile; category: "businessowner" | "workingprofessional"; onDownload: () => void; downloading: boolean }) {
  const { lang } = useLanguage();
  const title = category === "businessowner" ? "Business Owners Reflection & Action Guide" : "Working Professionals Career Growth Guide";
  const label = category === "businessowner" ? "Business Owners" : "Working Professionals";
  const fixed = [title, "A practical workbook based on your selected assessment responses.", profile.disclaimer, "Your reflection themes", "Answered responses", "Use a theme to start a conversation or choose one small experiment. Counts describe selected answers; they are not ratings.", "A 30-day action plan", "Choose one priority, define a small action, and review what you learn. Adapt the steps to your circumstances.", "Week 1 · Notice", "Choose one theme that matters now. Write down one real example and what you would like to understand better.", "Week 2 · Explore", "Ask a trusted colleague, mentor, or business peer for a different perspective. Verify important information before acting.", "Week 3 · Try", "Test one low-risk change: a skill practice, workflow adjustment, customer conversation, delegation, or boundary.", "Week 4 · Review", "What changed? What did you learn? Keep, adjust, or stop the experiment and choose one next step.", "Reflection worksheet", "What matters most right now?", "What evidence or information do I need?", "Who can offer useful feedback?", "What is one action I can complete this week?", "Review date", "This guide supports reflection and planning. It is not a business, employment, financial, legal, performance, or psychological evaluation.", `Brainorax · ${label}`];
  const detailTexts = profile.modules.flatMap((module) => [module.title, ...module.themes.flatMap((theme) => [theme.label, "reflectionPrompt" in theme ? theme.reflectionPrompt : `${theme.count} responses connected with this theme.`]), ...module.observations.slice(0, 3).flatMap((item) => [item.prompt, `Selected response: ${item.selectedResponse}`])]);
  const strings = [...fixed, ...detailTexts];
  const [translated, setTranslated] = useState<string[]>([]);
  const [ready, setReady] = useState(lang === "en");
  useEffect(() => {
    let active = true;
    if (lang === "en") { setTranslated([]); setReady(true); return; }
    setReady(false);
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: strings, target: lang }) }).then((response) => response.json()).then((data) => { if (active && Array.isArray(data.translations)) { setTranslated(data.translations); setReady(data.translations.length === strings.length); } }).catch(() => { if (active) setReady(false); });
    return () => { active = false; };
  // Profiles are immutable when the assessment is complete.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, user.id]);
  const t = (index: number) => translated[index] || strings[index];
  let cursor = fixed.length;
  const modules = profile.modules.map((module) => {
    const moduleTitle = cursor++;
    const themes = module.themes.map((theme) => { const labelIndex = cursor++; const detailIndex = cursor++; return { theme, labelIndex, detailIndex }; });
    const observations = module.observations.slice(0, 3).map((item) => { const prompt = cursor++; const response = cursor++; return { item, prompt, response }; });
    return { module, moduleTitle, themes, observations };
  });
  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mx-auto mb-5 flex max-w-5xl flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">{label}</p><h1 className="text-2xl font-black text-slate-900 dark:text-white">{title}</h1></div><div className="flex flex-wrap items-center gap-2"><LanguageSelector /><ThemeToggle /><button onClick={onDownload} disabled={downloading || !ready} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{downloading ? "Preparing PDF…" : !ready ? "Preparing selected language…" : "Download Guidebook PDF"}</button></div></div>
    <div className="track-guide-pages booklet-container mx-auto max-w-5xl space-y-5">
      <article className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-indigo-700">{t(23)}</p><h2 className="mt-10 text-4xl font-black">{t(0)}</h2><p className="mt-4 text-lg">{user.name}</p><p className="mt-8 rounded-2xl bg-indigo-50 p-5 text-sm leading-7">{t(1)} {t(2)}</p><h3 className="mt-10 text-xl font-bold">{t(3)}</h3><p className="mt-2 text-sm">{t(5)}</p><ul className="mt-4 list-disc space-y-2 pl-6">{profile.modules.map((module, index) => <li key={module.id}>{t(modules[index].moduleTitle)}</li>)}</ul></article>
      {modules.map(({ module, moduleTitle, themes, observations }, index) => <article key={module.id} className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-cyan-700">{label} · {index + 1}/{modules.length}</p><h2 className="mt-2 text-2xl font-black">{t(moduleTitle)}</h2><p className="mt-2 text-sm text-slate-600">{t(4)}: {module.answered}/20</p><div className="mt-6 space-y-3">{themes.map(({ theme, labelIndex, detailIndex }) => <div key={labelIndex} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold">{t(labelIndex)} <span className="text-xs font-normal text-slate-500">· {"answered" in theme ? theme.answered : theme.count}</span></h3><p className="mt-1 text-sm leading-6">{t(detailIndex)}</p></div>)}</div><h3 className="mt-7 font-bold">{t(16)}</h3><div className="mt-3 space-y-3">{observations.map(({ item, prompt, response }) => <div key={item.questionId} className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-semibold">{t(prompt)}</p><p className="mt-1 text-sm text-indigo-700">{t(response)}</p></div>)}</div><p className="mt-6 border-t pt-4 text-sm font-semibold">{t(17)}</p><p className="mt-2 border-b border-dashed border-slate-400 pb-3 text-sm">________________________________________________________</p></article>)}
      <article className="track-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 text-slate-900 shadow-xl md:p-12"><h2 className="text-2xl font-black">{t(6)}</h2><p className="mt-2 text-sm">{t(7)}</p><div className="mt-6 space-y-4">{[[8, 9], [10, 11], [12, 13], [14, 15]].map(([heading, body]) => <div key={heading} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold">{t(heading)}</h3><p className="mt-2 text-sm leading-6">{t(body)}</p></div>)}</div><h3 className="mt-8 text-lg font-bold">{t(16)}</h3><ul className="mt-3 space-y-2 text-sm">{[17, 18, 19, 20, 21].map((index) => <li key={index} className="border-b border-dashed border-slate-300 pb-2">{t(index)}: _______________________________________</li>)}</ul><p className="mt-8 text-xs leading-6 text-slate-500">{t(22)}</p><p className="mt-5 text-xs text-slate-400">{t(23)} · {user.name}</p></article>
    </div>
  </AppShell>;
}
