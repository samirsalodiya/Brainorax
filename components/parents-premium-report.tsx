"use client";

import { useEffect, useRef, useState } from "react";
import type { Assessment, ParentsProfile, User } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { ThemeToggle } from "@/components/theme";
import { LanguageSelector } from "@/components/language-selector";
import { PARENTS_QUESTIONS } from "@/lib/parents-question-bank";

const summaries = [
  "Sunne, individuality, independence aur ghar mein baat-cheet.",
  "Mobile boundaries, privacy, online safety aur trust.",
  "Padhai ka pressure, learning habits aur practical support.",
  "Confidence, feelings, wellbeing aur doston ka asar.",
  "Interests, choices aur future options ko explore karna.",
  "Family planning, reliable information aur agla chhota step.",
];
const plan = [
  ["WEEK 1", "Sunne ka waqt", "Ek topic chunein. 10 minute baat karein aur pehle sirf sunein."],
  ["WEEK 2", "Ek interest", "Bachche se poochhein ki woh kya jaan-na ya try karna chahta hai."],
  ["WEEK 3", "Saath explore karein", "Ek trusted source, activity ya school contact ke saath milkar dekhein."],
  ["WEEK 4", "Review karein", "Poochhein kya helpful raha aur milkar agla chhota step chunein."],
];

export function ParentsPremiumReport({ user, assessment, profile, lang, pdfLoading, onDownload }: { user: User; assessment: Assessment; profile: ParentsProfile; lang: string; pdfLoading: boolean; onDownload: () => void }) {
  const articleRef = useRef<HTMLElement>(null);
  const originals = useRef(new Map<Text, string>());
  const [ready, setReady] = useState(lang === "hinglish");
  const questions = new Map(PARENTS_QUESTIONS.map((question) => [question.id, question]));
  const completedAt = assessment.completedAt || assessment.createdAt;
  const date = completedAt ? new Date(completedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "";
  const perModule = Math.max(1, Math.round(assessment.questionIds.length / Math.max(1, profile.modules.length)));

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

  const questionsForModule = (module: ParentsProfile["modules"][number]) => module.observations.slice(0, 1).map((item) => {
    const question = questions.get(item.questionId);
    const savedOptionId = assessment.answers[item.questionId];
    const selected = question?.options.find((option) => option.id === savedOptionId) || question?.options.find((option) => option.text === item.selectedResponse);
    return { prompt: question?.questionTextHinglish || item.prompt, answer: selected?.textHinglish || selected?.text || item.selectedResponse };
  });

  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Parents · Family reflection</p><h1 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{user.name}</h1></div><div className="flex items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={pdfLoading || !ready} className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{pdfLoading ? "PDF taiyar ho raha hai…" : !ready ? "Language taiyar ho rahi hai…" : "Download Result PDF"}</button></div></div>
    <article ref={articleRef} data-report-pdf className="parents-premium-page mx-auto max-w-5xl space-y-5 rounded-3xl p-4 md:p-6">
      <section data-result-page className="parents-report-page premium-sheet rounded-3xl p-7 shadow-lg"><header className="premium-hero rounded-2xl p-7 text-white"><p className="text-xs font-black uppercase tracking-widest">PARENT REFLECTION · {date}</p><h2 className="mt-3 text-3xl font-black">Family support aur growth par ek nayi baat-cheet.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-50">{user.name} ke responses se chhe family topics ka snapshot. Isse apni agli supportive conversation shuru karne ke liye use karein.</p><p data-no-translate className="mt-3 text-sm">Prepared for {user.name} · {date}</p></header><div className="mt-5 flex items-end justify-between"><div><p className="premium-kicker">01 · AAPKA REFLECTION SNAPSHOT</p><h3 className="premium-heading">Chhe areas explored</h3></div><p className="premium-muted text-xs">{assessment.answers ? Object.keys(assessment.answers).length : 0} answers saved</p></div><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{profile.modules.map((module, i) => <div key={module.id} className="premium-card rounded-xl p-4"><div className="flex items-center gap-2"><span className="premium-soft grid h-8 w-8 place-items-center rounded-lg text-sm font-black">{String(i + 1).padStart(2, "0")}</span><span className="text-xs font-bold">{module.answered}/{perModule}</span></div><h4 className="mt-3 text-sm font-black">{module.title}</h4><p className="premium-muted mt-1 text-xs leading-5">{summaries[i] || "Family reflection"}</p><p className="mt-2 text-[11px] font-semibold text-teal-700 dark:text-teal-200">{module.themes.length} topics reflected</p></div>)}</div><div className="premium-soft mt-4 rounded-xl p-4"><b className="text-sm">Iska matlab kya hai?</b><p className="premium-muted mt-1 text-sm leading-5">Yeh aapke apne jawab ka reflection hai—bachche ki direct assessment ya parenting score nahi. Har topic par baat tabhi karein jab aap dono comfortable hon.</p></div><p className="premium-muted mt-4 text-right text-xs">PAGE 1 OF 3</p></section>

      <section data-result-page className="parents-report-page premium-sheet rounded-3xl p-7 shadow-lg"><p className="premium-kicker">02 · AAPKE JAWABON SE</p><h3 className="premium-heading">Har area se ek baat-cheet ka starting point</h3><p className="premium-muted mb-4 text-sm">Neeche har topic ke liye aapka assessment question aur chuna hua jawab diya hai.</p><div className="grid grid-cols-2 gap-3">{profile.modules.map((module, i) => { const evidence = questionsForModule(module)[0]; return <div key={module.id} className="premium-card rounded-xl p-4"><p className="premium-kicker">TOPIC {i + 1}</p><h4 className="mt-1 text-sm font-black">{module.title}</h4>{evidence ? <div className="premium-soft mt-3 rounded-lg p-3"><p className="premium-muted text-[11px] font-bold uppercase">Sawaal</p><p className="mt-1 text-xs leading-5">{evidence.prompt}</p><p className="mt-2 text-[11px] font-bold uppercase text-teal-700 dark:text-teal-200">Aapka chuna hua jawab</p><p className="mt-1 text-xs leading-5">{evidence.answer}</p></div> : <p className="premium-muted mt-3 text-xs">Is topic ke jawab abhi save nahi hue.</p>}<p className="premium-muted mt-2 text-[11px]">Themes: {module.themes.slice(0, 3).map((theme) => theme.label).join(" · ") || "—"}</p></div>; })}</div><div className="premium-aqua mt-4 rounded-xl p-4"><b className="text-sm">Conversation opener</b><p className="mt-1 text-sm">“Tum chahte ho main pehle sunu, koi idea doon, ya tumhare saath milkar solution dhoondhun?”</p></div><p className="premium-muted mt-4 text-right text-xs">PAGE 2 OF 3</p></section>

      <section data-result-page className="parents-report-page premium-sheet rounded-3xl p-7 shadow-lg"><p className="premium-kicker">03 · AGLE 30 DIN</p><h3 className="premium-heading">Chhote steps, milkar</h3><p className="premium-muted mb-4 text-sm">Ek waqt mein ek step kaafi hai. Aapke bachche ki zaroorat ke mutabik pace badlein.</p><div className="grid grid-cols-2 gap-3">{plan.map(([week, title, text]) => <div key={week} className="premium-card rounded-xl p-4"><p className="premium-kicker">{week}</p><h4 className="mt-1 text-sm font-black">{title}</h4><p className="premium-muted mt-2 text-xs leading-5">{text}</p></div>)}</div><div className="premium-soft mt-4 rounded-xl p-4"><b className="text-sm">Aapki agli baat-cheet</b><p className="premium-muted mt-1 text-sm">Bachche ki baat poori sunein, apni samajh confirm karein, phir ek chhota next step saath tay karein. Jo helpful na lage, use badal sakte hain.</p></div><div className="premium-aqua mt-3 rounded-xl p-4 text-xs leading-5"><b>Support note:</b> Yeh reflection guide diagnosis ya clinical assessment nahi hai. Health, learning ya safety concern lagatar rahe to trusted school staff ya qualified professional se baat karein.</div><footer className="mt-5 border-t border-slate-200 pt-3 text-xs dark:border-slate-700"><span data-no-translate>{user.name} · {date}</span><span className="float-right">Brainorax · Parent Reflection</span></footer><p className="premium-muted mt-2 text-right text-xs">PAGE 3 OF 3</p></section>
    </article>
  </AppShell>;
}
