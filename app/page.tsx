"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Logo } from "@/components/logo";
import { useLanguage } from "@/components/language-context";
import { FaqSection } from "@/components/faq-section";
import { CategoryCarouselSection } from "@/components/category-carousel-section";


// Paste YouTube embed (https://www.youtube.com/embed/ID) or Loom embed (https://www.loom.com/embed/ID) URL here
const GUIDE_VIDEO_URL = "";
export default function Home() {
  const { t } = useLanguage();

  const steps = [
    { n: "01", tKey: "step_1_title", dKey: "step_1_desc" },
    { n: "02", tKey: "step_2_title", dKey: "step_2_desc" },
    { n: "03", tKey: "step_3_title", dKey: "step_3_desc" },
    { n: "04", tKey: "step_4_title", dKey: "step_4_desc" },
  ];

  const features = [
    { tKey: "dept_1_title", dKey: "dept_1_desc" },
    { tKey: "dept_2_title", dKey: "dept_2_desc" },
    { tKey: "dept_3_title", dKey: "dept_3_desc" },
    { tKey: "dept_4_title", dKey: "dept_4_desc" },
  ];

  const quotes = [
    { nKey: "quote_1_author", qKey: "quote_1_text" },
    { nKey: "quote_2_author", qKey: "quote_2_text" },
    { nKey: "quote_3_author", qKey: "quote_3_text" },
  ];

  return (
    <div className="flex min-h-screen flex-col aptora-grid">
      <SiteNav />

      {/* Hero heading — above carousel */}
      <header className="mx-auto w-full max-w-6xl px-4 pt-5 md:pt-7 text-center">
        <p className="text-xs sm:text-sm md:text-base font-bold text-slate-700 dark:text-slate-200">
          {t("hero_badge")}
        </p>
        <h1 className="mt-1.5 text-2xl sm:text-3xl md:text-[2.5rem] font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white font-heading">
          {t("hero_h1_part1")} <span className="gradient-text">{t("hero_h1_part2")}</span>
        </h1>
      </header>

      {/* Category Image Carousel + Buttons Section */}
      <CategoryCarouselSection />

      {/* Hero description + CTAs — below carousel */}
      <section className="mx-auto w-full max-w-4xl px-4 pb-8 text-center">
        <p className="text-sm md:text-lg font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
          {t("hero_desc")}
        </p>
        <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400 md:text-right">
          *{t("hero_guidance")}*
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className="btn-primary px-6 py-2.5 md:py-3 text-sm md:text-base shadow-indigo-500/25 cursor-pointer font-bold"
          >
            {t("hero_start_btn")}
          </Link>
          <Link
            href="/login"
            className="glass rounded-full px-6 py-2.5 md:py-3 text-sm md:text-base font-semibold text-slate-800 hover:bg-white/90 dark:text-white dark:hover:bg-slate-800/80 transition-all cursor-pointer"
          >
            {t("hero_login_btn")}
          </Link>
        </div>
      </section>

      {/* How-it-works guide video — hidden until GUIDE_VIDEO_URL is set */}
      {GUIDE_VIDEO_URL && (
      <section id="guide-video" className="w-full px-[10px] md:px-[20px] pb-10">
        <div className="relative w-full aspect-video overflow-hidden rounded-3xl glass shadow-2xl">
          {GUIDE_VIDEO_URL ? (
            <iframe
              src={GUIDE_VIDEO_URL}
              title="How Brainorax works"
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-indigo-600/15 via-purple-600/10 to-cyan-500/15 text-center px-4">
              <div className="flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-cyan-500 text-white text-2xl md:text-3xl shadow-xl animate-pulse">▶</div>
              <p className="text-lg md:text-2xl font-extrabold text-slate-900 dark:text-white font-heading">How Brainorax Works</p>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300">Guide video coming soon</p>
            </div>
          )}
        </div>
      </section>
      )}

      {/* 4 Simple Steps Section */}
      <section id="how" className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-extrabold font-heading text-slate-900 dark:text-white">
          {t("how_title")}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="glass rounded-3xl p-6 transition-all hover:-translate-y-1">
              <p className="text-sm font-black text-cyan-600 dark:text-cyan-400 font-heading">{s.n}</p>
              <p className="mt-2 font-bold text-slate-900 dark:text-white text-lg font-heading">
                {t(s.tKey)}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(s.dKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Two Dedicated Labs Section */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-extrabold font-heading text-slate-900 dark:text-white">
          {t("dept_title")}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {features.map((f, i) => (
            <div key={i} className="glass rounded-3xl p-6 transition-all hover:border-indigo-400/30">
              <p className="font-bold text-indigo-600 dark:text-cyan-400 text-lg font-heading">
                {t(f.tKey)}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(f.dKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section (3 Comprehensive Packages) */}
      <section id="pricing" className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20">
            <span>🎉</span> Festive Season Transparent Pricing
          </div>
          <h2 className="text-3xl md:text-5xl font-black font-heading text-slate-900 dark:text-white">
            Simple, Transparent Career Clarity
          </h2>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Start with 10 free trial questions with zero commitment. Upgrade anytime to full diagnostic scores, get the career guidance handbook, or grab the complete all-in-one combo.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 items-stretch">
          {/* Box 1: Assessment Test Only */}
          <div className="glass rounded-[32px] p-6 md:p-8 shadow-sm flex flex-col justify-between border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition-all">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                  Assessment Lab
                </p>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 uppercase tracking-wider shadow-sm">
                  🎉 72% OFF
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-2">
                <h3 className="text-4xl md:text-5xl font-black font-heading text-slate-900 dark:text-white">₹39</h3>
                <span className="text-xl line-through text-slate-400 font-bold">₹139</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  Save ₹100
                </span>
              </div>

              <p className="mt-2.5 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                10 Free Trial Questions, then ₹39 (was ₹139) to unlock all 100 questions + graph scores + personalized report.
              </p>

              <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-start gap-2">
                  <span className="text-emerald-500 font-black">✓</span>
                  <span><b>10 Free Questions First:</b> Instant access with zero upfront fees</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-emerald-500 font-black">✓</span>
                  <span><b>Complete 100-Question Test:</b> Class 9–10 Stream or Class 11–12 Career Lab</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-emerald-500 font-black">✓</span>
                  <span><b>RIASEC Aptitude Scores:</b> Personality & Multiple Intelligence radar</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-emerald-500 font-black">✓</span>
                  <span><b>Stream Match Index:</b> PCM/PCB, Commerce, Arts & Tech suitability</span>
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
              <Link
                href="/signup"
                className="btn-primary w-full py-3 text-center text-xs md:text-sm font-extrabold shadow-md block"
              >
                Start Free Test (10 Q) →
              </Link>
            </div>
          </div>

          {/* Box 2: Full Career Guide Booklet PDF (Detailed & Importance) */}
          <div className="glass rounded-[32px] p-6 md:p-8 shadow-sm flex flex-col justify-between border border-cyan-500/30 dark:border-cyan-500/30 hover:border-cyan-500/60 transition-all">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-heading">
                  Full Career Guide Book
                </p>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                  📚 50% OFF
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-2">
                <h3 className="text-4xl md:text-5xl font-black font-heading text-slate-900 dark:text-white">₹30</h3>
                <span className="text-xl line-through text-slate-400 font-bold">₹60</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  Save ₹30
                </span>
              </div>

              <p className="mt-2.5 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
                Personalized 4-year degree roadmap, entrance exam targets, and post-graduation career blueprint.
              </p>

              {/* What is inside the book (Detailed Breakdown) */}
              <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-start gap-2">
                  <span className="text-cyan-500 font-black">📘</span>
                  <span><b>4-Year College Curriculum:</b> Subject combos, electives & degree specializations (B.Tech, MBBS, CA, Law, Design)</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-500 font-black">🎯</span>
                  <span><b>Top National Entrance Exams:</b> Target scores & rank cutoffs (JEE Main/Adv, NEET, CUET, CLAT, NIFT, CA CPT)</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-500 font-black">💼</span>
                  <span><b>High-Salary Job Profiles:</b> In-demand roles & realistic ₹5 LPA – ₹18 LPA starting salary benchmarks</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-500 font-black">🛠️</span>
                  <span><b>Industry Skill Roadmap:</b> Practical toolkits (AI, coding, finance, public speaking) needed to excel</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-500 font-black">📥</span>
                  <span><b>Lifetime Printable PDF:</b> Comprehensive color handbook to keep with parents for future admissions</span>
                </p>
              </div>

              {/* Why This Book Is Crucial Callout Box */}
              <div className="mt-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed">
                <span className="font-bold">💡 Why this Book is Essential:</span> Assessment test shows your ideal career direction, but this Guide Book gives the exact step-by-step masterplan to reach it — preventing costly wrong stream choices and wasted college years!
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800 text-center">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Included in Combo below or unlock separately
              </span>
            </div>
          </div>

          {/* Box 3: Super Saver All-In-One Combo (69 Rs - Most Popular) */}
          <div className="rounded-[32px] bg-gradient-to-br from-indigo-700 via-purple-800 to-indigo-950 p-6 md:p-8 text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden border-2 border-cyan-400/60 flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none"></div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-cyan-400 text-slate-950 shadow-md">
                  🔥 BEST VALUE COMBO
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 uppercase tracking-wider">
                  SAVE ₹130 (65% OFF)
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-2">
                <h3 className="text-4xl md:text-5xl font-black font-heading text-white">₹69</h3>
                <span className="text-xl line-through text-indigo-300/70 font-bold">₹199</span>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 shadow-sm">
                  Save ₹130
                </span>
              </div>

              <p className="mt-1 text-[11px] font-mono text-cyan-300 font-bold">
                ₹39 Test + ₹30 Book = ₹69 Combo (Regular: ₹139 + ₹60 = ₹199)
              </p>

              <p className="mt-2 text-xs md:text-sm text-indigo-100 leading-relaxed font-semibold">
                Complete Career Discovery Lab + 4-Year Execution Blueprint in a single 1-click package!
              </p>

              <div className="mt-4 space-y-2 text-xs text-indigo-100">
                <p className="flex items-start gap-2">
                  <span className="text-cyan-300 font-black">⭐</span>
                  <span><b>Everything in Assessment Test:</b> 100 Questions, RIASEC analysis, Stream fitment report (₹139 value)</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-300 font-black">⭐</span>
                  <span><b>Everything in Career Guide Book:</b> 4-Year degree subjects, college roadmap, entrance cutoffs (₹60 value)</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-300 font-black">⭐</span>
                  <span><b>Exams & Jobs Playbook:</b> JEE/NEET/CUET targets + ₹5L–₹18L salary benchmarks</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-300 font-black">⭐</span>
                  <span><b>Lifetime Offline PDF:</b> Download, save on phone, or print at home</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-cyan-300 font-black">⭐</span>
                  <span><b>Complete Peace of Mind:</b> Zero confusion for both student and parents</span>
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-indigo-500/40">
              <Link
                href="/signup"
                className="w-full py-3.5 text-center font-black text-xs md:text-sm bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 rounded-full shadow-lg hover:brightness-110 transition-all block cursor-pointer"
              >
                Get Complete Combo @ ₹69 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Refer & Earn Section */}
      <section id="refer" className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-extrabold font-heading text-slate-900 dark:text-white">
          {t("refer_title")}
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">
          {t("refer_sub")}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["refer_card_1_title", "refer_card_1_desc"],
            ["refer_card_2_title", "refer_card_2_desc"],
            ["refer_card_3_title", "refer_card_3_desc"],
          ].map(([tKey, dKey], i) => (
            <div key={i} className="glass rounded-3xl p-6">
              <p className="font-bold text-slate-900 dark:text-white text-lg font-heading">
                {t(tKey)}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(dKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feedback & Testimonials */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="text-3xl font-extrabold font-heading text-slate-900 dark:text-white">
          {t("feedback_title")}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {quotes.map((q, idx) => (
            <blockquote key={idx} className="glass rounded-3xl p-6 flex flex-col justify-between">
              <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">
                “{t(q.qKey)}”
              </p>
              <footer className="mt-4 text-xs font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider font-heading">
                {t(q.nKey)}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <FaqSection />

      {/* Global Site Footer */}
      <SiteFooter />
    </div>
  );
}
