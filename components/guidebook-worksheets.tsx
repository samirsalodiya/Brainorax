"use client";

import { useEffect, useState } from "react";

type WorksheetKind = "action-plan" | "compare-options" | "conversation";
type ActionItem = { action: string; due: string; status: string };
type CompareRow = { option: string; interest: string; requirements: string; cost: string; verify: string };
type SheetData = { actions: ActionItem[]; options: CompareRow[]; interests: string; questions: string[]; notes: string };

const actionChoices = ["Research one course, stream, or role", "Verify one requirement using an official source", "Try a small subject activity or work sample", "Discuss one question with a trusted teacher, parent, or mentor", "Compare two options and note what is still unknown", "Review my notes and choose a next step"];
function blankData(): SheetData {
  return { actions: Array.from({ length: 3 }, () => ({ action: "", due: "", status: "Not started" })), options: Array.from({ length: 2 }, () => ({ option: "", interest: "", requirements: "", cost: "", verify: "" })), interests: "", questions: ["", "", ""], notes: "" };
}

export function GuidebookWorksheet({ kind, assessmentId, language = "en" }: { kind: WorksheetKind; assessmentId: string; language?: "en" | "hinglish" }) {
  const [data, setData] = useState<SheetData>(blankData);
  const [hydrated, setHydrated] = useState(false);
  const hi = language === "hinglish";
  const labels = hi
    ? { saved: "Aapki progress isi device par save hoti hai.", action: "Aapka next step", due: "Due date", status: "Progress", compare: "Options compare karein", interest: "Interest / fit", requirements: "Subjects ya skills", cost: "Estimated cost", verify: "Kya verify karna hai?", option: "Option", conversation: "Teacher / parent conversation", share: "Main apne interests share karna chahta/chahti hoon", question: "Mera sawal", notes: "Meri notes aur agreed support", notStarted: "Shuru nahi", inProgress: "Jaari hai", done: "Poora", choose: "Step chunein" }
    : { saved: "Your progress is saved on this device.", action: "Your next step", due: "Due date", status: "Progress", compare: "Compare your options", interest: "Interest / fit", requirements: "Subjects or skills", cost: "Estimated cost", verify: "What must I verify?", option: "Option", conversation: "Teacher / parent conversation", share: "Interests I want to share", question: "My question", notes: "My notes and agreed support", notStarted: "Not started", inProgress: "In progress", done: "Done", choose: "Choose a step" };
  const storageKey = `brainorax-guide-worksheet:${assessmentId}:${kind}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setData({ ...blankData(), ...JSON.parse(saved) as Partial<SheetData> });
    } catch { /* Keep a usable blank worksheet when local storage is unavailable. */ }
    setHydrated(true);
  }, [storageKey]);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* Browser storage may be disabled or full. */ }
  }, [data, hydrated, storageKey]);

  const fieldClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400";
  const updateAction = (index: number, patch: Partial<ActionItem>) => setData((current) => ({ ...current, actions: current.actions.map((item, i) => i === index ? { ...item, ...patch } : item) }));
  const updateOption = (index: number, patch: Partial<CompareRow>) => setData((current) => ({ ...current, options: current.options.map((item, i) => i === index ? { ...item, ...patch } : item) }));

  return <section className="guidebook-worksheet rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4 text-slate-900 sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="text-base font-black">{kind === "action-plan" ? (hi ? "Aapka 30-day action plan" : "Your 30-day action plan") : kind === "compare-options" ? labels.compare : labels.conversation}</h3><span className="text-[11px] font-semibold text-slate-500">{labels.saved}</span></div>
    {kind === "action-plan" && <div className="space-y-3">{data.actions.map((item, index) => <div key={index} className="grid gap-2 rounded-xl border border-indigo-100 bg-white p-3 sm:grid-cols-[1fr_150px_150px]">
      <label className="text-xs font-bold">{labels.action} {index + 1}<select value={item.action} onChange={(event) => updateAction(index, { action: event.target.value })} className={`${fieldClass} mt-1`}><option value="">{labels.choose}</option>{actionChoices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}</select></label>
      <label className="text-xs font-bold">{labels.due}<input type="date" value={item.due} onChange={(event) => updateAction(index, { due: event.target.value })} className={`${fieldClass} mt-1`} /></label>
      <label className="text-xs font-bold">{labels.status}<select value={item.status} onChange={(event) => updateAction(index, { status: event.target.value })} className={`${fieldClass} mt-1`}><option>{labels.notStarted}</option><option>{labels.inProgress}</option><option>{labels.done}</option></select></label>
    </div>)}</div>}
    {kind === "compare-options" && <div className="grid gap-3 md:grid-cols-2">{data.options.map((item, index) => <div key={index} className="space-y-2 rounded-xl border border-indigo-100 bg-white p-3">
      <label className="text-xs font-bold">{labels.option} {index + 1}<input value={item.option} onChange={(event) => updateOption(index, { option: event.target.value })} placeholder={hi ? "Stream, course ya role" : "Stream, course, or role"} className={`${fieldClass} mt-1`} /></label>
      <label className="block text-xs font-bold">{labels.interest}<textarea value={item.interest} onChange={(event) => updateOption(index, { interest: event.target.value })} rows={2} className={`${fieldClass} mt-1`} /></label>
      <label className="block text-xs font-bold">{labels.requirements}<textarea value={item.requirements} onChange={(event) => updateOption(index, { requirements: event.target.value })} rows={2} className={`${fieldClass} mt-1`} /></label>
      <label className="block text-xs font-bold">{labels.cost}<input value={item.cost} onChange={(event) => updateOption(index, { cost: event.target.value })} placeholder={hi ? "Fees / travel / tools" : "Fees / travel / tools"} className={`${fieldClass} mt-1`} /></label>
      <label className="block text-xs font-bold">{labels.verify}<textarea value={item.verify} onChange={(event) => updateOption(index, { verify: event.target.value })} rows={2} className={`${fieldClass} mt-1`} /></label>
    </div>)}</div>}
    {kind === "conversation" && <div className="grid gap-3 md:grid-cols-3"><label className="text-xs font-bold md:col-span-3">{labels.share}<textarea value={data.interests} onChange={(event) => setData((current) => ({ ...current, interests: event.target.value }))} rows={2} className={`${fieldClass} mt-1`} /></label>{data.questions.map((question, index) => <label key={index} className="text-xs font-bold">{labels.question} {index + 1}<textarea value={question} onChange={(event) => setData((current) => ({ ...current, questions: current.questions.map((value, i) => i === index ? event.target.value : value) }))} rows={3} placeholder={hi ? "Jaise: is option ki official requirement kya hai?" : "For example: what is the official requirement for this option?"} className={`${fieldClass} mt-1`} /></label>)}
      <label className="text-xs font-bold md:col-span-3">{labels.notes}<textarea value={data.notes} onChange={(event) => setData((current) => ({ ...current, notes: event.target.value }))} rows={3} className={`${fieldClass} mt-1`} /></label><p className="text-xs text-slate-600 md:col-span-3">{hi ? "Aapki choice aapki rahegi. Baat-cheet ka maqsad information aur support lena hai." : "Your choice stays yours. Use the conversation to gather information and support, not to hand over the decision."}</p>
    </div>}
  </section>;
}
