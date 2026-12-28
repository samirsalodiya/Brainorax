"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { SchoolBillingPanel } from "@/components/school-billing-panel";
import { SchoolMasterLinkPanel } from "@/components/school-master-link-panel";
import { SchoolVideoGallery } from "@/components/school-video-gallery";
import { SchoolCustomDomain } from "@/components/school-custom-domain";
import { SchoolTeacherFeesPanel } from "@/components/school-teacher-fees-panel";
import type { SchoolStudent, User } from "@/lib/types";

type SafeSchool = { id: string; name: string; principalName: string; institutionType: string; enabledCategories: string[]; seatLimit: number | null; status: string; demoOnly?: boolean; demoExpiresAt?: string | null; planCode?: string | null; planAmount?: number | null; paymentStatus?: string | null; subscriptionEndsAt?: string | null };
type Member = { id: string; name: string; phone: string; category: string; role: "student" | "teacher"; createdAt: string; approvalStatus?: "pending" | "approved"; assessment: { top_career: string | null; completed_at?: string | null } | null };
type MemberSummary = { studentCount: number; approvedStudentCount: number; pendingApprovalCount: number; approvedStudentFeesPaise: number; offlinePaidCount: number; onlinePaidCount: number; assessmentCompletedCount: number; assessmentPendingCount: number };
type Invite = { id: string; role: "student" | "teacher"; default_category: string; payment_method?: "free" | "razorpay" | "offline"; max_uses: number; used_count: number; expires_at: string; revoked_at: string | null; created_at: string; createdByName?: string; inviteUrl?: string | null };
type InviteDomainStatus = { domain: string | null; dnsVerified: boolean; httpsReady: boolean; usingCustomDomain: boolean; studentOnlyDomain?: boolean };
type TrialResult = { id: string; studentId: string; studentName: string; category: string; completedAt: string; report: { topCareers?: { title: string; cluster?: string }[]; strengths?: string[]; summary?: string; roadmap?: string[] } | null };

type Stats = {
  school?: SafeSchool;
  students: SchoolStudent[];
  byClass: Record<string, number>;
  clusters: Record<string, number>;
};

export default function SchoolDash() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [nowMs, setNowMs] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [memberSummary, setMemberSummary] = useState<MemberSummary | null>(null);
  const [studentFeePaise, setStudentFeePaise] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  const [inviteRole, setInviteRole] = useState<"student" | "teacher">("student");
  const [maxUses, setMaxUses] = useState("1");
  const [studentSeatsRemaining, setStudentSeatsRemaining] = useState<number | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [inviteDomainStatus, setInviteDomainStatus] = useState<InviteDomainStatus | null>(null);
  const [trialResults, setTrialResults] = useState<TrialResult[]>([]);
  const [trialResultError, setTrialResultError] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberMessage, setMemberMessage] = useState("");
  const [memberError, setMemberError] = useState("");
  const [approvingStudentId, setApprovingStudentId] = useState("");
  const [copiedInviteId, setCopiedInviteId] = useState("");
  const [revokingInviteId, setRevokingInviteId] = useState("");
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const requestedSection = new URLSearchParams(window.location.search).get("section");
    if (["members", "results", "school-settings", "help"].includes(requestedSection || "")) setActiveSection(requestedSection || "overview");
  }, []);

  useEffect(() => {
    const onMobileSectionChange = (event: Event) => {
      const requestedSection = (event as CustomEvent<string>).detail;
      if (["overview", "members", "results", "school-settings", "help"].includes(requestedSection)) setActiveSection(requestedSection);
    };
    window.addEventListener("school-dashboard-section-change", onMobileSectionChange);
    return () => window.removeEventListener("school-dashboard-section-change", onMobileSectionChange);
  }, []);

  useEffect(() => {
    const availableCategories = stats?.school?.enabledCategories || [];
    setCategory((current) => availableCategories.includes(current) ? current : availableCategories[0] || "");
  }, [stats]);

  useEffect(() => {
    if (!user || (user.role !== "school" && user.role !== "teacher")) return;
    let active = true;
    const refreshMembers = () => {
      void api<{ members: Member[]; summary?: MemberSummary; studentFeePaise?: number }>("/api/school/members")
        .then((result) => { if (active) { setMembers(result.members); setMemberSummary(result.summary || null); setStudentFeePaise(result.studentFeePaise ?? null); } })
        .catch(() => undefined);
    };
    const onVisibility = () => { if (document.visibilityState === "visible") refreshMembers(); };
    const timer = window.setInterval(refreshMembers, 60_000);
    window.addEventListener("focus", refreshMembers);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshMembers);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user]);

  useEffect(() => {
    const updateNow = () => setNowMs(Date.now());
    updateNow();
    const timer = window.setInterval(updateNow, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const me = await api<{ user: User | null }>("/api/me");
      if (!alive) return;
      if (!me.user || (me.user.role !== "school" && me.user.role !== "teacher" && me.user.role !== "admin")) {
        router.push("/school");
        return;
      }
      setUser(me.user);
      const [statsResult, membersResult, invitesResult] = await Promise.allSettled([
        api<Stats>("/api/school/stats"),
        api<{ members: Member[]; summary?: MemberSummary; studentFeePaise?: number }>("/api/school/members"),
        api<{ invites: Invite[]; domainStatus?: InviteDomainStatus; studentSeatsRemaining?: number }>("/api/school/invites"),
      ]);
      if (!alive) return;
      if (statsResult.status === "rejected") {
        const cause = statsResult.reason;
        if (cause instanceof Error && cause.message.toLowerCase().includes("expired")) {
          if (me.user.role === "school") router.replace("/school/upgrade");
          else setMemberMessage("This institution access period has ended. Please contact your principal to renew the workspace.");
          return;
        }
        throw cause;
      }
      const s = statsResult.value;
      setStats(s);
      if (s.school?.demoOnly) setMaxUses("1");
      if (membersResult.status === "fulfilled") {
        setMembers(membersResult.value.members);
        setMemberSummary(membersResult.value.summary || null);
        setStudentFeePaise(membersResult.value.studentFeePaise ?? null);
      }
      if (invitesResult.status === "fulfilled") {
        setInvites(invitesResult.value.invites);
        setInviteDomainStatus(invitesResult.value.domainStatus || null);
        setStudentSeatsRemaining(invitesResult.value.studentSeatsRemaining ?? null);
      }
      if (s.school?.demoOnly) {
        try {
          const results = await api<{ reports: TrialResult[] }>("/api/school/student-reports");
          if (alive) setTrialResults(results.reports || []);
        } catch (cause) {
          if (alive) setTrialResultError(cause instanceof Error ? cause.message : "Could not load the trial results.");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [router]);

  async function createInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMemberLoading(true);
    setMemberMessage("");
    try {
      const requestedUses = inviteRole === "teacher" ? 1 : Math.max(1, Number(maxUses) || 1);
      const result = await api<{ invite: Invite; inviteUrl: string; domainStatus?: InviteDomainStatus }>("/api/school/invites", {
        method: "POST", body: JSON.stringify({ category, role: inviteRole, paymentMethod: "offline", maxUses: requestedUses }),
      });
      if (result.domainStatus) setInviteDomainStatus(result.domainStatus);
      const invite = { ...result.invite, inviteUrl: result.inviteUrl };
      setInvites((current) => [invite, ...current]);
      if (inviteRole === "student") setStudentSeatsRemaining((current) => current === null ? current : Math.max(0, current - requestedUses));
      setMemberMessage(result.domainStatus?.domain && result.domainStatus.dnsVerified && !result.domainStatus.httpsReady
        ? `Invitation created with the secure Brainorax link. ${result.domainStatus.domain} has DNS verified, but its HTTPS certificate is not ready yet.`
        : invite.role === "student"
          ? `Reusable student registration link created for ${category}, up to ${requestedUses} students. Students set a six-digit password; a school teacher must allow each account before assessment access.`
          : "Teacher invitation link created. Share it with the teacher.");
    } catch (err) {
      setMemberMessage(err instanceof Error ? err.message : "Could not create the invitation link.");
    } finally { setMemberLoading(false); }
  }

  async function copyInviteLink(invite: Invite) {
    if (!invite.inviteUrl) return;
    try {
      await navigator.clipboard.writeText(invite.inviteUrl);
      setCopiedInviteId(invite.id);
      window.setTimeout(() => setCopiedInviteId((current) => current === invite.id ? "" : current), 2000);
    } catch {
      setMemberMessage("Your browser could not copy the link. Select and copy the link text below.");
    }
  }

  async function revokeInvite(invite: Invite) {
    setMemberMessage("");
    setRevokingInviteId(invite.id);
    try {
      await api("/api/school/invites", { method: "DELETE", body: JSON.stringify({ inviteId: invite.id }) });
      setInvites((current) => current.map((item) => item.id === invite.id ? { ...item, revoked_at: new Date().toISOString() } : item));
      setMemberMessage("Unused invitation revoked. Its reserved student/demo slots are now available again.");
    } catch (cause) {
      setMemberMessage(cause instanceof Error ? cause.message : "Could not revoke this invitation.");
    } finally { setRevokingInviteId(""); }
  }

  async function allowStudent(studentId: string) {
    setMemberMessage("");
    setMemberError("");
    setApprovingStudentId(studentId);
    try {
      await api("/api/school/members", { method: "POST", body: JSON.stringify({ action: "allow", studentId }) });
      const result = await api<{ members: Member[]; summary?: MemberSummary; studentFeePaise?: number }>("/api/school/members");
      const approvedStudent = result.members.find((member) => member.id === studentId);
      if (approvedStudent?.approvalStatus !== "approved") throw new Error("Approval did not become active. Refresh the roster and try again.");
      setMembers(result.members);
      setMemberSummary(result.summary || null);
      setStudentFeePaise(result.studentFeePaise ?? null);
      setMemberMessage("Student approved. Assessment access is active.");
    } catch (cause) {
      setMemberError(cause instanceof Error ? cause.message : "Could not approve this student.");
    } finally {
      setApprovingStudentId("");
    }
  }

  function requestStudentApproval(member: Member) {
    setMemberMessage("");
    setMemberError("");
    void allowStudent(member.id);
  }

  if (!user || !stats) return <div className="p-10 text-center text-slate-700 dark:text-slate-200">Loading school…</div>;
  const maxCluster = Math.max(1, ...Object.values(stats.clusters));
  const enabledCategories = stats.school?.enabledCategories || [];
  const isPrincipal = user.role === "school";
  const isTrial = Boolean(stats.school?.demoOnly);
  const hasActivePlan = !isTrial && ["paid", "complimentary"].includes(stats.school?.paymentStatus || "");
  const navigation = [
    { id: "overview", label: "Overview", icon: "▦", detail: "Workspace summary" },
    { id: "results", label: "Assessment results", icon: "▤", detail: "Progress and guidance" },
    { id: "members", label: "Students & teachers", icon: "♙", detail: `${members.length} linked accounts` },
    ...(isPrincipal ? [{ id: "school-settings", label: "School profile & payments", icon: "⚙", detail: hasActivePlan ? "Branding and student access" : "Plan features" }] : []),
  ];
  const trialRoleMemberCount = members.filter((member) => member.role === inviteRole).length;
  const trialRoleReservedCount = invites.filter((invite) => invite.role === inviteRole && !invite.revoked_at && new Date(invite.expires_at).getTime() > nowMs)
    .reduce((sum, invite) => sum + Math.max(0, invite.max_uses - invite.used_count), 0);
  const trialRoleSlotsRemaining = Math.max(0, (inviteRole === "teacher" ? 2 : 3) - trialRoleMemberCount - trialRoleReservedCount);
  const subscriptionEndsAt = stats.school?.subscriptionEndsAt ? new Date(stats.school.subscriptionEndsAt) : null;
  const renewalDaysLeft = subscriptionEndsAt ? Math.ceil((subscriptionEndsAt.getTime() - nowMs) / 86_400_000) : null;
  const planStudentLimit = stats.school?.demoOnly ? 3 : stats.school?.seatLimit ?? null;
  const registeredStudentCount = stats.students.length;
  const remainingStudentSeats = planStudentLimit === null ? null : Math.max(0, planStudentLimit - registeredStudentCount);

  const inviteForm = <SchoolMasterLinkPanel schoolName={stats.school?.name || "School workspace"} demoOnly={Boolean(stats.school?.demoOnly)} />;
  const accountList = <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
    <div className="flex items-start justify-between gap-3"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Institution accounts</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">All authorized school teachers see the same roster and pending student approvals.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">{members.length} accounts</span></div>
    <div className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
      {studentFeePaise !== null ? <article className="min-h-24 rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-900 dark:bg-indigo-950/40"><p className="text-[10px] font-bold text-indigo-800 dark:text-indigo-200">Student fee</p><p className="mt-2 text-xl font-extrabold text-indigo-950 dark:text-indigo-100">{studentFeePaise > 0 ? "\u20B9" + (studentFeePaise / 100).toLocaleString("en-IN") : "Free"}</p><p className="mt-1 text-[10px] text-indigo-700 dark:text-indigo-300">Configured per student</p></article> : null}
      <article className="min-h-24 rounded-xl border border-violet-200 bg-violet-50 p-3 dark:border-violet-900 dark:bg-violet-950/30"><p className="text-[10px] font-bold text-violet-800 dark:text-violet-200">Student plan seats</p><p className="mt-2 text-xl font-extrabold text-violet-950 dark:text-violet-100">{registeredStudentCount}{planStudentLimit === null ? " reg." : ` / ${planStudentLimit}`}</p><p className="mt-1 text-[10px] text-violet-700 dark:text-violet-300">{remainingStudentSeats === null ? "No limit set" : `${remainingStudentSeats} remaining`}</p></article>
      <article className="min-h-24 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30"><p className="text-[10px] font-bold text-emerald-800 dark:text-emerald-200">Allowed students</p><p className="mt-2 text-xl font-extrabold text-emerald-950 dark:text-emerald-100">{memberSummary?.approvedStudentCount ?? 0}</p></article>
      <article className="min-h-24 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30"><p className="text-[10px] font-bold text-amber-800 dark:text-amber-200">Pending approval</p><p className="mt-2 text-xl font-extrabold text-amber-950 dark:text-amber-100">{memberSummary?.pendingApprovalCount ?? 0}</p></article>
      <article className="min-h-24 rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-900 dark:bg-indigo-950/30"><p className="text-[10px] font-bold text-indigo-800 dark:text-indigo-200">Offline amount to school</p><p className="mt-2 text-xl font-extrabold text-indigo-950 dark:text-indigo-100">{"\u20B9" + ((memberSummary?.approvedStudentFeesPaise ?? 0) / 100).toLocaleString("en-IN")}</p><p className="mt-1 text-[10px] leading-tight text-indigo-700 dark:text-indigo-300">Configured fee × allowed students</p></article>
    </div>
    {memberError ? <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">{memberError}</p> : memberMessage ? <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{memberMessage}</p> : null}
    <div className="mt-4 max-h-[640px] space-y-2 overflow-auto">{members.length ? members.map((member) => <article key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-950"><div><p className="text-sm font-bold text-slate-900 dark:text-slate-100">{member.name} <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">{member.role}</span></p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{member.phone} &middot; {member.category}</p></div><div className="flex items-center gap-3 text-right text-xs text-slate-800 dark:text-slate-200"><div><p>{member.role === "student" ? member.approvalStatus === "pending" ? "Pending teacher approval" : member.assessment ? member.assessment.top_career || "Assessment completed" : member.approvalStatus === "approved" ? "Assessment access active" : "Assessment not completed" : "Staff access"}</p><p className="mt-1 text-slate-500 dark:text-slate-400">{new Date(member.createdAt).toLocaleDateString()}</p></div>{member.role === "student" && member.approvalStatus === "pending" ? <button type="button" disabled={Boolean(approvingStudentId)} onClick={() => requestStudentApproval(member)} className="btn-primary px-3 py-2 text-xs disabled:cursor-wait disabled:opacity-60">{approvingStudentId === member.id ? "Activating..." : "Allow test"}</button> : null}</div></article>) : <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">No linked teacher or student accounts yet.</p>}</div>
  </section>;
  return <AppShell name={user.name} role={user.role} schoolName={stats.school?.name || user.schoolName} classGrade={user.classGrade}>
    <div className="space-y-5 text-slate-900 dark:text-slate-100">

      <div className="grid items-start gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/90 lg:sticky lg:top-24 lg:block">
          <p className="px-3 pb-2 pt-1 text-[10px] font-black uppercase tracking-[.16em] text-slate-500 dark:text-slate-400">Workspace menu</p>
          <nav aria-label="School workspace sections" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {navigation.map((item) => {
              const active = activeSection === item.id;
              return <button key={item.id} type="button" onClick={() => setActiveSection(item.id)} aria-current={active ? "page" : undefined} className={`flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-left transition-colors ${active ? "border-indigo-300 bg-indigo-50 text-indigo-900 shadow-sm dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-100" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"}`}><span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${active ? "bg-indigo-600 text-white dark:bg-cyan-700" : "bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-cyan-300"}`}>{item.icon}</span><span className="min-w-0"><span className="block text-xs font-extrabold sm:text-sm">{item.label}</span><span className={`mt-0.5 hidden text-[10px] sm:block ${active ? "text-indigo-700 dark:text-cyan-200" : "text-slate-600 dark:text-slate-400"}`}>{item.detail}</span></span></button>;
            })}
            <button type="button" onClick={() => setActiveSection("help")} aria-current={activeSection === "help" ? "page" : undefined} className={`flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-left transition-colors ${activeSection === "help" ? "border-indigo-300 bg-indigo-50 text-indigo-900 shadow-sm dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-100" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"}`}><span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${activeSection === "help" ? "bg-indigo-600 text-white dark:bg-cyan-700" : "bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-cyan-300"}`}>?</span><span className="min-w-0"><span className="block text-xs font-extrabold sm:text-sm">Help</span><span className={`mt-0.5 hidden text-[10px] sm:block ${activeSection === "help" ? "text-indigo-700 dark:text-cyan-200" : "text-slate-600 dark:text-slate-400"}`}>School walkthrough videos</span></span>{activeSection === "help" ? <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600 dark:bg-cyan-300" aria-hidden="true" /> : null}</button>
          </nav>
          <div className="mt-3 hidden rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-5 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 lg:block">{isTrial ? "48-hour product trial · 2 teachers · 3 students" : `${stats.school?.institutionType || "Institution"} workspace`}</div>
        </aside>

        <div className="min-w-0 space-y-5">
          {activeSection === "overview" ? <>
            {isTrial ? <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30"><p className="font-extrabold text-amber-950 dark:text-amber-100">48-hour full-product trial</p><p className="mt-1 text-xs leading-5 text-amber-950/80 dark:text-amber-100/80">Ends {stats.school?.demoExpiresAt ? new Date(stats.school.demoExpiresAt).toLocaleString() : "48 hours after registration"}. Includes this principal account, up to 2 teachers and 3 students. Each student can complete one full assessment; staff can review results and career guidance. Trial logo branding and student fee collection are disabled.</p><Link href="/school/upgrade" className="btn-primary mt-3 inline-flex px-4 py-2 text-xs font-bold">Choose a six-month plan and keep this workspace →</Link></section> : null}
            {isPrincipal && renewalDaysLeft !== null && ((renewalDaysLeft >= 0 && renewalDaysLeft <= 30) || (renewalDaysLeft < 0 && renewalDaysLeft >= -7)) ? <section role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30"><p className="font-extrabold text-amber-950 dark:text-amber-100">{renewalDaysLeft < 0 ? `Renewal grace period · ${Math.max(0, 7 + renewalDaysLeft)} day${7 + renewalDaysLeft === 1 ? "" : "s"} remaining` : renewalDaysLeft === 0 ? "Your institution plan expires today" : renewalDaysLeft <= 1 ? "1-day renewal reminder" : renewalDaysLeft <= 7 ? `7-day renewal reminder · ${renewalDaysLeft} days left` : `30-day renewal reminder · ${renewalDaysLeft} days left`}</p><p className="mt-1 text-xs leading-5 text-amber-950/80 dark:text-amber-100/80">{renewalDaysLeft < 0 ? "Renew within the 7-day grace period to keep school assessment, reports, and student access active. After the grace period, school services pause; student accounts and saved data remain." : `Your current access ends ${subscriptionEndsAt?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}. Please plan the school's six-month renewal.`}</p><Link href="/school/upgrade" className="mt-3 inline-flex rounded-lg bg-amber-900 px-3 py-2 text-xs font-bold text-white dark:bg-amber-200 dark:text-amber-950">Review renewal plan →</Link></section> : null}
            <section className="grid grid-cols-2 gap-2 sm:grid-cols-2 xl:grid-cols-4">{[{label:"Students",value:stats.students.length,icon:"♙"},...Object.entries(stats.byClass).map(([key,value])=>({label:key.startsWith("Class")?key:`Class ${key}`,value,icon:"▤"})),{label:"Linked accounts",value:members.length,icon:"◎"}].map((card)=><article key={card.label} className="min-h-24 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="flex items-center justify-between gap-2"><p className="min-w-0 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">{card.label}</p><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm text-indigo-700 dark:bg-indigo-500/10 dark:text-cyan-300">{card.icon}</span></div><p className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">{card.value}</p></article>)}
              <article aria-label="Student plan capacity" className="min-h-24 rounded-xl border border-violet-200 bg-violet-50 p-3 dark:border-violet-900 dark:bg-violet-950/30"><p className="text-[10px] font-bold uppercase tracking-wide text-violet-800 dark:text-violet-200">Plan seats</p><p className="mt-2 text-xl font-extrabold text-violet-950 dark:text-violet-100">{registeredStudentCount}{planStudentLimit === null ? " reg." : ` / ${planStudentLimit}`}</p><p className="mt-1 text-[10px] leading-tight text-violet-700 dark:text-violet-300">{remainingStudentSeats === null ? "No limit set" : `${remainingStudentSeats} remaining`}</p></article>
            </section>
            <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/60"><div className="mb-3"><h2 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">Offline payments & assessment progress</h2><p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 sm:text-xs">Student payment status recorded by the school.</p></div><div className="grid grid-cols-2 gap-2 xl:grid-cols-3">{[{label:"Offline payments",value:memberSummary?.offlinePaidCount ?? 0,detail:"students paid offline"},{label:"Assessments completed",value:memberSummary?.assessmentCompletedCount ?? 0,detail:`of ${memberSummary?.studentCount ?? stats.students.length} students`},{label:"Assessments remaining",value:memberSummary?.assessmentPendingCount ?? stats.students.length,detail:"students not completed"}].map((card)=><article key={card.label} className="min-h-24 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">{card.label}</p><p className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">{card.value}</p><p className="mt-1 text-[10px] leading-tight text-slate-500 dark:text-slate-400">{card.detail}</p></article>)}</div></section>
            <div className="grid grid-cols-2 items-stretch gap-2">
              <section className="rounded-xl border border-cyan-200 bg-cyan-50 p-3 dark:border-cyan-900 dark:bg-cyan-950/30"><h2 className="text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">Enabled categories</h2><div className="mt-2 flex flex-wrap gap-1.5">{enabledCategories.map((item) => <span key={item} className="rounded-full border border-cyan-200 bg-white px-2 py-1 text-[9px] font-bold text-slate-800 dark:border-cyan-800 dark:bg-slate-900 dark:text-slate-100">{item}</span>)}</div></section>
              <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950"><h2 className="text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">Top career clusters</h2>{Object.keys(stats.clusters).length ? <div className="mt-2 space-y-2">{Object.entries(stats.clusters).map(([key,value])=><div key={key}><div className="flex justify-between gap-2 text-[10px] text-slate-800 dark:text-slate-200"><span className="truncate">{key}</span><span>{value}</span></div><div className="mt-1 h-1.5 rounded-full bg-violet-100 dark:bg-slate-800"><div className="h-full rounded-full bg-violet-600 dark:bg-cyan-500" style={{width:`${(value/maxCluster)*100}%`}}/></div></div>)}</div> : <p className="mt-2 text-[10px] leading-tight text-slate-600 dark:text-slate-300">Results appear after assessments.</p>}</section>
            </div>
          </> : null}

          {activeSection === "members" ? <div className="grid min-w-0 items-start gap-5"><div className="min-w-0">{inviteForm}</div><div className="min-w-0">{accountList}</div></div> : null}

          {activeSection === "help" ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">School help center</p><h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">School walkthrough videos</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Watch the latest school setup and workspace guides.</p></div><SchoolVideoGallery /></section> : null}

          {activeSection === "results" ? isTrial ? <section className="print:hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Student results & career guidebooks</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Trial reports include the Brainorax watermark; downloads and printing are disabled.</p></div>{trialResultError ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">{trialResultError}</p> : trialResults.length ? <div className="mt-4 space-y-3">{trialResults.map((result) => <details key={result.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer font-bold text-slate-900 dark:text-slate-100">{result.studentName} · {result.category} · {new Date(result.completedAt).toLocaleString()}</summary><div className="relative mt-3 overflow-hidden rounded-xl border border-indigo-100 p-4 dark:border-slate-700"><span aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -rotate-12 text-3xl font-black text-indigo-600/10">Brainorax Trial</span><h3 className="font-bold text-slate-900 dark:text-white">Result</h3><p className="mt-2 text-sm text-slate-800 dark:text-slate-200">{result.report?.summary || "Result summary is being prepared."}</p><h4 className="mt-4 text-xs font-black uppercase text-slate-700 dark:text-slate-300">Career paths to explore</h4><ul className="mt-2 list-disc pl-5 text-sm text-slate-800 dark:text-slate-200">{(result.report?.topCareers || []).slice(0,3).map((career,index)=><li key={index}>{career.title}{career.cluster ? ` · ${career.cluster}` : ""}</li>)}</ul><h4 className="mt-4 text-xs font-black uppercase text-slate-700 dark:text-slate-300">Career guidebook steps</h4><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-200">{(result.report?.roadmap || []).slice(0,5).map((step,index)=><li key={index}>{step}</li>)}</ol><a href={`/school/student-guidebook?studentId=${encodeURIComponent(result.studentId)}`} className="btn-primary mt-4 inline-flex px-4 py-2 text-xs font-bold">Open full career guidebook →</a></div></details>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">Completed assessment results will appear here.</p>}</section> : <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="border-b border-slate-200 p-5 dark:border-slate-800"><h2 className="font-extrabold text-slate-900 dark:text-white">Student assessment progress</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Results and progress for students in this institution.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Name</th><th className="p-3">Class</th><th className="p-3">Top career</th><th className="p-3">Mindset</th><th className="p-3">Aptitude</th></tr></thead><tbody>{stats.students.map((student)=><tr key={student.id} className="border-t border-slate-200 text-slate-800 dark:border-slate-800 dark:text-slate-200"><td className="p-3 font-semibold">{student.name}</td><td className="p-3">{student.classGrade}</td><td className="p-3">{student.topCareer || "Pending"}</td><td className="p-3">{student.mindsetScore ?? "—"}</td><td className="p-3">{student.aptitudeScore ?? "—"}</td></tr>)}</tbody></table>{!stats.students.length ? <p className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">No student assessment records yet.</p> : null}</div></section> : null}

          {activeSection === "school-settings" && isPrincipal ? <div className="space-y-5">{hasActivePlan ? <><SchoolBillingPanel /><SchoolTeacherFeesPanel isPrincipal={isPrincipal} /><SchoolCustomDomain isPaid={true} /></> : <><section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/30"><h2 className="font-extrabold text-amber-950 dark:text-amber-100">Student payment settings are locked</h2><p className="mt-2 text-sm leading-6 text-amber-950/80 dark:text-amber-100/80">Activate a paid plan or complimentary school pass before confirming student fees. The school demo does not collect student fees.</p>{isTrial ? <Link href="/school/upgrade" className="btn-primary mt-4 inline-flex px-4 py-2 text-xs font-bold">View school plans →</Link> : null}</section><SchoolCustomDomain isPaid={false} /></>}</div> : null}
        </div>
      </div>
    </div>
  </AppShell>;
}
