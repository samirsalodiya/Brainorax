"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function RefundPage() {
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-4xl px-4 py-12 md:py-16">
        {/* Header Banner */}
        <div className="space-y-3 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
            <span>💳</span> Payment & Consumer Rights
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Return & Refund Policy
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-mono">
            Last Updated: October 11, 2026 · Transparent & Fair Consumer Guarantee
          </p>
        </div>

        {/* Content Body */}
        <article className="mt-8 space-y-8 text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {/* Section 1 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              1. Nature of Digital Products & Instant Access
            </h2>
            <p>
              At <strong>Brainorax AI</strong>, we provide digital educational services, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Instant unlocking of questions 11–100 and scoring computational algorithms (₹39 Festive Special).</li>
              <li>Instant generation and download of personalized PDF Career & Stream Discovery Reports.</li>
              <li>Instant delivery of the 3-page comprehensive Career Guidance Booklet PDF (₹30 Festive Special).</li>
            </ul>
            <p className="pt-1">
              Because these digital services and analytical computations are unlocked and delivered electronically immediately upon confirmation, our refund policy is designed to be fair and transparent for both students and the platform.
            </p>
          </section>

          {/* Section 2 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              2. Situations Eligible for Full 100% Refund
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
                  Case B: Technical Failure & Non-Delivery
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  If your payment was successfully deducted by your UPI app or bank, but your account remained locked and our support team could not activate your assessment access within 24 hours of notification.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              3. Non-Refundable Scenarios
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Completed Assessments:</strong> Once a student has completed the 100 questions and viewed or downloaded their personalized psychological career report, the service is considered fully rendered and consumed.
              </li>
              <li>
                <strong>Change of Mind:</strong> We offer 10 free trial questions so students can experience the testing format before deciding to pay ₹39. Therefore, refunds cannot be granted simply due to a change of mind after unlocking.
              </li>
              <li>
                <strong>Referral Fraud / Exploits:</strong> Accounts flagged for simulating fake referrals or breaching anti-fraud limits are not eligible for wallet payouts or service refunds.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="glass rounded-3xl p-6 md:p-8 space-y-3 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white font-heading">
              4. Refund Processing Time & Procedure
            </h2>
            <p>
              To request a refund under eligible circumstances:
            </p>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>Send an email to <a href="mailto:support@brainorax.in" className="text-indigo-600 dark:text-cyan-400 font-bold hover:underline">support@brainorax.in</a>.</li>
              <li>Include your registered mobile number, student name, transaction screenshot, and payment reference number (UTR/Razorpay ID).</li>
              <li>Our billing team will verify the payment log within 24 business hours.</li>
            </ol>
            <p className="pt-2 text-xs md:text-sm">
              Approved refunds are credited back to the original source UPI ID or bank account within <strong>5 to 7 business days</strong> as per standard Reserve Bank of India (RBI) payment gateway guidelines.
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
