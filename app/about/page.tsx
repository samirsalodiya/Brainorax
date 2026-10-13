"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function AboutPage() {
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
            Democratizing Career Guidance for Every Student in India
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Brainorax AI was built to replace blind guesswork and peer pressure with scientific self-discovery, helping high school students pick the right stream and career with confidence.
          </p>
        </section>

        {/* Legal Entity Banner — Required for Razorpay & RBI compliance */}
        <section className="mt-10 glass rounded-[32px] border border-indigo-200/60 dark:border-indigo-800/60 p-6 md:p-8 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-indigo-600 text-white">
              🏢 Legal Entity
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              ✅ Govt. Registered MSME
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black font-heading text-slate-900 dark:text-white mb-4">
            About Our Business Entity
          </h2>
          <div className="grid gap-4 md:grid-cols-2 text-sm text-slate-700 dark:text-slate-300">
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
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Nature of Business</p>
                <p className="font-semibold">Digital Education Technology (EdTech) · Software & Psychometric Services</p>
              </div>
            </div>
            <div className="space-y-2.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Registered Office Address</p>
                <p className="font-semibold leading-relaxed">
                  Block 27, Nandanvan Society, Joshipara,<br />
                  Junagadh, Gujarat — 362001, India
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Contact</p>
                <p className="font-semibold">
                  📱 <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 hover:underline">+91 91068 48437</a>
                </p>
                <p className="font-semibold">
                  ✉️ <a href="mailto:support@brainorax.in" className="text-indigo-600 dark:text-cyan-400 hover:underline">support@brainorax.in</a>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Brainorax — Our Flagship Product</p>
                <p className="font-semibold">AI-Powered Career Assessment Platform for Class 9–12 Students</p>
              </div>
            </div>
          </div>
          <div className="mt-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            🏅 Zodark Digital is registered under the Ministry of Micro, Small and Medium Enterprises (MSME), Government of India. Udyam Registration Certificate No. UDYAM-GJ-11-0061559. Date of Registration: 24 July 2026.
          </div>
        </section>

        {/* 3 Impact Numbers Strip */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ["1,200+", "Students Guided", "Across 28 Indian States"],
            ["₹39", "Ultra-Affordable", "Festive AI Special (Was ₹139)"],
            ["10", "Indian Languages", "English, Hindi, Hinglish & 7 More"],
            ["4.9 / 5.0", "Verified Rating", "From Students & Parents"],
          ].map(([val, label, sub], i) => (
            <div key={i} className="glass rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 text-center shadow-sm">
              <p className="text-3xl md:text-4xl font-black text-indigo-600 dark:text-cyan-400 font-heading">
                {val}
              </p>
              <p className="mt-1 font-bold text-sm text-slate-800 dark:text-slate-200">
                {label}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {sub}
              </p>
            </div>
          ))}
        </div>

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
              Traditional psychometric counseling in metro cities costs ₹3,000 to ₹10,000 per consultation—shutting out 95% of middle-class, Tier-2, and Tier-3 families.
            </p>
          </div>

          {/* Box 2: The Brainorax Solution */}
          <div className="glass rounded-[32px] p-8 border border-emerald-200/60 dark:border-emerald-950/60 shadow-sm space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
              The Brainorax Solution
            </span>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white font-heading">
              AI-Powered Scientific Discovery
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Brainorax packages proven psychological frameworks—the <strong>Holland RIASEC Occupational Interest Model</strong> and <strong>Howard Gardner Multiple Intelligences</strong>—into an accessible, 100-question digital test.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              For just ₹39, students get 10 free trial questions, an instant objective score breakdown, top 3 career pathways, and a customized 30-day, 90-day, and 365-day action roadmap.
            </p>
          </div>
        </div>

        {/* Two Specialized Labs Breakdown */}
        <section className="mt-12 space-y-6">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-heading text-center">
            Our Two Dedicated Assessment Labs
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
            <p>🏢 <span className="text-slate-500 font-normal">Zodark Digital, Block 27, Nandanvan Society, Joshipara, Junagadh, Gujarat — 362001</span></p>
            <p>📱 <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 hover:underline">+91 91068 48437</a></p>
            <p>✉️ <a href="mailto:support@brainorax.in" className="text-indigo-600 dark:text-cyan-400 hover:underline">support@brainorax.in</a></p>
            <p className="text-xs text-slate-400 font-normal mt-1">Grievances will be addressed within 30 days of receipt as per applicable Indian law.</p>
          </div>
        </section>

        {/* Call to action */}
        <div className="mt-16 text-center rounded-[32px] bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 p-8 md:p-12 text-white shadow-xl space-y-4">
          <h2 className="text-2xl md:text-4xl font-black font-heading">
            Ready to Discover Your Ideal Future?
          </h2>
          <p className="text-indigo-100 text-sm md:text-base max-w-xl mx-auto">
            Try 10 questions for free today. Unlock your full 100-question analytical report for just ₹39.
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
