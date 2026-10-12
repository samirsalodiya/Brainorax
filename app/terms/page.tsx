"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-4xl px-4 py-12 md:py-16">
        {/* Header Banner */}
        <div className="space-y-3 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 border border-indigo-200 dark:border-indigo-800">
            <span>⚖️</span> Legal Agreement
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Terms & Conditions
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-mono">
            Last Updated: October 11, 2026 · Effective Immediately for All Users
          </p>
        </div>

        {/* Content Body */}
        <article className="mt-8 space-y-8 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {/* Section 1 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              1. Acceptance of Terms & Eligibility
            </h2>
            <p>
              By accessing or using the <strong>Brainorax AI Platform</strong> (&ldquo;Brainorax&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) via website, mobile interface, or associated APIs, you agree to comply with and be bound by these Terms and Conditions.
            </p>
            <p>
              Our platform provides psychometric assessments and career guidance specifically tailored for Class 9–10 (Stream Lab) and Class 11–12 (Career Lab) students. If the student is under 18 years of age, these terms must be reviewed and accepted by a parent or legal guardian.
            </p>
          </section>

          {/* Section 2 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              2. Nature of Guidance Services (Non-Binding Disclaimer)
            </h2>
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs md:text-sm font-medium">
              <strong>Statutory Guidance Notice:</strong> Brainorax assessments, RIASEC interest scores, aptitude calculations, and recommended streams/careers are objective, data-driven recommendations intended solely for educational guidance and self-discovery.
            </div>
            <p>
              Brainorax does not guarantee admission into any school, college, or university, nor does it guarantee specific academic scores or employment opportunities. Final academic decisions should always be made in consultation with teachers, parents, and certified school counselors.
            </p>
          </section>

          {/* Section 3 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              3. Assessment Structure & Pricing
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Free Trial Questions:</strong> The first 10 questions of both the Stream and Career labs are provided completely free of charge without requiring upfront payment.
              </li>
              <li>
                <strong>Full Assessment Fee:</strong> To unlock questions 11–100, the complete 100-question scoring matrix, Gardner multiple intelligences graph, and personalized downloadable PDF report, a one-time fee of <strong>₹39</strong> (Festive Offer, regular ₹139) is charged.
              </li>
              <li>
                <strong>Career Guidance Booklet:</strong> The full comprehensive 3-page syllabus, entrance cutoff, and job options PDF booklet is available for <strong>₹30</strong> (Festive Offer, regular ₹60).
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Referral Program & Anti-Fraud Policy
            </h2>
            <p>
              Students who create an account receive a unique alphanumeric referral code. When a friend signs up using your code and completes a paid assessment:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Reward Rate:</strong> The referring student earns ₹9 per valid, paid referral.
              </li>
              <li>
                <strong>Withdrawal Threshold:</strong> A minimum of 10 paid referrals and a ₹90 wallet balance is required to initiate an instant payout to your verified UPI ID.
              </li>
              <li>
                <strong>Prohibited Fraud Activities:</strong> Self-referral, device cloning, simulated GPS/IP proxy manipulations, or fake phone numbers will trigger our automated Fraud Radar. Any fraudulent balance will be forfeited and the associated account suspended immediately.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              5. Intellectual Property & User Content
            </h2>
            <p>
              All psychometric algorithms, question banks, scoring engines, logos, graphics, and system software are the proprietary intellectual property of Brainorax AI. You may not copy, reverse engineer, distribute, or reproduce any part of our platform without prior written consent.
            </p>
            <p>
              When submitting user reviews or feedback, you grant Brainorax a non-exclusive license to display the submitted feedback publicly on our platform post-moderation.
            </p>
          </section>

          {/* Section 6 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              6. Governing Law & Dispute Resolution
            </h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the Republic of India and the Information Technology Act, 2000. Any legal proceedings or disputes arising under these terms shall be subject to the exclusive jurisdiction of the competent courts in India.
            </p>
            <div className="pt-2 text-xs text-slate-500">
              For legal inquiries or grievances, contact us at <a href="mailto:support@brainorax.in" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.in</a>.
            </div>
          </section>
        </article>

        {/* Quick Back Nav */}
        <div className="mt-12 text-center">
          <Link href="/" className="btn-primary px-8 py-3 text-sm font-extrabold shadow-md">
            ← Return to Homepage
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
