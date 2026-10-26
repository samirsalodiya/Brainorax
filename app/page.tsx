import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/faq-section";
import { CategoryCarouselSection } from "@/components/category-carousel-section";
import { ASSESSMENT_REGULAR_PRICE, getAssessmentPrice, getComboPrice, getGuidePrice, isLaunchOfferActive } from "@/lib/referral";
import { ENGLISH_DICTIONARY } from "@/lib/language-dictionary-en";

const t = (key: string) => ENGLISH_DICTIONARY[key] || key;

// Paste YouTube embed or Loom embed URL here when available.
const GUIDE_VIDEO_URL = "";

export default function Home() {
  const launchOfferActive = isLaunchOfferActive();
  const assessmentPrice = getAssessmentPrice();
  const guidePrice = getGuidePrice();
  const comboPrice = getComboPrice();

  const steps = [
    { n: "01", tKey: "step_1_title", dKey: "step_1_desc", dynamic: "signup" },
    { n: "02", tKey: "step_2_title", dKey: "step_2_desc", dynamic: "questions" },
    { n: "03", tKey: "step_3_title", dKey: "step_3_desc", dynamic: "assessment" },
    { n: "04", tKey: "step_4_title", dKey: "step_4_desc", dynamic: "guide" },
  ];

  const features = [
    { tKey: "dept_1_title", dKey: "dept_1_desc" },
    { tKey: "dept_2_title", dKey: "dept_2_desc" },
    { tKey: "dept_3_title", dKey: "dept_3_desc" },
    { tKey: "dept_4_title", dKey: "dept_4_desc" },
  ];

  return (
    <div translate="no" className="notranslate flex min-h-screen flex-col aptora-grid">
      <SiteNav overlay />

      <CategoryCarouselSection />

      {/* Brand promise stays just below the full-height category carousel. */}
      <header className="mx-auto w-full max-w-6xl px-4 pt-2 text-center md:pt-4">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 sm:text-sm md:text-base">
          {t("hero_badge")}
        </p>

        <h1 className="mt-1.5 font-heading text-2xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-3xl md:text-[2.5rem]">
          {t("hero_h1_part1")}{" "}
          <span className="gradient-text">{t("hero_h1_part2")}</span>
        </h1>
      </header>

      {/* Hero description and actions */}
      <section className="mx-auto w-full max-w-4xl px-4 pb-8 text-center">
        <p className="text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-200 md:text-lg">
          {t("hero_desc")}
        </p>

        <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400 md:text-right">
          *{t("hero_guidance")}*
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className="btn-primary cursor-pointer px-6 py-2.5 text-sm font-bold shadow-indigo-500/25 md:py-3 md:text-base"
          >
            {t("hero_start_btn")}
          </Link>

          <Link
            href="/login"
            className="glass cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold text-slate-800 transition-all hover:bg-white/90 dark:text-white dark:hover:bg-slate-800/80 md:py-3 md:text-base"
          >
            {t("hero_login_btn")}
          </Link>
        </div>
      </section>

      {/* Optional guide video */}
      {GUIDE_VIDEO_URL ? (
        <section id="guide-video" className="w-full px-[10px] pb-10 md:px-[20px]">
          <div className="glass relative aspect-video w-full overflow-hidden rounded-3xl shadow-2xl">
            <iframe
              src={GUIDE_VIDEO_URL}
              title="How Brainorax works"
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        </section>
      ) : null}

      {/* Four simple steps */}
      <section id="how" className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">
          {t("how_title")}
        </h2>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.n}
              className="glass rounded-3xl p-6 transition-all hover:-translate-y-1"
            >
              <p className="font-heading text-sm font-black text-cyan-600 dark:text-cyan-400">
                {step.n}
              </p>

              <p className="mt-2 font-heading text-lg font-bold text-slate-900 dark:text-white">
                {step.dynamic === "signup"
                  ? "Career Discovery Signup · Parent/Guardian Support"
                  : step.dynamic === "questions"
                    ? launchOfferActive ? "Complete your category assessment free" : "Try 10 questions free"
                    : step.dynamic === "assessment"
                  ? launchOfferActive ? "Complete the 100-question assessment free" : `Complete the 100-question assessment · ₹${assessmentPrice}`
                  : step.dynamic === "guide" ? `Explore the Career Guidebook · ₹${guidePrice}` : t(step.tKey)}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {step.dynamic === "signup"
                  ? "Enter your name, category, school or organization, city and WhatsApp number. A parent or guardian can help a minor student with signup."
                  : step.dynamic === "questions"
                    ? launchOfferActive
                      ? "Complete the full assessment and get your result at no charge until 20 November 2026."
                      : `Start with 10 free questions; the full assessment and result cost ₹${assessmentPrice}. Class 9–12 has 100 questions; After Graduate and Job Seeker have 120.`
                    : step.dynamic === "assessment"
                      ? launchOfferActive
                        ? "Complete your category's 100- or 120-question assessment and receive your result free until 20 November 2026."
                        : `Complete your category assessment and view your result report for ₹${assessmentPrice}.`
                      : step.dynamic === "guide" ? "Get the Guidebook separately, or combine it with the assessment for ₹" + comboPrice + "." : t(step.dKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Two dedicated assessment labs */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">
          {t("dept_title")}
        </h2>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass rounded-3xl p-6 transition-all hover:border-indigo-400/30"
            >
              <p className="font-heading text-lg font-bold text-indigo-600 dark:text-cyan-400">
                {index === 3 ? `Career Guidebook · ₹${guidePrice}` : t(feature.tKey)}
              </p>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {index === 2
                  ? "Assessment results summarize your answers and are intended for exploration, not as a validated psychological diagnosis."
                  : index === 3 ? "Explore study and career information in the Guidebook. It is available separately or with the assessment." : t(feature.dKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing section */}
      <section
        id="pricing"
        className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16"
      >
        <div className="mx-auto mb-10 max-w-3xl space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
            <span>🎓</span>
            {launchOfferActive ? "Launch Offer · Valid Until 20 November 2026" : "Regular Pricing · From 21 November 2026"}
          </div>

          <h2 className="font-heading text-3xl font-black text-slate-900 dark:text-white md:text-5xl">
            {launchOfferActive ? "Complete Career Assessment — FREE" : `Complete Career Assessment — ₹${assessmentPrice}`}
          </h2>

          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 md:text-base">
            {launchOfferActive
              ? "Take the complete assessment for your category and receive your result report free. Class 9–12 assessments have 100 questions; After Graduate and Job Seeker have 120."
              : `Take the complete assessment for your category and receive your result report for ₹${assessmentPrice}.`}
          </p>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
                  {/* Free assessment card */}
          <div className="glass flex flex-col justify-between rounded-[32px] border border-emerald-500/30 p-6 shadow-sm transition-all hover:border-emerald-500/60 md:p-8">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-heading text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  Complete Assessment
                </p>

                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  {launchOfferActive ? "100% FREE" : `₹${assessmentPrice}`}
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2.5">
                <h3 className="font-heading text-4xl font-black text-emerald-600 dark:text-emerald-400 md:text-5xl">
                  {launchOfferActive ? "FREE" : `₹${assessmentPrice}`}
                </h3>

                {launchOfferActive && <span className="text-xl font-bold text-slate-400 line-through">₹{ASSESSMENT_REGULAR_PRICE}</span>}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 md:text-sm">
                Complete the assessment for your category and get a free
                answer-based reflection or stream and career discovery report.
              </p>

              <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>Category Assessment:</b> 100 questions for Class 9–12, or
                    120 questions for After Graduate and Job Seeker Career Discovery
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>Personalized Result:</b> Exploratory career guidance for
                    student labs; selected-answer reflections for adult tracks
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>Category-specific guidance:</b> Student insights or
                    job-search planning reflections, without a hiring verdict
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>{launchOfferActive ? "No Payment Required:" : "Assessment Price:"}</b>{" "}
                    {launchOfferActive ? "Start the complete assessment with zero upfront fees" : `Full assessment for ₹${assessmentPrice}`}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <Link
                href="/signup"
                className="btn-primary block w-full py-3 text-center text-xs font-extrabold shadow-md md:text-sm"
              >
                {launchOfferActive ? "Start Free Assessment →" : `Start Assessment · ₹${assessmentPrice} →`}
              </Link>
            </div>
          </div>

          {/* Career guidebook card */}
          <div className="glass flex flex-col justify-between rounded-[32px] border border-cyan-500/40 p-6 shadow-sm transition-all hover:border-cyan-500/70 md:p-8">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-heading text-xs font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                  15-Page Career Guidebook
                </p>

                <span className="rounded-full border border-cyan-500/40 bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                  {launchOfferActive ? "34% OFF" : "Regular Price"}
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2.5">
                <h3 className="font-heading text-4xl font-black text-slate-900 dark:text-white md:text-5xl">
                  ₹{guidePrice}
                </h3>

                {launchOfferActive && <span className="text-xl font-bold text-slate-400 line-through">₹149</span>}

                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  {launchOfferActive ? "Save ₹50" : "Guidebook"}
                </span>
              </div>

              <p className="mt-2.5 text-xs font-semibold leading-relaxed text-slate-600 dark:text-slate-300 md:text-sm">
                Get a practical 15-page career roadmap with subject choices,
                degree options, entrance exams, skills and future planning.
              </p>

              <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-start gap-2">
                  <span className="font-black text-cyan-500">📘</span>
                  <span>
                    <b>Subject and Course Roadmap:</b> Subject combinations,
                    degree options and specializations
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-cyan-500">🎯</span>
                  <span>
                    <b>Entrance Exam Guidance:</b> JEE, NEET, CUET, CLAT,
                    NIFT, CA and other relevant pathways
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-cyan-500">💼</span>
                  <span>
                    <b>Career and Job Profiles:</b> Career options, skills and
                    realistic salary benchmarks
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-cyan-500">🛠️</span>
                  <span>
                    <b>Skill Development Roadmap:</b> Practical skills such as
                    coding, finance, communication and AI
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-cyan-500">📥</span>
                  <span>
                    <b>Lifetime PDF Access:</b> Download, save or print the
                    guidebook for future planning
                  </span>
                </p>
              </div>

              <div className="mt-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-800 dark:text-amber-200">
                <span className="font-bold">💡 Why this guide matters:</span>{" "}
                Your assessment shows the direction. The Career Guidebook gives
                you a practical roadmap to move forward with confidence.
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <Link
                href="/pay?kind=guide"
                className="block w-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 py-3.5 text-center text-xs font-black text-slate-950 shadow-lg transition-all hover:brightness-110 md:text-sm"
              >
                Get Guidebook for ₹{guidePrice} →
              </Link>

              <p className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
                {launchOfferActive ? "Launch price valid until 20 November 2026" : "Regular pricing from 21 November 2026"} · Secure payment via Razorpay
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-sm font-bold text-slate-700 dark:text-slate-200">
          Assessment + Career Guidebook: ₹{comboPrice} total
        </p>

        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-center text-xs font-semibold text-indigo-700 dark:text-cyan-300">
          🎁 Refer a student who completes the free assessment and purchases
          the Guidebook. Earn ₹19 once per referred account when they register with your code, or use it for a verified paid Guidebook/Combo purchase.
        </div>
      </section>

      {/* Refer and earn */}
      <section id="refer" className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">
          {t("refer_title")}
        </h2>

        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
          Refer students to Brainorax. Your referral reward is released only
          after the referred student purchases the paid Career Guidebook.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["refer_card_1_title", "refer_card_1_desc"],
            ["refer_card_2_title", "refer_card_2_desc"],
            ["refer_card_3_title", "refer_card_3_desc"],
          ].map(([titleKey, descriptionKey], index) => (
            <div key={index} className="glass rounded-3xl p-6">
              <p className="font-heading text-lg font-bold text-slate-900 dark:text-white">
                {t(titleKey)}
              </p>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(descriptionKey)}
              </p>
            </div>
          ))}
        </div>
      </section>
      <FaqSection />

      <SiteFooter />
    </div>
  );
}
