"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Logo } from "./logo";
import { api } from "@/lib/auth-client";
import { ThemeToggle } from "./theme";
import { SchoolStudentAccess } from "@/components/school-student-access";


export function AppShell({
  children,
  name,
  role,
  schoolMember,
  fullHeight = false,
  guideNavigation,
}: {
  children: React.ReactNode;
  name?: string;
  role?: string;
  schoolMember?: boolean;
  fullHeight?: boolean;
  guideNavigation?: (variant: "sidebar" | "mobile") => React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const [institutionBrand, setInstitutionBrand] = useState<{ name: string; logoUrl: string | null; slug?: string | null; customDomain?: string | null; schoolStudent?: boolean; showSchoolLogo?: boolean; whiteLabelEnabled?: boolean; demoOnly?: boolean; demoActive?: boolean; freeMode?: boolean; phone?: string | null; email?: string | null } | null>(null);
  const [institutionBrandLoaded, setInstitutionBrandLoaded] = useState(false);


  const refreshInstitutionBrand = useCallback(async () => {
    if (!name || !["school", "teacher", "student"].includes(role || "")) {
      setInstitutionBrandLoaded(true);
      return;
    }
    setInstitutionBrandLoaded(false);
    try {
      const result = await api<{ institution: { name: string; logoUrl: string | null; slug?: string | null; customDomain?: string | null; schoolStudent?: boolean; showSchoolLogo?: boolean; whiteLabelEnabled?: boolean; demoOnly?: boolean; demoActive?: boolean; freeMode?: boolean; phone?: string | null; email?: string | null } | null }>("/api/account/institution", { cache: "no-store" });
      setInstitutionBrand(result.institution);
      document.body.classList.toggle("trial-full-access", Boolean(result.institution?.demoOnly));
    } catch {
      setInstitutionBrand(null);
      document.body.classList.remove("trial-full-access");
    } finally {
      setInstitutionBrandLoaded(true);
    }
  }, [name, role]);

  useEffect(() => {
    void refreshInstitutionBrand();
    const handleInstitutionBrandUpdate = () => { void refreshInstitutionBrand(); };
    window.addEventListener("institution-branding-updated", handleInstitutionBrandUpdate);
    return () => {
      window.removeEventListener("institution-branding-updated", handleInstitutionBrandUpdate);
      document.body.classList.remove("trial-full-access");
    };
  }, [refreshInstitutionBrand]);


  const institutionWorkspacePage = (role === "school" || role === "teacher") && (path === "/school/habits" || path === "/school/weekly-challenge");
  const institutionWorkspaceLinks = [
    { href: "/school/dashboard", label: "School Dashboard", icon: "▦", detail: "Workspace overview" },
    { href: "/school/dashboard?section=members", label: "Students & teachers", icon: "♙", detail: "Manage linked accounts" },
    { href: "/school/dashboard?section=results", label: "Assessment results", icon: "▤", detail: "Progress and guidance" },
    ...(role === "school" ? [{ href: "/school/dashboard?section=school-settings", label: "School profile & payments", icon: "⚙", detail: "Branding and access" }] : []),
  ];
  const isWorkspaceLinkActive = (href: string) => {
    const [hrefPath, query] = href.split("?");
    if (path !== hrefPath) return false;
    if (hrefPath !== "/school/dashboard") return true;
    const currentSection = typeof window !== "undefined" ? (new URLSearchParams(window.location.search).get("section") || "overview") : "overview";
    return (new URLSearchParams(query || "").get("section") || "overview") === currentSection;
  };
  const waitingForInstitutionBrand = Boolean(name && ["school", "teacher", "student"].includes(role || "") && !institutionBrandLoaded);
  const whiteLabeledInstitution = Boolean(institutionBrand?.name && institutionBrand.name !== "Brainorax" && role === "student");
  const studentLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/assessment", label: "Assessment" },
    { href: "/report", label: "My Report" },
    { href: "/guide", label: "Career Guidebook" },
    { href: "/wallet", label: "Wallet" },
  ].filter((link) => !((schoolMember || institutionBrand?.schoolStudent || waitingForInstitutionBrand) && link.href === "/wallet"));

  const studentIcons: Record<string, string> = {
    Dashboard: "⌂",
    Assessment: "▤",
    "My Report": "▥",
    "Career Guidebook": "➜",
    Wallet: "₹",
  };

  async function logout() {
    const needsSchoolLogin = schoolMember ?? (role === "teacher" || Boolean(institutionBrand));
    const loginPath = needsSchoolLogin
      ? `/school/member-login${institutionBrand?.slug ? `?school=${encodeURIComponent(institutionBrand.slug)}` : ""}`
      : "/";
    await api("/api/auth/logout", { method: "POST" });
    router.replace(loginPath);
  }

  return (
    <div className={`${fullHeight ? role === "student" ? "h-[calc(100dvh-4rem)] min-h-0 overflow-hidden md:h-[100dvh]" : "h-[100dvh] min-h-0 overflow-hidden" : "min-h-screen"} aptora-grid ${institutionBrand?.demoOnly ? "trial-full-access" : ""} ${role === "student" || institutionWorkspacePage ? "md:flex" : ""}`}>
      {role === "student" ? (
        <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-indigo-100/70 md:bg-white/75 md:p-4 md:backdrop-blur-xl dark:md:border-slate-800 dark:md:bg-slate-950/75">
          <div className="rounded-2xl border border-indigo-100 bg-white/80 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Student Portal</p>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Your learning space and progress</p>
          </div>
          <p className="mb-2 mt-6 px-2 text-[10px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">Learning menu</p>
          <nav aria-label="Student dashboard" className="min-h-0 flex-1 space-y-2 overflow-y-auto">
            {studentLinks.map((link) => {
              const active = path === link.href || (link.href !== "/dashboard" && path.startsWith(`${link.href}/`));
              return (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-3 rounded-2xl border p-3 text-sm font-bold transition-all ${active
                      ? "border-indigo-300 bg-indigo-50 text-indigo-800 shadow-sm dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200"
                      : "border-slate-200/80 bg-white/65 text-slate-700 hover:border-indigo-200 hover:bg-white dark:border-slate-800 dark:bg-slate-900/55 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-900"}`}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${active ? "bg-indigo-600 text-white dark:bg-cyan-700" : "bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-cyan-300"}`} aria-hidden="true">{studentIcons[link.label] || "•"}</span>
                    <span>{link.label}</span>
                    {active ? <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600 dark:bg-cyan-300" aria-hidden="true" /> : null}
                  </Link>
                  {link.href === "/guide" && active && guideNavigation ? <div className="ml-4 mt-1 border-l border-indigo-200 pl-2 dark:border-slate-700">{guideNavigation("sidebar")}</div> : null}
                </div>
              );
            })}
            <button
              type="button"
              aria-label="Help"
              className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/65 p-3 text-left text-sm font-bold text-slate-700 transition-all hover:border-indigo-200 hover:bg-white dark:border-slate-800 dark:bg-slate-900/55 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-900"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-base text-indigo-700 dark:bg-slate-800 dark:text-cyan-300" aria-hidden="true">?</span>
              <span>Help</span>
            </button>
          </nav>
          <div className="mt-auto rounded-2xl border border-indigo-100 bg-white/60 p-3 text-[11px] leading-5 text-slate-500 dark:border-slate-800 dark:bg-slate-900/55 dark:text-slate-400">
            Keep exploring, one step at a time.
          </div>
        </aside>
      ) : null}
      {institutionWorkspacePage ? <aside className="hidden w-64 shrink-0 flex-col border-r border-indigo-100/70 bg-white/75 p-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/75 md:flex">
        <div className="rounded-2xl border border-indigo-100 bg-white/80 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">School Workspace</p>
          <p className="mt-1 truncate text-xs leading-5 text-slate-500 dark:text-slate-400">{institutionBrand?.name || "Learning space and progress"}</p>
        </div>
        <p className="mb-2 mt-6 px-2 text-[10px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">Workspace menu</p>
        <nav aria-label="School dashboard" className="space-y-2">
          {institutionWorkspaceLinks.map((link) => {
            const active = isWorkspaceLinkActive(link.href);
            return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-2xl border p-3 transition-all ${active ? "border-indigo-300 bg-indigo-50 text-indigo-800 shadow-sm dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200" : "border-slate-200/80 bg-white/65 text-slate-700 hover:border-indigo-200 hover:bg-white dark:border-slate-800 dark:bg-slate-900/55 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-900"}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${active ? "bg-indigo-600 text-white dark:bg-cyan-700" : "bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-cyan-300"}`} aria-hidden="true">{link.icon}</span>
              <span><span className="block text-sm font-bold">{link.label}</span><span className="block text-[11px] text-slate-500 dark:text-slate-400">{link.detail}</span></span>
              {active ? <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600 dark:bg-cyan-300" aria-hidden="true" /> : null}
            </Link>;
          })}
        </nav>
        <div className="mt-auto rounded-2xl border border-indigo-100 bg-white/60 p-3 text-[11px] leading-5 text-slate-500 dark:border-slate-800 dark:bg-slate-900/55 dark:text-slate-400">Keep learning, one step at a time.</div>
      </aside> : null}
      <div className={`min-w-0 flex-1 ${fullHeight ? "flex min-h-0 flex-col overflow-hidden" : ""}`}>
      <nav translate="no" className="notranslate sticky top-0 z-40 glass border-b border-indigo-100/60 dark:border-indigo-900/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-4 py-2 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {whiteLabeledInstitution ? <span title={institutionBrand?.name || undefined} className="max-w-[48vw] truncate text-sm font-extrabold text-slate-800 dark:text-slate-100 sm:max-w-72 sm:text-base">{institutionBrand?.name}</span> : <>
              {institutionBrand?.showSchoolLogo && institutionBrand.logoUrl && !["school", "teacher"].includes(role || "") ? (
                <Link href={role === "student" ? "/dashboard" : "/school/dashboard"} className="flex shrink-0 items-center rounded-xl border border-indigo-100 bg-white/80 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900/80">
                  <img src={institutionBrand.logoUrl} alt={institutionBrand.name} title={institutionBrand.name} className="h-9 max-w-24 rounded-lg object-contain sm:h-10 sm:max-w-40" />
                </Link>
              ) : waitingForInstitutionBrand ? <span aria-label="Loading institution branding" className="h-10 w-36 shrink-0 animate-pulse rounded-xl border border-slate-200/70 bg-white/30 dark:border-slate-700 dark:bg-slate-900/30" /> : <Logo size="responsive" href={role === "school" || role === "teacher" ? "/school/dashboard" : "/dashboard"} />}
              {institutionBrand?.name && institutionBrand.name !== "Brainorax" && ["school", "teacher", "student"].includes(role || "") ? <span title={institutionBrand.name} className="max-w-[24vw] truncate text-xs font-extrabold text-slate-800 dark:text-slate-100 sm:max-w-56 sm:text-sm">{institutionBrand.name}</span> : null}
            </>}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <ThemeToggle />
            <button
              onClick={logout}
              className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span translate="no" className="hidden sm:inline notranslate">{name ? `${name.split(" ")[0]} · ` : ""}</span>
              Logout
            </button>
          </div>
        </div>
      </nav>
      {(role === "student" || role === "teacher" || role === "school") && institutionBrand?.freeMode ? <aside role="status" className="mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-6xl rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"><p className="font-bold">⚠️ This demo account has expired.</p><p className="mt-1 text-xs leading-5">Contact your administrator to purchase a full plan. If you have already paid your administrator and your account is still not activated, please email Brainorax support at <a href="mailto:support@brainorax.com" className="underline font-bold">support@brainorax.com</a>.{institutionBrand.phone ? ` School contact: ${institutionBrand.phone}.` : ""}</p></aside> : null}
      <main className={fullHeight ? `flex min-h-0 w-full flex-1 flex-col overflow-hidden ${institutionWorkspacePage ? "pb-16 md:pb-0" : ""}` : `mx-auto w-full min-w-0 max-w-6xl px-3 py-3 sm:px-4 sm:py-6 md:py-8 ${role === "student" || institutionWorkspacePage ? "flex-1" : ""} ${institutionWorkspacePage ? "pb-20" : ""}`}>{children}</main>
      </div>
      {role === "student" ? <SchoolStudentAccess schoolMember={schoolMember ?? (institutionBrandLoaded ? Boolean(institutionBrand?.schoolStudent) : true)} /> : null}
      {institutionWorkspacePage ? <nav aria-label="School dashboard shortcuts" className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-100 bg-white/95 px-3 py-2 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-6 gap-1">{institutionWorkspaceLinks.map((link) => {
          const active = isWorkspaceLinkActive(link.href);
          return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-0.5 text-center ${active ? "bg-indigo-50 text-indigo-700 dark:bg-cyan-950/50 dark:text-cyan-300" : "text-slate-600 dark:text-slate-300"}`}><span className="text-base font-black" aria-hidden="true">{link.icon}</span><span className="line-clamp-2 text-[8px] font-bold leading-tight">{link.label}</span></Link>;
        })}</div>
      </nav> : null}
    </div>
  );
}
