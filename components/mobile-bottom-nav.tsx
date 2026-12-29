"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  section?: string;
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
  if (/class\s*11|class\s*12|11\s*[-–]\s*12/.test(grade)) return ["Science", "Commerce", "Arts", "Diploma"];
  return ["Science", "Commerce", "Arts", "Diploma"];
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [accountRole, setAccountRole] = useState<string | null>(null);
  const [accountClassGrade, setAccountClassGrade] = useState("");
  const [accountSchoolStudent, setAccountSchoolStudent] = useState(false);
  const [identityChecked, setIdentityChecked] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [staffSection, setStaffSection] = useState("overview");
  const [guideCategoriesOpen, setGuideCategoriesOpen] = useState(false);
  const [selectedGuideCategory, setSelectedGuideCategory] = useState<string | null>(null);
  const [categoryMenu, setCategoryMenu] = useState<"guide" | "ai" | null>(null);

  useEffect(() => {
    let active = true;
    api<{ user: { role: string; classGrade?: string; schoolId?: string } | null }>("/api/me?view=identity")
      .then(({ user }) => { if (active) { setAccountRole(user?.role || null); setAccountClassGrade(user?.classGrade || ""); setAccountSchoolStudent(Boolean(user?.role === "student" && user.schoolId)); } })
      .catch(() => { if (active) { setAccountRole(null); setAccountClassGrade(""); setAccountSchoolStudent(false); } })
      .finally(() => { if (active) setIdentityChecked(true); });
    return () => { active = false; };
  }, [pathname]);

  useEffect(() => {
    const requestedSection = new URLSearchParams(window.location.search).get("section");
    setStaffSection(["overview", "results", "members", "school-settings", "help"].includes(requestedSection || "") ? requestedSection! : "overview");
  }, [pathname]);

  useEffect(() => {
    const shouldOpenGuideCategories = pathname === "/guide" && window.sessionStorage.getItem("brainorax-open-guide-categories") === "1";
    if (shouldOpenGuideCategories) window.sessionStorage.removeItem("brainorax-open-guide-categories");
    setMoreOpen(shouldOpenGuideCategories);
    setGuideCategoriesOpen(shouldOpenGuideCategories);
  }, [pathname]);

  useEffect(() => { setCategoryMenu(null); }, [pathname]);

  // Don't show bottom dock in admin panel
  if (pathname?.startsWith("/admin") || pathname === "/signup") return null;

  const studentArea = ["/dashboard", "/assessment", "/report", "/guide", "/ai-career-guidebook", "/wallet"].some((root) => pathname === root || pathname?.startsWith(`${root}/`));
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
      id: "report", label: "My Report", href: "/report", isActive: pathname === "/report" || pathname?.startsWith("/report/"),
      icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M6 3.75h8.25L18 7.5v12.75H6zM14 3.75V8h4M9 12h6m-6 3h6" /></svg>,
    },
    {
      id: "guide", label: "Guidebook", href: "/guide", isActive: pathname?.startsWith("/guide"),
      icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.5c-2.2-1.6-5-2-8-1.2v13c3-.8 5.8-.4 8 1.2m0-13c2.2-1.6 5-2 8-1.2v13c-3-.8-5.8-.4-8 1.2m0-13v13" /></svg>,
    },
    ...(accountSchoolStudent ? [{
      id: "ai-guide", label: "AI Career Guidebook", href: "/ai-career-guidebook", isActive: pathname?.startsWith("/ai-career-guidebook"),
      icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M8 9.5a4 4 0 1 1 6.6 3L14 13v2h-4v-2l-.6-.5A4 4 0 0 1 8 9.5ZM10 18h4" /></svg>,
    }] : []),
    {
      id: "help", label: "Help", href: "/dashboard#student-help", isActive: false,
      icon: () => <span className="text-base font-black leading-none">?</span>,
    },
  ];

  const staffTabs: MobileTab[] = [
    { id: "overview", label: "Overview", section: "overview", isActive: staffSection === "overview", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></svg> },
    { id: "results", label: "Results", section: "results", isActive: staffSection === "results", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><path strokeLinecap="round" strokeLinejoin="round" d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></svg> },
    { id: "members", label: "Students", section: "members", isActive: staffSection === "members", icon: (active) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><circle cx="9" cy="8" r="3"/><path strokeLinecap="round" strokeLinejoin="round" d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6v1"/></svg> },
    ...(accountRole === "school" ? [{ id: "settings", label: "Settings", section: "school-settings", isActive: staffSection === "school-settings", icon: (active: boolean) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={active ? "2.2" : "1.8"}><circle cx="12" cy="12" r="3"/><path strokeLinecap="round" strokeLinejoin="round" d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a7.7 7.7 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a7.7 7.7 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a7.7 7.7 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a7.7 7.7 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" transform="translate(-1 -1)"/></svg> }] : []),
    { id: "help", label: "Help", section: "help", isActive: staffSection === "help", icon: () => <span className="text-base font-black leading-none">?</span> },
  ];

  const moreItems = [
    { label: "Booklet", href: "/guide", icon: "▤", detail: `₹${getGuidePrice()}` },
    { label: "Reviews", href: "/reviews", icon: "☆" },
    { label: "Wallet", href: "/wallet", icon: "₹" },
    { label: "My Report", href: "/report", icon: "▥" },
    { label: "Career Guide", href: "/guide", icon: "➜" },
  ];
  const guideCategories = guideCategoriesForClass(accountClassGrade);
  const aiCategories = ["Science", "Commerce", "Arts", "Diploma"];

  function chooseGuideCategory(category: string) {
    setSelectedGuideCategory(category);
    setCategoryMenu(null);
    if (pathname?.startsWith("/guide")) {
      window.dispatchEvent(new CustomEvent("brainorax:select-guide-category", { detail: { name: category } }));
      return;
    }
    window.sessionStorage.setItem("brainorax-guide-category", category);
    router.push("/guide");
  }

  function chooseAiCategory(category: string) {
    setCategoryMenu(null);
    const id = category.toLowerCase();
    const queryLanguage = new URLSearchParams(window.location.search).get("lang");
    const currentLang = queryLanguage === "hi" || (!queryLanguage && window.localStorage.getItem("brainorax-ai-career-guide-language") === "hi") ? "hi" : "en";
    router.push(`/ai-career-guidebook?category=${id}&lang=${currentLang}`);
  }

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
      {accountRole === "student" && categoryMenu ? (
        <div id="mobile-category-menu" className="absolute bottom-[calc(100%+0.65rem)] right-2 left-2 mx-auto max-w-md rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/95">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">{categoryMenu === "guide" ? "Career Guidebook" : "AI Career Guidebook"} · choose a category</p>
            <button type="button" aria-label="Close categories" onClick={() => setCategoryMenu(null)} className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">×</button>
          </div>
          <div className="grid grid-cols-2 gap-2" aria-label={`${categoryMenu === "guide" ? "Career" : "AI career"} guide categories`}>
            {(categoryMenu === "guide" ? guideCategories : aiCategories).map((category) => (
              <button key={category} type="button" onClick={() => categoryMenu === "guide" ? chooseGuideCategory(category) : chooseAiCategory(category)} className={`min-h-11 min-w-0 rounded-xl border px-2 py-2 text-center text-[11px] font-semibold leading-tight transition ${selectedGuideCategory === category ? "border-indigo-400 bg-indigo-50 text-indigo-800 dark:border-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-100" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"}`}>
                {category}
              </button>
            ))}
          </div>
        </div>
      ) : accountRole === "student" && moreOpen ? (
        <div id="mobile-more-menu" className="absolute bottom-[calc(100%+0.65rem)] right-2 left-2 mx-auto grid max-h-[70dvh] max-w-md grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/95">
          {moreItems.map((item) => {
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
      <div className={`grid ${staffRole ? accountRole === "school" ? "grid-cols-5" : "grid-cols-4" : accountRole === "student" && accountSchoolStudent ? "grid-cols-6" : "grid-cols-5"} items-center justify-around w-full max-w-md mx-auto`}>
        {visibleTabs.map((tab) => {
          const active = tab.isActive;
          if (accountRole === "student" && (tab.id === "guide" || tab.id === "ai-guide")) {
            const menu = tab.id === "guide" ? "guide" : "ai";
            const expanded = categoryMenu === menu;
            return <button key={tab.id} type="button" aria-label={tab.label} aria-expanded={expanded} aria-controls={expanded ? "mobile-category-menu" : undefined} onClick={() => setCategoryMenu((current) => current === menu ? null : menu)} className={`group relative flex min-w-0 flex-col items-center justify-center rounded-xl px-0 py-1 transition-all select-none ${active || expanded ? "font-extrabold text-indigo-600 dark:text-cyan-400" : "font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400"}`}>
              <span className={`p-1.5 rounded-xl transition-all ${active || expanded ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-cyan-950/70 dark:text-cyan-300" : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"}`}>{tab.icon(active)}</span>
              <span className="mt-0.5 max-w-full break-words text-center text-[8px] font-bold leading-[10px]">{tab.label}</span>
              {active || expanded ? <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400" aria-hidden="true" /> : null}
            </button>;
          }
          if (tab.id === "more") {
            return (
              <button key={tab.id} type="button" aria-label="More navigation" aria-expanded={moreOpen} aria-controls={moreOpen ? "mobile-more-menu" : undefined} onClick={() => setMoreOpen((open) => !open)} className={`group relative flex flex-col items-center justify-center py-1 transition-all rounded-xl select-none ${active || moreOpen ? "text-indigo-600 dark:text-cyan-400 font-extrabold" : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 font-medium"}`}>
                <span className={`p-1.5 rounded-xl transition-all ${active || moreOpen ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-cyan-950/70 dark:text-cyan-300" : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"}`}>{tab.icon(active)}</span>
                <span className="mt-0.5 text-[10px] font-bold leading-none">More</span>
                {active || moreOpen ? <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400" aria-hidden="true" /> : null}
              </button>
            );
          }
          if (staffRole && tab.section) {
            return <button key={tab.id} type="button" aria-label={tab.label} aria-current={active ? "page" : undefined} onClick={() => { setStaffSection(tab.section!); window.dispatchEvent(new CustomEvent("school-dashboard-section-change", { detail: tab.section })); }} className={`group relative flex min-w-0 flex-col items-center justify-center rounded-xl py-1 transition-all select-none ${active ? "font-extrabold text-indigo-600 dark:text-cyan-400" : "font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400"}`}>
              <span className={`p-1.5 rounded-xl transition-all ${active ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-cyan-950/70 dark:text-cyan-300" : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"}`}>{tab.icon(active)}</span>
              <span className="mt-0.5 max-w-full text-center text-[8px] font-bold leading-[10px]">{tab.label}</span>
              {active ? <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400" aria-hidden="true" /> : null}
            </button>;
          }
          if (accountRole === "student") {
            return (
              <Link key={tab.id} href={tab.href!} aria-label={tab.label} aria-current={active ? "page" : undefined} className={`group relative flex min-w-0 flex-col items-center justify-center rounded-xl px-0 py-1 transition-all select-none ${active ? "font-extrabold text-indigo-600 dark:text-cyan-400" : "font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400"}`}>
                <span className={`p-1.5 rounded-xl transition-all ${active ? "bg-indigo-50 text-indigo-700 shadow-sm dark:bg-cyan-950/70 dark:text-cyan-300" : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"}`}>{tab.icon(active)}</span>
                <span className="mt-0.5 max-w-full break-words text-center text-[8px] font-bold leading-[10px]">{tab.label}</span>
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
