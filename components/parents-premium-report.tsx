"use client";

import { useEffect, useRef, useState } from "react";
import type { Assessment, ParentsProfile, User } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { ThemeToggle } from "@/components/theme";
import { LanguageSelector } from "@/components/language-selector";
import { getParentModuleName, getParentNextStep, getParentReflectionFocus } from "@/lib/parents-insights";

const weekTitles = ["Pehle sunne par focus", "Ek chhota change try karein", "Saath mein explore karein", "Review karke agla step chunein"];
const generalWeeks = ["Bachche se poochhein use kaunsi support helpful lagegi. Beech mein roke bina sunein.", "Ek routine ya support step chunein jo is hafte practical ho.", "Ek interest, padhai ka sawaal ya online-safety habit saath explore karein.", "Poochhein kya kaam aaya, kya nahi, aur agle hafte kya badalna hai."];

export function ParentsPremiumReport({ user, assessment, profile, lang, pdfLoading, onDownload }: { user: User; assessment: Assessment; profile: ParentsProfile; lang: string; pdfLoading: boolean; onDownload: () => void }) {
  const articleRef = useRef<HTMLElement>(null);
  const originals = useRef(new Map<Text, string>());
  const [ready, setReady] = useState(lang === "hinglish");
  const focuses = getParentReflectionFocus(profile, 3);
  const completedAt = assessment.completedAt || assessment.createdAt;
  const date = completedAt ? new Date(completedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "";
  const answered = profile.modules.reduce((sum, module) => sum + module.answered, 0);
  const plannedWeeks = generalWeeks.map((action, index) => ({ action: focuses[index] ? getParentNextStep(focuses[index].moduleId) : action, focus: focuses[index] }));

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (!node.textContent?.trim() || node.parentElement?.closest("[data-no-translate]")) continue;
      if (!originals.current.has(node)) originals.current.set(node, node.textContent);
      nodes.push(node);
    }
    if (lang === "hinglish") { nodes.forEach((node) => { node.textContent = originals.current.get(node) || node.textContent; }); setReady(true); return; }
    let active = true;
    setReady(false);
    const texts = nodes.map((node) => originals.current.get(node) || node.textContent || "");
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts, target: lang === "hi" || lang === "hindi" ? "hi" : "en" }) }).then((response) => response.json()).then((data) => {
      if (!active || !Array.isArray(data.translations) || data.translations.length !== nodes.length) return;
      nodes.forEach((node, index) => { node.textContent = data.translations[index]; }); setReady(true);
    }).catch(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [assessment.id, lang, profile]);

  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Parents · Family reflection</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div><div className="flex items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading || !ready} className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "PDF taiyar ho raha hai…" : !ready ? "Language taiyar ho rahi hai…" : "Download Result PDF"}</button></div></div>
    <article ref={articleRef} data-report-pdf className="parents-premium-page mx-auto max-w-5xl space-y-5 rounded-3xl p-4 md:p-6">
      <section data-result-page className="parents-report-page premium-sheet rounded-3xl p-7 shadow-lg"><header className="premium-hero rounded-2xl p-7 text-white"><p className="text-xs font-black uppercase tracking-widest">PARENT REFLECTION · {date}</p><h2 className="mt-3 text-3xl font-black">Aapki family ke liye ek simple guide</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-50">{user.name}, aapke jawab chhe family topics se map hue hain. Yeh report batati hai ki aap kis par baat shuru kar sakte hain aur agla chhota step kya ho sakta hai.</p><p data-no-translate className="mt-3 text-sm">Prepared for {user.name} · {date}</p></header><div className="mt-5 flex flex-wrap items-end justify-between gap-3"><div><p className="premium-kicker">01 · AAPKA SNAPSHOT</p><h3 className="premium-heading">Aapke answers kin topics se jude?</h3></div><p className="premium-muted text-sm">{answered} / {assessment.questionIds.length} jawab complete</p></div><p className="premium-muted mb-3 text-sm">Yeh topic breakdown hai, score ya parenting judgement nahi. Zyada count ka matlab sirf itna hai ki zyada selected answers us reflection area se map hue.</p>{focuses.length ? <div className="space-y-3">{focuses.map((focus, index) => <div key={focus.themeId} className="premium-card flex items-center gap-3 rounded-xl p-4"><span className="premium-soft grid h-9 w-9 shrink-0 place-items-center rounded-xl font-black">{index + 1}</span><div className="min-w-0 flex-1"><p className="premium-kicker">{getParentModuleName(focus.moduleId)}</p><h4 className="text-sm font-black">{focus.themeLabel}</h4><p className="premium-muted mt-1 text-xs">{focus.responses} selected {focus.responses === 1 ? "response" : "responses"} is topic se linked</p></div><span className="premium-aqua rounded-full px-3 py-1 text-xs font-bold">Focus</span></div>)}</div> : <div className="premium-card rounded-xl p-5"><p className="text-sm font-semibold">Abhi reflection topics ka summary banane ke liye kaafi jawab save nahi hue.</p></div>}<div className="premium-soft mt-4 rounded-xl p-4"><b className="text-sm">Is summary ko kaise samjhein?</b><p className="premium-muted mt-1 text-sm leading-5">Yeh parent ke apne selected answers ka topic summary hai—bachche ki direct assessment, diagnosis ya parenting score nahi. Isse baat shuru karne ke liye use karein; har suggestion ko apni family ke hisaab se badal sakte hain.</p></div><p className="premium-muted mt-3 text-right text-xs">PAGE 1 OF 3</p></section>

      <section data-result-page className="parents-report-page premium-sheet rounded-3xl p-7 shadow-lg"><p className="premium-kicker">02 · SEEDHE KAAM AANE WALI BAATEIN</p><h3 className="premium-heading">Har topic par ek chhota next step</h3><p className="premium-muted mb-4 text-sm">Yeh suggestions aapke assessment ke chhe reflection areas ke liye hain. Ek waqt mein ek hi chunein.</p><div className="grid grid-cols-2 gap-3">{profile.modules.map((module) => <div key={module.id} className="premium-card rounded-xl p-4"><div className="flex items-center justify-between gap-2"><h4 className="text-sm font-black">{getParentModuleName(module.id)}</h4><span className="premium-muted shrink-0 text-[11px]">{module.answered}/{Math.max(1, Math.round(assessment.questionIds.length / profile.modules.length))}</span></div><p className="premium-muted mt-2 text-xs">Aapke jawab is area se jude: {module.themes.slice(0, 2).map((theme) => theme.label).join(" · ") || "Abhi koi specific theme nahi"}</p><div className="premium-soft mt-3 rounded-lg p-3"><b className="text-[11px] uppercase tracking-wide text-teal-700 dark:text-teal-200">Is hafte try karein</b><p className="premium-muted mt-1 text-xs leading-5">{getParentNextStep(module.id)}</p></div></div>)}</div><div className="premium-aqua mt-4 rounded-xl p-4"><b className="text-sm">Baat shuru karne ki line</b><p className="mt-1 text-sm">“Main tumhari baat samajhna chahta/chahti hoon. Tumhe abhi sunne ki zaroorat hai, idea chahiye ya practical help?”</p></div><p className="premium-muted mt-3 text-right text-xs">PAGE 2 OF 3</p></section>

      <section data-result-page className="parents-report-page premium-sheet rounded-3xl p-7 shadow-lg"><p className="premium-kicker">03 · AGLA MAHINA</p><h3 className="premium-heading">Chaar hafton ka halka-phulka plan</h3><p className="premium-muted mb-4 text-sm">Jo aapke ghar ke liye practical ho wahi rakhein. Koi step fit na ho to use badal dein.</p><div className="grid grid-cols-2 gap-3">{plannedWeeks.map(({ action, focus }, index) => <div key={index} className="premium-card rounded-xl p-4"><p className="premium-kicker">WEEK {index + 1}</p><h4 className="mt-1 text-sm font-black">{weekTitles[index]}</h4>{focus && <p className="premium-muted mt-1 text-[11px]">Focus: {focus.themeLabel}</p>}<p className="premium-muted mt-2 text-xs leading-5">{action}</p><p className="premium-muted mt-4 border-b border-dashed border-slate-400 pb-1 text-[10px]">Hum kya try karenge?</p></div>)}</div><div className="premium-soft mt-4 rounded-xl p-4"><b className="text-sm">Ek chhoti review</b><p className="premium-muted mt-1 text-xs leading-5">Hafte ke end par poochhein: “Ismein kya helpful laga? Agli baar kya alag karein?”</p></div><footer className="premium-muted mt-5 border-t border-slate-200 pt-3 text-xs dark:border-slate-700"><span data-no-translate>{user.name} · {date}</span><span className="float-right">Brainorax · Parent Reflection</span></footer><p className="premium-muted mt-2 text-right text-xs">PAGE 3 OF 3</p></section>
    </article>
  </AppShell>;
}
