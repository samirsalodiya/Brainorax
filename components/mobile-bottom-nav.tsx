"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api } from "@/lib/auth-client";
import { getGuidePrice } from "@/lib/referral";

type MobileTab = {
  id: string;
  label: string;
  href?: string;
  badge?: string;
  isPrimary?: boolean;
  isActive: boolean;
  icon: (active: boolean) => ReactNode;
};

function guideCategoriesForClass(classGrade: string) {
  const grade = classGrade.trim().toLowerCase();
  if (grade.includes("graduate")) return [
    "Job & Corporate Careers",
    "Government Jobs & Competitive Exams",
    "IT, Technology & AI",
    "Business, Entrepreneurship & Freelancing",
    "Higher Education & Professional Qualifications",
    "Healthcare & Life Sciences",
    "Creative, Media & Design",
    "International Careers & Study Abroad",
  ];
  if (/class\s*11|class\s*12|11\s*[-–]\s*12/.test(grade)) return ["Science", "Commerce", "Arts", "Vocational & Professional"];
  return ["Science", "Commerce", "Arts", "Diploma"];
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const [accountRole, setAccountRole] = useState<string | null>(null);
  const [accountClassGrade, setAccountClassGrade] = useState("");
  const [identityChecked, setIdentityChecked] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [guideCategoriesOpen, setGuideCategoriesOpen] = useState(false);
  const [selectedGuideCategory, setSelectedGuideCategory] = useState<string | null>(null);
  const [schoolSection, setSchoolSection] = useState("overview");

  useEffect(() => {
    let active = true;
    api<{ user: { role: string; classGrade?: string } | null }>("/api/me?view=identity")
      .then(({ user }) => { if (active) { setAccountRole(user?.role || null); setAccountClassGrade(user?.classGrade || ""); } })
      .catch(() => { if (active) { setAccountRole(null); setAccountClassGrade(""); } })
      .finally(() => { if (active) setIdentityChecked(true); });
    return () => { active = false; };
  }, [pathname]);

  useEffect(() => {
    const shouldOpenGuideCategories = pathname === "/guide" && window.sessionStorage.getItem("brainorax-open-guide-categories") === "1";
    if (shouldOpenGuideCategories) window.sessionStorage.removeItem("brainorax-open-guide-categories");
    setMoreOpen(shouldOpenGuideCategories);
    setGuideCategoriesOpen(shouldOpenGuideCategories);
  }, [pathname]);

  useEffect(() => {
    const readSection = () => setSchoolSection(new URLSearchParams(window.location.search).get("section") || "overview");
    readSection();
    window.addEventListener("popstate", readSection);
    return () => window.removeEventListener("popstate", readSection);
  }, [pathname]);

  // Don't show bottom dock in admin panel
  if (pathname?.startsWith("/admin") || pathname === "/signup") return null;

  const studentArea = ["/dashboard", "/assessment", "/report", "/guide", "/wallet"].some((root) => pathname === root || pathname?.startsWith(`${root}/`));
  if (studentArea && !identityChecked) return null;

  const tabs: MobileTab[] = [
    {
      id: "home",
      label: "Home",
      href: "/",
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
          />
        </svg>
      ),
      isActive: pathname === "/",
    },
    {
      id: "test",
      label: "Start Test",
      href: "/assessment",
      badge: "Free",
      isPrimary: true,
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/assessment") || pathname?.startsWith("/signup"),
    },
    {
      id: "book",
      label: "Booklet",
      href: "/guide",
      badge: `₹${getGuidePrice()}`,
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/guide"),
    },
    {
      id: "reviews",
      label: "Reviews",
      href: "/reviews",
      badge: "Reviews",
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/reviews"),
    },
    {
      id: "wallet",
      label: "Wallet",
      href: "/wallet",
      badge: "₹11",
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/wallet"),
    },
  ];

  const studentTabs: MobileTab[] = [
    {
      id: "dashboard", label: "Dashboard", href: "/dashboard", isActive: pathname === "/dashboard",
      icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
    },
    {
      id: "assessment", label: "Assessment", href: "/assessment", isActive: pathname?.startsWith("/assessment"),
      icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m-6-12 6-6 6 6M6 15l6 6 6-6" /></svg>,
    },
    {
      id: "help", label: "Help", href: "/contact", isActive: pathname === "/contact",
      icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><circle cx="12" cy="12" r="9"/><path strokeLinecap="round" strokeLinejoin="round" d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17h.01"/></svg>,
    },
    {
      id: "more", label: "More", isActive: ["/guide", "/reviews", "/report"].some((root) => pathname === root || pathname?.startsWith(`${root}/`)),
      icon: () => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>,
    },
  ];

  const openSchoolSection = (section: string) => {
    setSchoolSection(section);
    window.dispatchEvent(new CustomEvent("brainorax:school-dashboard-section", { detail: { section } }));
    setMoreOpen(false);
  };
  const staffTabs: MobileTab[] = [
    { id: "school-home", label: "Dashboard", href: "/school/dashboard", isActive: pathname === "/school/dashboard" && schoolSection === "overview", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg> },
    { id: "school-results", label: "Results", href: "/school/dashboard?section=results", isActive: pathname === "/school/dashboard" && schoolSection === "results", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2ZM8 7h8M8 11h8" /></svg> },
    { id: "school-members", label: "Students", href: "/school/dashboard?section=members", isActive: pathname === "/school/dashboard" && schoolSection === "members", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-7.87a4 4 0 0 1 0 7.75" /></svg> },
    { id: "school-help", label: "Help", href: "/school/dashboard?section=help", isActive: pathname === "/school/dashboard" && schoolSection === "help", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><circle cx="12" cy="12" r="9"/><path strokeLinecap="round" strokeLinejoin="round" d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17h.01"/></svg> },
    { id: "more", label: "More", isActive: pathname?.startsWith("/school/") && schoolSection === "school-settings", icon: () => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg> },
  ];

  const moreItems = [
    { label: "Booklet", href: "/guide", icon: "▤", detail: `₹${getGuidePrice()}` },
    { label: "Reviews", href: "/reviews", icon: "☆" },
    { label: "My Report", href: "/report", icon: "▥" },
    { label: "Career Guide", href: "/guide", icon: "➜" },
  ];
  const guideCategories = guideCategoriesForClass(accountClassGrade);

  const staffRole = accountRole === "school" || accountRole === "teacher";
  const staffArea = pathname?.startsWith("/school/");
  if (staffArea && !identityChecked) return null;
  if (staffArea && accountRole !== "student" && !staffRole) return null;
  const visibleTabs = accountRole === "student" ? studentTabs : staffRole ? staffTabs : tabs;

  return (
    <nav
      aria-label="Mobile Bottom App Navigation"
      className="mobile-bottom-dock fixed bottom-0 inset-x-0 z-[9999] md:hidden bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-2xl border-t border-slate-200/80 dark:border-indigo-950 shadow-[0_-8px_25px_rgba(0,0,0,0.12)] px-2 pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))]"
    >
      {(accountRole === "student" || staffRole) && moreOpen ? (
        <div id="mobile-more-menu" className="absolute bottom-[calc(100%+0.65rem)] right-2 left-2 mx-auto grid max-h-[70dvh] max-w-md grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/95">
          {staffRole ? <>
            {[
              ...(accountRole === "school" ? [{ label: "School profile & payments", section: "school-settings", icon: "⚙" }] : []),
              { label: "Habit Tracker", href: "/school/habits", icon: "✓" },
              { label: "Weekly Challenge", href: "/school/weekly-challenge", icon: "✦" },
            ].map((item) => {
              const itemClass = "flex min-h-12 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900";
              return "section" in item ? <button key={item.label} type="button" onClick={() => openSchoolSection(item.section!)} className={itemClass}><span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm text-indigo-700 dark:bg-slate-800 dark:text-cyan-300">{item.icon}</span>{item.label}</button> : <Link key={item.label} href={item.href!} onClick={() => setMoreOpen(false)} className={itemClass}><span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm text-indigo-700 dark:bg-slate-800 dark:text-cyan-300">{item.icon}</span>{item.label}</Link>;
            })}
          </> : moreItems.map((item) => {
            const itemActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            const itemClass = `flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${itemActive ? "border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200" : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"}`;
            if (item.label !== "Career Guide") return <Link key={item.label} href={item.href} onClick={() => setMoreOpen(false)} className={itemClass}>
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm text-indigo-700 dark:bg-slate-800 dark:text-cyan-300">{item.icon}</span>
              <span>{item.label}</span>
              {item.detail ? <span className="ml-auto text-[9px] text-slate-500 dark:text-slate-400">{item.detail}</span> : null}
            </Link>;

            return <div key={item.label} className="col-span-2">
              {pathname === "/guide" ? <button type="button" aria-expanded={guideCategoriesOpen} aria-controls={guideCategoriesOpen ? "mobile-guide-categories" : undefined} onClick={() => setGuideCategoriesOpen((open) => !open)} className={`${itemClass} w-full`}>
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm text-indigo-700 dark:bg-slate-800 dark:text-cyan-300">{item.icon}</span>
                <span>{item.label}</span>
                <span className="ml-auto text-sm" aria-hidden="true">{guideCategoriesOpen ? "−" : "+"}</span>
              </button> : <Link href={item.href} onClick={() => { window.sessionStorage.setItem("brainorax-open-guide-categories", "1"); setMoreOpen(false); }} className={`${itemClass} w-full`}>
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm text-indigo-700 dark:bg-slate-800 dark:text-cyan-300">{item.icon}</span>
                <span>{item.label}</span>
                <span className="ml-auto text-sm" aria-hidden="true">→</span>
              </Link>}
              {pathname === "/guide" && guideCategoriesOpen ? <div id="mobile-guide-categories" className="mt-2 grid grid-cols-2 gap-2" aria-label="Career guide categories">
                {guideCategories.map((category) => <button key={category} type="button" aria-pressed={selectedGuideCategory === category || (!selectedGuideCategory && category === guideCategories[0])} onClick={() => {
                  setSelectedGuideCategory(category);
                  window.dispatchEvent(new CustomEvent("brainorax:select-guide-category", { detail: { name: category } }));
                  setGuideCategoriesOpen(false);
                  setMoreOpen(false);
                }} className={`min-h-11 min-w-0 rounded-xl border px-2 py-2 text-center text-[11px] font-semibold leading-tight transition ${selectedGuideCategory === category || (!selectedGuideCategory && category === guideCategories[0]) ? "border-indigo-400 bg-indigo-50 text-indigo-800 dark:border-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-100" : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"}`}>{category}</button>)}
              </div> : null}
            </div>;
          })}
        </div>
      ) : null}
      <div className={`grid ${accountRole === "student" ? "grid-cols-4" : "grid-cols-5"} items-center justify-around w-full max-w-md mx-auto`}>
        {visibleTabs.map((tab) => {
          const active = tab.isActive;
          if (tab.id === "more") {
            return (
              <button key={tab.id} type="button" aria-label="More navigation" aria-expanded={moreOpen} aria-controls={moreOpen ? "mobile-more-menu" : undefined} onClick={() => setMoreOpen((open) => !open)} className={`group relative flex flex-col items-center justify-center py-1 transition-all rounded-xl select-none ${active || moreOpen ? "text-indigo-600 dark:text-cyan-400 font-extrabold" : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 font-medium"}`}>
                <span className={`p-1.5 rounded-xl transition-all ${active || moreOpen ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-cyan-950/70 dark:text-cyan-300" : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"}`}>{tab.icon(active)}</span>
                <span className="mt-0.5 text-[10px] font-bold leading-none">More</span>
                {active || moreOpen ? <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400" aria-hidden="true" /> : null}
              </button>
            );
          }
          if (accountRole === "student" || staffRole) {
            return (
              <Link key={tab.id} href={tab.href!} onClick={tab.id.startsWith("school-") ? () => openSchoolSection(tab.id === "school-home" ? "overview" : tab.id.replace("school-", "")) : undefined} aria-label={tab.label} aria-current={active ? "page" : undefined} className={`group relative flex flex-col items-center justify-center rounded-xl py-1 transition-all select-none ${active ? "font-extrabold text-indigo-600 dark:text-cyan-400" : "font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400"}`}>
                <span className={`p-1.5 rounded-xl transition-all ${active ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-cyan-950/70 dark:text-cyan-300" : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"}`}>{tab.icon(active)}</span>
                <span className="mt-0.5 max-w-full text-center text-[8px] font-bold leading-[10px]">{tab.label}</span>
                {active ? <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400" aria-hidden="true" /> : null}
              </Link>
            );
          }
          return (
            <Link
              key={tab.id}
              href={tab.href!}
              className={`group relative flex flex-col items-center justify-center py-1 transition-all rounded-xl select-none ${
                active
                  ? "text-indigo-600 dark:text-cyan-400 font-extrabold"
                  : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 font-medium"
              }`}
            >
              {/* Micro-badge */}
              {tab.badge && (
                <span
                  className={`absolute -top-1.5 right-1 z-10 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tight shadow leading-none ring-1 ring-white dark:ring-slate-900 ${
                    tab.id === "test" || tab.id === "reviews"
                      ? "bg-amber-400 text-slate-950"
                      : tab.id === "book"
                      ? "bg-emerald-500 text-white"
                      : "bg-rose-500 text-white"
                  }`}
                >
                  {tab.badge}
                </span>
              )}

              {/* Icon Container with prominent styling */}
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  tab.id === "test"
                    ? active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/40 scale-105"
                      : "bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-sm"
                    : active
                    ? "bg-indigo-50 dark:bg-cyan-950/70 text-indigo-700 dark:text-cyan-300 shadow-sm"
                    : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"
                }`}
              >
                {tab.icon(active)}
              </div>

              {/* Tab Title */}
              <span className={`text-[10px] tracking-tight mt-0.5 leading-none font-bold ${
                active ? "text-indigo-600 dark:text-cyan-400" : "text-slate-600 dark:text-slate-400"
              }`}>
                {tab.label}
              </span>

              {/* Active Indicator Dot */}
              {active && tab.id !== "test" && (
                <span className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
