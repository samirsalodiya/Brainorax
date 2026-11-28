"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "./logo";
import { api } from "@/lib/auth-client";
import { ThemeToggle } from "./theme";
import { SchoolStudentAccess } from "@/components/school-student-access";

type AccountNotification = { id: string; kind: "support" | "school_support" | "weekly_challenge" | "habit_reminder"; ticket_code: string; subject: string; status: string; response: string; href: string; updated_at: string; user_read_at: string | null };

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
  const [schoolDashboardSection, setSchoolDashboardSection] = useState("overview");
  const [supportNotifications, setSupportNotifications] = useState<AccountNotification[]>([]);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationButtonRef = useRef<HTMLButtonElement>(null);
  const notificationPanelRef = useRef<HTMLDivElement>(null);
  const [notificationPosition, setNotificationPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const [habitRemindersEnabled, setHabitRemindersEnabled] = useState(true);
  const [reminderPreferenceBusy, setReminderPreferenceBusy] = useState(false);
  const [institutionBrand, setInstitutionBrand] = useState<{ name: string; logoUrl: string | null; slug?: string | null; customDomain?: string | null; schoolStudent?: boolean; showSchoolLogo?: boolean; whiteLabelEnabled?: boolean; demoOnly?: boolean; demoActive?: boolean; freeMode?: boolean; phone?: string | null; email?: string | null } | null>(null);
  const [institutionBrandLoaded, setInstitutionBrandLoaded] = useState(false);
  const [studentAccessState, setStudentAccessState] = useState<{ required: boolean; paid?: boolean; assessmentComplete?: boolean } | null>(null);

  useEffect(() => {
    if (!path?.startsWith("/school/dashboard")) return;
    const requestedSection = new URLSearchParams(window.location.search).get("section");
    setSchoolDashboardSection(requestedSection || "overview");
  }, [path]);

  const loadSupportNotifications = useCallback(async () => {
    try {
      const result = await api<{ notifications: AccountNotification[]; unreadCount: number; habitRemindersEnabled?: boolean }>("/api/account/support-notifications");
      setSupportNotifications(result.notifications || []);
      setUnreadSupportCount(result.unreadCount || 0);
      setHabitRemindersEnabled(result.habitRemindersEnabled !== false);
    } catch {}
  }, []);

  useEffect(() => {
    if (!name || !["school", "teacher", "student"].includes(role || "")) return;
    void loadSupportNotifications();
    const timer = window.setInterval(() => void loadSupportNotifications(), 45_000);
    return () => window.clearInterval(timer);
  }, [name, role, loadSupportNotifications]);

  useEffect(() => {
    if (!notificationsOpen) return;
    const placePanel = () => {
      const bounds = notificationButtonRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const width = Math.min(352, window.innerWidth - 24);
      const panelHeight = Math.min(window.innerHeight * .8, 608);
      const maxTop = Math.max(12, window.innerHeight - panelHeight - 12);
      setNotificationPosition({ top: Math.min(bounds.bottom + 8, maxTop), left: Math.max(12, Math.min(bounds.right - width, window.innerWidth - width - 12)), width });
    };
    placePanel();
    window.addEventListener("resize", placePanel);
    window.addEventListener("scroll", placePanel, true);
    return () => { window.removeEventListener("resize", placePanel); window.removeEventListener("scroll", placePanel, true); };
  }, [notificationsOpen]);

  useEffect(() => {
    if (!notificationsOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!notificationPanelRef.current?.contains(target) && !notificationButtonRef.current?.contains(target)) setNotificationsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setNotificationsOpen(false); };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [notificationsOpen]);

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

  async function toggleNotifications() {
    const opening = !notificationsOpen;
    setNotificationsOpen(opening);
    if (opening && unreadSupportCount) {
      setUnreadSupportCount(0);
      try { await api("/api/account/support-notifications", { method: "POST" }); }
      catch { void loadSupportNotifications(); }
    }
  }

  async function setHabitReminderPreference(enabled: boolean) {
    setReminderPreferenceBusy(true);
    try {
      const result = await api<{ preferences: { dashboard_reminders: boolean } }>("/api/account/tools", { method: "POST", body: JSON.stringify({ action: "preferences", dashboard_reminders: enabled }) });
      setHabitRemindersEnabled(result.preferences.dashboard_reminders);
    } catch {
      void loadSupportNotifications();
    } finally {
      setReminderPreferenceBusy(false);
    }
  }

  const institutionHabitHref = institutionBrand?.slug ? "/school/habits" : "/dashboard/habits";
  const institutionChallengeHref = institutionBrand?.slug ? "/school/weekly-challenge" : "/weekly-challenge";
  const institutionStudent = role === "student" && Boolean(schoolMember || institutionBrand?.schoolStudent);
  const hideResultLinks = institutionStudent && !studentAccessState?.assessmentComplete;
  const limitedPreviewMenu = institutionStudent && Boolean(studentAccessState?.required && !studentAccessState.paid);
  const institutionWorkspacePage = (role === "school" || role === "teacher") && (path === "/school/habits" || path === "/school/weekly-challenge");
  const institutionWorkspaceLinks = [
    { href: "/school/dashboard", label: "School Dashboard", icon: "▦", detail: "Workspace overview" },
    { href: "/school/dashboard?section=members", label: "Students & teachers", icon: "♙", detail: "Manage linked accounts" },
    { href: "/school/dashboard?section=results", label: "Assessment results", icon: "▤", detail: "Progress and guidance" },
    ...(role === "school" ? [{ href: "/school/dashboard?section=school-settings", label: "School profile & payments", icon: "⚙", detail: "Branding and access" }] : []),
    { href: "/school/habits", label: "Habit Tracker", icon: "✓", detail: "Personal daily check-in" },
    { href: "/school/weekly-challenge", label: "Weekly Challenge", icon: "✦", detail: "LIFE365 daily practice" },
  ];
  const isWorkspaceLinkActive = (href: string) => {
    const [hrefPath, query] = href.split("?");
    if (path !== hrefPath) return false;
    if (hrefPath !== "/school/dashboard") return true;
    return (new URLSearchParams(query || "").get("section") || "overview") === schoolDashboardSection;
  };
  const waitingForInstitutionBrand = Boolean(name && ["school", "teacher", "student"].includes(role || "") && !institutionBrandLoaded);
  const whiteLabeledInstitution = Boolean(institutionBrand?.name && institutionBrand.name !== "Brainorax" && role === "student");
  const studentLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/assessment", label: "Assessment" },
    { href: "/report", label: "My Report" },
    { href: "/guide", label: "Career Guidebook" },
    { href: institutionHabitHref, label: "Habit Tracker" },
    { href: institutionChallengeHref, label: "Weekly Challenge" },
    { href: "/wallet", label: "Wallet" },
    { href: "/help", label: "Help" },
  ].filter((link) => {
    if (((schoolMember || institutionBrand?.schoolStudent || waitingForInstitutionBrand) && link.href === "/wallet")) return false;
    if (hideResultLinks && (link.href === "/report" || link.href === "/guide")) return false;
    if (limitedPreviewMenu && !["/dashboard", "/assessment", institutionHabitHref, institutionChallengeHref, "/help"].includes(link.href)) return false;
    return true;
  });

  const studentIcons: Record<string, string> = {
    Dashboard: "⌂",
    "Habit Tracker": "✓",
    "Weekly Challenge": "✦",
    Assessment: "▤",
    "My Report": "▥",
    "Career Guidebook": "➜",
    Wallet: "₹",
    Help: "?",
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
            {name && ["school", "teacher", "student"].includes(role || "") ? <div className="relative">
              <button ref={notificationButtonRef} type="button" onClick={() => void toggleNotifications()} aria-label={`Support notifications${unreadSupportCount ? `, ${unreadSupportCount} unread` : ""}`} aria-expanded={notificationsOpen} className="relative flex h-9 w-9 items-center justify-center rounded-full border border-indigo-200 bg-white/70 text-slate-700 shadow-sm hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
                {unreadSupportCount > 0 ? <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-rose-600 px-1 text-center text-[10px] font-black leading-4 text-white">{unreadSupportCount > 9 ? "9+" : unreadSupportCount}</span> : null}
              </button>
              {notificationsOpen && notificationPosition ? createPortal(<div ref={notificationPanelRef} style={{ top: notificationPosition.top, left: notificationPosition.left, width: notificationPosition.width, maxHeight: "min(80dvh, 38rem)" }} className="fixed z-[100] flex flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800"><strong className="text-sm text-slate-900 dark:text-white">Notifications</strong><div className="flex items-center gap-3"><button type="button" onClick={() => void loadSupportNotifications()} className="text-xs font-bold text-indigo-600 dark:text-cyan-300">Refresh</button><button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications" className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">×</button></div></div>
                <label className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200"><span>Daily Habit Tracker reminder<small className="mt-1 block font-normal text-slate-500 dark:text-slate-400">One in-app reminder after 24 hours if today is still unchecked.</small></span><input type="checkbox" checked={habitRemindersEnabled} disabled={reminderPreferenceBusy} onChange={(event) => void setHabitReminderPreference(event.target.checked)} className="h-4 w-4 accent-indigo-600" /></label>
                <div className="min-h-0 flex-1 overflow-y-auto p-2">
                  {supportNotifications.length ? supportNotifications.map((item) => <Link key={`${item.kind}-${item.id}`} href={item.href || "/dashboard#support"} onClick={() => { setNotificationsOpen(false); if (item.kind === "support") window.dispatchEvent(new Event("brainorax:support-refresh")); }} className="block rounded-xl p-3 hover:bg-indigo-50 dark:hover:bg-slate-800"><div className="flex items-center justify-between gap-2"><strong className="text-xs text-slate-900 dark:text-white">{item.kind === "weekly_challenge" ? "🧠 " : item.kind === "habit_reminder" ? "✓ " : `${item.ticket_code} · `}{item.subject}</strong><span className="text-[10px] capitalize text-indigo-600 dark:text-cyan-300">{item.status.replaceAll("_", " ")}</span></div><p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{item.response}</p><time className="mt-1 block text-[10px] text-slate-400">{new Date(item.updated_at).toLocaleString()}</time></Link>) : <p className="p-4 text-xs text-slate-500">No new notifications.</p>}
                </div>
                <Link href={role === "school" ? "/school/dashboard" : "/dashboard#support"} onClick={() => { setNotificationsOpen(false); if (role !== "school") window.dispatchEvent(new Event("brainorax:support-refresh")); }} className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-bold text-indigo-600 dark:border-slate-800 dark:text-cyan-300">{role === "school" ? "Open school workspace" : "View support tickets"}</Link>
              </div>, document.body) : null}
            </div> : null}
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
      {(role === "student" || role === "teacher" || role === "school") && institutionBrand?.freeMode ? <aside role="status" className="mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-6xl rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"><p className="font-bold">⚠️ This demo account has expired.</p><p className="mt-1 text-xs leading-5">Contact your administrator to purchase a full plan. If you have already paid your administrator and your account is still not activated, please email Brainorax support at <a href="mailto:support@brainorax.com" className="underline font-bold">support@brainorax.com</a>.{institutionBrand.phone ? ` School contact: ${institutionBrand.phone}.` : ""}</p>{role === "student" ? <div className="mt-2 flex gap-2 text-xs font-bold"><Link href="/school/habits" className="underline">Habit Tracker</Link><Link href="/school/weekly-challenge" className="underline">Weekly Challenge</Link></div> : null}</aside> : null}
      <main className={fullHeight ? `flex min-h-0 w-full flex-1 flex-col overflow-hidden ${institutionWorkspacePage ? "pb-16 md:pb-0" : ""}` : `mx-auto w-full min-w-0 max-w-6xl px-3 py-3 sm:px-4 sm:py-6 md:py-8 ${role === "student" || institutionWorkspacePage ? "flex-1" : ""} ${institutionWorkspacePage ? "pb-20" : ""}`}>{children}</main>
      </div>
      {role === "student" ? <SchoolStudentAccess schoolMember={schoolMember ?? (institutionBrandLoaded ? Boolean(institutionBrand?.schoolStudent) : true)} onAccessChange={setStudentAccessState} /> : null}
      {institutionWorkspacePage ? <nav aria-label="School dashboard shortcuts" className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-100 bg-white/95 px-3 py-2 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-6 gap-1">{institutionWorkspaceLinks.map((link) => {
          const active = isWorkspaceLinkActive(link.href);
          return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-0.5 text-center ${active ? "bg-indigo-50 text-indigo-700 dark:bg-cyan-950/50 dark:text-cyan-300" : "text-slate-600 dark:text-slate-300"}`}><span className="text-base font-black" aria-hidden="true">{link.icon}</span><span className="line-clamp-2 text-[8px] font-bold leading-tight">{link.label}</span></Link>;
        })}</div>
      </nav> : null}
    </div>
  );
}
