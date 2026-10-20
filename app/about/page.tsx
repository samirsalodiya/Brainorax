"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { getAssessmentPrice, isLaunchOfferActive } from "@/lib/referral";

export default function AboutPage() {
  const assessmentPrice = getAssessmentPrice();
  const offerActive = isLaunchOfferActive();
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-5xl px-4 py-12 md:py-16">
        {/* Header Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 border border-indigo-200 dark:border-indigo-800">
            <span>✨</span> Who We Are
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Career Discovery for Students, Graduates and Job Seekers
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Brainorax offers stream exploration for Classes 9–10, career exploration for Classes 11–12 and graduates, and practical job-search reflection for job seekers.
          </p>
        </section>

        {/* Legal Entity Banner — Required for Razorpay & RBI compliance */}
        <section className="mt-10 glass rounded-[32px] border border-indigo-200/60 dark:border-indigo-800/60 p-6 md:p-8 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-indigo-600 text-white">
              🏢 Legal Entity
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              Udyam details listed below
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black font-heading text-slate-900 dark:text-white mb-4">
            About Our Business Entity
          </h2>
          <div className="grid gap-4 md:grid-cols-1 text-sm text-slate-700 dark:text-slate-300">
            <div className="space-y-2.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Parent Company</p>
                <p className="font-extrabold text-slate-900 dark:text-white text-base">Zodark Digital</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Udyam Registration No.</p>
                <p className="font-mono font-bold text-indigo-600 dark:text-cyan-400">UDYAM-GJ-11-0061559</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Enterprise Type</p>
                <p className="font-semibold">Micro Enterprise · MSME Act, 2006</p>
              </div>
            </div>
          </div>
          <div className="mt-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            🏅 Zodark Digital is registered under the Ministry of Micro, Small and Medium Enterprises (MSME), Government of India. Udyam Registration Certificate No. UDYAM-GJ-11-0061559. Date of Registration: 24 July 2026.
          </div>
        </section>

        {/* The Problem & The Solution Grid */}
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {/* Box 1: The Problem */}
          <div className="glass rounded-[32px] p-8 border border-red-200/60 dark:border-red-950/60 shadow-sm space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-300">
              The Critical Challenge in India
            </span>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white font-heading">
              Why Students Struggle
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every year, millions of Indian students finish Class 10 and face the daunting choice between Science (PCM/PCB), Commerce, Arts, or Technical Diplomas. Most make this choice based on parental anxiety, neighbor comparisons, or coaching marketing hype.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Students and families can use Brainorax to explore stream and career options online.
            </p>
          </div>

          {/* Box 2: The Brainorax Solution */}
          <div className="glass rounded-[32px] p-8 border border-emerald-200/60 dark:border-emerald-950/60 shadow-sm space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
              The Brainorax Solution
            </span>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white font-heading">
              How Brainorax Helps
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Brainorax provides 100-question assessments for students in Classes 9–12 and 120-question assessments for After Graduate and Job Seeker Career Discovery participants. Results are exploratory or descriptive guidance, not a validated psychological diagnosis or employment prediction.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {offerActive ? "The full assessment and result are free through 20 November 2026." : `The full assessment currently costs ₹${assessmentPrice}.`} Career Guidebooks are separate purchases.
            </p>
          </div>
        </div>

        {/* Career discovery categories */}
        <section className="mt-12 space-y-6">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-heading text-center">
            Our Career Discovery Categories
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass rounded-3xl p-6 md:p-8 border border-indigo-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                LAB 01 · FOUNDATION STAGE
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white font-heading">
                Class 9 &amp; 10 Stream Discovery Lab
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Focused on identifying core intellectual curiosity, quantitative comfort, and creative disposition. Helps students confidently select Science PCM, PCB, Commerce with Math, Humanities, or Technical Polytechnic.
              </p>
            </div>
            <div className="glass rounded-3xl p-6 md:p-8 border border-indigo-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-heading">AFTER GRADUATE</span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white font-heading">Degree-to-Career Discovery</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Six modules reflect on transferable skills, practical learning, projects, career directions and next-step planning.</p>
            </div>
            <div className="glass rounded-3xl p-6 md:p-8 border border-indigo-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 font-heading">JOB SEEKER CAREER DISCOVERY</span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white font-heading">Job Search Reflection Lab</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">Six modules connect selected answers to practical worksheets for role research, skill practice, resume evidence, vacancy checks and interview preparation.</p>
            </div>

            <div className="glass rounded-3xl p-6 md:p-8 border border-indigo-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 font-heading">
                LAB 02 · CAREER MAPPING
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white font-heading">
                Class 11 &amp; 12 Career Discovery Lab
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Focused on post-school degree programs, college entrance competitive exam alignment (JEE, NEET, CUET, CLAT, NIFT), expected 2026 industry LPA compensation tiers, and modern high-growth professions.
              </p>
            </div>
          </div>
        </section>

        {/* Grievance Officer Section — Required by IT Act & Razorpay */}
        <section className="mt-10 glass rounded-[32px] p-6 md:p-8 border border-amber-200/60 dark:border-amber-800/60 bg-amber-50/30 dark:bg-amber-950/10 space-y-3">
          <h2 className="text-lg md:text-xl font-black font-heading text-slate-900 dark:text-white">
            ⚖️ Grievance Officer (IT Act 2000 — Section 5(9))
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            In compliance with the Information Technology Act, 2000 and the Consumer Protection (E-Commerce) Rules, 2020, we have appointed a Grievance Officer to address user complaints:
          </p>
          <div className="grid gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <p>👤 <span className="text-slate-900 dark:text-white font-extrabold">Samir Salodiya</span></p>
            <p>✉️ <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 hover:underline">support@brainorax.com</a></p>
            <p className="text-xs text-slate-400 font-normal mt-1">Grievances will be addressed within 30 days of receipt as per applicable Indian law.</p>
          </div>
        </section>

        {/* Call to action */}
        <div className="mt-16 text-center rounded-[32px] bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 p-8 md:p-12 text-white shadow-xl space-y-4">
          <h2 className="text-2xl md:text-4xl font-black font-heading">
            Ready to Discover Your Ideal Future?
          </h2>
          <p className="text-indigo-100 text-sm md:text-base max-w-xl mx-auto">
            {offerActive ? "Complete your category assessment and receive the result free through 20 November 2026." : `The full assessment currently costs ₹${assessmentPrice}.`} Choose your category when you sign up.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup" className="btn-primary px-8 py-3.5 text-sm md:text-base font-extrabold bg-white text-indigo-700 shadow-xl hover:bg-slate-50">
              Start Free Assessment →
            </Link>
            <Link href="/reviews" className="rounded-full px-6 py-3.5 text-sm font-bold bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-all">
              Read Student Reviews ⭐
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
