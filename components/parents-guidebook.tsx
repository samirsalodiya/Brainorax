"use client";

import { useEffect, useRef, useState } from "react";
import type { ParentsProfile } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import { useLanguage } from "@/components/language-context";

export function ParentsGuidebook({ name, role, profile, questionsPerModule = 10, onDownload, downloading }: { name: string; role: "student" | "teacher" | "school" | "admin"; profile: ParentsProfile; questionsPerModule?: number; onDownload: () => void; downloading: boolean }) {
  const { lang } = useLanguage();
  const articleRef = useRef<HTMLElement>(null);
  const originalTextNodes = useRef<Map<Text, string>>(new Map());
  const [translationReady, setTranslationReady] = useState(lang === "en");
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (node.textContent?.trim()) {
        if (!originalTextNodes.current.has(node)) originalTextNodes.current.set(node, node.textContent);
        nodes.push(node);
      }
    }
    if (lang === "en") {
      nodes.forEach((node) => { const original = originalTextNodes.current.get(node); if (original !== undefined) node.textContent = original; });
      setTranslationReady(true);
      return;
    }
    let active = true;
    setTranslationReady(false);
    const originals = nodes.map((node) => originalTextNodes.current.get(node) || node.textContent || "");
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: originals, target: "hinglish" }) })
      .then((response) => response.json())
      .then((data) => {
        if (!active || !Array.isArray(data.translations) || data.translations.length !== nodes.length) return;
        nodes.forEach((node, index) => { node.textContent = data.translations[index]; });
        setTranslationReady(true);
      })
      .catch(() => { if (active) setTranslationReady(false); });
    return () => { active = false; };
  }, [lang, profile]);
  const modules = profile.modules;
  const steps = [
    ["Start with listening", "Ask your child what is on their mind and whether they want listening, ideas, or practical help. Let them finish before responding."],
    ["Make one small agreement", "Choose one realistic family action together. Keep it specific, manageable, and review it after a week rather than turning it into a judgement."],
    ["Explore interests without pressure", "Discuss subjects, activities, and careers as options to investigate. Compare requirements and daily work using reliable school, college, or government sources."],
    ["Support wellbeing and online safety", "Agree on calm check-ins and age-appropriate digital boundaries. If a concern persists or feels serious, seek help from a qualified professional or trusted school support."],
  ];
  return <AppShell name={name} role={role}>
    <div className="no-print mx-auto mb-5 flex max-w-5xl flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Parents Family Guidance</p><h1 className="text-2xl font-black text-slate-900 dark:text-white">A practical family conversation guide</h1></div><div className="flex items-center gap-2"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={downloading || !translationReady} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{downloading ? "Preparing PDF…" : !translationReady ? "Preparing selected language…" : "Download Guidebook PDF"}</button></div></div>
    <article ref={articleRef} className="booklet-container mx-auto max-w-5xl space-y-5 text-slate-900">
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-indigo-700">Brainorax · Parents</p><h2 className="mt-10 text-4xl font-black">Family Support & Career Conversations</h2><p className="mt-4 text-lg">A practical guide for {name} based on the reflection themes you selected.</p><p className="mt-8 rounded-2xl bg-indigo-50 p-5 text-sm leading-7">Your report brings together selected responses as prompts for supportive family conversations. Every child and family has a unique context; use the ideas that feel helpful and adapt them together.</p><h3 className="mt-10 text-xl font-bold">Your six reflection areas</h3><ol className="mt-4 list-decimal space-y-2 pl-6">{modules.map((module) => <li key={module.id}>{module.title}</li>)}</ol></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">A simple four-step family plan</h2><div className="mt-6 space-y-5">{steps.map(([title, body], i) => <div key={title} className="rounded-2xl border border-slate-200 p-5"><p className="text-xs font-black uppercase tracking-widest text-cyan-700">Step {i + 1}</p><h3 className="mt-1 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-7">{body}</p></div>)}</div></section>
      {modules.map((module, index) => <section key={module.id} className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><p className="text-xs font-black uppercase tracking-widest text-indigo-700">Reflection {index + 1} of 6</p><h2 className="mt-2 text-2xl font-black">{module.title}</h2><p className="mt-2 text-sm text-slate-600">{module.answered} of {questionsPerModule} questions answered. These themes highlight topics your family may wish to explore together.</p><div className="mt-6 space-y-4">{module.themes.map((theme) => <div key={theme.id} className="rounded-xl bg-indigo-50 p-4"><h3 className="font-bold">{theme.label} <span className="text-xs font-normal text-slate-500">· {theme.answered} responses</span></h3><p className="mt-1 text-sm leading-6">{theme.reflectionPrompt}</p></div>)}</div><h3 className="mt-8 text-lg font-bold">Try this conversation prompt</h3><p className="mt-2 rounded-xl border border-cyan-200 p-4 text-sm leading-6">“What kind of support would feel helpful to you right now, and what would you like to decide for yourself?”</p></section>)}
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">Your next 30 days</h2><div className="mt-6 grid gap-4 sm:grid-cols-2">{[["Week 1", "Choose one theme from your report. Have a short, pressure-free conversation."], ["Week 2", "Ask your child to identify one question or interest they want to explore."], ["Week 3", "Find one reliable source together: a school counsellor, official course page, or government career resource."], ["Week 4", "Notice what felt helpful and agree on one next step together."]].map(([week, text]) => <div key={week} className="rounded-2xl border border-slate-200 p-5"><h3 className="font-bold">{week}</h3><p className="mt-2 text-sm leading-6">{text}</p><p className="mt-5 border-b border-dashed border-slate-400 pb-2 text-xs text-slate-500">Family notes</p><p className="mt-4 border-b border-dashed border-slate-400 pb-2 text-xs text-slate-500">Next small step</p></div>)}</div><p className="mt-8 text-xs leading-6 text-slate-500">For personal health, learning, or safety questions, a qualified local professional or appropriate school support can offer guidance for your family’s situation.</p></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">A listening check-in</h2><p className="mt-3 text-sm leading-7">Offer your child a calm moment to share what matters to them. Ask whether they would like listening, ideas, or help finding information.</p><div className="mt-6 space-y-4">{["What topic did my child want to talk about?", "What did I hear them say matters most?", "What support did they ask for?", "One way I can follow up respectfully"].map((label) => <p key={label} className="border-b border-dashed border-slate-400 pb-5 text-sm">{label}: ______________________________________________</p>)}</div></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">Explore an interest together</h2><p className="mt-3 text-sm leading-7">Treat interests as possibilities to learn about. Let your child help choose what to explore and what feels useful.</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{["Interest or subject", "What would we like to learn?", "A small activity to try", "A person or reliable source to ask", "What my child enjoyed", "Next optional exploration"].map((label) => <div key={label} className="min-h-24 rounded-xl border border-slate-200 p-4 text-sm">{label}<div className="mt-5 border-b border-dashed border-slate-400" /></div>)}</div></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">Make a learning-support plan</h2><p className="mt-3 text-sm leading-7">Build a plan with your child around one manageable learning goal. Adapt the pace to school, rest, health, and family routines.</p><div className="mt-6 space-y-4">{["Goal my child chose", "A short practice routine we agreed on", "Materials or help needed", "How we will notice effort and learning", "Date to review together"].map((label) => <p key={label} className="border-b border-dashed border-slate-400 pb-5 text-sm">{label}: ______________________________________________</p>)}</div></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">Create a family digital-safety agreement</h2><p className="mt-3 text-sm leading-7">Agree on clear, age-appropriate online habits together. Keep the conversation curious and focused on safety, trust, and asking for help.</p><div className="mt-6 space-y-4">{["Apps, games, or online activities we discussed", "Private information we will protect", "What to do when something online feels uncomfortable", "A trusted adult my child can contact", "One agreement we will review together"].map((label) => <p key={label} className="border-b border-dashed border-slate-400 pb-5 text-sm">{label}: ______________________________________________</p>)}</div></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">Compare learning or career options</h2><p className="mt-3 text-sm leading-7">Explore options as a family while keeping the young person’s interests and choices central. Confirm details with current official sources.</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{["Option A: course or activity", "What is appealing?", "Requirements and source", "Questions to ask", "Option B: course or activity", "What is appealing?", "Requirements and source", "Questions to ask"].map((label, index) => <div key={`${label}-${index}`} className="min-h-24 rounded-xl border border-slate-200 p-4 text-sm">{label}<div className="mt-5 border-b border-dashed border-slate-400" /></div>)}</div></section>
      <section className="parents-guide-page pdf-page min-h-[700px] rounded-3xl bg-white p-8 shadow-xl md:p-12"><h2 className="text-2xl font-black">Build a supportive network</h2><p className="mt-3 text-sm leading-7">A trusted teacher, counsellor, relative, coach, or qualified professional may offer a helpful perspective. Your family can choose the right support for the question at hand.</p><div className="mt-6 space-y-4">{["Question we would like support with", "Person or service we may contact", "What we would like to ask", "What information we will bring", "Our next check-in date"].map((label) => <p key={label} className="border-b border-dashed border-slate-400 pb-5 text-sm">{label}: ______________________________________________</p>)}</div><p className="mt-8 rounded-xl bg-indigo-50 p-4 text-sm leading-6">Every child develops at their own pace. Keep noticing interests, effort, questions, and small discoveries as your family explores next steps.</p></section>
    </article>
  </AppShell>;
}
