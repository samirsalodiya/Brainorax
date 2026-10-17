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
            Terms &amp; Conditions
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-mono">
            Last Updated: October 13, 2026 · Effective Immediately for All Users
          </p>
          <p className="text-xs text-slate-500">
            These Terms are issued by <strong className="text-slate-700 dark:text-slate-300">Zodark Digital</strong> (Udyam Reg. No. UDYAM-GJ-11-0061559), a Micro Enterprise registered under the MSME Act, 2006, Ministry of MSME, Government of India — operator of the Brainorax AI platform.
          </p>
        </div>

        {/* Content Body */}
        <article className="mt-8 space-y-8 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">

          {/* Section 1 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              1. Acceptance of Terms &amp; Eligibility
            </h2>
            <p>
              By accessing or using the <strong>Brainorax AI Platform</strong> (&ldquo;Brainorax&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) via website, mobile interface, or associated APIs, you agree to comply with and be bound by these Terms and Conditions.
            </p>
            <p>
              Our platform provides psychometric assessments and career guidance specifically tailored for Class 9–10 (Stream Lab) and Class 11–12 (Career Lab) students. If the student is under 18 years of age, these terms must be reviewed and accepted by a parent or legal guardian.
            </p>
            <p>
              Brainorax is a digital product of <strong>Zodark Digital</strong>, a Micro Enterprise registered under the Ministry of Micro, Small &amp; Medium Enterprises (MSME), Government of India, with Udyam Registration Number <strong>UDYAM-GJ-11-0061559</strong>, having its registered office at Block 27, Nandanvan Society, Joshipara, Junagadh, Gujarat — 362001, India.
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
              3. Assessment Structure &amp; Pricing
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
              <li>
                <strong>Super Saver Combo:</strong> Assessment + Booklet together available for <strong>₹69</strong> (Festive Offer, regular ₹199).
              </li>
            </ul>
            <p className="text-xs text-slate-500">
              All prices are inclusive of applicable taxes. Payments are processed securely via Razorpay, a PCI-DSS Level 1 certified payment gateway.
            </p>
          </section>

          {/* Section 4 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Referral Program &amp; Anti-Fraud Policy
            </h2>
            <p>
              After a student completes the assessment and receives their result, a unique alphanumeric referral code is generated. Leaving a review is appreciated but is not required. A referral reward is earned only when a referred student makes a successful, verified paid purchase of the Career Guidebook (including a paid combo that contains the Guidebook):
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Reward Rate:</strong> The referring student earns ₹9 after the referred student's Guidebook payment is captured and verified by Razorpay. Free-code redemptions and unpaid/failed transactions do not qualify.
              </li>
              <li>
                <strong>Withdrawal Threshold:</strong> 10 verified paid Guidebook purchases (₹90 in referral rewards) are required to request a payout to your verified UPI ID.
              </li>
              <li>
                <strong>Prohibited Fraud Activities:</strong> Self-referral, device cloning, simulated GPS/IP proxy manipulations, or fake phone numbers will trigger our automated Fraud Radar. Any fraudulent balance will be forfeited and the associated account suspended immediately.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              5. Payment &amp; Billing Terms
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>All payments are one-time and non-recurring. We do not charge any subscription or automatic renewal fees.</li>
              <li>Payments are securely processed by <strong>Razorpay Software Pvt. Ltd.</strong>, a RBI-authorized payment aggregator. Your card/UPI/bank data is handled directly by Razorpay under their PCI-DSS standards. Brainorax does not store any raw payment credentials on its servers.</li>
              <li>Upon successful payment, an electronic receipt is generated and visible in your dashboard.</li>
              <li>For refund eligibility and process, refer to our <Link href="/refund" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">Cancellation &amp; Refund Policy</Link>.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              6. Intellectual Property &amp; User Content
            </h2>
            <p>
              All psychometric algorithms, question banks, scoring engines, logos, graphics, and system software are the proprietary intellectual property of Zodark Digital / Brainorax AI. You may not copy, reverse engineer, distribute, or reproduce any part of our platform without prior written consent.
            </p>
            <p>
              When submitting user reviews or feedback, you grant Brainorax a non-exclusive license to display the submitted feedback publicly on our platform post-moderation.
            </p>
          </section>

          {/* Section 7 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              7. Governing Law &amp; Dispute Resolution
            </h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the Republic of India and the Information Technology Act, 2000. Any legal proceedings or disputes arising under these terms shall be subject to the exclusive jurisdiction of the competent courts in <strong>Junagadh, Gujarat, India</strong>.
            </p>
            <div className="pt-2 text-xs text-slate-500">
              For legal inquiries or grievances, contact us at <a href="mailto:support@brainorax.in" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.in</a> or call <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">+91 91068 48437</a>.
            </div>
          </section>

          {/* Section 8 — Business Entity */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-emerald-200/60 dark:border-emerald-800/40 bg-emerald-50/30 dark:bg-emerald-950/10 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              8. Business Entity Information
            </h2>
            <div className="grid gap-2 text-sm text-slate-700 dark:text-slate-300">
              <p><strong className="text-slate-900 dark:text-white">Operating Entity:</strong> Zodark Digital</p>
              <p><strong className="text-slate-900 dark:text-white">Product Name:</strong> Brainorax AI (brainorax.in)</p>
              <p><strong className="text-slate-900 dark:text-white">MSME / Udyam Reg. No.:</strong> UDYAM-GJ-11-0061559</p>
              <p><strong className="text-slate-900 dark:text-white">Enterprise Type:</strong> Micro Enterprise · Government of India</p>
              <p><strong className="text-slate-900 dark:text-white">Registered Address:</strong> Block 27, Nandanvan Society, Joshipara, Junagadh, Gujarat — 362001, India</p>
              <p><strong className="text-slate-900 dark:text-white">Contact:</strong> +91 91068 48437 | support@brainorax.in</p>
              <p><strong className="text-slate-900 dark:text-white">Nature of Activity:</strong> Digital Education Technology (EdTech) — AI-Powered Career Assessment &amp; Guidance</p>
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
