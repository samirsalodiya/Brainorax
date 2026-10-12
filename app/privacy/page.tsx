"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-4xl px-4 py-12 md:py-16">
        {/* Header Banner */}
        <div className="space-y-3 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span>🔒</span> Data Protection & Trust
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Privacy Policy
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-mono">
            Last Updated: October 11, 2026 · Compliant with DPDP Act 2023 & IT Act 2000
          </p>
        </div>

        {/* Content Body */}
        <article className="mt-8 space-y-8 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {/* Section 1 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              1. Introduction & Our Student-First Privacy Commitment
            </h2>
            <p>
              At <strong>Brainorax AI</strong>, protecting the privacy, identity, and academic choices of our students is our highest priority. We believe educational and psychometric data should be treated with the utmost confidentiality.
            </p>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-300 text-xs md:text-sm font-semibold">
              🛡️ Zero Data Selling Guarantee: We strictly DO NOT sell, rent, or monetize your personal or assessment data to coaching institutes, credit bureaus, or commercial telemarketers.
            </div>
          </section>

          {/* Section 2 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              2. Information We Collect
            </h2>
            <p>We only collect information strictly necessary to provide personalized guidance:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Profile & Identity Details:</strong> Student name, mobile phone number, grade/class (e.g. Class 9, 10, 11, or 12), school name (optional), and city/state.
              </li>
              <li>
                <strong>Assessment Responses:</strong> Answers provided to the 100 psychometric mindset, aptitude, and interest questions.
              </li>
              <li>
                <strong>Financial & Payout Data:</strong> UPI Virtual Payment Address (VPA) for processing verified referral reward payouts. We do not store raw debit/credit card numbers or bank PINs on our servers.
              </li>
              <li>
                <strong>Technical Diagnostics:</strong> IP address, browser type, and device identifiers collected automatically to prevent referral fraud.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Generating your personalized Holland RIASEC interest scores and Gardner Multiple Intelligence graphs.</li>
              <li>Computing stream fitness (Science PCM/PCB, Commerce, Arts/Humanities, Technical Diploma) and top 3 career tracks.</li>
              <li>Generating your verifiable 1-page Test Summary PDF and 3-page Career Guide Booklet.</li>
              <li>Tracking referral credits and executing UPI payouts upon reaching the 10-referral threshold.</li>
              <li>Displaying user reviews upon voluntary submission and administrative moderation.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Parental Consent for Minors
            </h2>
            <p>
              In compliance with the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong>, any student under 18 years of age using Brainorax is deemed to have obtained verifiable consent from their parent or legal guardian. Parents have the full right to review the student&apos;s generated report or request account deletion at any time.
            </p>
          </section>

          {/* Section 5 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              5. Data Security & Storage
            </h2>
            <p>
              We implement industry-standard 256-bit SSL encryption for data in transit and secure database vaults for data at rest. Access to administrative systems is restricted with strict role-based controls and security monitoring.
            </p>
          </section>

          {/* Section 6 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              6. Your Privacy Rights & Contact
            </h2>
            <p>
              Under Indian data protection laws, you retain the right to access, correct, or request total deletion of your personal records from Brainorax.
            </p>
            <p className="pt-2 text-xs text-slate-500">
              For any privacy concerns, data deletion requests, or questions, please contact our Data Protection Officer at: <a href="mailto:support@brainorax.in" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.in</a>.
            </p>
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
