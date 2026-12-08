"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { upcomingTests } from "@/data/upcoming-tests";

type Language = "en" | "hi" | "hinglish";

const copy = {
  en: {
    eyebrow: "Learning · Skills · Awareness", title: "Upcoming Tests",
    intro: "Explore 12 upcoming intelligence assessments. Each test includes 6 categories and 60 questions to understand practical knowledge, thinking and real-life skills.",
    language: "Language", explore: "Explore all 12 upcoming tests", hint: "Select a test to view its categories",
    questions: "questions", categories: "categories", test: "TEST", categoryTitle: "6 assessment categories",
    total: "Questions in this test", format: "Assessment format:",
    formatText: "Every test has 60 questions across 6 categories, with 10 questions in each category.",
    footer: "12 assessments · 6 categories each · 60 questions per test", dashboard: "Back to dashboard",
    statsSummary: "12 assessments · 60 questions each", cardMeta: "60 questions · 6 categories · 10 questions each",
  },
  hi: {
    eyebrow: "सीखना · कौशल · जागरूकता", title: "आने वाले टेस्ट",
    intro: "आने वाले 12 बुद्धिमत्ता आकलन देखें। हर टेस्ट में व्यावहारिक ज्ञान, सोच और वास्तविक जीवन के कौशल समझने के लिए 6 कैटेगरी और 60 प्रश्न हैं।",
    language: "भाषा", explore: "आने वाले सभी 12 टेस्ट देखें", hint: "कैटेगरी देखने के लिए कोई टेस्ट चुनें",
    questions: "प्रश्न", categories: "कैटेगरी", test: "टेस्ट", categoryTitle: "आकलन की 6 कैटेगरी",
    total: "इस टेस्ट में कुल प्रश्न", format: "टेस्ट का प्रारूप:",
    formatText: "हर टेस्ट में 6 कैटेगरी के कुल 60 प्रश्न होंगे। हर कैटेगरी में 10 प्रश्न होंगे।",
    footer: "12 आकलन · हर टेस्ट में 6 कैटेगरी · प्रत्येक में 60 प्रश्न", dashboard: "डैशबोर्ड पर लौटें",
    statsSummary: "12 आकलन · हर टेस्ट में 60 प्रश्न", cardMeta: "60 प्रश्न · 6 कैटेगरी · हर कैटेगरी में 10 प्रश्न",
  },
  hinglish: {
    eyebrow: "Learning · Skills · Awareness", title: "Upcoming Tests",
    intro: "Aane wale 12 intelligence assessments explore karein. Har test mein practical knowledge, thinking aur real-life skills samajhne ke liye 6 categories aur 60 questions hain.",
    language: "Language", explore: "Aane wale sabhi 12 tests dekhein", hint: "Categories dekhne ke liye koi test select karein",
    questions: "questions", categories: "categories", test: "TEST", categoryTitle: "Assessment ki 6 categories",
    total: "Is test mein total questions", format: "Assessment format:",
    formatText: "Har test mein 6 categories ke andar total 60 questions honge. Har category mein 10 questions honge.",
    footer: "12 assessments · har test mein 6 categories · 60 questions", dashboard: "Dashboard par wapas jaayein",
    statsSummary: "12 assessments · har test mein 60 questions", cardMeta: "60 questions · 6 categories · har category mein 10 questions",
  },
} satisfies Record<Language, Record<string, string>>;

function localize<T extends { en: string; hi: string; hinglish: string }>(value: T, language: Language) {
  return value[language];
}

export default function UpcomingTestsPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [openTest, setOpenTest] = useState<number | null>(null);
  const [dashboardHref, setDashboardHref] = useState("/dashboard");
  const t = copy[language];

  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    setDashboardHref(from === "school" ? "/school/dashboard" : from === "partner" ? "/partner/dashboard" : "/dashboard");
  }, []);

  return <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-cyan-50 px-3 py-5 text-slate-900 dark:from-[#070b14] dark:via-[#10172a] dark:to-[#15112b] dark:text-slate-100 sm:px-6 sm:py-8">
    <div className="mx-auto max-w-6xl">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white/85 p-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="flex items-center gap-3"><Logo size="sm" href={dashboardHref} /><Link href={dashboardHref} className="text-xs font-bold text-indigo-700 hover:underline dark:text-cyan-300">← {t.dashboard}</Link></div>
        <ThemeToggle />
      </header>

      <section className="relative mb-5 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-white to-cyan-50 p-5 shadow-lg shadow-indigo-900/5 dark:border-slate-700 dark:from-slate-900 dark:to-[#142139] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
        <div className="relative z-10 max-w-3xl">
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-emerald-700 dark:text-emerald-300">{t.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">{t.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{t.intro}</p>
        </div>
        <div aria-hidden="true" className="hidden shrink-0 text-7xl sm:block">🧠</div>
      </section>

      <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.language}>
          <span className="mr-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{t.language}</span>
          {([ ["en", "English"], ["hinglish", "Hinglish"], ["hi", "हिन्दी"] ] as const).map(([code, label]) => <button key={code} type="button" onClick={() => setLanguage(code)} aria-pressed={language === code} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${language === code ? "border-indigo-600 bg-indigo-600 text-white dark:border-cyan-500 dark:bg-cyan-700" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>{label}</button>)}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.statsSummary}</p>
      </section>

      <section className="mb-3 flex flex-wrap items-end justify-between gap-2 px-1">
        <h2 className="text-lg font-extrabold">{t.explore}</h2><p className="text-xs text-slate-500 dark:text-slate-400">{t.hint}</p>
      </section>

      <section className="grid gap-3 md:grid-cols-2" aria-label={t.title}>
        {upcomingTests.map((test, index) => {
          const expanded = openTest === index;
          return <article key={test.name} className={`overflow-hidden rounded-2xl border bg-gradient-to-br from-white to-slate-50 shadow-sm transition dark:from-slate-900 dark:to-slate-950 ${expanded ? "border-emerald-300 shadow-lg shadow-emerald-900/5 dark:border-emerald-800 md:col-span-2" : "border-slate-200 hover:border-emerald-300 dark:border-slate-800 dark:hover:border-emerald-800"}`}>
            <button type="button" aria-expanded={expanded} onClick={() => setOpenTest(expanded ? null : index)} className="flex w-full items-center gap-3 p-4 text-left sm:gap-4 sm:p-5">
              <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-3xl dark:bg-slate-800">{test.icon}</span>
              <span className="min-w-0 flex-1"><span className="text-[10px] font-black tracking-[.16em] text-emerald-700 dark:text-emerald-300">{t.test} {String(index + 1).padStart(2, "0")}</span><span className="mt-1 block text-sm font-extrabold leading-5 sm:text-base">{test[language === "en" ? "name" : language]}</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{t.cardMeta}</span></span>
              <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 text-emerald-700 transition-transform dark:border-slate-700 dark:text-emerald-300 ${expanded ? "rotate-180" : ""}`}>⌄</span>
            </button>
            {expanded ? <div className="border-t border-slate-100 px-4 pb-5 pt-4 dark:border-slate-800 sm:px-6 sm:pl-[6.75rem]">
              <p className="mb-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{language === "en" ? test.purpose : language === "hi" ? test.purposeHi : test.purposeHinglish}</p>
              <h3 className="mb-2 text-[10px] font-black uppercase tracking-[.14em] text-emerald-700 dark:text-emerald-300">{t.categoryTitle}</h3>
              <div className="grid gap-2 sm:grid-cols-2">{test.categories.map((category, categoryIndex) => <div key={category.en} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/80"><b className="shrink-0 text-[10px] text-emerald-700 dark:text-emerald-300">{String(categoryIndex + 1).padStart(2, "0")} / 10</b><span>{localize(category, language)}</span></div>)}</div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs dark:border-emerald-900 dark:bg-emerald-950/30"><span>{t.total}</span><strong className="text-sm text-emerald-800 dark:text-emerald-300">60 / 60</strong></div>
              {test.extra ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">{localize(test.extra, language)}</p> : null}
            </div> : null}
          </article>;
        })}
      </section>

      <aside className="mt-6 rounded-2xl border border-indigo-100 bg-white/80 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300"><strong className="text-slate-900 dark:text-white">{t.format}</strong> {t.formatText}</aside>
      <footer className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">{t.footer}</footer>
    </div>
  </main>;
}
