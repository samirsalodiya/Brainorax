"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { getComboPrice, getGuidePrice, isLaunchOfferActive } from "@/lib/referral";

export default function TermsPage() {
  const guidePrice = getGuidePrice();
  const comboPrice = getComboPrice();
  const offerActive = isLaunchOfferActive();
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
              Our platform provides exploratory assessments for Class 9–10 and Class 11–12 students, After Graduate participants, and Job Seeker Career Discovery participants. Student results are guidance only. Students under 18 should use the service with a parent or legal guardian&apos;s review and involvement. Signup does not currently verify guardian consent.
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
              <strong>Guidance notice:</strong> Brainorax provides exploratory educational and career guidance based on assessment responses. It is not a clinical or validated psychological diagnosis, and recommendations are not a final decision.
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
                <strong>Assessment and result:</strong> The full category assessment and report are part of the paid assessment + guidebook bundle. {offerActive ? `The bundle is ₹${comboPrice} through 20 November 2026.` : `The bundle is ₹${comboPrice}.`} Class 9–12 assessments have 100 questions; adult career tracks have up to 120 questions.
              </li>
              <li>
                <strong>Result interpretation:</strong> Job Seeker results reflect selected responses. They are not a score, diagnosis, tested skill level, employability rating, job recommendation, or hiring prediction.
              </li>
              <li>
                <strong>Career Guidebook:</strong> Included in the assessment + guidebook bundle. It may also be available separately for <strong>₹{guidePrice}</strong> where offered.
              </li>
              <li>
                <strong>Assessment + Guidebook:</strong> Together available for <strong>₹{comboPrice}</strong>.
              </li>
            </ul>
            <p className="text-xs text-slate-500">
              {offerActive ? "The ₹99 festival bundle price is valid through 20 November 2026; the bundle is ₹299 from 21 November 2026." : "The ₹299 regular bundle price applies from 21 November 2026."} Payments are processed via Razorpay.
            </p>
          </section>

          {/* Section 4 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Referral Program &amp; Anti-Fraud Policy
            </h2>
            <p>
              After a student completes the assessment and receives their result, a unique alphanumeric referral code is generated. Leaving a review is appreciated but is not required. A referral qualifies at registration with that code, or when an existing user applies it to a successfully paid Guidebook/Combo purchase:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Reward Rate:</strong> The referrer earns ₹19 once per referred account when a new user registers with the code, or when an existing user uses the code for a successfully captured and verified paid Guidebook/Combo purchase. A referred account can generate only one reward in total. Self-referrals, same-phone/device activity, and other suspicious or duplicate activity are not eligible.
              </li>
              <li>
                <strong>Withdrawal Threshold:</strong> Payout requests unlock after 10 unique rewarded referrals and require a positive wallet balance. At the current ₹19 rate, 10 qualifying referrals generate ₹190 before any prior withdrawals.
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
              For legal inquiries or grievances, contact us at <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.com</a> or call <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">+91 91068 48437</a>.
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
              <p><strong className="text-slate-900 dark:text-white">Contact:</strong> +91 91068 48437 | support@brainorax.com</p>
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
