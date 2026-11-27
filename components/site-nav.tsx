"use client";

import Link from "next/link";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";
import { LanguageSelector } from "./language-selector";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";
import { getComboPrice, getGuidePrice, isLaunchOfferActive } from "@/lib/referral";

export function SiteNav({
  ctaHref = "/signup",
  registerHref = "/signup",
  loginHref = "/login",
  ctaLabel,
  focused = false,
  overlay = false,
  homeHeader = false,
}: { ctaHref?: string; registerHref?: string; loginHref?: string; ctaLabel?: string; focused?: boolean; overlay?: boolean; homeHeader?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [accountDestination, setAccountDestination] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const launchOfferActive = isLaunchOfferActive();
  const guidePrice = getGuidePrice();
  const weeklySignupHref = "/signup?next=%2Fweekly-challenge";
  const habitSignupHref = "/signup?next=%2Fdashboard%2Fhabits";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    const refreshAccount = () => {
      api<{ user: { role: string } | null }>("/api/me?view=identity")
        .then(({ user }) => {
          if (!active) return;
          if (!user) {
            setAccountDestination("");
            return;
          }
          const destination = user.role === "admin" ? "/admin" : user.role === "school" || user.role === "teacher" ? "/school/dashboard" : "/dashboard";
          setAccountDestination(destination);
          if (pathname === "/") router.replace(destination);
        })
        .catch(() => {
          if (active) setAccountDestination("");
        });
    };
    refreshAccount();
    window.addEventListener("brainorax:authenticated", refreshAccount);
    return () => {
      active = false;
      window.removeEventListener("brainorax:authenticated", refreshAccount);
    };
  }, [pathname, router]);

  // Keep the same rounded navigation surface at the top and after scrolling.
  // Only its page positioning/offer strip changes on scroll, never its shape.
  const navText = overlay
    ? "text-black dark:text-white"
    : "text-slate-700 dark:text-slate-200";
  const navHover = overlay
    ? "hover:bg-white/35 dark:hover:bg-white/15 hover:backdrop-blur-xl hover:shadow-[0_8px_24px_rgba(255,255,255,0.12)]"
    : "hover:text-indigo-600 dark:hover:text-cyan-400";
  const navSurface = homeHeader
    ? "bg-white shadow-sm dark:bg-slate-900"
    : overlay
    ? "bg-white/45 shadow-sm backdrop-blur-md dark:bg-slate-950/45"
    : "";

  return (
    <header
      translate="no"
      className={`notranslate z-50 ${
        overlay
          ? scrolled
            ? "fixed left-0 right-0 top-0"
            : "absolute left-0 right-0 top-0"
          : "sticky top-0"
      }`}
    >
      {/* Short offer strip keeps the hero header light and easy to scan. */}
      <div className={`overflow-hidden border-b border-white/10 bg-[#05070c] py-1 text-xs font-semibold text-white select-none shadow-inner ${pathname === "/demo" || pathname === "/offer" || scrolled ? "hidden" : ""}`}>
        <div className="flex w-max whitespace-nowrap animate-marquee-smooth hover:[animation-play-state:paused]">
          <div className="flex items-center gap-8 px-6">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide"><span>✦</span><span>{launchOfferActive ? "Test + Guidebook bundle · ₹99 until 20 Nov 2026" : `Test + Guidebook bundle · ₹${getComboPrice()}`}</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-cyan-200 font-bold tracking-wide"><span>Career guide · ₹{guidePrice}</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-emerald-200 font-bold tracking-wide"><span>For Classes 9–12 · Graduates · Job Seekers</span></span>
          </div>
          <div className="flex items-center gap-8 px-6" aria-hidden="true">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide"><span>✦</span><span>{launchOfferActive ? "Test + Guidebook bundle · ₹99 until 20 Nov 2026" : `Test + Guidebook bundle · ₹${getComboPrice()}`}</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-cyan-200 font-bold tracking-wide"><span>Career guide · ₹{guidePrice}</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-emerald-200 font-bold tracking-wide"><span>For Classes 9–12 · Graduates · Job Seekers</span></span>
            <span className="text-cyan-400/50">•</span>
          </div>
        </div>
      </div>

      {/* Main Navbar — transparent at top, glass blur on scroll */}
      <nav
        className={`transition-[background-color,border-color,border-radius,box-shadow,backdrop-filter,width,max-width,margin] duration-100 ease-out motion-reduce:transition-none ${
          overlay
            ? "mx-auto mt-2 w-[calc(100%-1rem)] max-w-7xl rounded-full border border-white/50 bg-white/80 shadow-[0_12px_36px_rgba(20,25,70,.18)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-950/75"
            : "mx-auto mt-2 mb-2 w-[calc(100%-1rem)] max-w-7xl rounded-full border border-indigo-200/80 bg-white/85 shadow-[0_12px_36px_rgba(20,25,70,.18)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-950/80"
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-2.5 py-1.5 sm:gap-3 sm:px-4 sm:py-2.5">
          <div className="shrink-0"><Logo size="responsive" href={accountDestination || "/"} /></div>
          {/* Desktop links */}
          {!focused ? <div className={`hidden min-w-0 items-center gap-0.5 text-sm font-semibold xl:flex ${navText}`}>
            <Link href="/demo" aria-current={pathname === "/demo" ? "page" : undefined} className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 font-extrabold transition-all duration-200 ${pathname === "/demo" ? "bg-indigo-600/15 text-indigo-700 dark:text-cyan-300" : `${navSurface} ${navHover}`}`}>Test Demo</Link>
            <Link href={weeklySignupHref} className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 transition-all duration-200 ${pathname === "/weekly-challenge" ? "bg-indigo-600/15 text-indigo-700 dark:text-cyan-300" : `${navSurface} ${navHover}`}`}>Weekly Challenge</Link>
            <Link href={habitSignupHref} className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 transition-all duration-200 ${pathname === "/dashboard/habits" ? "bg-indigo-600/15 text-indigo-700 dark:text-cyan-300" : `${navSurface} ${navHover}`}`}>Habit Tracker</Link>
            <Link href="/#pricing" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 transition-all duration-200 ${navSurface} ${navHover}`}>Pricing</Link>
            <Link href="/blog" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 transition-all duration-200 ${navSurface} ${navHover}`}>Blog</Link>
            <Link href="/#refer" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 transition-all duration-200 ${navSurface} ${navHover}`}>Refer &amp; Earn</Link>
            <Link href="/reviews" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 font-bold transition-all duration-200 ${navSurface} ${navHover}`}>User Reviews</Link>
          </div> : <div className="flex flex-1 justify-center"><span className="hidden rounded-full bg-indigo-600/10 px-4 py-2 text-sm font-black text-indigo-700 dark:text-cyan-300 sm:inline-flex">Test Demo</span></div>}
          {/* Right side controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href={weeklySignupHref}
              aria-label="Open the Sunday Brain Challenge"
              title="Weekly Challenge"
              aria-current={pathname === "/weekly-challenge" ? "page" : undefined}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[10px] font-extrabold transition-colors xl:hidden ${pathname === "/weekly-challenge" ? "border-indigo-500 bg-indigo-600 text-white" : "border-white/45 bg-white/20 text-current hover:bg-white/35"} ${navText}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75 14.4 9.6l6.35.48-4.85 4.13 1.48 6.2L12 17.07l-5.38 3.34 1.48-6.2-4.85-4.13 6.35-.48L12 3.75Z" />
              </svg>
              <span className="hidden min-[420px]:inline">Challenge</span>
            </Link>
            <Link
              href={habitSignupHref}
              aria-label="Open the Habit Tracker registration"
              title="Habit Tracker"
              aria-current={pathname === "/dashboard/habits" ? "page" : undefined}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[10px] font-extrabold transition-colors xl:hidden ${pathname === "/dashboard/habits" ? "border-indigo-500 bg-indigo-600 text-white" : "border-white/45 bg-white/20 text-current hover:bg-white/35"} ${navText}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
              </svg>
              <span className="hidden min-[420px]:inline">Habit Tracker</span>
            </Link>
            {(!focused || pathname === "/demo") ? <Link
              href="/demo"
              aria-label="Open the 10-question Test Demo"
              title="Test Demo"
              aria-current={pathname === "/demo" ? "page" : undefined}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[10px] font-extrabold transition-colors xl:hidden ${pathname === "/demo" ? "border-indigo-500 bg-indigo-600 text-white" : "border-white/45 bg-white/20 text-current hover:bg-white/35"} ${navText}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75h6.75l4.5 4.5v11.25A1.5 1.5 0 0 1 17.25 21h-9a1.5 1.5 0 0 1-1.5-1.5v-14A1.75 1.75 0 0 1 8.5 3.75Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 3.75v4.5h4.5M9.5 12h5M9.5 15h5" />
              </svg>
              <span className={focused ? "" : "hidden"}>Test Demo</span>
            </Link> : null}
            {!focused && pathname !== "/demo" ? <div className="hidden sm:block"><LanguageSelector /></div> : null}
            {!focused && pathname !== "/demo" ? <div className="sm:hidden"><LanguageSelector compact /></div> : null}
            <ThemeToggle />
            {!accountDestination ? (
              <Link href={loginHref} className={`inline-flex shrink-0 whitespace-nowrap rounded-full border border-white/55 px-2 py-2 text-[10px] font-extrabold transition-all duration-200 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-3 sm:text-xs md:text-sm ${navText}`}>
                Login
              </Link>
            ) : null}
            <Link href={accountDestination || registerHref} className={`hidden shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold transition-all duration-200 sm:inline-flex md:text-sm ${navText} ${navSurface} ${navHover}`}>
              {accountDestination ? "Dashboard" : "Register"}
            </Link>
            {focused && ctaLabel ? (
              <Link href={ctaHref} className="inline-flex whitespace-nowrap rounded-full bg-indigo-600 px-3 py-2 text-[10.5px] font-extrabold text-white shadow-md transition-all duration-200 hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-4 sm:text-xs md:text-sm">
                {ctaLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </nav>

      <style jsx global>{`
        @keyframes marqueeSmooth {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-smooth { animation: marqueeSmooth 24s linear infinite; }
      `}</style>
    </header>
  );
}
