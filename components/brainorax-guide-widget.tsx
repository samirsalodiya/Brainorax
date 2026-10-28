"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

type Language = "en" | "hinglish";
type Message = { role: "assistant" | "visitor"; text: string };

const categories = [
  { label: "Class 9", value: "9" },
  { label: "Class 10", value: "10" },
  { label: "Class 11", value: "11" },
  { label: "Class 12", value: "12" },
  { label: "After Graduate", value: "graduate" },
  { label: "Job Seeker", value: "jobseeker" },
  { label: "Working Professional", value: "workingprofessional" },
  { label: "Business Owner", value: "businessowner" },
  { label: "Parents", value: "parents" },
];

const topics = {
  en: [
    "Test questions",
    "₹99 offer",
    "Guidebook",
    "Signup & payment",
    "Choose category",
  ],
  hinglish: [
    "Test questions",
    "₹99 offer",
    "Guidebook",
    "Signup & payment",
    "Category chunein",
  ],
};

function answerFor(text: string, language: Language) {
  const value = text.toLowerCase();
  if (/guide|book|pdf|गाइड/.test(value)) {
    return language === "en"
      ? "The category guidebook includes practical worksheets, reflection prompts and follow-up steps related to your assessment themes. It is guidance material, not a promise of a specific career outcome."
      : "Category guidebook mein practical worksheets, reflection prompts aur follow-up steps milte hain jo aapke assessment themes se related hote hain. Yeh guidance hai, kisi career result ka promise nahi. ";
  }
  if (/offer|price|₹|99|299|payment|pay|कीमत|पैसे/.test(value)) {
    const launchOfferActive = Date.now() < new Date("2026-11-21T00:00:00+05:30").getTime();
    return language === "en"
      ? launchOfferActive
        ? "The one-time festival offer is ₹99 for the full category assessment and guidebook together through 20 November 2026. After that, the listed bundle price is ₹299. There is no recurring subscription."
        : "The current one-time bundle price is ₹299 for the full category assessment and guidebook. There is no recurring subscription."
      : launchOfferActive
        ? "20 November 2026 tak one-time festival offer ₹99 hai: full category assessment aur guidebook saath mein. Uske baad listed bundle price ₹299 hai. Koi recurring subscription nahi hai."
        : "Full category assessment aur guidebook ka current one-time bundle price ₹299 hai. Koi recurring subscription nahi hai.";
  }
  if (/signup|sign up|register|account|पंजी|रजिस्टर/.test(value)) {
    return language === "en"
      ? "Choose your category, enter your name, WhatsApp number and a 4-digit PIN, then accept the data-use notice. The checkout opens after account creation; payment starts only when you tap the Pay button."
      : "Apni category chunein, naam, WhatsApp number aur 4-digit PIN bharein, phir data-use notice accept karein. Account banne ke baad checkout khulega; payment Pay button dabane par hi start hota hai.";
  }
  if (/category|class|graduate|job|professional|business|parent|कक्षा|श्रेणी/.test(value)) {
    return language === "en"
      ? "Brainorax has tracks for Classes 9–12, After Graduate, Job Seekers, Working Professionals, Business Owners and Parents. Choose the one that best describes who the assessment is for."
      : "Brainorax mein Classes 9–12, After Graduate, Job Seekers, Working Professionals, Business Owners aur Parents ke tracks hain. Jo assessment dene wale ke liye sahi ho, woh chunein.";
  }
  if (/test|question|assessment|result|परीक्षा|सवाल/.test(value)) {
    return language === "en"
      ? "The assessment explores interests, preferences and ways of approaching decisions. Question count depends on the selected track. Your report is exploratory guidance, not a diagnosis or guaranteed prediction."
      : "Assessment interests, preferences aur decisions lene ke tareeqe explore karta hai. Questions ki sankhya selected track par depend karti hai. Report guidance ke liye hai—diagnosis ya guaranteed prediction nahi.";
  }
  return language === "en"
    ? "I can explain the assessment, categories, guidebook, price or signup steps. Pick a question below, or try the 10-question demo."
    : "Main assessment, categories, guidebook, price ya signup steps samjha sakta hoon. Neeche sawaal chunein ya 10-question demo try karein.";
}

export function BrainoraxGuideWidget() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("hinglish");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [showCategories, setShowCategories] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const promptList = useMemo(() => topics[language], [language]);

  useEffect(() => {
    const chat = chatScrollRef.current;
    if (chat) chat.scrollTo({ top: chat.scrollHeight, behavior: "smooth" });
  }, [messages, showCategories]);

  function ask(question: string) {
    setMessages((current) => [
      ...current,
      { role: "visitor", text: question },
      { role: "assistant", text: answerFor(question, language) },
    ]);
    if (/category|class|graduate|job|professional|business|parent|श्रेणी|कक्षा/.test(question.toLowerCase())) {
      setShowCategories(true);
    }
  }

  function sendDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    setDraft("");
    ask(question);
  }

  function chooseCategory(category: (typeof categories)[number]) {
    setSelectedCategory(category.value);
    setMessages((current) => [
      ...current,
      {
        role: "assistant",
        text: language === "en"
          ? `${category.label} selected. Continue to create your account and reach the secure checkout.`
          : `${category.label} select ho gaya. Account banane aur secure checkout par jaane ke liye Continue dabayein.`,
      },
    ]);
  }

  const signupHref = selectedCategory
    ? `/signup?class=${encodeURIComponent(selectedCategory)}&next=${encodeURIComponent("/pay?kind=combo")}`
    : "/signup?next=%2Fpay%3Fkind%3Dcombo";

  return (
    <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-3 z-[60] md:bottom-6 md:right-6">
      {open ? (
        <section aria-label="Brainorax Guide chat" style={{ width: 288, height: 288, flex: "0 0 288px" }} className="mb-3 flex max-w-none flex-col overflow-hidden rounded-3xl border border-indigo-200 bg-white shadow-2xl shadow-indigo-950/25 dark:border-slate-700 dark:bg-slate-950">
          <header className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 px-3 py-2 text-white">
            <div>
              <p className="font-heading text-xs font-black">Brainorax Guide</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value as Language)}
                aria-label="Chat language"
                className="rounded-lg border border-white/30 bg-white/15 px-2 py-1 text-xs font-bold text-white outline-none [&>option]:text-slate-900"
              >
                <option value="hinglish">Hinglish</option>
                <option value="en">English</option>
              </select>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full px-2 py-1 text-lg leading-none hover:bg-white/15">×</button>
            </div>
          </header>

          <div ref={chatScrollRef} aria-live="polite" className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2 text-[11px]">
            <p className="max-w-[98%] rounded-2xl rounded-tl-sm bg-slate-100 px-2.5 py-2 leading-snug text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              {language === "en"
                ? "Hi! I can explain how the assessment works, what your category guidebook includes and how the one-time offer works. What would you like to know?"
                : "Namaste! Main assessment, aapki category ki guidebook aur one-time offer ke baare mein bata sakta hoon. Aap kya jaana chahenge?"}
            </p>
            {messages.map((message, index) => (
              <p key={`${message.role}-${index}`} className={`max-w-[98%] rounded-2xl px-2.5 py-2 leading-snug ${message.role === "visitor" ? "ml-auto rounded-tr-sm bg-indigo-600 text-white" : "rounded-tl-sm bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}>
                {message.text}
              </p>
            ))}
            {showCategories ? (
              <div className="rounded-xl border border-indigo-100 p-2 dark:border-slate-700">
                <p className="mb-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">{language === "en" ? "Choose a category:" : "Apni category chunein:"}</p>
                <div className="flex flex-wrap gap-1">
                  {categories.map((category) => (
                    <button key={category.value} type="button" onClick={() => chooseCategory(category)} className={`rounded-full border px-2 py-1 text-[9px] font-bold ${selectedCategory === category.value ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 text-slate-700 hover:border-indigo-400 dark:border-slate-600 dark:text-slate-200"}`}>
                      {category.label}
                    </button>
                  ))}
                </div>
                <Link href={signupHref} className="mt-2 inline-flex w-full justify-center rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 px-3 py-2 text-[10px] font-extrabold text-white shadow-md">
                  {language === "en" ? "Continue · ₹99" : "Aage badhein · ₹99"}
                </Link>
                <p className="mt-1 text-center text-[9px] text-slate-500">{language === "en" ? "One-time payment during the offer period." : "Offer ke dauran ek baar ka payment."}</p>
              </div>
            ) : null}
          </div>

          <div className="shrink-0 border-t border-slate-100 p-2 dark:border-slate-800">
            <div className="mb-1.5 grid grid-cols-2 gap-1">
              {promptList.map((topic) => (
                <button key={topic} type="button" onClick={() => { if (/category/i.test(topic)) setShowCategories(true); ask(topic); }} className="truncate rounded-full border border-indigo-200 px-2 py-1 text-[9px] font-bold text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:text-cyan-300 dark:hover:bg-slate-800">
                  {topic}
                </button>
              ))}
            </div>
            <form onSubmit={sendDraft} className="flex gap-1.5">
              <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={160} placeholder={language === "en" ? "Type a question" : "Apna sawaal likhein"} aria-label="Ask Brainorax Guide" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] text-slate-900 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              <button type="submit" disabled={!draft.trim()} className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[10px] font-extrabold text-white disabled:opacity-50">{language === "en" ? "Ask" : "Poochhein"}</button>
            </form>
            <div className="mt-1 flex justify-between text-[9px] font-semibold">
              <Link href="/demo" className="text-indigo-600 hover:underline dark:text-cyan-300">{language === "en" ? "Try demo" : "Demo dekhein"}</Link>
              <span className="text-slate-400">English + Hinglish</span>
            </div>
          </div>
        </section>
      ) : null}

      {!open ? <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close Brainorax Guide" : "Open Brainorax Guide"}
        className="ml-auto flex min-h-11 items-center gap-2 rounded-full border border-indigo-300/70 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 px-4 text-sm font-extrabold text-white shadow-xl shadow-indigo-950/25 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        <span aria-hidden="true">✦</span>
        Help
      </button> : null}
    </div>
  );
}
