"use client";

import Link from "next/link";
import { Logo } from "./logo";
import { LanguageSelector } from "./language-selector";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";
import { getComboPrice } from "@/lib/referral";
import { InstallAppShortcut } from "@/components/install-app-shortcut";

export function SiteNav({
  ctaHref = "/signup",
  registerHref = "/signup",
  loginHref = "/login",
  ctaLabel,
  focused = false,
  overlay = false,
}: { ctaHref?: string; registerHref?: string; loginHref?: string; ctaLabel?: string; focused?: boolean; overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [accountDestination, setAccountDestination] = useState("");
  const pathname = usePathname();
  const router = useRouter();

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

  const navText = "text-slate-900";
  const navHover = "hover:bg-[#14213d] hover:text-white hover:backdrop-blur-xl hover:shadow-[0_10px_28px_rgba(15,23,42,.28)] hover:scale-105";
  const navSurface = "bg-slate-100 shadow-sm";
  const showDesktopLinks = !focused || pathname === "/demo";
  const pricingHref = pathname === "/partner"
    ? "#plans"
    : pathname.startsWith("/partner/")
      ? "/partner#plans"
      : pathname === "/school/register"
        ? "#plans"
        : pathname.startsWith("/school")
          ? "/school/register#plans"
          : "/#pricing";

  return (
    <header
      translate="no"
      className={`notranslate z-50 ${
        overlay ? "sticky top-0" : "sticky top-0"
      }`}
    >
      {/* Short offer strip keeps the hero header light and easy to scan. */}
      <div className={`overflow-hidden border-b border-indigo-100 bg-indigo-950 py-1 text-xs font-semibold text-white select-none shadow-inner ${pathname === "/" || pathname === "/demo" || pathname === "/offer" || scrolled ? "hidden" : ""}`}>
        <div className="flex w-max whitespace-nowrap animate-marquee-smooth hover:[animation-play-state:paused]">
          <div className="flex items-center gap-8 px-6">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide"><span>✦</span><span>Test + Result + Guidebook · ₹{getComboPrice()}</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-cyan-200 font-bold tracking-wide"><span>Career guide included</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-emerald-200 font-bold tracking-wide"><span>For Classes 9–12 · Graduates</span></span>
          </div>
          <div className="flex items-center gap-8 px-6" aria-hidden="true">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide"><span>✦</span><span>Test + Result + Guidebook · ₹{getComboPrice()}</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-cyan-200 font-bold tracking-wide"><span>Career guide included</span></span>
            <span className="text-cyan-400/50">•</span>
            <span className="flex items-center gap-1.5 text-emerald-200 font-bold tracking-wide"><span>For Classes 9–12 · Graduates</span></span>
            <span className="text-cyan-400/50">•</span>
          </div>
        </div>
      </div>

      {/* Clean light navigation shared across the site. */}
      <nav
        className="w-full border-b border-slate-200 bg-white/95 shadow-[0_4px_20px_rgba(15,23,42,.06)] backdrop-blur-xl"
      >
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-2 px-3 py-0 sm:gap-3 sm:px-6 sm:py-0 lg:px-10">
          <div className="shrink-0"><Logo size="responsive" href={accountDestination || "/"} /></div>
          {/* Desktop links */}
          {showDesktopLinks ? <div className={`hidden min-w-0 items-center gap-1.5 text-xs font-semibold xl:flex ${navText}`}>
            <Link href="/demo#test-demo" aria-current={pathname === "/demo" ? "page" : undefined} className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 font-extrabold transition-all duration-200 motion-reduce:transform-none ${navSurface} ${navHover} ${pathname === "/demo" ? "bg-indigo-600/15 text-indigo-700" : ""}`}>Test Demo</Link>
            <Link href={pricingHref} className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 transition-all duration-200 motion-reduce:transform-none ${navSurface} ${navHover}`}>Pricing</Link>
            <Link href="/blog" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 transition-all duration-200 motion-reduce:transform-none ${navSurface} ${navHover}`}>Blog</Link>
            <Link href="/#refer" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 transition-all duration-200 motion-reduce:transform-none ${navSurface} ${navHover}`}>Refer &amp; Earn</Link>
            <Link href="/reviews" className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 font-bold transition-all duration-200 motion-reduce:transform-none ${navSurface} ${navHover}`}>User Reviews</Link>
          </div> : <div className="flex flex-1 justify-center"><span className="hidden rounded-full bg-indigo-600/10 px-4 py-2 text-sm font-black text-indigo-700 dark:text-cyan-300 sm:inline-flex">Test Demo</span></div>}
          {/* Right side controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {(!focused || pathname === "/demo") ? <Link
              href="/demo#test-demo"
              aria-label="Open the 10-question Test Demo"
              title="Test Demo"
              aria-current={pathname === "/demo" ? "page" : undefined}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[10px] font-extrabold transition-all duration-200 hover:scale-105 hover:border-[#14213d] hover:bg-[#14213d] hover:text-white motion-reduce:transform-none xl:hidden ${pathname === "/demo" ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 bg-slate-100 text-slate-900"} ${navText}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75h6.75l4.5 4.5v11.25A1.5 1.5 0 0 1 17.25 21h-9a1.5 1.5 0 0 1-1.5-1.5v-14A1.75 1.75 0 0 1 8.5 3.75Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 3.75v4.5h4.5M9.5 12h5M9.5 15h5" />
              </svg>
              <span className={focused ? "" : "hidden"}>Test Demo</span>
            </Link> : null}
            {!focused && pathname !== "/demo" ? <div className="hidden sm:block"><LanguageSelector /></div> : null}
            {!focused && pathname !== "/demo" ? <div className="sm:hidden"><LanguageSelector compact /></div> : null}
            {pathname === "/" ? <InstallAppShortcut placement="header" className="md:hidden" /> : null}
            {!accountDestination ? (
              <Link href={loginHref} className="inline-flex shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white/70 px-2 py-1.5 text-[10px] font-extrabold text-slate-800 shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#14213d] hover:bg-[#14213d] hover:text-white hover:shadow-[0_10px_28px_rgba(15,23,42,.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 motion-reduce:transform-none sm:px-3 sm:text-xs md:text-xs">
                Login
              </Link>
            ) : null}
            <Link href={accountDestination || registerHref} className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-indigo-950 px-2 py-1.5 text-[10px] font-bold text-white shadow-sm transition-all duration-200 hover:scale-105 hover:bg-[#14213d] hover:shadow-[0_10px_28px_rgba(15,23,42,.28)] motion-reduce:transform-none sm:px-3 sm:text-[11px] md:text-xs">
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
