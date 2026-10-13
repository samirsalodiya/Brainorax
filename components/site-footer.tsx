"use client";

import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-indigo-100 dark:border-indigo-900/40 bg-white/80 dark:bg-[#070b14]/90 backdrop-blur-xl text-slate-700 dark:text-slate-300 transition-colors">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Info & Mission Statement (Span 2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <Logo size="md" />
            <p className="text-xs font-bold text-indigo-600 dark:text-cyan-400">
              Brainorax — A product by{" "}
              <a
                href="https://www.zodark.in"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-indigo-800 dark:hover:text-cyan-300 font-black"
              >
                Zodark Digital
              </a>
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Discover your potential with AI-powered student stream selection and career guidance. Helping Class 9–10 choose the right stream and Class 11–12 discover high-impact careers with unbiased scientific clarity.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                <span>🛡️</span> NEP 2020 Aligned
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-800/60">
                <span>⚡</span> 10 Indian Languages
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                <span>🏅</span> Govt. MSME Registered
              </span>
            </div>
            <p className="text-[11px] text-slate-400 pt-1">
              📱 <a href="tel:+919106848437" className="hover:text-indigo-600 dark:hover:text-cyan-400 font-semibold">+91 91068 48437</a> &nbsp;·&nbsp; UDYAM-GJ-11-0061559
            </p>
          </div>

          {/* Quick Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
              Platform & Discovery
            </h4>
            <ul className="space-y-2.5 text-xs md:text-sm font-medium">
              <li>
                <Link href="/reviews" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5 font-bold text-indigo-600 dark:text-cyan-400">
                  <span>⭐</span> User Reviews
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  <span>📖</span> Career Blog & Guides
                </Link>
              </li>
              <li>
                <Link href="/#how" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  How it Works (4 Steps)
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Festive Special @ ₹39
                </Link>
              </li>
              <li>
                <Link href="/#refer" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Refer & Earn (₹9/Friend)
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Start Free 10 Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional & Company */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
              Institutions & Company
            </h4>
            <ul className="space-y-2.5 text-xs md:text-sm font-medium">
              <li>
                <Link href="/school" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors font-semibold text-slate-900 dark:text-slate-100">
                  🏫 For Schools & Colleges
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  About Brainorax
                </Link>
              </li>
              <li>
                <Link href="/mission" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Our Mission & Vision
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Student & School Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
              Legal & Policies
            </h4>
            <ul className="space-y-2.5 text-xs md:text-sm font-medium">
              <li>
                <Link href="/terms" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Privacy Policy (DPDP 2023)
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                  Cancellation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors font-semibold">
                  📞 Contact Us & Support
                </Link>
              </li>
              <li className="pt-2 text-[11px] text-slate-500 space-y-1">
                <p>
                  <a
                    href="mailto:support@brainorax.in"
                    className="hover:underline text-indigo-600 dark:text-cyan-400 font-semibold"
                  >
                    ✉️ support@brainorax.in
                  </a>
                </p>
                <p>
                  <a
                    href="tel:+919106848437"
                    className="hover:underline text-indigo-600 dark:text-cyan-400 font-semibold"
                  >
                    📱 +91 91068 48437
                  </a>
                </p>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Horizontal Bar */}
        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-bold text-slate-700 dark:text-slate-300">
              Brainorax — A product by{" "}
              <a
                href="https://www.zodark.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-cyan-400 font-black hover:underline"
              >
                Zodark Digital
              </a>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              © 2026 Zodark Digital (MSME Reg: UDYAM-GJ-11-0061559) · Block 27, Nandanvan Society, Joshipara, Junagadh, Gujarat — 362001
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Made with ❤️ for Indian Students · Payments powered by Razorpay
            </p>
          </div>
          <p className="text-[11px] text-center md:text-right max-w-xl text-slate-400">
            *Statutory Notice: All psychometric assessments are scientific guidance recommendations to support decision-making, not an irreversible academic or career verdict.
          </p>
        </div>
      </div>
    </footer>
  );
}
