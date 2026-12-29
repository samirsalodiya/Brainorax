"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/auth-client";
import { ThemeToggle } from "./theme";
import { SchoolStudentAccess } from "@/components/school-student-access";


export function AppShell({
  children,
  name,
  role,
  schoolName,
  classGrade,
  schoolMember,
  fullHeight = false,
  guideNavigation,
  aiGuideNavigation,
}: {
  children: React.ReactNode;
  name?: string;
  role?: string;
  schoolName?: string;
  classGrade?: string | null;
  schoolMember?: boolean;
  fullHeight?: boolean;
  guideNavigation?: (variant: "sidebar" | "mobile") => React.ReactNode;
  aiGuideNavigation?: (variant: "sidebar" | "mobile") => React.ReactNode;
}) {
  const router = useRouter();
  const path = usePathname();
  const [institutionBrand, setInstitutionBrand] = useState<{ name: string; schoolName?: string; logoUrl: string | null; slug?: string | null; customDomain?: string | null; schoolStudent?: boolean; showSchoolLogo?: boolean; whiteLabelEnabled?: boolean; demoOnly?: boolean; demoActive?: boolean; freeMode?: boolean; classGrade?: string | null; classSection?: string | null; assignedTeacherName?: string | null; phone?: string | null; email?: string | null } | null>(null);
  const [institutionBrandLoaded, setInstitutionBrandLoaded] = useState(false);
  const [assessmentComplete, setAssessmentComplete] = useState<boolean | null>(null);
  const [assessmentGateOpen, setAssessmentGateOpen] = useState(false);
  const [assessmentGateError, setAssessmentGateError] = useState("");
  const assessmentCompleteRef = useRef<boolean | null>(null);
  const assessmentCheckRef = useRef<Promise<boolean> | null>(null);


  const refreshInstitutionBrand = useCallback(async () => {
    if (!name || !["school", "teacher", "student"].includes(role || "")) {
      setInstitutionBrandLoaded(true);
      return;
    }
    setInstitutionBrandLoaded(false);
    try {
      const result = await api<{ institution: { name: string; schoolName?: string; logoUrl: string | null; slug?: string | null; customDomain?: string | null; schoolStudent?: boolean; showSchoolLogo?: boolean; whiteLabelEnabled?: boolean; demoOnly?: boolean; demoActive?: boolean; freeMode?: boolean; classGrade?: string | null; classSection?: string | null; assignedTeacherName?: string | null; phone?: string | null; email?: string | null } | null }>("/api/account/institution", { cache: "no-store" });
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


  const waitingForInstitutionBrand = Boolean(name && ["school", "teacher", "student"].includes(role || "") && !institutionBrandLoaded);
  const institutionWorkspaceTitle = role === "teacher" ? "Teacher workspace" : role === "student" && institutionBrand?.schoolStudent ? "Student workspace" : null;
  const workspaceSchoolName = institutionBrand?.schoolName || schoolName || (institutionBrand?.name && institutionBrand.name !== "Brainorax" ? institutionBrand.name : null);
  const institutionClassDetails = [institutionBrand?.classGrade || classGrade, institutionBrand?.classSection].filter(Boolean).join(" · ");
  const institutionMember = role === "school" || role === "teacher" || role === "student";
  const studentLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/assessment", label: "Assessment" },
    { href: "/report", label: "My Report" },
    { href: "/guide", label: "Career Guidebook" },
    // schoolMember comes from the dashboard's first account snapshot, so the
    // item appears immediately instead of waiting for the branding request.
    ...(schoolMember || institutionBrand?.schoolStudent ? [{ href: "/ai-career-guidebook", label: "AI Career Guidebook" }] : []),
    { href: "/wallet", label: "Wallet" },
  ].filter((link) => !((schoolMember || institutionBrand?.schoolStudent || waitingForInstitutionBrand) && link.href === "/wallet"));
  const isAssessmentGatedStudentRoute = role === "student" && (path === "/guide" || path === "/ai-career-guidebook");

  const ensureAssessmentComplete = useCallback(() => {
    if (assessmentCompleteRef.current !== null) return Promise.resolve(assessmentCompleteRef.current);
    if (assessmentCheckRef.current) return assessmentCheckRef.current;
    const request = api<{ hasCompletedAssessment?: boolean }>("/api/me?view=dashboard", { cache: "no-store" })
      .then(({ hasCompletedAssessment }) => {
        const completed = Boolean(hasCompletedAssessment);
        assessmentCompleteRef.current = completed;
        setAssessmentComplete(completed);
        setAssessmentGateError("");
        return completed;
      })
      .catch((error: unknown) => {
        setAssessmentGateError(error instanceof Error ? error.message : "Could not verify assessment completion.");
        throw error;
      })
      .finally(() => { assessmentCheckRef.current = null; });
    assessmentCheckRef.current = request;
    return request;
  }, []);

  useEffect(() => {
    if (!isAssessmentGatedStudentRoute) return;
    let active = true;
    ensureAssessmentComplete()
      .then((completed) => { if (active && !completed) setAssessmentGateOpen(true); })
      .catch(() => { if (active) setAssessmentGateOpen(true); });
    return () => { active = false; };
  }, [ensureAssessmentComplete, isAssessmentGatedStudentRoute]);

  async function openGuideWhenAssessmentComplete(href: string, event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    try {
      const completed = await ensureAssessmentComplete();
      if (completed) {
        setAssessmentGateOpen(false);
        router.push(href);
      } else {
        setAssessmentGateError("");
        setAssessmentGateOpen(true);
      }
    } catch {
      setAssessmentGateOpen(true);
    }
  }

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
    <div className={`${fullHeight ? role === "student" ? "h-[calc(100dvh-4rem)] min-h-0 overflow-hidden md:h-[100dvh]" : "h-[100dvh] min-h-0 overflow-hidden" : "min-h-screen"} aptora-grid ${institutionBrand?.demoOnly ? "trial-full-access" : ""} ${role === "student" ? "md:flex" : ""}`}>
      {role === "student" ? (
        <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-indigo-100/70 md:bg-white/75 md:p-4 md:backdrop-blur-xl dark:md:border-slate-800 dark:md:bg-slate-950/75">
          <div className="rounded-2xl border border-indigo-100 bg-white/80 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Student Portal</p>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Your learning space and progress</p>
          </div>
          <p className="mb-2 mt-6 px-2 text-[10px] font-black uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">Learning menu</p>
          <nav aria-label="Student dashboard" className="min-h-0 flex-1 space-y-2 overflow-y-auto">
            {studentLinks.map((link) => {
              const isAiGuide = link.href === "/ai-career-guidebook";
              const active = path === link.href || (link.href !== "/dashboard" && path.startsWith(`${link.href}/`));
              const expanded = isAiGuide && active;
              return (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    onClick={link.href === "/guide" || isAiGuide ? (event) => { void openGuideWhenAssessmentComplete(link.href, event); } : undefined}
                    aria-expanded={isAiGuide ? expanded : undefined}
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
                  {isAiGuide && expanded && aiGuideNavigation ? <div className="ml-4 mt-1 border-l border-indigo-200 pl-2 dark:border-slate-700">{aiGuideNavigation("sidebar")}</div> : null}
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
      <div className={`min-w-0 flex-1 ${fullHeight ? "flex min-h-0 flex-col overflow-hidden" : ""}`}>
      <nav translate="no" className="notranslate sticky top-0 z-40 glass border-b border-indigo-100/60 dark:border-indigo-900/50">
        <div className={`mx-auto max-w-6xl px-3 py-2 sm:flex sm:items-center sm:justify-between sm:px-4 sm:py-3 ${institutionMember ? "grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] items-center gap-x-2 gap-y-0.5" : "flex items-center justify-between"}`}>
          <div className={`flex min-w-0 items-center gap-2 text-xs sm:gap-3 ${institutionMember ? "col-start-1 row-span-2 flex-wrap whitespace-normal" : "flex-1 overflow-hidden whitespace-nowrap"} sm:flex-1 sm:flex-nowrap sm:overflow-hidden sm:whitespace-nowrap`}>
            {institutionBrand?.demoOnly ? <Link href={role === "school" || role === "teacher" ? "/school/dashboard" : "/dashboard"} aria-label="Brainorax" className="flex h-10 w-10 shrink-0 items-center justify-center"><img src="/brainorax-network-icon.webp" alt="Brainorax logo" className="h-10 w-10 object-contain" /></Link> : institutionBrand?.showSchoolLogo && institutionBrand.logoUrl ? (
              <Link href={role === "student" ? "/dashboard" : "/school/dashboard"} aria-label={institutionBrand.schoolName || institutionBrand.name} className="flex h-10 w-10 shrink-0 items-center justify-center">
                <img src={institutionBrand.logoUrl} alt={`${institutionBrand.schoolName || institutionBrand.name} logo`} title={institutionBrand.schoolName || institutionBrand.name} className="h-10 w-10 object-contain" />
              </Link>
            ) : waitingForInstitutionBrand ? <span aria-label="Loading institution branding" className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" /> : null}
            {institutionMember && workspaceSchoolName ? <span title={workspaceSchoolName} className="min-w-0 max-w-[calc(100vw-5.5rem)] break-words text-[30px] font-extrabold leading-tight text-slate-800 dark:text-slate-100 sm:max-w-[32vw] sm:truncate sm:text-[40px] sm:leading-none">{workspaceSchoolName}</span> : null}
            {institutionWorkspaceTitle ? <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-indigo-600 dark:text-cyan-300 sm:text-xs">{institutionWorkspaceTitle}</span> : null}
            {institutionWorkspaceTitle && name ? <span title={`${name}${institutionClassDetails ? ` · ${institutionClassDetails}` : ""}${role === "student" && institutionBrand?.assignedTeacherName ? ` · Teacher: ${institutionBrand.assignedTeacherName}` : ""}`} className={`min-w-0 truncate text-slate-600 dark:text-slate-300 ${institutionMember ? "w-full text-[10px] leading-4 sm:w-auto sm:text-xs" : ""}`}>{name}{institutionClassDetails ? ` · ${institutionClassDetails}` : ""}{role === "student" && institutionBrand?.assignedTeacherName ? ` · Teacher: ${institutionBrand.assignedTeacherName}` : ""}</span> : null}
          </div>

          <div className={`flex items-center gap-1.5 sm:gap-2.5 ${institutionMember ? "col-start-2 row-start-2 self-center sm:col-auto sm:row-auto sm:self-auto" : ""}`}>
            <ThemeToggle />
            <button
              onClick={logout}
              className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {!institutionMember ? <span translate="no" className="hidden sm:inline notranslate">{name ? `${name.split(" ")[0]} · ` : ""}</span> : null}
              Logout
            </button>
          </div>
        </div>
        {institutionMember && institutionBrand?.demoOnly ? <div role="status" aria-live="polite" className="mx-auto flex max-w-6xl justify-center px-3 pb-2 text-center sm:px-4"><span className="rounded-full border border-amber-300 bg-amber-50 px-4 py-1 text-[30px] font-black leading-tight text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">This is Demo Account</span></div> : null}
      </nav>
      {(role === "student" || role === "teacher" || role === "school") && institutionBrand?.freeMode ? <aside role="status" className="mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-6xl rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"><p className="font-bold">⚠️ This demo account has expired.</p><p className="mt-1 text-xs leading-5">Contact your administrator to purchase a full plan. If you have already paid your administrator and your account is still not activated, please email Brainorax support at <a href="mailto:support@brainorax.com" className="underline font-bold">support@brainorax.com</a>.{institutionBrand.phone ? ` School contact: ${institutionBrand.phone}.` : ""}</p></aside> : null}
      <main className={fullHeight ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden" : `mx-auto w-full min-w-0 max-w-6xl px-3 py-3 sm:px-4 sm:py-6 md:py-8 ${role === "student" ? "flex-1" : ""} ${role === "school" || role === "teacher" ? "pb-24 md:pb-8" : ""}`}>
        {isAssessmentGatedStudentRoute && assessmentComplete !== true ? (
          <section className="mx-auto mt-8 w-full max-w-2xl rounded-3xl border border-amber-300 bg-white p-6 shadow-xl dark:border-amber-800 dark:bg-slate-950 sm:p-8" aria-live="polite">
            <p className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">Assessment required</p>
            <h1 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{assessmentComplete === false ? "First complete your assessment" : "Checking assessment status…"}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{assessmentComplete === false ? "Complete your assessment first to unlock Career Guidebook and AI Career Guidebook." : assessmentGateError || "Please wait while we check your assessment."}</p>
            <Link href="/assessment" className="btn-primary mt-5 inline-flex px-5 py-3 text-sm font-extrabold">Start / continue assessment →</Link>
          </section>
        ) : children}
      </main>
      </div>
      {assessmentGateOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4" onClick={() => setAssessmentGateOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="assessment-gate-title" className="w-full max-w-md rounded-3xl border border-indigo-100 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900" onClick={(event) => event.stopPropagation()}>
            <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Career guide access</p>
            <h2 id="assessment-gate-title" className="mt-2 text-xl font-black text-slate-900 dark:text-white">{assessmentGateError ? "We couldn’t verify your assessment" : "First complete your assessment"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{assessmentGateError || "Complete your assessment first. Career Guidebook and AI Career Guidebook will unlock when your test is complete."}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/assessment" onClick={() => setAssessmentGateOpen(false)} className="btn-primary px-5 py-3 text-sm font-extrabold">Start / continue assessment →</Link>
              <button type="button" onClick={() => setAssessmentGateOpen(false)} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Close</button>
            </div>
          </section>
        </div>
      ) : null}
      {/* A completed report is already protected by the authenticated report API. Do not
          let the separate receipt-code gate cover saved results on this route. */}
      {role === "student" && path !== "/report" ? <SchoolStudentAccess schoolMember={schoolMember ?? (institutionBrandLoaded ? Boolean(institutionBrand?.schoolStudent) : true)} /> : null}
    </div>
  );
}
