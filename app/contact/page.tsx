"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      <main className="mx-auto w-full max-w-5xl px-4 py-12 flex-1 space-y-12">
        {/* Header */}
        <header className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20 inline-block">
            💬 We&apos;re Here to Help
          </span>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
            Get in Touch With Brainorax
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Have questions about student stream assessment, school bulk licenses, report interpretation, or referral payouts? Our support team responds within 24 hours.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details Card */}
          <div className="lg:col-span-5 space-y-6">
            {/* Main Contact Info */}
            <div className="glass rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 space-y-6">
              <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
                Direct Contact Channels
              </h2>

              <div className="space-y-5 text-xs md:text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-cyan-400 flex items-center justify-center text-lg shrink-0">
                    ✉️
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Email Support</p>
                    <a
                      href="mailto:support@brainorax.com"
                      className="text-indigo-600 dark:text-cyan-400 font-semibold hover:underline"
                    >
                      support@brainorax.com
                    </a>
                    <p className="text-[11px] text-slate-400 mt-0.5">Average response time: 2–4 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg shrink-0">
                    📱
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">WhatsApp &amp; Calling</p>
                    <a href="tel:+919106848437" className="text-indigo-600 dark:text-cyan-400 font-semibold hover:underline">
                      +91 91068 48437
                    </a>
                    <p className="text-[11px] text-slate-400 mt-0.5">Mon–Sat: 9:30 AM – 6:30 PM IST</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-cyan-100 dark:bg-cyan-950/80 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-lg shrink-0">
                    🏢
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Registered Office</p>
                    <p className="text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">
                      Zodark Digital<br />
                      Block 27, Nandanvan Society, Joshipara,<br />
                      Junagadh, Gujarat — 362001, India
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">MSME Reg: UDYAM-GJ-11-0061559</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center text-lg shrink-0">
                    🌐
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">Our Products</p>
                    <p className="text-slate-700 dark:text-slate-300 font-semibold">
                      Brainorax AI — <a href="https://www.brainorax.in" className="text-indigo-600 dark:text-cyan-400 hover:underline">brainorax.in</a>
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 font-semibold">
                      Zodark Digital — <a href="https://www.zodark.in" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-cyan-400 underline hover:underline">zodark.in</a>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Digital Technology &amp; AI Psychometrics</p>
                  </div>
                </div>
              </div>

              {/* Quick Institutional Callout */}
              <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  🏫 Representing a School or Coaching Institute?
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  We provide special institutional packages for batch testing Class 9–12 students.
                </p>
                <Link
                  href="/school"
                  className="text-xs font-black text-indigo-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  Visit Institutional Portal →
                </Link>
              </div>
            </div>

            {/* Grievance Officer Box */}
            <div className="glass rounded-3xl p-5 border border-amber-200/70 dark:border-amber-800/40 bg-amber-50/40 dark:bg-amber-950/10 space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
                ⚖️ Grievance Officer (IT Act 2000)
              </p>
              <p className="text-xs font-bold text-slate-900 dark:text-white">Samir Salodiya</p>
              <p className="text-[11px] text-slate-500">
                For complaints under Consumer Protection (E-Commerce) Rules, 2020. Response within 30 days.
              </p>
              <a href="mailto:support@brainorax.com" className="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline block">
                support@brainorax.com
              </a>
            </div>
          </div>

          {/* Contact Message Form */}
          <div className="lg:col-span-7">
            <div className="glass rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-lg">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const data = new FormData(form);
                  const name = data.get("name") as string;
                  if (name) {
                    // Show success message
                    (form.closest(".success-wrapper") as HTMLElement | null)?.classList.add("hidden");
                  }
                  form.reset();
                  const success = form.nextElementSibling as HTMLElement | null;
                  if (success) success.style.display = "block";
                  form.style.display = "none";
                }}
                className="space-y-4"
                id="contact-form"
              >
                <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
                  Send Us a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Rahul Sharma"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="e.g. rahul@gmail.com"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="e.g. +91 98765 43210"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Inquiry Category
                    </label>
                    <select
                      name="category"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="student">Student / Parent Career Inquiry</option>
                      <option value="payment">Payment &amp; Report Download Issue</option>
                      <option value="referral">Referral Program &amp; UPI Payout</option>
                      <option value="school">School / Institutional Partnership</option>
                      <option value="refund">Refund Request</option>
                      <option value="other">Other Feedback</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Message / Question *
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    placeholder="Please describe your question or what help you need..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full py-3 text-xs md:text-sm font-black shadow-lg"
                >
                  Submit Support Request →
                </button>
                <p className="text-[11px] text-center text-slate-400">
                  🔒 We respect your privacy. Your contact details will never be shared with third parties.
                </p>
              </form>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
