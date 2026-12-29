import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { FaqSection } from "@/components/faq-section";
import { CategoryCarouselSection } from "@/components/category-carousel-section";
import { HomeSignupReminder } from "@/components/home-signup-reminder";
import { getComboPrice } from "@/lib/referral";
import { ENGLISH_DICTIONARY } from "@/lib/language-dictionary-en";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { getPartnerSession } from "@/lib/partner-session";
import { sessionHomePath } from "@/lib/session-routing";

const t = (key: string) => ENGLISH_DICTIONARY[key] || key;

// Paste YouTube embed or Loom embed URL here when available.
const GUIDE_VIDEO_URL = "";

export default async function Home() {
  const user = await getSessionUser();
  if (user) redirect(sessionHomePath(user.role));
  if (await getPartnerSession()) redirect("/partner/dashboard");
  const bundlePrice = getComboPrice();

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
      <HomeSignupReminder />
      <CategoryCarouselSection />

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
                    ? "Try 10 questions free"
                    : step.dynamic === "assessment"
                  ? `Full assessment + result + guidebook · ₹${bundlePrice}`
                  : step.dynamic === "guide" ? "Explore your included Career Guidebook" : t(step.tKey)}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {step.dynamic === "signup"
                  ? "Enter your name, category, school or organization, city and WhatsApp number. A parent or guardian can help a minor student with signup."
                  : step.dynamic === "questions"
                    ? `Try 10 general questions free. One payment of ₹${bundlePrice} includes the full assessment, personalized result, and Career Guidebook. Class 9–12 has 100 questions; adult career tracks have up to 120.`
                    : step.dynamic === "assessment"
                      ? `Complete your category assessment, review your personalized result, and open the Career Guidebook with one ₹${bundlePrice} payment.`
                      : step.dynamic === "guide" ? "Use the included Career Guidebook to plan practical next steps." : t(step.dKey)}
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
                {index === 3 ? "Career Guidebook · included" : t(feature.tKey)}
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
            Direct student offer · One-time bundle
          </div>

          <h2 className="font-heading text-3xl font-black text-slate-900 dark:text-white md:text-5xl">
            {`Assessment + Result + Career Guidebook · ₹${bundlePrice}`}
          </h2>

          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 md:text-base">
            {`One-time payment of ₹${bundlePrice} includes your full category assessment, personalized result, and Career Guidebook. Class 9–12 assessments have 100 questions; adult career tracks have up to 120.`}
          </p>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          {/* Full assessment and result */}
          <div className="glass flex flex-col justify-between rounded-[32px] border border-emerald-500/30 p-6 shadow-sm transition-all hover:border-emerald-500/60 md:p-8">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-heading text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  Full Assessment + Result + Guidebook
                </p>

                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  One-time price
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2.5">
                <h3 className="font-heading text-4xl font-black text-emerald-600 dark:text-emerald-400 md:text-5xl">
                  ₹{bundlePrice}
                </h3>

              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 md:text-sm">
                Complete your category assessment, receive your personalized result, and use the included Career Guidebook.
              </p>

              <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>Category Assessment:</b> 100 questions for Class 9–12, or
                    120 questions for After Graduate
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>Personalized Result:</b> Exploratory career guidance for
                    students and graduates
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>Category-specific result:</b> Student exploration insights or
                    adult-track planning reflections; guidance, not a hiring verdict
                  </span>
                </p>

                <p className="flex items-start gap-2">
                  <span className="font-black text-emerald-500">✓</span>
                  <span>
                    <b>One-time purchase:</b>{" "}
                    Full assessment + result + Career Guidebook · ₹{bundlePrice}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <Link
                href="/signup?next=%2Fpay%3Fkind%3Dcombo%26autopay%3D1"
                className="btn-primary block w-full py-3 text-center text-xs font-extrabold shadow-md md:text-sm"
              >
                Get the full bundle · ₹{bundlePrice} →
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
                  Included in the bundle
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2.5">
                <h3 className="font-heading text-4xl font-black text-slate-900 dark:text-white md:text-5xl">
                  Included
                </h3>


                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  Guidebook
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
                href="/signup?next=%2Fpay%3Fkind%3Dcombo%26autopay%3D1"
                className="block w-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 py-3.5 text-center text-xs font-black text-slate-950 shadow-lg transition-all hover:brightness-110 md:text-sm"
              >
                Get the bundle · ₹{bundlePrice} →
              </Link>

              <p className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
                Included with the full assessment and result · one-time payment
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-sm font-bold text-slate-700 dark:text-slate-200">
          One payment. Assessment, result, and guidebook included.
        </p>

        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-center text-xs font-semibold text-indigo-700 dark:text-cyan-300">
          🎁 Refer someone who completes the assessment and makes a qualifying purchase
          the Guidebook. Earn ₹11 once per qualifying referred account.
        </div>
      </section>

      {/* Refer and earn */}
      <section id="refer" className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">
          {t("refer_title")}
        </h2>

        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
          Refer students to Brainorax. Your referral reward is released only
          after a qualifying referral is confirmed.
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
