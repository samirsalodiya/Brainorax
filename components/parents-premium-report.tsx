"use client";

import { useEffect, useRef, useState } from "react";
import type { Assessment, ParentsProfile, User } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { ThemeToggle } from "@/components/theme";
import { LanguageSelector } from "@/components/language-selector";
import { PARENTS_QUESTIONS } from "@/lib/parents-question-bank";

const descriptions = [
  "Listening, child individuality, independence, parent emotional responses aur family communication par reflections.",
  "Mobile boundaries, online fame, social comparison, privacy/consent aur trust/role-modelling par reflections.",
  "Marks aur expectations, motivation/learning habits, aur learning difficulties/confidence par focus.",
  "Confidence/self-image, emotional listening/communication aur friendship/peer pressure.",
  "Child interests/family expectations, career and education exploration, changing preferences.",
  "Priorities/manageable goals, roles/routines/follow-through, research/practical decisions.",
];
const weeks = [
  ["WEEK 01", "Sunne ka waqt", "Ek topic chuniye aur bina pressure 10-minute conversation karein."],
  ["WEEK 02", "Interest explore karein", "Bachche se poochhein ki woh kis sawaal ya interest ko explore karna chahta hai."],
  ["WEEK 03", "Saath research karein", "School, official course page ya trusted source se ek relevant baat check karein."],
  ["WEEK 04", "Review aur adjust", "Kya helpful raha? Milkar ek agla chhota step decide karein."],
];

export function ParentsPremiumReport({ user, assessment, profile, lang, pdfLoading, onDownload }: { user: User; assessment: Assessment; profile: ParentsProfile; lang: string; pdfLoading: boolean; onDownload: () => void }) {
  const articleRef = useRef<HTMLElement>(null);
  const originals = useRef(new Map<Text, string>());
  const [ready, setReady] = useState(lang === "hinglish");
  const questions = new Map(PARENTS_QUESTIONS.map((question) => [question.id, question]));
  const completedAt = assessment.completedAt || assessment.createdAt;
  const date = completedAt ? new Date(completedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "";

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
    if (lang === "hinglish") {
      nodes.forEach((node) => { node.textContent = originals.current.get(node) || node.textContent; });
      setReady(true);
      return;
    }
    let active = true;
    setReady(false);
    const texts = nodes.map((node) => originals.current.get(node) || node.textContent || "");
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts, target: lang === "hi" || lang === "hindi" ? "hi" : "en" }) })
      .then((response) => response.json()).then((data) => {
        if (!active || !Array.isArray(data.translations) || data.translations.length !== nodes.length) return;
        nodes.forEach((node, index) => { node.textContent = data.translations[index]; });
        setReady(true);
      }).catch(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [assessment.id, lang, profile]);

  const conversation = [["Rukiye", "Turant advice dene se pehle thoda pause lein."], ["Suniye", "Bachche ko bina beech mein roke apni baat poori karne dein."], ["Samajhiye", "Poochhein: ‘Tum chahte ho main sunu, idea doon ya help karun?’"], ["Milkar tay kijiye", "Ek chhota step choose karein aur baad mein dekhein ki woh helpful raha ya nahi."]];
  const perModule = Math.max(1, Math.round(assessment.questionIds.length / Math.max(1, profile.modules.length)));
  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Parents · Family reflection</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div><div className="flex items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading || !ready} className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "PDF taiyar ho raha hai…" : !ready ? "Language taiyar ho rahi hai…" : "Download Result PDF"}</button></div></div>
    <article ref={articleRef} data-report-pdf className="parents-premium-page space-y-7 rounded-3xl p-5 md:p-8">
      <header className="premium-hero grid items-center gap-5 overflow-hidden rounded-3xl p-7 text-white shadow-lg md:grid-cols-[1.3fr_.7fr] md:p-9"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-100">PERSONALISED REFLECTION · {date}</p><h2 className="mt-3 text-3xl font-black md:text-4xl">Family support aur growth par ek nayi baat-cheet.</h2><p className="mt-4 text-sm leading-7 text-indigo-50">{user.name} ke parent reflection responses ko chhe clear themes mein organise kiya gaya hai. Yeh report judgement nahi—family conversation ke liye starting point hai.</p><p data-no-translate className="mt-3 text-sm">{user.name} · {date}</p></div><div aria-hidden="true" className="text-center text-8xl">👨‍👩‍👧</div></header>
      <section><p className="premium-kicker">01 · AT A GLANCE</p><h2 className="premium-heading">Chhe areas explored</h2><p className="premium-muted mb-4">Har section mein isi parent assessment ke actual questions aur selected answers dikhaye gaye hain.</p><div className="grid gap-4 md:grid-cols-2">{profile.modules.map((module, index) => <section key={module.id} className="premium-card rounded-2xl p-5"><div className="flex gap-3"><span className="premium-soft grid h-10 w-10 shrink-0 place-items-center rounded-xl font-black">{String(index + 1).padStart(2, "0")}</span><div><h3 className="font-black">{module.title}</h3><p className="premium-muted mt-1 text-xs">{module.answered}/{perModule} responses complete · {module.themes.length} subtopics</p></div></div><p className="premium-muted mt-3 text-sm">{descriptions[index] || "Parent reflection responses for this family topic."}</p><div className="mt-3 space-y-3">{module.observations.map((item) => { const question = questions.get(item.questionId); const answerId = assessment.answers[item.questionId]; const selected = question?.options.find((option) => option.id === answerId) || question?.options.find((option) => option.text === item.selectedResponse); const answer = selected?.textHinglish || selected?.text || item.selectedResponse; return <div key={item.questionId} className="premium-soft rounded-xl border-l-[3px] border-teal-500 p-3"><b className="text-xs uppercase tracking-wide text-teal-700 dark:text-teal-200">Question</b><p className="mt-1 text-sm font-semibold">{question?.questionTextHinglish || item.prompt}</p><b className="mt-2 block text-xs uppercase tracking-wide text-teal-700 dark:text-teal-200">Aapka selected answer</b><p className="mt-1 text-sm">{answer}</p></div>; })}</div></section>)}</div></section>
      <section><p className="premium-kicker">02 · FAMILY CONVERSATION</p><h2 className="premium-heading">Is report ko kaise use karein</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{conversation.map(([title, body], index) => <div key={title} className="premium-card rounded-2xl p-4"><span className="grid h-8 w-8 place-items-center rounded-full bg-violet-600 font-black text-white">{index + 1}</span><h3 className="mt-3 font-black">{title}</h3><p className="premium-muted mt-2 text-sm">{body}</p></div>)}</div><p className="premium-soft mt-4 rounded-2xl p-5">Yaad rakhein: selected answers parent ke apne reflections hain. Yeh bachche ki direct report, clinical assessment, parenting grade ya diagnosis nahi hai. Har family ka context alag hota hai.</p></section>
      <section><p className="premium-kicker">03 · NEXT 30 DAYS</p><h2 className="premium-heading">Ek simple family plan</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{weeks.map(([week, title, body]) => <div key={week} className="premium-card rounded-2xl p-4"><b className="premium-kicker">{week}</b><h3 className="mt-2 font-black">{title}</h3><p className="premium-muted mt-2 text-sm">{body}</p></div>)}</div></section>
      <footer className="rounded-2xl bg-indigo-950 p-5 text-indigo-50"><b>Brainorax · Parent Reflection</b><p className="mt-2 text-sm text-indigo-100">Yeh report family conversation ko support karne ke liye hai. Health, learning ya safety concern persistent ya serious ho to school support ya qualified professional se salah lein.</p><p data-no-translate className="mt-2 text-xs">Prepared for {user.name} · {date}</p></footer>
    </article>
  </AppShell>;
}
