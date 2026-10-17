"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { getAssessmentPrice, isLaunchOfferActive } from "@/lib/referral";

export default function MissionPage() {
  const assessmentPrice = getAssessmentPrice();
  const offerActive = isLaunchOfferActive();
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-5xl px-4 py-12 md:py-16">
        {/* Header Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            <span>🎯</span> Our Purpose & Vision 2030
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Our Mission: Empowering Every Indian Student with Clarity
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            We envision an India where no child chooses their Class 11 stream or college major out of fear, herd mentality, or lack of guidance.
          </p>
        </section>

        {/* Vision Statement Quote Card */}
        <div className="mt-12 rounded-[32px] glass p-8 md:p-12 border border-indigo-200 dark:border-indigo-900/60 text-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-400/10 rounded-full blur-3xl"></div>
          <span className="text-4xl text-indigo-500 font-serif">“</span>
          <blockquote className="text-lg md:text-2xl font-bold font-heading text-slate-900 dark:text-white max-w-2xl mx-auto leading-relaxed -mt-3">
            To ensure every high school student across every town and district in India has instant, affordable access to scientific career discovery before locking in their academic future.
          </blockquote>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
            — The Brainorax AI Founding Vision
          </p>
        </div>

        {/* Four Core Mission Pillars */}
        <section className="mt-16 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-heading">
              The 4 Pillars of Our Mission
            </h2>
            <p className="text-xs md:text-sm text-slate-500 max-w-lg mx-auto">
              How we translate our vision into measurable real-world impact for Indian students.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                icon: "💰",
                title: "1. Radical Affordability",
                desc: `Students can try the first 10 assessment questions for free. ${offerActive ? "The full assessment is free through 20 November 2026." : `The full assessment currently costs ₹${assessmentPrice}.`} Results are exploratory guidance, not a diagnosis.`,
                badge: "Accessible to All",
              },
              {
                icon: "🌐",
                title: "2. Linguistic Democratization",
                desc: "India learns in multiple voices. We support 10 Indian languages—including Hindi, Hinglish, Marathi, Gujarati, Bengali, Tamil, Telugu, and Kannada—ensuring language is never an obstacle to career clarity.",
                badge: "10 Languages",
              },
              {
                icon: "🔬",
                title: "3. Independent Student Guidance",
                desc: "Brainorax offers a 100-question assessment to help students reflect on interests and preferences. Recommendations are exploratory and should be discussed with parents, teachers, or counselors.",
                badge: "Zero Commercial Bias",
              },
              {
                icon: "🗺️",
                title: "4. Actionable Next Steps",
                desc: "Guidance is useless if it leaves a student confused about what to do on Monday morning. We provide concrete 30-day mini experiments, target subjects, entrance exams, and 2026 industry compensation benchmarks.",
                badge: "Concrete Roadmaps",
              },
            ].map((p, i) => (
              <div key={i} className="glass rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{p.icon}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {p.badge}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white font-heading">
                  {p.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Values We Stand By */}
        <section className="mt-16 glass rounded-[32px] p-8 md:p-12 border border-slate-200/80 dark:border-slate-800/80 space-y-6">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white font-heading text-center">
            Our Core Values
          </h2>
          <div className="grid gap-4 sm:grid-cols-3 text-center">
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
              <span className="text-2xl">🌱</span>
              <h4 className="font-bold text-slate-900 dark:text-white mt-1 text-sm">Student-First Empathy</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Respecting every student&apos;s unique pace without judgment or comparative shaming.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
              <span className="text-2xl">🔍</span>
              <h4 className="font-bold text-slate-900 dark:text-white mt-1 text-sm">Transparent Honesty</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Clear guidance that assessment results are exploratory, not absolute verdicts.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
              <span className="text-2xl">🤝</span>
              <h4 className="font-bold text-slate-900 dark:text-white mt-1 text-sm">Parent & School Partnership</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Bringing parents, teachers, and students together in constructive dialogue.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Bar */}
        <div className="mt-12 text-center flex flex-wrap items-center justify-center gap-4">
          <Link href="/signup" className="btn-primary px-8 py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-500/25">
            {offerActive ? "Take the Free Assessment →" : `Take the Assessment · ₹${assessmentPrice} →`}
          </Link>
          <Link href="/school" className="rounded-full px-6 py-3.5 text-sm font-bold glass text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            Partner as a School 🏫
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
