"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { SchoolVideoGallery } from "@/components/school-video-gallery";
import { InstitutionSignInHelp } from "@/components/institution-signin-help";
import { SchoolCustomDomain } from "@/components/school-custom-domain";
import type { SchoolStudent, User } from "@/lib/types";

type SafeSchool = { id: string; name: string; principalName: string; institutionType: string; enabledCategories: string[]; seatLimit: number | null; status: string; demoOnly?: boolean; demoExpiresAt?: string | null; planCode?: string | null; planAmount?: number | null; paymentStatus?: string | null; subscriptionEndsAt?: string | null };
type Member = { id: string; name: string; phone: string; category: string; classSection?: string | null; assignedTeacherName?: string | null; approvedByTeacherName?: string | null; role: "student" | "teacher"; createdAt: string; approvalStatus?: "pending" | "approved"; assessment: { top_career: string | null; completed_at?: string | null } | null };
type MemberSummary = { studentCount: number; offlinePaidCount: number; onlinePaidCount: number; assessmentCompletedCount: number; assessmentPendingCount: number };
type Invite = { id: string; role: "student" | "teacher"; default_category: string; school_wide?: boolean; assigned_sections?: string[]; payment_method?: "free" | "razorpay" | "offline"; approval_required?: boolean; max_uses: number; used_count: number; expires_at: string; revoked_at: string | null; created_at: string; createdByName?: string; inviteUrl?: string | null };
type FeeAccounts = { studentAccessMode: "free" | "paid"; studentFeePaise: number; directSchoolAmountPaise: number; directSchoolStudents: number; teachers: Array<{ teacherId: string; teacherName: string; approvedStudents: number; pendingAmountPaise: number; paidAmountPaise: number; pendingStudents: number; paidStudents: number }>; settlements: Array<{ id: string; teacherId: string; principalName: string; amountPaise: number; paidAt: string }> };
type InviteDomainStatus = { domain: string | null; dnsVerified: boolean; httpsReady: boolean; usingCustomDomain: boolean };
type TrialResult = { id: string; studentId: string; studentName: string; category: string; completedAt: string; report: { topCareers?: { title: string; cluster?: string }[]; strengths?: string[]; summary?: string; roadmap?: string[] } | null };

type Stats = {
  school?: SafeSchool;
  students: SchoolStudent[];
  byClass: Record<string, number>;
  clusters: Record<string, number>;
};

const EMPTY_STATS: Stats = { students: [], byClass: {}, clusters: {} };
const TEACHER_GRADES = ["9", "10", "11", "12", "After Graduate"] as const;
const TEACHER_SECTIONS = ["A", "B", "C", "D", "E", "F", "G"] as const;

function assessmentCategoryForGrade(grade: string) {
  if (grade === "9" || grade === "10") return "Class 9–10";
  if (grade === "11" || grade === "12") return "Class 11–12";
  return grade === "After Graduate" ? "After Graduate" : "";
}

function teacherClassSection(grade: string, section: string) {
  return grade === "After Graduate" ? `After Graduate ${section}` : `${grade}${section}`;
}

export default function SchoolDash() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [nowMs, setNowMs] = useState(0);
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
  const [category, setCategory] = useState("");
  const [inviteRole, setInviteRole] = useState<"student" | "teacher">("student");
  const [teacherGrade, setTeacherGrade] = useState("9");
  const [teacherSectionToAdd, setTeacherSectionToAdd] = useState("");
  const [teacherSections, setTeacherSections] = useState<string[]>([]);
  const [maxUses, setMaxUses] = useState("1");
  const [studentSeatsRemaining, setStudentSeatsRemaining] = useState<number | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [inviteDomainStatus, setInviteDomainStatus] = useState<InviteDomainStatus | null>(null);
  const [trialResults, setTrialResults] = useState<TrialResult[]>([]);
  const [trialResultError, setTrialResultError] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberMessage, setMemberMessage] = useState("");
  const [copiedInviteId, setCopiedInviteId] = useState("");
  const [revokingInviteId, setRevokingInviteId] = useState("");
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const requestedSection = new URLSearchParams(window.location.search).get("section");
    if (["members", "results", "school-settings"].includes(requestedSection || "")) setActiveSection(requestedSection || "overview");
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
    const updateNow = () => setNowMs(Date.now());
    updateNow();
    const timer = window.setInterval(updateNow, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!studentSeatsRemaining || studentSeatsRemaining < 1) return;
    setMaxUses((current) => {
      const requested = Number(current);
      return requested > studentSeatsRemaining ? String(studentSeatsRemaining) : current;
    });
  }, [studentSeatsRemaining]);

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
      const [statsResult, membersResult, invitesResult, feesResult] = await Promise.allSettled([
        api<Stats>("/api/school/stats").then((value) => {
          if (alive) {
            setStats(value);
            setStatsLoading(false);
            if (value.school?.demoOnly) setMaxUses("1");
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

  async function createInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMemberLoading(true);
    setMemberMessage("");
    try {
      const requestedUses = inviteRole === "teacher" ? 1 : Math.max(1, Number(maxUses) || 1);
      const inviteCategory = inviteRole === "teacher" ? assessmentCategoryForGrade(teacherGrade) : category;
      const assignedSections = inviteRole === "teacher" ? teacherSections.map((section) => teacherClassSection(teacherGrade, section)) : [];
      const result = await api<{ invite: Invite; inviteUrl: string; domainStatus?: InviteDomainStatus }>("/api/school/invites", {
        method: "POST", body: JSON.stringify({ category: inviteCategory, role: inviteRole, schoolWide: inviteRole === "student", classSections: assignedSections, paymentMethod: "offline", maxUses: requestedUses }),
      });
      if (result.domainStatus) setInviteDomainStatus(result.domainStatus);
      const invite = { ...result.invite, inviteUrl: result.inviteUrl };
      setInvites((current) => [invite, ...current]);
      if (inviteRole === "student") setStudentSeatsRemaining((current) => current === null ? current : Math.max(0, current - requestedUses));
      setMemberMessage(result.domainStatus?.domain && result.domainStatus.dnsVerified && !result.domainStatus.httpsReady
        ? `Invitation created with the secure Brainorax link. ${result.domainStatus.domain} has DNS verified, but its HTTPS certificate is not ready yet.`
        : invite.role === "student"
          ? `Reusable school-wide registration link created for up to ${requestedUses} students. Students select category and an assigned class/section; their teacher allows access after collecting fees.`
          : `Teacher invitation created for ${teacherGrade} · sections ${assignedSections.join(", ")}. Share it with the teacher.`);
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
  const trialRoleMemberCount = members.filter((member) => member.role === inviteRole).length;
  const trialRoleReservedCount = invites.filter((invite) => invite.role === inviteRole && !invite.revoked_at && new Date(invite.expires_at).getTime() > nowMs)
    .reduce((sum, invite) => sum + Math.max(0, invite.max_uses - invite.used_count), 0);
  const trialRoleSlotsRemaining = Math.max(0, (inviteRole === "teacher" ? 2 : 3) - trialRoleMemberCount - trialRoleReservedCount);
  const activeSchoolStudentLink = invites.some((invite) => invite.role === "student" && invite.school_wide && !invite.revoked_at && new Date(invite.expires_at).getTime() > nowMs && invite.used_count < invite.max_uses);

  const inviteForm = <form onSubmit={createInvite} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
    <div><h2 className="font-extrabold text-slate-900 dark:text-white">School invitations</h2><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Create reusable student links for all enabled categories. You can create multiple links up to the remaining seats in your plan, plus single-use teacher invitations.</p></div>
    {inviteDomainStatus?.domain ? <p role="status" className={`mt-3 rounded-xl border p-3 text-xs leading-5 ${inviteDomainStatus.usingCustomDomain ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100" : "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"}`}>
      {inviteDomainStatus.usingCustomDomain
        ? `Student and teacher invitation links use your secure school domain: ${inviteDomainStatus.domain}.`
        : inviteDomainStatus.dnsVerified
          ? `DNS for ${inviteDomainStatus.domain} is verified, but HTTPS is not ready (the browser may show an SSL error). New invitations will use the secure Brainorax link until your domain provider provisions a certificate and routes this hostname to the proxy.`
          : `Your custom domain ${inviteDomainStatus.domain} is not DNS-verified yet. Invitation links will use the secure Brainorax link until domain setup is complete.`}
    </p> : null}
    {isPrincipal && hasActivePlan ? <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Student access and fee</h3><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Choose whether future student approvals require an offline school fee. This setting applies to all teachers in this school.</p><div className="mt-3 flex flex-wrap items-end gap-3"><label className="min-w-48 flex-1 text-xs font-semibold text-slate-800 dark:text-slate-200">Access and fee<select value={feeAccessMode} onChange={(event) => setFeeAccessMode(event.target.value === "paid" ? "paid" : "free")} className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"><option value="free">Free access · ₹0</option><option value="paid">Paid offline at school</option></select></label>{feeAccessMode === "paid" ? <label className="min-w-36 flex-1 text-xs font-semibold text-slate-800 dark:text-slate-200">Fee per student (₹)<input type="number" min="1" max="1000000" step="0.01" value={feeAmountInput} onChange={(event) => setFeeAmountInput(event.target.value)} className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="e.g. 100" /></label> : null}<button type="button" disabled={feeSettingsSaving} onClick={() => void saveSchoolStudentFee()} className="btn-primary px-4 py-2 text-xs disabled:opacity-50">{feeSettingsSaving ? "Saving…" : "Save fee setting"}</button></div>{feeSettingsMessage ? <p role="status" className="mt-3 rounded-lg bg-white/80 p-2 text-xs leading-5 text-slate-700 dark:bg-slate-900 dark:text-slate-200">{feeSettingsMessage}</p> : null}</div> : null}
    <label className="mt-4 block text-xs font-bold text-slate-800 dark:text-slate-200">Invite as<select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as "student" | "teacher")} className="mt-1.5 w-full rounded-xl border border-violet-200 bg-white px-3 py-3 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="student">School-wide student link</option><option value="teacher">Teacher</option></select></label>
     {inviteRole === "teacher" ? <label className="mt-3 block text-xs font-bold text-slate-800 dark:text-slate-200">Assessment category<select required value={teacherGrade} onChange={(event) => { setTeacherGrade(event.target.value); setTeacherSections([]); setTeacherSectionToAdd(""); }} className="mt-1.5 w-full rounded-xl border border-violet-100 bg-white px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="">Choose enabled category</option>{TEACHER_GRADES.map((grade) => { const mappedCategory = assessmentCategoryForGrade(grade); const isEnabled = enabledCategories.includes(mappedCategory); return <option key={grade} value={grade} disabled={!isEnabled}>{grade === "After Graduate" ? grade : `Class ${grade}`}{isEnabled ? "" : " · not enabled"}</option>; })}</select></label> : null}
     {isPrincipal && inviteRole === "teacher" ? <div className="mt-3 text-xs font-bold text-slate-800 dark:text-slate-200"><label htmlFor="teacher-section-picker">Assigned class / sections</label><div className="mt-1.5 flex flex-wrap gap-2"><select id="teacher-section-picker" value={teacherSectionToAdd} onChange={(event) => { const section = event.target.value; setTeacherSectionToAdd(""); if (section && !teacherSections.includes(section)) setTeacherSections((current) => [...current, section]); }} className="min-w-48 flex-1 rounded-xl border border-violet-100 bg-white px-3 py-3 font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="">Choose section A–G</option>{TEACHER_SECTIONS.map((section) => <option key={section} value={section} disabled={teacherSections.includes(section)}>{section}</option>)}</select></div>{teacherSections.length ? <div className="mt-2 flex flex-wrap gap-2">{teacherSections.map((section) => <button key={section} type="button" onClick={() => setTeacherSections((current) => current.filter((item) => item !== section))} aria-label={`Remove section ${teacherClassSection(teacherGrade, section)}`} className="rounded-full bg-indigo-50 px-3 py-1.5 font-semibold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">{teacherClassSection(teacherGrade, section)} ×</button>)}</div> : <span className="mt-1 block font-normal text-slate-500">Choose one or more sections. Students can select only classes assigned to a teacher.</span>}</div> : null}
    {!enabledCategories.length ? <p role="note" className="mt-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">No assessment categories are enabled for this school yet, so an invitation cannot be created. Ask the school administrator to enable a category.</p> : null}
    {inviteRole === "student" ? <>
      <label className="mt-3 block text-xs font-bold text-slate-800 dark:text-slate-200">Students allowed on this link<input type="number" min={1} max={studentSeatsRemaining ?? 0} value={maxUses} onChange={(event) => { const value = event.target.value; const requested = Number(value); setMaxUses(studentSeatsRemaining && requested > studentSeatsRemaining ? String(studentSeatsRemaining) : value); }} className="mt-1.5 w-full rounded-xl border border-violet-100 bg-white px-3 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" /></label>
      {activeSchoolStudentLink ? <p role="status" className="mt-2 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">Your existing links remain active. You can create another link for the remaining seats shown below.</p> : null}
    </> : <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200">Teacher links are single-use. Trial limit: 2 teacher accounts total.</p>}
     <button disabled={memberLoading || enabledCategories.length === 0 || (inviteRole === "teacher" && (!enabledCategories.includes(assessmentCategoryForGrade(teacherGrade)) || teacherSections.length === 0)) || Boolean(isTrial && inviteRole === "teacher" && trialRoleSlotsRemaining === 0) || Boolean(inviteRole === "student" && (!studentSeatsRemaining || Number(maxUses) < 1 || Number(maxUses) > studentSeatsRemaining))} className="btn-primary mt-4 w-full py-3 text-sm font-bold disabled:opacity-50">{memberLoading ? "Creating invitation…" : `Create ${inviteRole === "student" ? "school-wide student" : "teacher"} invitation link`}</button>
    {memberMessage ? <p role="status" className="mt-3 rounded-xl bg-slate-100 p-3 text-xs leading-5 text-slate-800 dark:bg-slate-900 dark:text-slate-200">{memberMessage}</p> : null}
    <p className="mt-3 text-[11px] leading-5 text-slate-600 dark:text-slate-400">{inviteRole === "student" ? `${studentSeatsRemaining ?? 0} student seat(s) remain after active invitations.` : `${trialRoleSlotsRemaining} teacher trial slot(s) remain. Teacher links allow one registration.`}</p>
    <div className="mt-5 space-y-2">{invites.filter((invite) => invite.role === inviteRole).slice(0, 8).map((invite) => {
      const inactive = Boolean(invite.revoked_at) || new Date(invite.expires_at).getTime() <= nowMs || invite.used_count >= invite.max_uses;
      return <article key={invite.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"><div className="mb-2 flex items-center justify-between gap-2"><p className="truncate font-semibold text-indigo-700 dark:text-cyan-300">{stats.school?.name || "School workspace"}</p><p className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">Created by {invite.createdByName || "school staff"}</p></div><div className="flex justify-between gap-2 text-slate-800 dark:text-slate-200"><strong className="capitalize">{invite.role} · {invite.role === "student" && invite.school_wide ? "All categories" : invite.default_category}{invite.role === "teacher" && invite.assigned_sections?.length ? ` · ${invite.assigned_sections.join(", ")}` : ""}</strong><span>{invite.used_count}/{invite.max_uses} used</span></div>{invite.role === "student" ? <p className="mt-1 font-semibold text-slate-600 dark:text-slate-300">{invite.approval_required ? "School payment · teacher approval required" : invite.payment_method === "offline" ? "Offline · receipt code required" : invite.payment_method === "razorpay" ? "Online · gateway payment" : "Free access"}</p> : null}{invite.inviteUrl ? <div className="mt-2 flex items-center gap-2"><input readOnly aria-label={`${stats.school?.name || "School"} ${invite.role} invitation link`} value={invite.inviteUrl} onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1 truncate rounded-lg bg-slate-100 px-2 py-2 text-indigo-700 dark:bg-slate-900 dark:text-cyan-300" /><button type="button" disabled={inactive} onClick={() => void copyInviteLink(invite)} className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{inactive ? "Used / expired" : copiedInviteId === invite.id ? "Copied" : "Copy link"}</button></div> : <p className="mt-1 text-slate-600 dark:text-slate-400">This older link was created before secure link recovery. Create a new invitation to get a copyable link here.</p>}<div className="mt-2 flex items-center justify-between gap-2"><p className="text-[10px] text-slate-600 dark:text-slate-400">Expires {new Date(invite.expires_at).toLocaleDateString()}{invite.revoked_at ? " · revoked" : ""}</p>{isPrincipal && !invite.revoked_at && invite.used_count < invite.max_uses && new Date(invite.expires_at).getTime() > nowMs ? <button type="button" disabled={revokingInviteId === invite.id} onClick={() => void revokeInvite(invite)} className="rounded-lg border border-rose-200 px-2 py-1 text-[10px] font-bold text-rose-700 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300">{revokingInviteId === invite.id ? "Revoking…" : "Revoke unused link"}</button> : null}</div></article>;
    })}</div>
  </form>;
  const accountList = <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="flex items-start justify-between gap-3"><div><h2 className="font-extrabold text-slate-900 dark:text-white">{isPrincipal ? "Institution accounts" : "My assigned students"}</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{isPrincipal ? "Students are routed to the teacher assigned to their category and class/section." : "Only students assigned to your categories and class/sections appear here."}</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">{members.length} {isPrincipal ? "accounts" : "students"}</span></div>{memberMessage ? <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{memberMessage}</p> : null}<div className="mt-4 max-h-[640px] space-y-2 overflow-auto">{members.length ? members.map((member) => <article key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><div className="min-w-0 flex-1"><p className="whitespace-normal break-words text-sm font-bold text-slate-900 dark:text-slate-100">{member.name} <span className="ml-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[9px] uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">{member.role}</span></p><p className="mt-1 whitespace-normal break-words text-xs text-slate-600 dark:text-slate-300">{member.phone} · {member.category}{member.classSection ? ` · ${member.classSection}` : ""}{isPrincipal && member.assignedTeacherName ? ` · ${member.assignedTeacherName}` : ""}</p>{member.role === "student" && member.approvalStatus === "approved" ? <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Allowed by: {member.approvedByTeacherName || "School principal"}</p> : null}{member.role === "student" && member.approvalStatus === "pending" ? <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">School fee to collect: ₹{(studentFeePaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })} · teacher records it when allowing access</p> : null}</div><div className="flex items-center gap-3 text-right text-xs text-slate-800 dark:text-slate-200"><div><p>{member.role === "student" ? member.approvalStatus === "pending" ? "Pending teacher approval" : member.assessment?.top_career || (member.assessment ? "Assessment completed" : "Assessment not completed") : "Staff access"}</p><p className="mt-1 text-slate-500 dark:text-slate-400">{new Date(member.createdAt).toLocaleDateString()}</p></div>{member.role === "student" && member.approvalStatus === "pending" ? <button type="button" onClick={() => void allowStudent(member.id)} className="btn-primary px-3 py-2 text-xs">{feeAccounts?.studentAccessMode === "paid" && studentFeePaise > 0 ? user?.role === "school" ? "Principal received · allow" : "Fee collected · allow" : "Allow test"}</button> : null}</div></article>) : <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">{isPrincipal ? "No linked teacher or student accounts yet." : "No students have registered for your assigned category/sections yet."}</p>}</div></section>;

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
            <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5 dark:border-cyan-900 dark:bg-cyan-950/30"><h2 className="font-extrabold text-slate-900 dark:text-white">Enabled assessment categories</h2><div className="mt-3 flex flex-wrap gap-2">{enabledCategories.map((item) => <span key={item} className="rounded-full border border-cyan-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-cyan-800 dark:bg-slate-900 dark:text-slate-100">{item}</span>)}</div><p className="mt-3 text-xs leading-5 text-slate-700 dark:text-slate-300">Share the Teacher &amp; student sign-in link at the top of this dashboard. It uses your connected school domain when HTTPS is ready.</p></section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><h2 className="font-extrabold text-slate-900 dark:text-white">Top career clusters</h2>{Object.keys(stats.clusters).length ? <div className="mt-4 space-y-3">{Object.entries(stats.clusters).map(([key,value])=><div key={key}><div className="flex justify-between gap-3 text-sm text-slate-800 dark:text-slate-200"><span>{key}</span><span>{value}</span></div><div className="mt-1.5 h-2 rounded-full bg-violet-100 dark:bg-slate-800"><div className="h-full rounded-full bg-violet-600 dark:bg-cyan-500" style={{width:`${(value/maxCluster)*100}%`}}/></div></div>)}</div> : <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Career clusters appear after students complete assessments.</p>}</section>
          </> : null}

          {activeSection === "members" ? isPrincipal ? <div className="min-w-0">{inviteForm}</div> : <div className="min-w-0 space-y-5">{accountList}{feeLedger}</div> : null}

          {activeSection === "help" ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">School help center</p><h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">School walkthrough videos</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Watch the latest school setup and workspace guides.</p></div><SchoolVideoGallery /></section> : null}

          {activeSection === "results" ? isTrial ? <section className="print:hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div><h2 className="font-extrabold text-slate-900 dark:text-white">Student results & career guidebooks</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Trial reports include the Brainorax watermark; downloads and printing are disabled.</p></div>{trialResultError ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">{trialResultError}</p> : trialResults.length ? <div className="mt-4 space-y-3">{trialResults.map((result) => <details key={result.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer font-bold text-slate-900 dark:text-slate-100">{result.studentName} · {result.category} · {new Date(result.completedAt).toLocaleString()}</summary><div className="relative mt-3 overflow-hidden rounded-xl border border-indigo-100 p-4 dark:border-slate-700"><span aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -rotate-12 text-3xl font-black text-indigo-600/10">Brainorax Trial</span><h3 className="font-bold text-slate-900 dark:text-white">Result</h3><p className="mt-2 text-sm text-slate-800 dark:text-slate-200">{result.report?.summary || "Result summary is being prepared."}</p><h4 className="mt-4 text-xs font-black uppercase text-slate-700 dark:text-slate-300">Career paths to explore</h4><ul className="mt-2 list-disc pl-5 text-sm text-slate-800 dark:text-slate-200">{(result.report?.topCareers || []).slice(0,3).map((career,index)=><li key={index}>{career.title}{career.cluster ? ` · ${career.cluster}` : ""}</li>)}</ul><h4 className="mt-4 text-xs font-black uppercase text-slate-700 dark:text-slate-300">Career guidebook steps</h4><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-200">{(result.report?.roadmap || []).slice(0,5).map((step,index)=><li key={index}>{step}</li>)}</ol><a href={`/school/student-guidebook?studentId=${encodeURIComponent(result.studentId)}`} className="btn-primary mt-4 inline-flex px-4 py-2 text-xs font-bold">Open full career guidebook →</a></div></details>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">Completed assessment results will appear here.</p>}</section> : <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="border-b border-slate-200 p-5 dark:border-slate-800"><h2 className="font-extrabold text-slate-900 dark:text-white">Student assessment progress</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Results and progress for students in this institution.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Name</th><th className="p-3">Class</th><th className="p-3">Top career</th><th className="p-3">Mindset</th><th className="p-3">Aptitude</th></tr></thead><tbody>{stats.students.map((student)=><tr key={student.id} className="border-t border-slate-200 text-slate-800 dark:border-slate-800 dark:text-slate-200"><td className="p-3 font-semibold">{student.name}</td><td className="p-3">{student.classGrade}</td><td className="p-3">{student.topCareer || "Pending"}</td><td className="p-3">{student.mindsetScore ?? "—"}</td><td className="p-3">{student.aptitudeScore ?? "—"}</td></tr>)}</tbody></table>{!stats.students.length ? <p className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">No student assessment records yet.</p> : null}</div></section> : null}

          {activeSection === "school-settings" && isPrincipal ? <div className="space-y-5">{accountList}{feeLedger}<SchoolCustomDomain isPaid={hasActivePlan} /></div> : null}
        </div>
      </div>
    </div>
  </AppShell>;
}
