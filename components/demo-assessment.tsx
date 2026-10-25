"use client";

import Link from "next/link";
import { useState } from "react";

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
];

const WORDS = {
  en: { demo: "BRAINORAX · 10-QUESTION DEMO", completed: "Completed", question: "QUESTION", of: "OF", back: "← Back", next: "Next question →", finish: "Finish demo →", note: "Demo answers are not scored or saved to your account.", gateTitle: "Your demo is complete", gateText: "Choose your category to begin the full assessment. A new account starts at Question 1; demo answers are not carried into your report.", signup: "Create account & start", login: "Already have an account? Log in", close: "Keep viewing demo", privacy: "Your demo choices stay in this browser session only." },
  hinglish: { demo: "BRAINORAX · 10-QUESTION DEMO", completed: "Poore hue", question: "QUESTION", of: "MEIN SE", back: "← Peechhe", next: "Agla question →", finish: "Demo khatam →", note: "Demo answers ka score nahi banta aur ye account mein save nahi hote.", gateTitle: "Aapka demo poora hua", gateText: "Full assessment shuru karne ke liye apni category chunein. Naya account Question 1 se shuru hota hai; demo answers report mein nahi jaate.", signup: "Account banayein aur shuru karein", login: "Pehle se account hai? Login karein", close: "Demo dekhte rahein", privacy: "Demo ke choices sirf is browser session mein rehte hain." },
} as const;

export function DemoAssessment() {
  const [language, setLanguage] = useState<DemoLanguage>("en");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Array<number | undefined>>(() => Array(QUESTIONS.length).fill(undefined));
  const [showGate, setShowGate] = useState(false);
  const question = QUESTIONS[index];
  const words = WORDS[language];
  const answered = selected.filter((answer) => answer !== undefined).length;

  function next() {
    if (selected[index] === undefined) return;
    if (index === QUESTIONS.length - 1) {
      setShowGate(true);
      return;
    }
    setIndex((current) => current + 1);
  }

  function chooseAnswer(answerIndex: number) {
    setSelected((current) => current.map((answer, questionIndex) => questionIndex === index ? answerIndex : answer));
  }

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-[radial-gradient(ellipse_at_50%_0%,rgba(34,211,238,0.16),transparent_34%),linear-gradient(145deg,#f7f8ff,#f8fbff_48%,#f0ebff)] px-3 pb-28 pt-5 dark:bg-[radial-gradient(ellipse_at_50%_0%,rgba(6,182,212,0.14),transparent_34%),linear-gradient(145deg,#080d19,#080d19_48%,#151026)] sm:px-5 sm:pb-12 sm:pt-8">
      <section className="mx-auto w-full max-w-5xl" aria-label="Brainorax demo assessment">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.15em] text-indigo-700 dark:text-cyan-300 sm:text-xs">{words.demo}</p>
            <h1 className="mt-1 font-heading text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">Try the assessment</h1>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/80 p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900/80" aria-label="Demo language">
            <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"} className={`min-h-9 rounded-full px-3 text-xs font-extrabold ${language === "en" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>English</button>
            <button type="button" onClick={() => setLanguage("hinglish")} aria-pressed={language === "hinglish"} className={`min-h-9 rounded-full px-3 text-xs font-extrabold ${language === "hinglish" ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300"}`}>Hinglish</button>
          </div>
        </div>

        <div className="rounded-[1.6rem] border border-white/80 bg-white/75 p-4 shadow-xl shadow-indigo-950/5 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-950/60 sm:p-7">
          <div className="mb-2 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-indigo-700 dark:text-cyan-300">{words.question} {index + 1} {words.of} 10</p>
              <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{answered}/10 {words.completed}</p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">Free demo</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-label="Demo progress" aria-valuemin={0} aria-valuemax={10} aria-valuenow={answered}>
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-400 transition-all duration-300" style={{ width: `${answered * 10}%` }} />
          </div>

          <div className="my-5 p-[2px] shadow-[0_0_18px_rgba(245,158,11,0.22)] sm:my-7" style={{ background: "linear-gradient(90deg,#d97706,#fef08a 50%,#d97706)", clipPath: "polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)" }}>
            <div className="flex min-h-24 items-center justify-center bg-[#080e1e] px-7 py-5 text-center sm:min-h-28 sm:px-14" style={{ clipPath: "polygon(17px 0,calc(100% - 17px) 0,100% 50%,calc(100% - 17px) 100%,17px 100%,0 50%)" }}>
              <h2 className="max-w-3xl text-base font-medium leading-relaxed text-white sm:text-lg">{question.question[language]}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            {question.answers[language].map((answer, answerIndex) => {
              const letter = String.fromCharCode(65 + answerIndex);
              const active = selected[index] === answerIndex;
              return (
                <button key={letter} type="button" aria-pressed={active} onClick={() => chooseAnswer(answerIndex)} className={`flex min-h-14 items-center gap-3 px-4 py-3 text-left text-sm font-semibold transition-colors sm:min-h-16 sm:text-base ${active ? "bg-indigo-950 text-white ring-2 ring-amber-400" : "bg-[#090e1c] text-white hover:bg-[#151b33]"}`} style={{ clipPath: "polygon(13px 0,calc(100% - 13px) 0,100% 50%,calc(100% - 13px) 100%,13px 100%,0 50%)" }}>
                  <b className="shrink-0 text-cyan-300">{letter}:</b><span>{answer}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:mt-6">
            <button type="button" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={index === 0} className="min-h-11 rounded-full px-4 text-sm font-extrabold text-slate-600 disabled:opacity-35 dark:text-slate-300">{words.back}</button>
            <span className="hidden text-xs font-bold text-slate-400 sm:block">{words.note}</span>
            <button type="button" onClick={next} disabled={selected[index] === undefined} className="min-h-11 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-500 px-5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 disabled:cursor-not-allowed disabled:opacity-45">{index === QUESTIONS.length - 1 ? words.finish : words.next}</button>
          </div>
          <p className="mt-3 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:hidden">{words.note}</p>
        </div>
      </section>

      {showGate ? (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowGate(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="demo-complete-title" className="w-full max-w-lg rounded-t-[1.75rem] border border-slate-200 bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-[1.75rem] sm:p-8">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-100 text-2xl dark:bg-indigo-950">✨</div>
            <p className="mt-4 text-xs font-black uppercase tracking-[.15em] text-indigo-600 dark:text-cyan-300">10/10 · DEMO COMPLETE</p>
            <h2 id="demo-complete-title" className="mt-2 text-2xl font-black text-slate-950 dark:text-white">{words.gateTitle}</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">{words.gateText}</p>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{words.privacy}</p>
            <div className="mt-6 grid gap-2.5">
              <Link href="/signup" className="flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-500 px-5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20">{words.signup}</Link>
              <Link href="/login?next=%2Fassessment" className="flex min-h-12 items-center justify-center rounded-full border border-indigo-200 px-5 text-sm font-extrabold text-indigo-700 dark:border-slate-600 dark:text-cyan-300">{words.login}</Link>
              <button type="button" onClick={() => setShowGate(false)} className="min-h-10 text-xs font-bold text-slate-500 dark:text-slate-400">{words.close}</button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
