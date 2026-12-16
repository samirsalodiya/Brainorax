"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { InstitutionVideoGallery } from "@/components/institution-video-gallery";
import { InstitutionSignInHelp } from "@/components/institution-signin-help";
import { SchoolCustomDomain } from "@/components/school-custom-domain";
import { SupportInbox } from "@/components/support-inbox";
import type { SchoolStudent, User } from "@/lib/types";

type SafeSchool = { id: string; name: string; principalName: string; institutionType: string; enabledCategories: string[]; seatLimit: number | null; status: string; demoOnly?: boolean; demoExpiresAt?: string | null; planCode?: string | null; planAmount?: number | null; paymentStatus?: string | null; subscriptionEndsAt?: string | null };
type Member = { id: string; name: string; phone: string; category: string; classSection?: string | null; assignedTeacherName?: string | null; approvedByTeacherName?: string | null; role: "student" | "teacher"; createdAt: string; approvalStatus?: "pending" | "approved"; assessment: { top_career: string | null; completed_at?: string | null } | null };
type MemberSummary = { studentCount: number; offlinePaidCount: number; onlinePaidCount: number; assessmentCompletedCount: number; assessmentPendingCount: number };
type Invite = { id: string; role: "student" | "teacher"; default_category: string; school_wide?: boolean; assigned_sections?: string[]; payment_method?: "free" | "razorpay" | "offline"; approval_required?: boolean; max_uses: number; used_count: number; expires_at: string; revoked_at: string | null; created_at: string; createdByName?: string; inviteUrl?: string | null };
type FeeAccounts = { studentAccessMode: "free" | "paid"; studentFeePaise: number; directSchoolAmountPaise: number; directSchoolStudents: number; teachers: Array<{ teacherId: string; teacherName: string; approvedStudents: number; pendingAmountPaise: number; paidAmountPaise: number; pendingStudents: number; paidStudents: number }>; settlements: Array<{ id: string; teacherId: string; principalName: string; amountPaise: number; paidAt: string }> };
type InviteDomainStatus = { domain: string | null; dnsVerified: boolean; httpsReady: boolean; usingCustomDomain: boolean };
type SchoolMasterLink = { link: string | null; expiresAt?: string; usesCustomDomain?: boolean };
type TrialResult = { id: string; studentId: string; studentName: string; category: string; completedAt: string; report: { topCareers?: { title: string; cluster?: string }[]; strengths?: string[]; summary?: string; roadmap?: string[] } | null };

type Stats = {
  school?: SafeSchool;
  students: SchoolStudent[];
  byClass: Record<string, number>;
  clusters: Record<string, number>;
};

const EMPTY_STATS: Stats = { students: [], byClass: {}, clusters: {} };
export default function SchoolDash() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [statsLoading, setStatsLoading] = useState(true);
  const [members, setMembers] = useState<Member[]>([]);
  const [memberSummary, setMemberSummary] = useState<MemberSummary | null>(null);
  const [studentFeePaise, setStudentFeePaise] = useState(0);
  const [feeAccounts, setFeeAccounts] = useState<FeeAccounts | null>(null);
  const [feeAccessMode, setFeeAccessMode] = useState<"free" | "paid">("free");
  const [feeAmountInput, setFeeAmountInput] = useState("");
  const [feeSettingsSaving, setFeeSettingsSaving] = useState(false);
  const [feeSettingsMessage, setFeeSettingsMessage] = useState("");
  const [studentSeatsRemaining, setStudentSeatsRemaining] = useState<number | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [inviteDomainStatus, setInviteDomainStatus] = useState<InviteDomainStatus | null>(null);
  const [masterLink, setMasterLink] = useState("");
  const [masterLinkBusy, setMasterLinkBusy] = useState(false);
  const [masterLinkCopied, setMasterLinkCopied] = useState(false);
  const [trialResults, setTrialResults] = useState<TrialResult[]>([]);
  const [trialResultError, setTrialResultError] = useState("");
  const [memberMessage, setMemberMessage] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [memberRoleFilter, setMemberRoleFilter] = useState<"all" | "student" | "teacher">("all");
  const [memberClassFilter, setMemberClassFilter] = useState("all");
  const [copiedInviteId, setCopiedInviteId] = useState("");
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const requestedSection = new URLSearchParams(window.location.search).get("section");
    if (["members", "results", "school-settings", "help"].includes(requestedSection || "")) setActiveSection(requestedSection || "overview");
  }, []);

  useEffect(() => {
    const onMobileSection = (event: Event) => {
      const section = (event as CustomEvent<{ section?: string }>).detail?.section;
      if (["overview", "members", "results", "school-settings", "help"].includes(section || "")) setActiveSection(section || "overview");
    };
    window.addEventListener("brainorax:school-dashboard-section", onMobileSection);
    return () => window.removeEventListener("brainorax:school-dashboard-section", onMobileSection);
  }, []);

  useEffect(() => {
    if (!user || (user.role !== "school" && user.role !== "teacher")) return;
    let active = true;
    const refreshMembers = () => {
      void api<{ members: Member[]; summary?: MemberSummary; studentFeePaise?: number }>("/api/school/members")
        .then((result) => { if (active) { setMembers(result.members); setMemberSummary(result.summary || null); setStudentFeePaise(result.studentFeePaise || 0); } })
        .catch(() => undefined);
      void api<FeeAccounts>("/api/school/teacher-fees")
        .then((result) => { if (active) { setFeeAccounts(result); setFeeAccessMode(result.studentAccessMode); setFeeAmountInput(result.studentFeePaise ? String(result.studentFeePaise / 100) : ""); } })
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
    let alive = true;
    (async () => {
      const me = await api<{ user: User | null }>("/api/me");
      if (!alive) return;
      if (!me.user || (me.user.role !== "school" && me.user.role !== "teacher" && me.user.role !== "admin")) {
        router.push("/school");
        return;
      }
      setUser(me.user);
      if (me.user.role === "school") void api<SchoolMasterLink>("/api/school/master-link").then((value) => { if (alive) setMasterLink(value.link || ""); }).catch(() => undefined);
      const [statsResult, membersResult, invitesResult, feesResult] = await Promise.allSettled([
        api<Stats>("/api/school/stats").then((value) => {
          if (alive) {
            setStats(value);
            setStatsLoading(false);
          }
          return value;
        }),
        api<{ members: Member[]; summary?: MemberSummary; studentFeePaise?: number }>("/api/school/members").then((value) => {
          if (alive) { setMembers(value.members); setMemberSummary(value.summary || null); setStudentFeePaise(value.studentFeePaise || 0); }
          return value;
        }),
        api<{ invites: Invite[]; domainStatus?: InviteDomainStatus; studentSeatsRemaining?: number }>("/api/school/invites").then((value) => {
          if (alive) { setInvites(value.invites); setInviteDomainStatus(value.domainStatus || null); setStudentSeatsRemaining(value.studentSeatsRemaining ?? null); }
          return value;
        }),
        api<FeeAccounts>("/api/school/teacher-fees").then((value) => {
          if (alive) { setFeeAccounts(value); setFeeAccessMode(value.studentAccessMode); setFeeAmountInput(value.studentFeePaise ? String(value.studentFeePaise / 100) : ""); }
          return value;
        }),
      ]);
      if (!alive) return;
      setStatsLoading(false);
      if (statsResult.status === "rejected") {
        const cause = statsResult.reason;
        if (cause instanceof Error && cause.message.toLowerCase().includes("expired")) {
          if (me.user.role === "school") router.replace("/school/upgrade");
          else setMemberMessage("This institution access period has ended. Please contact your principal to renew the workspace.");
          return;
        }
        setMemberMessage(cause instanceof Error ? cause.message : "Could not load the school dashboard. Please retry.");
        return;
      }
      const s = statsResult.value;
      if (membersResult.status === "rejected" || invitesResult.status === "rejected" || feesResult.status === "rejected") {
        setMemberMessage("Some school details are still loading. Refresh the page if they do not appear shortly.");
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

  async function createOrCopyMasterLink() {
    setMasterLinkBusy(true);
    setMemberMessage("");
    try {
      const result = masterLink
        ? { link: masterLink }
        : await api<SchoolMasterLink>("/api/school/master-link", { method: "POST", body: "{}" });
      if (!result.link) throw new Error("The school link could not be recovered.");
      setMasterLink(result.link);
      await navigator.clipboard.writeText(result.link);
      setMasterLinkCopied(true);
      window.setTimeout(() => setMasterLinkCopied(false), 2000);
      setMemberMessage("Shared school link copied. Teachers and students can choose their account type from this one link.");
    } catch (cause) {
      setMemberMessage(cause instanceof Error ? cause.message : "Could not create or copy the school link.");
    } finally { setMasterLinkBusy(false); }
  }

  async function allowStudent(studentId: string) {
    setMemberMessage("");
    const paidFee = feeAccounts?.studentAccessMode === "paid" && studentFeePaise > 0;
    if (paidFee) {
      const collector = user?.role === "school" ? "school directly" : "you";
      if (!window.confirm(`Confirm that ${collector} received ₹${(studentFeePaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} from this student before opening the test?`)) return;
    }
    try {
      await api("/api/school/members", { method: "POST", body: JSON.stringify({ action: "allow", studentId, paymentReceived: paidFee }) });
      const result = await api<{ members: Member[]; summary?: MemberSummary; studentFeePaise?: number }>("/api/school/members");
      setMembers(result.members);
      setMemberSummary(result.summary || null);
      setStudentFeePaise(result.studentFeePaise || 0);
      const fees = await api<FeeAccounts>("/api/school/teacher-fees");
      setFeeAccounts(fees);
      setFeeAccessMode(fees.studentAccessMode);
      setFeeAmountInput(fees.studentFeePaise ? String(fees.studentFeePaise / 100) : "");
      setMemberMessage(paidFee && user?.role === "school" ? "Student approved. The fee is recorded as received directly by the school." : paidFee ? "Student approved. Your collected fee is added to your school remittance balance." : "Student approved. Assessment access is now active.");
    } catch (cause) {
      setMemberMessage(cause instanceof Error ? cause.message : "Could not approve this student.");
    }
  }

  async function markTeacherFeesSettled(teacherId: string) {
    const teacherName = feeAccounts?.teachers.find((teacher) => teacher.teacherId === teacherId)?.teacherName || "this teacher";
    if (!window.confirm(`Confirm that you received ${teacherName}'s recorded school fees? This will mark the current unpaid total as settled.`)) return;
    setMemberMessage("");
    try {
      await api("/api/school/teacher-fees", { method: "POST", body: JSON.stringify({ teacherId }) });
      const fees = await api<FeeAccounts>("/api/school/teacher-fees");
      setFeeAccounts(fees);
      setFeeAccessMode(fees.studentAccessMode);
      setFeeAmountInput(fees.studentFeePaise ? String(fees.studentFeePaise / 100) : "");
      setMemberMessage(`${teacherName}'s current recorded amount is marked as settled.`);
    } catch (cause) {
      setMemberMessage(cause instanceof Error ? cause.message : "Could not settle the teacher's recorded fees.");
    }
  }

  async function saveSchoolStudentFee() {
    const amount = Number(feeAmountInput);
    if (feeAccessMode === "paid" && (!Number.isFinite(amount) || amount < 1 || amount > 1_000_000)) {
      setFeeSettingsMessage("Enter the school fee per student (at least ₹1) before saving.");
      return;
    }
    setFeeSettingsSaving(true);
    setFeeSettingsMessage("");
    try {
      await api("/api/school/billing-settings", { method: "PUT", body: JSON.stringify({ studentAccessMode: feeAccessMode, studentFeeRupees: feeAccessMode === "paid" ? amount : 0 }) });
      const fees = await api<FeeAccounts>("/api/school/teacher-fees");
      setFeeAccounts(fees);
      setFeeAccessMode(fees.studentAccessMode);
      setFeeAmountInput(fees.studentFeePaise ? String(fees.studentFeePaise / 100) : "");
      setFeeSettingsMessage(feeAccessMode === "paid" ? "Student fee saved. It will be recorded for future teacher approvals." : "Student access is free. No teacher fee will accrue while free access is selected.");
    } catch (cause) {
      setFeeSettingsMessage(cause instanceof Error ? cause.message : "Could not save student fee settings.");
    } finally { setFeeSettingsSaving(false); }
  }

  if (!user) return <div className="min-h-screen bg-slate-50 p-4 dark:bg-slate-950"><div className="mx-auto max-w-7xl animate-pulse space-y-5"><div className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800"/><div className="grid gap-4 lg:grid-cols-[220px_1fr]"><div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800"/><div className="space-y-4"><div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800"/><div className="h-56 rounded-2xl bg-slate-200 dark:bg-slate-800"/></div></div></div></div>;
  const maxCluster = Math.max(1, ...Object.values(stats.clusters));
  const enabledCategories = stats.school?.enabledCategories || [];
  const isPrincipal = user.role === "school";
  const isTrial = Boolean(stats.school?.demoOnly);
  const hasActivePlan = !isTrial && ["paid", "complimentary"].includes(stats.school?.paymentStatus || "");
  const navigation = [
    { id: "overview", label: "Overview", icon: "▦", detail: "Workspace summary" },
    { id: "results", label: "Assessment results", icon: "▤", detail: "Progress and guidance" },
    { id: "members", label: "Students & teachers", icon: "♙", detail: `${members.length} ${isPrincipal ? "school accounts" : "assigned students"}` },
    ...(isPrincipal ? [{ id: "school-settings", label: "School profile & payments", icon: "⚙", detail: hasActivePlan ? "Branding and student access" : "Plan features" }] : []),
  ];
  const inviteForm = <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
    <h2 className="font-extrabold text-slate-900 dark:text-white">School master link</h2>
    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Share this one link with your school. It opens registration first; already registered teachers and students can choose “Already registered? Sign in” on that page.</p>
    {inviteDomainStatus?.domain ? <p role="status" className={`mt-3 rounded-xl border p-3 text-xs leading-5 ${inviteDomainStatus.usingCustomDomain ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100" : "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"}`}>{inviteDomainStatus.usingCustomDomain ? `New links use your secure school domain: ${inviteDomainStatus.domain}. Previously shared Brainorax links continue working.` : `Your custom domain ${inviteDomainStatus.domain} is not ready for secure links yet. New links use Brainorax until DNS and HTTPS are active.`}</p> : null}
    {isPrincipal ? <><div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={masterLinkBusy || !enabledCategories.length} onClick={() => void createOrCopyMasterLink()} className="btn-primary px-5 py-3 text-sm font-bold disabled:opacity-50">{masterLinkBusy ? "Preparing link…" : masterLinkCopied ? "Copied" : masterLink ? "Copy shared school link" : "Create shared school link"}</button>{masterLink ? <input readOnly aria-label="Shared school registration link" value={masterLink} onFocus={event=>event.currentTarget.select()} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-cyan-300"/> : null}</div><p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">Students can register only while plan seats remain. When the student limit is reached, student registration stops; teacher access follows the separate demo cap or active workspace.</p></> : <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">Ask your principal to share the school access link. Existing teacher and student invitation links remain valid.</p>}
    {isPrincipal ? <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{studentSeatsRemaining ?? 0} student seat(s) remain in the active plan/demo.</p> : null}
    {isPrincipal && hasActivePlan ? <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Student access and fee</h3><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Choose whether future student approvals require an offline school fee. This setting applies to all teachers in this school.</p><div className="mt-3 flex flex-wrap items-end gap-3"><label className="min-w-48 flex-1 text-xs font-semibold text-slate-800 dark:text-slate-200">Access and fee<select value={feeAccessMode} onChange={event=>setFeeAccessMode(event.target.value === "paid" ? "paid" : "free")} className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"><option value="free">Free access · ₹0</option><option value="paid">Paid offline at school</option></select></label>{feeAccessMode === "paid" ? <label className="min-w-36 flex-1 text-xs font-semibold text-slate-800 dark:text-slate-200">Fee per student (₹)<input type="number" min="1" max="1000000" step="0.01" value={feeAmountInput} onChange={event=>setFeeAmountInput(event.target.value)} className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="e.g. 100"/></label> : null}<button type="button" disabled={feeSettingsSaving} onClick={()=>void saveSchoolStudentFee()} className="btn-primary px-4 py-2 text-xs disabled:opacity-50">{feeSettingsSaving ? "Saving…" : "Save fee setting"}</button></div>{feeSettingsMessage?<p role="status" className="mt-3 rounded-lg bg-white/80 p-2 text-xs leading-5 text-slate-700 dark:bg-slate-900 dark:text-slate-200">{feeSettingsMessage}</p>:null}</div>:null}
    {memberMessage?<p role="status" className="mt-3 rounded-xl bg-slate-100 p-3 text-xs leading-5 text-slate-800 dark:bg-slate-900 dark:text-slate-200">{memberMessage}</p>:null}
    {invites.length?<details className="mt-4"><summary className="cursor-pointer text-xs font-semibold text-slate-500">Previously created invitation links</summary><div className="mt-2 space-y-2">{invites.slice(0,8).map(invite=><article key={invite.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"><span className="font-semibold">Old {invite.role} link · {invite.used_count}/{invite.max_uses} used</span>{invite.inviteUrl?<button type="button" onClick={()=>void copyInviteLink(invite)} className="rounded-lg border px-3 py-1.5 font-bold">{copiedInviteId===invite.id?"Copied":"Copy old link"}</button>:<span className="text-slate-500">Link cannot be recovered</span>}</article>)}</div></details>:null}
  </section>;
  const classOptions = Array.from(new Set(members.map((member) => member.classSection?.trim()).filter((section): section is string => Boolean(section)))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const normalizedMemberSearch = memberSearch.trim().toLocaleLowerCase();
  const visibleMembers = members.filter((member) => {
    const matchesRole = memberRoleFilter === "all" || member.role === memberRoleFilter;
    const matchesClass = memberClassFilter === "all" || member.classSection === memberClassFilter;
    const searchable = `${member.name} ${member.phone} ${member.category} ${member.classSection || ""} ${member.role}`.toLocaleLowerCase();
    return matchesRole && matchesClass && (!normalizedMemberSearch || searchable.includes(normalizedMemberSearch));
  });
  const accountList = <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-extrabold text-slate-900 dark:text-white">{isPrincipal ? "Institution accounts" : "My assigned students"}</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{isPrincipal ? "Students are routed to the teacher assigned to their category and class/section." : "Only students assigned to your categories and class/sections appear here."}</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">{visibleMembers.length} of {members.length} {isPrincipal ? "accounts" : "students"}</span></div>
    {memberMessage ? <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{memberMessage}</p> : null}
    <div className="mt-4 grid gap-2 sm:grid-cols-3">
      <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Search accounts<input type="search" value={memberSearch} onChange={(event) => setMemberSearch(event.target.value)} placeholder="Name, mobile, class…" className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900" /></label>
      <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Account type<select value={memberRoleFilter} onChange={(event) => setMemberRoleFilter(event.target.value as typeof memberRoleFilter)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="all">Students and teachers</option><option value="student">Students only</option><option value="teacher">Teachers only</option></select></label>
      <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Class / section<select value={memberClassFilter} onChange={(event) => setMemberClassFilter(event.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="all">All classes / sections</option>{classOptions.map((section) => <option key={section} value={section}>{section}</option>)}</select></label>
    </div>
    <div className="mt-4 max-h-[640px] space-y-2 overflow-auto">{visibleMembers.length ? visibleMembers.map((member) => <article key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><div className="min-w-0 flex-1"><p className="whitespace-normal break-words text-sm font-bold text-slate-900 dark:text-slate-100">{member.name} <span className="ml-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[9px] uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">{member.role}</span></p><p className="mt-1 whitespace-normal break-words text-xs text-slate-600 dark:text-slate-300">{member.phone} · {member.category}{member.classSection ? ` · ${member.classSection}` : ""}{isPrincipal && member.assignedTeacherName ? ` · ${member.assignedTeacherName}` : ""}</p>{member.role === "student" && member.approvalStatus === "approved" ? <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Allowed by: {member.approvedByTeacherName || "School principal"}</p> : null}{member.role === "student" && member.approvalStatus === "pending" ? <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">School fee to collect: ₹{(studentFeePaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} · teacher records it when allowing access</p> : null}</div><div className="flex items-center gap-3 text-right text-xs text-slate-800 dark:text-slate-200"><div><p>{member.role === "student" ? member.approvalStatus === "pending" ? "Pending teacher approval" : member.assessment?.top_career || (member.assessment ? "Assessment completed" : "Assessment not completed") : "Staff access"}</p><p className="mt-1 text-slate-500 dark:text-slate-400">{new Date(member.createdAt).toLocaleDateString()}</p></div>{member.role === "student" && member.approvalStatus === "pending" ? <button type="button" onClick={() => void allowStudent(member.id)} className="btn-primary px-3 py-2 text-xs">{feeAccounts?.studentAccessMode === "paid" && studentFeePaise > 0 ? user?.role === "school" ? "Principal received · allow" : "Fee collected · allow" : "Allow test"}</button> : null}</div></article>) : <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">{members.length ? "No accounts match these filters." : isPrincipal ? "No linked teacher or student accounts yet." : "No students have registered for your assigned category/sections yet."}</p>}</div>
  </section>;

  const feeLedger = <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900 dark:bg-slate-950"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Teacher fee settlement</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Each teacher&apos;s approval count is shown separately from fees received and remitted.</p></div>{feeAccounts?.studentAccessMode === "free" ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">This school is set to Free access, so approving students creates no fee amount.</p> : <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">Configured fee: ₹{((feeAccounts?.studentFeePaise || 0) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} per student. The amount is captured when a teacher allows a pending student.</p>}{isPrincipal ? <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-100">Received directly by school: ₹{((feeAccounts?.directSchoolAmountPaise || 0) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} · {feeAccounts?.directSchoolStudents || 0} student(s). This amount is separate from teacher remittances.</p> : null}{feeAccounts?.teachers.length ? <div className="mt-4 space-y-3">{feeAccounts.teachers.map((teacher) => <article key={teacher.teacherId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"><div><p className="font-bold text-slate-900 dark:text-slate-100">{teacher.teacherName}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Allowed students: {teacher.approvedStudents}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">To remit: ₹{(teacher.pendingAmountPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} · {teacher.pendingStudents} student(s)</p><p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">Settled: ₹{(teacher.paidAmountPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} · {teacher.paidStudents} student(s)</p></div>{isPrincipal ? <button type="button" disabled={!teacher.pendingAmountPaise} onClick={() => void markTeacherFeesSettled(teacher.teacherId)} className="btn-primary px-4 py-2 text-xs disabled:opacity-50">Confirm received by school</button> : null}</article>)}</div> : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">No teachers on this workspace yet.</p>}{feeAccounts?.settlements.length ? <div className="mt-5"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">Settlement history</h3><div className="mt-2 space-y-2">{feeAccounts.settlements.slice(0, 12).map((settlement) => <p key={settlement.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300"><span>{settlement.principalName} marked paid · {feeAccounts.teachers.find((teacher) => teacher.teacherId === settlement.teacherId)?.teacherName || "Teacher"}</span><span>₹{(settlement.amountPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} · {new Date(settlement.paidAt).toLocaleString()}</span></p>)}</div></div> : null}</section>;

  return <AppShell name={user.name} role={user.role}>
    <div className="space-y-5 text-slate-900 dark:text-slate-100">
      <header className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950/80">
        {isPrincipal ? <>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-700 dark:text-cyan-300">Institution workspace</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{stats.school?.name || "School"}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Manage people, assessments and school access.</p>
        </> : <>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-700 dark:text-cyan-300">Teacher workspace · {stats.school?.name || "Institution"}</p>
          <h1 className="mt-1 break-words text-2xl font-extrabold sm:text-3xl">Welcome, {user.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200">{user.classGrade || "Teacher"}</span>
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Review your students and assessment progress.</p>
        </>}
        <InstitutionSignInHelp principal={isPrincipal} />
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/90 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-1 text-[10px] font-black uppercase tracking-[.16em] text-slate-500 dark:text-slate-400">Workspace menu</p>
          <nav aria-label="School workspace sections" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {navigation.map((item) => {
              const active = activeSection === item.id;
              return <button key={item.id} type="button" onClick={() => setActiveSection(item.id)} aria-current={active ? "page" : undefined} className={`flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-left transition-colors ${active ? "border-indigo-300 bg-indigo-50 text-indigo-900 shadow-sm dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-100" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"}`}><span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${active ? "bg-indigo-600 text-white dark:bg-cyan-700" : "bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-cyan-300"}`}>{item.icon}</span><span className="min-w-0"><span className="block text-xs font-extrabold sm:text-sm">{item.label}</span><span className={`mt-0.5 hidden text-[10px] sm:block ${active ? "text-indigo-700 dark:text-cyan-200" : "text-slate-600 dark:text-slate-400"}`}>{item.detail}</span></span></button>;
            })}
            <button type="button" onClick={() => setActiveSection("help")} aria-current={activeSection === "help" ? "page" : undefined} className={`flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-left transition-colors ${activeSection === "help" ? "border-indigo-300 bg-indigo-50 text-indigo-900 shadow-sm dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-100" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"}`}><span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${activeSection === "help" ? "bg-indigo-600 text-white dark:bg-cyan-700" : "bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-cyan-300"}`}>?</span><span className="min-w-0"><span className="block text-xs font-extrabold sm:text-sm">Help</span><span className={`mt-0.5 hidden text-[10px] sm:block ${activeSection === "help" ? "text-indigo-700 dark:text-cyan-200" : "text-slate-600 dark:text-slate-400"}`}>School walkthrough videos</span></span>{activeSection === "help" ? <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600 dark:bg-cyan-300" aria-hidden="true" /> : null}</button>
            <Link href="/upcoming-tests?from=school" className="flex min-h-[68px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left text-slate-800 transition-colors hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg text-indigo-700 dark:bg-slate-800 dark:text-cyan-300">◷</span><span className="min-w-0"><span className="block text-xs font-extrabold sm:text-sm">Upcoming Tests</span><span className="mt-0.5 hidden text-[10px] text-slate-600 dark:text-slate-400 sm:block">12 assessment plans</span></span></Link>
          </nav>
          <div className="mt-3 hidden rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-5 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 lg:block">{isTrial ? "48-hour product trial · 2 teachers · 3 students" : `${stats.school?.institutionType || "Institution"} workspace`}</div>
        </aside>

        <div className="min-w-0 space-y-5">
          {activeSection === "overview" ? <>
            {isTrial ? <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30"><p className="font-extrabold text-amber-950 dark:text-amber-100">48-hour full-product trial</p><p className="mt-1 text-xs leading-5 text-amber-950/80 dark:text-amber-100/80">Ends {stats.school?.demoExpiresAt ? new Date(stats.school.demoExpiresAt).toLocaleString() : "48 hours after registration"}. Includes this principal account, up to 2 teachers and 3 students. Each student can complete one full assessment; staff can review results and career guidance. Trial logo branding and student fee collection are disabled.</p><Link href="/school/upgrade" className="btn-primary mt-3 inline-flex px-4 py-2 text-xs font-bold">Choose a six-month plan and keep this workspace →</Link></section> : null}
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{label:"Students",value:statsLoading?"…":stats.students.length,icon:"♙"},...Object.entries(stats.byClass).map(([key,value])=>({label:key.startsWith("Class")?key:`Class ${key}`,value,icon:"▤"})),{label:"Linked accounts",value:members.length,icon:"◎"}].map((card)=><article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">{card.label}</p><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-lg text-indigo-700 dark:bg-indigo-500/10 dark:text-cyan-300">{card.icon}</span></div><p className="mt-3 text-3xl font-extrabold text-slate-950 dark:text-white">{card.value}</p></article>)}</section>
            <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/60"><div className="mb-3"><h2 className="font-extrabold text-slate-900 dark:text-white">Offline payments & assessment progress</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Student payment status is recorded by the school when it creates each account.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{label:"Offline payments",value:memberSummary?.offlinePaidCount ?? 0,detail:"students paid offline"},{label:"Assessments completed",value:memberSummary?.assessmentCompletedCount ?? 0,detail:`of ${memberSummary?.studentCount ?? stats.students.length} students`},{label:"Assessments remaining",value:memberSummary?.assessmentPendingCount ?? stats.students.length,detail:"students not completed"}].map((card)=><article key={card.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">{card.label}</p><p className="mt-2 text-3xl font-extrabold text-slate-950 dark:text-white">{card.value}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{card.detail}</p></article>)}</div></section>
            <SupportInbox audience="school" />
            <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5 dark:border-cyan-900 dark:bg-cyan-950/30"><h2 className="font-extrabold text-slate-900 dark:text-white">Enabled assessment categories</h2><div className="mt-3 flex flex-wrap gap-2">{enabledCategories.map((item) => <span key={item} className="rounded-full border border-cyan-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-cyan-800 dark:bg-slate-900 dark:text-slate-100">{item}</span>)}</div><p className="mt-3 text-xs leading-5 text-slate-700 dark:text-slate-300">The shared school access link at the top supports registration and sign-in, and uses your connected school domain when HTTPS is ready.</p></section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><h2 className="font-extrabold text-slate-900 dark:text-white">Top career clusters</h2>{Object.keys(stats.clusters).length ? <div className="mt-4 space-y-3">{Object.entries(stats.clusters).map(([key,value])=><div key={key}><div className="flex justify-between gap-3 text-sm text-slate-800 dark:text-slate-200"><span>{key}</span><span>{value}</span></div><div className="mt-1.5 h-2 rounded-full bg-violet-100 dark:bg-slate-800"><div className="h-full rounded-full bg-violet-600 dark:bg-cyan-500" style={{width:`${(value/maxCluster)*100}%`}}/></div></div>)}</div> : <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Career clusters appear after students complete assessments.</p>}</section>
          </> : null}

          {activeSection === "members" ? isPrincipal ? <div className="min-w-0 space-y-5">{inviteForm}{accountList}</div> : <div className="min-w-0 space-y-5">{accountList}{feeLedger}</div> : null}

          {activeSection === "help" ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">School help center</p><h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">School walkthrough videos</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Watch the latest school setup and workspace guides.</p></div><InstitutionVideoGallery /></section> : null}

          {activeSection === "results" ? isTrial ? <section className="print:hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Student results & career guidebooks</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Trial reports include the Brainorax watermark; downloads and printing are disabled.</p></div>{trialResultError ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">{trialResultError}</p> : trialResults.length ? <div className="mt-4 space-y-3">{trialResults.map((result) => <details key={result.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer font-bold text-slate-900 dark:text-slate-100">{result.studentName} · {result.category} · {new Date(result.completedAt).toLocaleString()}</summary><div className="relative mt-3 overflow-hidden rounded-xl border border-indigo-100 p-4 dark:border-slate-700"><span aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -rotate-12 text-3xl font-black text-indigo-600/10">Brainorax Trial</span><h3 className="font-bold text-slate-900 dark:text-white">Result</h3><p className="mt-2 text-sm text-slate-800 dark:text-slate-200">{result.report?.summary || "Result summary is being prepared."}</p><h4 className="mt-4 text-xs font-black uppercase text-slate-700 dark:text-slate-300">Career paths to explore</h4><ul className="mt-2 list-disc pl-5 text-sm text-slate-800 dark:text-slate-200">{(result.report?.topCareers || []).slice(0,3).map((career,index)=><li key={index}>{career.title}{career.cluster ? ` · ${career.cluster}` : ""}</li>)}</ul><h4 className="mt-4 text-xs font-black uppercase text-slate-700 dark:text-slate-300">Career guidebook steps</h4><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-200">{(result.report?.roadmap || []).slice(0,5).map((step,index)=><li key={index}>{step}</li>)}</ol><a href={`/school/student-guidebook?studentId=${encodeURIComponent(result.studentId)}`} className="btn-primary mt-4 inline-flex px-4 py-2 text-xs font-bold">Open full career guidebook →</a></div></details>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">Completed assessment results will appear here.</p>}</section> : <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="border-b border-slate-200 p-5 dark:border-slate-800"><h2 className="font-extrabold text-slate-900 dark:text-white">Student assessment progress</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Results and progress for students in this institution.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Name</th><th className="p-3">Class</th><th className="p-3">Top career</th><th className="p-3">Mindset</th><th className="p-3">Aptitude</th></tr></thead><tbody>{stats.students.map((student)=><tr key={student.id} className="border-t border-slate-200 text-slate-800 dark:border-slate-800 dark:text-slate-200"><td className="p-3 font-semibold">{student.name}</td><td className="p-3">{student.classGrade}</td><td className="p-3">{student.topCareer || "Pending"}</td><td className="p-3">{student.mindsetScore ?? "—"}</td><td className="p-3">{student.aptitudeScore ?? "—"}</td></tr>)}</tbody></table>{!stats.students.length ? <p className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">No student assessment records yet.</p> : null}</div></section> : null}

          {activeSection === "school-settings" && isPrincipal ? <div className="space-y-5">{feeLedger}<SchoolCustomDomain isPaid={hasActivePlan} /></div> : null}
        </div>
      </div>
    </div>
  </AppShell>;
}





