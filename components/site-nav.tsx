"use client";

import Link from "next/link";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";
import { LanguageSelector } from "./language-selector";
import { useLanguage } from "./language-context";

export function SiteNav({ ctaHref = "/signup" }: { ctaHref?: string }) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40">
      {/* Smooth Running Black Marquee Banner Strip */}
      <div className="bg-[#05070c] text-white border-b border-white/10 overflow-hidden py-1 text-xs font-semibold select-none shadow-inner">
        <div className="flex w-max whitespace-nowrap animate-marquee-smooth hover:[animation-play-state:paused]">
          <div className="flex items-center gap-8 px-6">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide">
              <span>🎉</span>
              <span>Festive Mega Deal: Full AI Report @ ₹39 <s className="text-slate-400 font-normal">₹139</s> (72% OFF)</span>
            </span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold tracking-wide">
              <span>📚</span>
              <span>Career Booklet PDF @ ₹30 <s className="text-slate-400 font-normal">₹60</s> (50% OFF)</span>
            </span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-rose-300 font-bold tracking-wide">
              <span>🔥</span>
              <span>Super Saver Combo @ ₹69 <s className="text-slate-400 font-normal">₹199</s> (Save ₹130)</span>
            </span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-emerald-300 font-bold tracking-wide">
              <span>🎁</span>
              <span>Refer Friends: Earn ₹9 per paid referral · Direct UPI at 10 referrals</span>
            </span>
            <span className="text-cyan-400/50">•</span>
          </div>
          <div className="flex items-center gap-8 px-6" aria-hidden="true">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide">
              <span>🎉</span>
              <span>Festive Mega Deal: Full AI Report @ ₹39 <s className="text-slate-400 font-normal">₹139</s> (72% OFF)</span>
            </span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold tracking-wide">
              <span>📚</span>
              <span>Career Booklet PDF @ ₹30 <s className="text-slate-400 font-normal">₹60</s> (50% OFF)</span>
            </span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-rose-300 font-bold tracking-wide">
              <span>🔥</span>
              <span>Super Saver Combo @ ₹69 <s className="text-slate-400 font-normal">₹199</s> (Save ₹130)</span>
            </span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-emerald-300 font-bold tracking-wide">
              <span>🎁</span>
              <span>Refer Friends: Earn ₹9 per paid referral · Direct UPI at 10 referrals</span>
            </span>
            <span className="text-cyan-400/50">•</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="glass border-b border-indigo-100/60 dark:border-indigo-900/50">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-2.5 sm:px-4 py-1.5 sm:py-2.5">
          <Logo size="responsive" />
          <div className="hidden items-center gap-7 text-sm font-semibold text-slate-600 dark:text-slate-300 md:flex">
            <Link href="/#how" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
              {t("nav_how")}
            </Link>
            <Link href="/#pricing" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
              {t("nav_pricing")}
            </Link>
            <Link href="/blog" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1">
              <span>📖</span>
              <span>Blog</span>
            </Link>
            <Link href="/#refer" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
              {t("nav_refer")}
            </Link>
            <Link href="/reviews" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1 font-bold">
              <span>⭐</span>
              <span>User Reviews</span>
            </Link>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>
            <div className="sm:hidden">
              <LanguageSelector compact />
            </div>
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex rounded-full px-2.5 py-1 text-xs md:text-sm font-bold text-slate-700 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-cyan-400 transition-colors"
            >
              {t("nav_login")}
            </Link>
            <Link
              href={ctaHref}
              className="btn-primary px-2.5 sm:px-4 py-1.5 sm:py-2 text-[10.5px] sm:text-xs md:text-sm font-extrabold shadow-md whitespace-nowrap"
            >
              {t("nav_signup")}
            </Link>
          </div>
        </div>
      </nav>

      {/* Marquee Animation Keyframe */}
      <style jsx>{`
        @keyframes marqueeSmooth {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee-smooth {
          animation: marqueeSmooth 24s linear infinite;
        }
      `}</style>
    </header>
  );
}
