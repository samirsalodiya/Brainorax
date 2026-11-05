"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/auth-client";
import { trackMetaEvent } from "@/lib/meta-pixel";

type DemoLanguage = "en" | "hinglish";
type DemoQuestion = { question: Record<DemoLanguage, string>; answers: Record<DemoLanguage, [string, string, string, string]> };

const QUESTIONS: DemoQuestion[] = [
  {
    question: { en: "When you get an unfamiliar task, what do you usually do first?", hinglish: "Jab aapko koi naya task milta hai, to aap sabse pehle kya karte hain?" },
    answers: { en: ["Understand the goal", "Break it into small steps", "Ask someone for clarity", "Explore a few possible ways"], hinglish: ["Goal ko samajhta/samajhti hoon", "Chhote steps mein baantta/baantti hoon", "Kisi se clarity poochta/poochti hoon", "Kuch tareeqe explore karta/karti hoon"] },
  },
  {
    question: { en: "When making an important choice, what helps you most?", hinglish: "Koi important choice lete waqt aapki sabse zyada madad kis cheez se hoti hai?" },
    answers: { en: ["Looking at the facts", "Thinking through the options", "Getting another perspective", "Knowing what matters to me"], hinglish: ["Facts dekhne se", "Options par sochne se", "Kisi aur ki raay lene se", "Yeh samajhne se ki mere liye kya zaroori hai"] },
  },
  {
    question: { en: "When someone gives you unexpected feedback, what is your first response?", hinglish: "Jab koi aapko achanak feedback deta hai, to aapka pehla response kya hota hai?" },
    answers: { en: ["Ask for a clear example", "Take time to think about it", "Discuss what they mean", "Try a small change"], hinglish: ["Ek clear example poochta/poochti hoon", "Us par sochne ka time leta/leti hoon", "Unse detail mein baat karta/karti hoon", "Ek chhota change try karta/karti hoon"] },
  },
  {
    question: { en: "In a group task, what do you naturally find yourself doing?", hinglish: "Group task mein aap naturally kaunsa kaam karte hue paate hain?" },
    answers: { en: ["Organising the next steps", "Listening to different ideas", "Suggesting a fresh approach", "Helping where needed"], hinglish: ["Agle steps organise karta/karti hoon", "Alag ideas dhyan se sunta/sunti hoon", "Naya tareeqa suggest karta/karti hoon", "Jahan zaroorat ho wahan help karta/karti hoon"] },
  },
  {
    question: { en: "How do you prefer to learn something new?", hinglish: "Aap koi nayi cheez kaise seekhna pasand karte hain?" },
    answers: { en: ["Try it hands-on", "Follow a clear guide", "Watch someone demonstrate", "Practise at my own pace"], hinglish: ["Khud karke dekhna", "Ek clear guide follow karna", "Kisi ko karke dekhna", "Apni speed se practice karna"] },
  },
  {
    question: { en: "If your plan suddenly changes, what do you usually do?", hinglish: "Agar aapka plan achanak badal jaye, to aap aam taur par kya karte hain?" },
    answers: { en: ["Reorder what matters most", "Adjust and keep going", "Ask what has changed", "Pause and make a new plan"], hinglish: ["Sabse zaroori kaam pehle rakhta/rakhti hoon", "Adjust karke aage badhta/badhti hoon", "Poochta/poochti hoon ki kya badla", "Rukkar naya plan banata/banati hoon"] },
  },
  {
    question: { en: "Which kind of progress feels most satisfying to you?", hinglish: "Kaunsi progress aapko sabse zyada achhi lagti hai?" },
    answers: { en: ["Learning a useful skill", "Finishing quality work", "Helping someone move forward", "Reaching a goal I chose"], hinglish: ["Koi useful skill seekhna", "Achhe quality ka kaam poora karna", "Kisi ki aage badhne mein madad karna", "Apna chuna hua goal paana"] },
  },
  {
    question: { en: "When you feel stuck, what is most helpful?", hinglish: "Jab aap atka hua mehsoos karte hain, to sabse zyada madad kis cheez se milti hai?" },
    answers: { en: ["Split the task into smaller parts", "Take a short reset", "Talk it through with someone", "Try a different approach"], hinglish: ["Kaam ko chhote hisson mein baantna", "Chhota break lena", "Kisi se baat karke sochna", "Doosra tareeqa try karna"] },
  },
  {
    question: { en: "When thinking about your future, what would you like more of?", hinglish: "Apne future ke baare mein sochte waqt aap kis cheez ko aur samajhna chahenge?" },
    answers: { en: ["The choices available to me", "The skills I could build", "The things I enjoy and do well", "The steps I can take next"], hinglish: ["Mere paas kaunse options hain", "Main kaunsi skills bana sakta/sakti hoon", "Mujhe kya pasand hai aur main kya achha karta/karti hoon", "Main ab agla step kya le sakta/sakti hoon"] },
  },
  {
    question: { en: "What would you like your full Brainorax assessment to help you explore?", hinglish: "Aap chahenge ki Brainorax ka poora assessment aapko kis cheez ko explore karne mein help kare?" },
    answers: { en: ["My strengths and interests", "Possible study or career paths", "How I approach everyday challenges", "Practical next steps for my goals"], hinglish: ["Meri strengths aur interests", "Padhai ya career ke possible raaste", "Main roz ke challenges ko kaise handle karta/karti hoon", "Mere goals ke practical next steps"] },
  },
  {
    question: { en: "When a goal feels far away, what helps you keep moving?", hinglish: "Jab goal door lagta hai, to aage badhne mein kya madad karta hai?" },
    answers: { en: ["Set a small milestone", "Remember why it matters", "Ask someone to check in", "Adjust my timeline"], hinglish: ["Chhota milestone set karna", "Yaad karna ki goal kyun zaroori hai", "Kisi se progress check karwana", "Apna timeline adjust karna"] },
  },
  {
    question: { en: "Which activity would you choose to understand a new topic?", hinglish: "Naya topic samajhne ke liye aap kaunsi activity chunenge?" },
    answers: { en: ["Read a clear explanation", "Try a hands-on example", "Discuss it with a group", "Watch a demonstration"], hinglish: ["Clear explanation padhna", "Khud example try karna", "Group mein discuss karna", "Kisi ko karke dekhna"] },
  },
  {
    question: { en: "When working with others, how do you like to contribute?", hinglish: "Dusron ke saath kaam karte waqt aap kaise contribute karna pasand karte hain?" },
    answers: { en: ["Plan tasks", "Share ideas", "Support the team", "Review the details"], hinglish: ["Tasks plan karna", "Ideas share karna", "Team ko support karna", "Details review karna"] },
  },
  {
    question: { en: "What do you do when you have several priorities at once?", hinglish: "Jab ek saath kai priorities hon, to aap kya karte hain?" },
    answers: { en: ["List them by urgency", "Estimate the time needed", "Ask which matters most", "Start with one manageable task"], hinglish: ["Urgency ke hisaab se list banana", "Har kaam ka time samajhna", "Poochna sabse zaroori kya hai", "Ek manageable task se shuru karna"] },
  },
  {
    question: { en: "How do you usually respond to a new opportunity?", hinglish: "Naye opportunity par aap aam taur par kaise respond karte hain?" },
    answers: { en: ["Learn what it involves", "Compare it with my goals", "Talk with someone I trust", "Try a small first step"], hinglish: ["Pehle uske baare mein jaan-na", "Apne goals se compare karna", "Kisi bharosemand insaan se baat karna", "Chhota pehla step try karna"] },
  },
  {
    question: { en: "What makes feedback easiest for you to use?", hinglish: "Feedback ko use karna aapke liye kab aasaan hota hai?" },
    answers: { en: ["A specific example", "A clear next action", "A chance to ask questions", "Time to practise"], hinglish: ["Specific example milne par", "Clear next action milne par", "Sawaal poochne ka mauka mile", "Practice ka time mile"] },
  },
  {
    question: { en: "Which kind of task would you enjoy exploring more?", hinglish: "Aap kis tarah ke task ko aur explore karna pasand karenge?" },
    answers: { en: ["Solving a practical problem", "Creating something new", "Helping people coordinate", "Finding patterns in information"], hinglish: ["Practical problem solve karna", "Kuch naya create karna", "Logon ko coordinate karna", "Information mein patterns dhoondhna"] },
  },
  {
    question: { en: "When a first attempt does not work, what is a helpful next move?", hinglish: "Jab pehli koshish kaam na kare, to agla helpful step kya ho sakta hai?" },
    answers: { en: ["Review what I learned", "Try a different method", "Get another perspective", "Make the task smaller"], hinglish: ["Jo seekha uska review karna", "Doosra method try karna", "Kisi aur ki raay lena", "Task ko aur chhota karna"] },
  },
  {
    question: { en: "What would help you make a thoughtful next-step plan?", hinglish: "Soch-samajh kar agla plan banane mein kya madad karega?" },
    answers: { en: ["A clear goal", "A list of options", "An honest view of my strengths", "A short action checklist"], hinglish: ["Clear goal", "Options ki list", "Apni strengths ko samajhna", "Chhoti action checklist"] },
  },
  {
    question: { en: "When exploring a study or career option, what would you like to do next?", hinglish: "Padhai ya career ka option explore karte waqt aap agla kya karna chahenge?" },
    answers: { en: ["Learn which subjects or skills it needs", "Hear from someone with experience", "Try a related activity", "Make a short plan to explore it"], hinglish: ["Jaan-na ki kaunse subjects ya skills chahiye", "Experience wale kisi insaan se baat karna", "Usse judi activity try karna", "Use explore karne ka chhota plan banana"] },
  },
];

export const SCHOOL_TRIAL_QUESTIONS = QUESTIONS;

const WORDS = {
  en: { demo: "BRAINORAX · 10-QUESTION DEMO", completed: "Completed", question: "QUESTION", of: "OF", back: "← Back", next: "Next question →", finish: "Finish demo →", note: "Demo answers are not scored or saved to your account.", gateTitle: "Your demo is complete", gateText: "Choose your category to begin the full assessment. A new account starts at Question 1; demo answers are not carried into your report.", signup: "Create account & start", login: "Already have an account? Log in", close: "Keep viewing demo", privacy: "Your demo choices stay in this browser session only." },
  hinglish: { demo: "BRAINORAX · 10-QUESTION DEMO", completed: "Poore hue", question: "QUESTION", of: "MEIN SE", back: "← Peechhe", next: "Agla question →", finish: "Demo khatam →", note: "Demo answers ka score nahi banta aur ye account mein save nahi hote.", gateTitle: "Aapka demo poora hua", gateText: "Full assessment shuru karne ke liye apni category chunein. Naya account Question 1 se shuru hota hai; demo answers report mein nahi jaate.", signup: "Account banayein aur shuru karein", login: "Pehle se account hai? Login karein", close: "Demo dekhte rahein", privacy: "Demo ke choices sirf is browser session mein rehte hain." },
} as const;

export function DemoAssessment({
  signupHref = "/signup",
  loginHref = "/login?next=%2Fassessment",
  asMain = true,
  questionCount = 10,
  schoolPreview = false,
}: {
  signupHref?: string;
  loginHref?: string;
  asMain?: boolean;
  questionCount?: 10 | 20;
  schoolPreview?: boolean;
} = {}) {
  const totalQuestions = questionCount === 20 ? 20 : 10;
  const questions = QUESTIONS.slice(0, totalQuestions);
  const Container = asMain ? "main" : "div";
  const [language, setLanguage] = useState<DemoLanguage>("en");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Array<number | undefined>>(() => Array(QUESTIONS.length).fill(undefined));
  const [showGate, setShowGate] = useState(false);
  const [previewComplete, setPreviewComplete] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(schoolPreview);
  const [previewSaving, setPreviewSaving] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const trialStarted = useRef(false);
  const question = questions[index];
  const words = WORDS[language];
  const answered = selected.filter((answer) => answer !== undefined).length;

  useEffect(() => {
    if (!schoolPreview) return;
    let active = true;
    api<{ preview: { answers: number[]; completedAt: string } | null }>("/api/school/trial-results")
      .then(({ preview }) => {
        if (!active || !preview || preview.answers.length !== totalQuestions) return;
        setSelected(preview.answers);
        setIndex(totalQuestions - 1);
        setPreviewComplete(true);
      })
      .catch((cause) => {
        if (active) setPreviewError(cause instanceof Error ? cause.message : "Could not check your saved preview.");
      })
      .finally(() => { if (active) setPreviewLoading(false); });
    return () => { active = false; };
  }, [schoolPreview, totalQuestions]);

  async function next() {
    if (selected[index] === undefined) return;
    if (index === totalQuestions - 1) {
      if (schoolPreview) {
        setPreviewSaving(true);
        setPreviewError("");
        try {
          const answers = selected.slice(0, totalQuestions);
          if (answers.length !== totalQuestions || answers.some((answer) => answer === undefined)) {
            throw new Error("Answer all 20 questions before finishing the preview.");
          }
          await api("/api/school/trial-results", { method: "POST", body: JSON.stringify({ answers }) });
          setPreviewComplete(true);
        } catch (cause) {
          setPreviewError(cause instanceof Error ? cause.message : "Could not save this preview. Please try again.");
        } finally {
          setPreviewSaving(false);
        }
        return;
      }
      setShowGate(true);
      return;
    }
    setIndex((current) => current + 1);
  }

  function chooseAnswer(answerIndex: number) {
    if (!schoolPreview && index === 0 && !trialStarted.current) {
      trialStarted.current = true;
      trackMetaEvent("StartTrial", { content_name: "10-question demo" });
    }
    setSelected((current) => current.map((answer, questionIndex) => questionIndex === index ? answerIndex : answer));
  }

  return (
    <Container className="demo-assessment-page min-h-[calc(100svh-4rem)] bg-[radial-gradient(ellipse_at_50%_0%,rgba(34,211,238,0.16),transparent_34%),linear-gradient(145deg,#f7f8ff,#f8fbff_48%,#f0ebff)] px-2 pb-4 pt-2 dark:bg-[radial-gradient(ellipse_at_50%_0%,rgba(6,182,212,0.14),transparent_34%),linear-gradient(145deg,#080d19,#080d19_48%,#151026)] sm:px-5 sm:pb-12 sm:pt-8">
      <section className="mx-auto w-full max-w-4xl" aria-label="Brainorax demo assessment">
        <div className="mb-2.5 sm:mb-3.5">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 sm:text-xs">{schoolPreview ? "INSTITUTION DEMO · LOCAL PREVIEW" : words.demo}</p>
          <h1 className="mt-0.5 font-heading text-xl font-black tracking-tight text-slate-950 dark:text-white sm:text-2xl md:text-3xl"><span>{answered}/{totalQuestions} </span>{words.completed}</h1>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200/70 p-0.5 shadow-inner dark:bg-slate-800 sm:h-2.5" role="progressbar" aria-label="Demo progress" aria-valuemin={0} aria-valuemax={totalQuestions} aria-valuenow={answered}>
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-400 transition-all duration-300" style={{ width: `${answered / totalQuestions * 100}%` }} />
        </div>
        <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: 5 }, (_, segment) => {
            const segmentSize = totalQuestions / 5;
            const segmentProgress = Math.max(0, Math.min(100, ((answered - segment * segmentSize) / segmentSize) * 100));
            return <div key={segment} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${segmentProgress}%` }} /></div>;
          })}
        </div>

        <div className="mt-4 sm:mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 sm:px-2 md:px-4">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 sm:text-xs">{words.question} {index + 1} {words.of} {totalQuestions}</span>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 sm:inline-flex sm:text-[10px]">Preview · {totalQuestions - index} left</span>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 p-0.5 shadow-sm dark:border-slate-700 dark:bg-slate-900/90" aria-label="Demo language">
              <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"} className={`min-h-8 rounded-full px-3 text-[11px] font-extrabold ${language === "en" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>EN English</button>
              <button type="button" onClick={() => setLanguage("hinglish")} aria-pressed={language === "hinglish"} className={`min-h-8 rounded-full px-3 text-[11px] font-extrabold ${language === "hinglish" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>Hinglish</button>
            </div>
          </div>

          <div className="relative my-2 flex w-full items-center justify-center sm:my-3">
            <div className="w-full p-[2px] drop-shadow-[0_0_12px_rgba(245,158,11,0.24)]" style={{ background: "linear-gradient(90deg,#d97706,#fbbf24 50%,#d97706)", clipPath: "polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)" }}>
              <div className="flex min-h-20 items-center justify-center bg-[#080e1e] px-7 py-4 text-center sm:min-h-24 sm:px-12" style={{ clipPath: "polygon(17px 0,calc(100% - 17px) 0,100% 50%,calc(100% - 17px) 100%,17px 100%,0 50%)" }}>
                <h2 className="max-w-3xl text-base font-medium leading-relaxed text-white" style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: 16, lineHeight: 1.65, wordSpacing: "0.04em" }}>{question.question[language]}</h2>
              </div>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-2.5 md:gap-3.5">
            {question.answers[language].map((answer, answerIndex) => {
              const letter = String.fromCharCode(65 + answerIndex);
              const active = selected[index] === answerIndex;
              return (
                <button key={letter} type="button" aria-pressed={active} onClick={() => chooseAnswer(answerIndex)} className="group relative w-full cursor-pointer text-left transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  <span className={`block w-full p-[1.5px] transition-all duration-200 ${active ? "drop-shadow-[0_0_10px_rgba(245,158,11,0.4)]" : "group-hover:drop-shadow-[0_0_8px_rgba(245,158,11,0.22)]"}`} style={{ background: active ? "linear-gradient(90deg,#d97706,#fbbf24 50%,#d97706)" : "linear-gradient(90deg,#1e293b,#3b4252 50%,#1e293b)", clipPath: "polygon(14px 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,14px 100%,0 50%)" }}>
                    <span className={`relative flex min-h-12 w-full items-center justify-between gap-1.5 px-2.5 py-2 transition-colors sm:min-h-[3.5rem] sm:gap-3 sm:px-7 sm:py-2.5 ${active ? "bg-[#1f1d54]" : "bg-[#090e1c] group-hover:bg-[#0f172a]"}`} style={{ clipPath: "polygon(13px 0,calc(100% - 13px) 0,100% 50%,calc(100% - 13px) 100%,13px 100%,0 50%)" }}>
                      <span className="flex w-full min-w-0 items-center gap-1.5 sm:gap-3">
                        <b className={`shrink-0 text-sm font-black sm:text-base ${active ? "text-amber-300" : "text-cyan-400 group-hover:text-amber-400"}`}>{letter}:</b>
                        <span className="min-w-0 flex-1 text-[13px] font-normal leading-snug text-slate-100 sm:text-base sm:leading-relaxed" style={{ fontFamily: "Arial, Helvetica, sans-serif", wordSpacing: "0.02em" }}>{answer}</span>
                      </span>
                      {active ? <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-slate-950 shadow-md sm:h-5 sm:w-5 sm:text-[10px]">✓</span> : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-2 dark:border-slate-800/60 sm:mt-6 sm:pt-4">
            <button type="button" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={index === 0} className="min-h-10 cursor-pointer rounded-full px-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 transition-all hover:bg-slate-200/60 disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800 sm:min-h-11 sm:px-4 sm:text-xs">{words.back}</button>
            <span className="hidden text-xs font-bold text-slate-400 sm:block">{words.note}</span>
            <button type="button" onClick={() => void next()} disabled={selected[index] === undefined || previewSaving} className="min-h-10 cursor-pointer rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-500 px-4 text-xs font-extrabold text-white shadow-lg shadow-indigo-600/20 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-11 sm:px-5 sm:text-sm">{previewSaving ? "Saving result…" : index === totalQuestions - 1 ? words.finish : words.next}</button>
          </div>
          <p className="mt-3 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:hidden">{words.note}</p>
        </div>
      </section>

      {previewError ? <p className="mx-auto mt-4 max-w-4xl rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200" role="alert">{previewError}</p> : null}
      {schoolPreview && previewComplete ? <section className="print:hidden mx-auto mt-5 max-w-4xl rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-100" role="status"><strong>20-question school preview complete.</strong> Your selected answers have been saved for your school to review. This preview has no score and cannot be downloaded or printed. <details className="mt-3"><summary className="cursor-pointer font-bold underline">Review my answers</summary><ol className="mt-3 list-decimal space-y-3 pl-5">{questions.map((item, questionIndex) => <li key={questionIndex}><p className="font-semibold">{item.question[language]}</p><p className="mt-1">{item.answers[language][selected[questionIndex] ?? 0]}</p></li>)}</ol></details><button type="button" onClick={() => { setIndex(0); setSelected(Array(totalQuestions).fill(undefined)); setPreviewComplete(false); setPreviewError(""); }} className="ml-2 mt-3 font-bold underline">Start preview again</button></section> : null}

      {showGate && !schoolPreview ? (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowGate(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="demo-complete-title" className="w-full max-w-lg rounded-t-[1.75rem] border border-slate-200 bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-[1.75rem] sm:p-8">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-100 text-2xl dark:bg-indigo-950">✨</div>
            <p className="mt-4 text-xs font-black uppercase tracking-[.15em] text-indigo-600 dark:text-cyan-300">10/10 · DEMO COMPLETE</p>
            <h2 id="demo-complete-title" className="mt-2 text-2xl font-black text-slate-950 dark:text-white">{words.gateTitle}</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">{words.gateText}</p>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{words.privacy}</p>
            <div className="mt-6 grid gap-2.5">
              <Link href={signupHref} className="flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-500 px-5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20">{words.signup}</Link>
              <Link href={loginHref} className="flex min-h-12 items-center justify-center rounded-full border border-indigo-200 px-5 text-sm font-extrabold text-indigo-700 dark:border-slate-600 dark:text-cyan-300">{words.login}</Link>
              <button type="button" onClick={() => setShowGate(false)} className="min-h-10 text-xs font-bold text-slate-500 dark:text-slate-400">{words.close}</button>
            </div>
          </section>
        </div>
      ) : null}
    </Container>
  );
}
