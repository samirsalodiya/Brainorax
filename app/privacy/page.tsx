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
            <span>🔒</span> Data Protection &amp; Trust
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Privacy Policy
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-mono">
            Last Updated: October 17, 2026
          </p>
          <p className="text-xs text-slate-500">
            This Privacy Policy is issued by <strong className="text-slate-700 dark:text-slate-300">Zodark Digital</strong> (Udyam Reg. No. UDYAM-GJ-11-0061559), a Micro Enterprise registered under the Ministry of MSME, Government of India — operator of the Brainorax AI platform at brainorax.in.
          </p>
        </div>

        {/* Content Body */}
        <article className="mt-8 space-y-8 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {/* Section 1 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              1. Introduction &amp; Our Student-First Privacy Commitment
            </h2>
            <p>
              At <strong>Brainorax AI</strong>, a product of <strong>Zodark Digital</strong>, protecting the privacy, identity, and academic choices of our students is our highest priority. We believe educational and psychometric data should be treated with the utmost confidentiality.
            </p>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-300 text-xs md:text-sm font-semibold">
              🛡️ We do not currently sell personal or assessment data. Optional partner-sharing consent at signup is not permission to share data with an unnamed recipient: before any external commercial sharing, we will identify the recipient, data and purpose and ask for specific consent.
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
                <strong>Profile &amp; Identity Details:</strong> Name, mobile phone number, selected category (school class, After Graduate, or Job Seeker Career Discovery), school/college/organization name where provided, and city/state.
              </li>
              <li>
                <strong>Assessment Responses:</strong> Answers to the 100-question Class 9–12 assessments or 120-question After Graduate and Job Seeker assessments. Job Seeker Module 4 is optional; before it starts, we store the consent choice and time, and skipped items are kept as skips rather than interpreted as low scores.
              </li>
              <li>
                <strong>Guidebook planning worksheets:</strong> Notes, comparison details, due dates, and progress that you choose to save. They are tied to your account and assessment, and are not shown to school staff through the school workspace.
              </li>
              <li>
                <strong>Financial &amp; Payout Data:</strong> UPI Virtual Payment Address (VPA) for processing verified referral reward payouts. We do not store raw debit/credit card numbers or bank PINs on our servers. Payment transactions are securely processed by <strong>Razorpay Software Pvt. Ltd.</strong>, a PCI-DSS Level 1 certified RBI-authorized payment aggregator.
              </li>
              <li>
                <strong>Technical Diagnostics:</strong> IP address, browser type, and device identifiers collected automatically to prevent referral fraud.
              </li>
            </ul>
            <p>
              The required signup acknowledgement records that registration details and assessment answers may be used to prepare and deliver your report and related guidance. It is not permission to sell or share your data with external partners. Any separate partner sharing would require specific information about the recipient, data and purpose and a separate choice.
            </p>
          </section>

          {/* Section 3 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Generating category-specific guidance: exploratory student insights or a descriptive Job Seeker reflection based on selected answers.</li>
              <li>Computing stream fitness (Science PCM/PCB, Commerce, Arts/Humanities, Technical Diploma) and top 3 career tracks.</li>
              <li>Generating an English result report PDF and saving optional guidebook worksheet entries to your account so you can continue on another signed-in device.</li>
              <li>Tracking referral credits and executing UPI payouts upon reaching the 10-referral threshold.</li>
              <li>Displaying user reviews upon voluntary submission and administrative moderation.</li>
              <li>Processing secure digital payments via Razorpay payment gateway.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Payment Data &amp; Third-Party Processors
            </h2>
            <p>
              All payment transactions on Brainorax are processed by <strong>Razorpay Software Pvt. Ltd.</strong>, an RBI-authorized payment aggregator. Razorpay is PCI-DSS compliant and handles all card, UPI, and net banking data directly. Brainorax / Zodark Digital does not store or have access to your full card numbers, CVV, or UPI PINs.
            </p>
            <p>
              Razorpay&apos;s Privacy Policy governs how your payment data is handled and is available at <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">razorpay.com/privacy</a>.
            </p>
          </section>

          {/* Section 5 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              5. Parental Consent for Minors
            </h2>
            <p>
              Brainorax signup does not currently verify a parent or legal guardian&apos;s consent. Students under 18 should use the service with a parent or legal guardian&apos;s review and involvement. A parent or guardian can request access or deletion by contacting <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.com</a>. We will update this process as applicable legal requirements take effect.
            </p>
          </section>

          {/* Section 6 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              6. Data Security &amp; Storage
            </h2>
            <p>
              We implement industry-standard 256-bit SSL/TLS encryption for data in transit and secure database vaults for data at rest. Access to administrative systems is restricted with strict role-based controls and security monitoring. Data is stored on servers located within India.
            </p>
          </section>

          {/* Section 7 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              7. Cookies &amp; Tracking
            </h2>
            <p>
              We use essential session cookies to maintain login state and prevent fraud. We do not use advertising cookies or share tracking data with third-party ad networks. Website content stays in English; the assessment can translate questions and answers when a user selects another language.
            </p>
          </section>

          {/* Section 8 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              8. Your Privacy Rights &amp; Contact
            </h2>
            <p>
              Under Indian data protection laws (DPDP Act 2023 &amp; IT Act 2000), you retain the right to access, correct, or request total deletion of your personal records from Brainorax.
            </p>
            <div className="grid gap-3 pt-2 text-sm">
              <div className="flex items-center gap-3">
                <span className="text-xl">✉️</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Data Protection Officer / Grievance Officer</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">Samir Salodiya — Zodark Digital</p>
                  <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.com</a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">📱</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Phone / WhatsApp</p>
                  <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">+91 91068 48437</a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">🏢</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Registered Office</p>
                  <p className="text-slate-600 dark:text-slate-300">Block 27, Nandanvan Society, Joshipara, Junagadh, Gujarat — 362001, India</p>
                </div>
              </div>
            </div>
            <p className="pt-2 text-xs text-slate-500">
              Grievances will be addressed within <strong>30 days</strong> of receipt as required under the Information Technology (Intermediary Guidelines) Rules.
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
