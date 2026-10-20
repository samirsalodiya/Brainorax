"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { getAssessmentPrice, getGuidePrice } from "@/lib/referral";

export default function RefundPage() {
  const assessmentPrice = getAssessmentPrice();
  const guidePrice = getGuidePrice();
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-4xl px-4 py-12 md:py-16">
        {/* Header Banner */}
        <div className="space-y-3 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
            <span>💳</span> Payment &amp; Consumer Rights
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Cancellation &amp; Refund Policy
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-mono">
            Last Updated: October 13, 2026 · Transparent &amp; Fair Consumer Guarantee
          </p>
          <p className="text-xs text-slate-500">
            Issued by: <strong className="text-slate-700 dark:text-slate-300">Zodark Digital</strong> (MSME Reg. No. UDYAM-GJ-11-0061559) — Operators of Brainorax AI Platform
          </p>
        </div>

        {/* Content Body */}
        <article className="mt-8 space-y-8 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">

          {/* Section 1 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              1. Nature of Digital Products &amp; Instant Access
            </h2>
            <p>
              At <strong>Brainorax AI</strong>, we provide digital educational services, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Access to the remaining assessment questions and result report (current assessment price: ₹{assessmentPrice}).</li>
              <li>Instant generation and download of personalized PDF Career &amp; Stream Discovery Reports.</li>
              <li>Access to the Career Guidebook (current price: ₹{guidePrice}).</li>
            </ul>
            <p className="pt-1">
              Because these digital services and analytical computations are unlocked and delivered electronically <strong>immediately upon payment confirmation</strong>, our refund policy is designed to be fair and transparent for both students and the platform.
            </p>
          </section>

          {/* Section 2 — Cancellation */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              2. Cancellation Policy
            </h2>
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs md:text-sm font-semibold">
              ⚠️ Once a payment is processed and digital access is activated, <strong>cancellation is not possible</strong> as the service is instantly rendered. We offer 10 completely FREE trial questions so you can evaluate the platform before paying.
            </div>
            <p>
              If you have been charged but have <strong>not yet started</strong> your assessment (i.e., access was not activated due to a technical error), you may write to us within <strong>48 hours</strong> of payment at <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.com</a> to request cancellation.
            </p>
          </section>

          {/* Section 3 — Eligible Refunds */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              3. Situations Eligible for Full 100% Refund
            </h2>
            <p>We provide a hassle-free, full 100% refund in any of the following circumstances:</p>
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <h3 className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                  Case A: Duplicate or Multiple Charges
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  If an amount was debited more than once for the same assessment or booklet due to network timeout or payment gateway delay, all duplicate extra charges will be automatically refunded in full.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <h3 className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                  Case B: Technical Failure &amp; Non-Delivery
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  If your payment was successfully deducted by your UPI app or bank, but your account remained locked and our support team could not activate your assessment access within <strong>24 hours</strong> of notification, you are eligible for a full refund.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <h3 className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300">
                  Case C: Payment Deducted but Service Not Activated
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  If payment is confirmed (bank SMS / UPI notification received) but the platform did not unlock access within 2 hours, a full refund will be processed after verification.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4 — Non Refundable */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Non-Refundable Scenarios
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Completed Assessments:</strong> Once a participant has completed the assessment for their category (100 questions for Class 9–12 or 120 questions for After Graduate and Job Seeker) and viewed or downloaded the category-specific result, the service is considered fully rendered and consumed. Job Seeker results are descriptive reflections, not psychological or employability ratings.
              </li>
              <li>
              <strong>Change of Mind:</strong> The first 10 questions are available as a free trial so students can review the format before purchasing any paid item. Please contact support for refund requests covered by this policy.
              </li>
              <li>
                <strong>Partial Completion:</strong> If a student begins the assessment (answers at least 1 question after paying), the service is considered partially consumed and is non-refundable.
              </li>
              <li>
                <strong>Referral Fraud / Exploits:</strong> Accounts flagged for simulating fake referrals or breaching anti-fraud limits are not eligible for wallet payouts or service refunds.
              </li>
            </ul>
          </section>

          {/* Section 5 — Refund Procedure */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              5. Refund Processing Time &amp; Procedure
            </h2>
            <p>
              To request a refund under eligible circumstances:
            </p>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>Send an email to <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.com</a> with subject line: <strong>&quot;Refund Request — [Your Mobile Number]&quot;</strong></li>
              <li>Include your registered mobile number, student name, transaction screenshot, and payment reference number (UTR / Razorpay Payment ID).</li>
              <li>Our billing team will verify the payment log within <strong>2 business days</strong>.</li>
              <li>Approved refunds will be notified to you via email or WhatsApp.</li>
            </ol>
            <div className="mt-3 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
              <p className="text-xs md:text-sm font-semibold text-indigo-800 dark:text-indigo-300">
                ⏱️ <strong>Refund Timeline:</strong> Approved refunds are credited back to the original source UPI ID or bank account within <strong>5 to 7 business days</strong> as per standard Reserve Bank of India (RBI) payment gateway guidelines. Razorpay processes refunds as per RBI mandate.
              </p>
            </div>
          </section>

          {/* Section 6 — Contact for Refunds */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              6. Refund &amp; Grievance Contact
            </h2>
            <div className="grid gap-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✉️</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Email (Primary)</p>
                  <a href="mailto:support@brainorax.com" className="text-indigo-600 dark:text-cyan-400 font-semibold hover:underline">support@brainorax.com</a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">WhatsApp / Call</p>
                  <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 font-semibold hover:underline">+91 91068 48437</a>
                  <p className="text-[11px] text-slate-400">Mon–Sat, 9:30 AM – 6:30 PM IST</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Zodark Digital (MSME Registered)</p>
                  <p className="text-slate-600 dark:text-slate-300">Block 27, Nandanvan Society, Joshipara, Junagadh, Gujarat — 362001</p>
                  <p className="text-[11px] text-slate-400">Udyam No. UDYAM-GJ-11-0061559</p>
                </div>
              </div>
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
