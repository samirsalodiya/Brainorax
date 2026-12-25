"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { api } from "@/lib/auth-client";
import type { User } from "@/lib/types";

type SchoolWorkspaceData = {
  partners: Array<{ id: string; name: string; company: string; email: string; phone: string; status: string; plan_code: string; plan_expires_at: string | null; created_at: string }>;
  rosters: Array<{ id: string; schoolId: string; schoolName: string; name: string; classGrade: string; phone: string; userId: string | null; userEmail: string | null }>;
  teachers: Array<{ id: string; schoolId: string; schoolName: string; name: string; email: string; phone: string }>;
  schools: Array<{
    id: string;
    partnerId: string | null;
    name: string;
    principalName: string;
    email: string;
    phone: string;
    createdAt: string;
    studentCount: number;
    linkedStudentCount: number;
    teacherCount: number;
    institutionType: string;
    enabledCategories: string[];
    seatLimit: number | null;
    status: string;
    demoOnly: boolean;
    demoExpiresAt: string;
    tenantSlug: string;
    planCode: string;
    planAmount: number | null;
    paymentStatus: string;
    paymentReference: string;
    paymentLinkId: string;
    paymentLinkUrl: string;
    subscriptionStartedAt: string;
    subscriptionEndsAt: string;
    customDomain: string | null;
    domainVerified: boolean;
  }>;
  summary: { instituteCount: number; rosteredStudents: number; linkedStudents: number };
  requests: Array<{
    id: string; institution_name: string; contact_name: string; email: string; phone: string;
    institution_type: string; requested_categories: string[]; expected_students: number;
    plan_code: string; plan_amount: number | null;
    message: string | null; status: "pending" | "approved" | "rejected"; created_at: string;
  }>;
};

type SchoolCredentials = { loginUrl: string; email: string; initialPassword: string; tenantSlug: string };
type SchoolCompPass = { id: string; label: string; code: string | null; eligible_plan_codes: string[]; max_redemptions: number; redeemed_count: number; is_active: boolean; expires_at: string | null; created_at: string };
type SchoolCompPassList = { passes: SchoolCompPass[] };

type SchoolOperations = {
  auditLog: Array<{ id: number; actor_email: string | null; action: string; school_id: string | null; school_name: string | null; details: Record<string, unknown>; created_at: string }>;
  webhooks: Array<{ event_id: string; event_type: string; order_id: string | null; payment_id: string | null; processing_status: string; error_message: string | null; received_at: string; processed_at: string | null }>;
  couponRedemptions: Array<{ id: string; school_name: string; coupon_label: string; discount_percent: number; order_id: string; plan_code: string; original_amount: number; charged_amount: number; status: string; created_at: string; redeemed_at: string | null }>;
  complimentaryGrants: Array<{ id: string; school_name: string; pass_label: string; plan_code: string; granted_amount: number; granted_until: string; created_at: string }>;
};

type WorkspaceTab = "overview" | "institutions" | "categories" | "plans" | "branding" | "operations";

const navigation: Array<{ id: WorkspaceTab; label: string; icon: string; detail: string }> = [
  { id: "overview", label: "Overview", icon: "▦", detail: "B2B workspace summary" },
  { id: "institutions", label: "Institutions", icon: "▤", detail: "Schools and colleges" },
  { id: "categories", label: "Category tracks", icon: "◎", detail: "Assessment access" },
  { id: "plans", label: "Plans & seats", icon: "◈", detail: "Capacity framework" },
  { id: "branding", label: "Branding & links", icon: "↗", detail: "Institute portals" },
  { id: "operations", label: "Operations & billing log", icon: "◷", detail: "Webhooks and grants" },
];

const tracks = [
  { name: "Class 9–10", note: "Stream exploration and early career discovery", tone: "cyan" },
  { name: "Class 11–12", note: "Subject choices and career direction", tone: "violet" },
  { name: "After Graduate", note: "Career direction and next-step planning", tone: "amber" },
];

function downloadPartnerRoster(partner: SchoolWorkspaceData["partners"][number], schools: SchoolWorkspaceData["schools"], rosters: SchoolWorkspaceData["rosters"], teachers: SchoolWorkspaceData["teachers"]) {
  const quote = (value: unknown) => `"${String(value ?? "").replaceAll("\"", "\"\"")}"`;
  const rows: string[][] = [["Partner company", "Partner contact", "Partner email", "Partner phone", "Partner plan", "Partner status", "Partner plan expiry", "School", "Principal", "School email", "School phone", "School plan", "Payment status", "Record type", "Name", "Class", "Mobile", "Account email"]];
  if (!schools.length) rows.push([partner.company, partner.name, partner.email, partner.phone, partner.plan_code, partner.status, partner.plan_expires_at || "No paid-plan expiry", "No linked school yet", "", "", "", "", "", "Partner summary", partner.name, "", partner.phone, partner.email]);
  for (const school of schools) {
    const students = rosters.filter((student) => student.schoolId === school.id);
    const schoolTeachers = teachers.filter((teacher) => teacher.schoolId === school.id);
    const base = [partner.company, partner.name, partner.email, partner.phone, partner.plan_code, partner.status, partner.plan_expires_at || "No paid-plan expiry", school.name, school.principalName, school.email, school.phone, school.planCode, school.paymentStatus];
    if (!students.length && !schoolTeachers.length) rows.push([...base, "School", "", "", "", ""]);
    for (const student of students) rows.push([...base, "Student", student.name, student.classGrade, student.phone, student.userEmail || "Not linked"]);
    for (const teacher of schoolTeachers) rows.push([...base, "Teacher", teacher.name, "", teacher.phone, teacher.email]);
  }
  const csv = `\uFEFF${rows.map((row) => row.map(quote).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${partner.company.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "partner"}-schools-and-roster.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function MetricCard({ label, value, note, accent }: { label: string; value: number | string; note: string; accent: string }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-slate-500 dark:text-slate-400">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-xl border ${accent}`}>▣</span>
      </div>
      <p className="mt-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{note}</p>
    </article>
  );
}

function localDateTimeValue(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function SchoolWorkspacePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<SchoolWorkspaceData | null>(null);
  const [tab, setTab] = useState<WorkspaceTab>("overview");
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyRequest, setBusyRequest] = useState("");
  const [credentials, setCredentials] = useState<SchoolCredentials | null>(null);
  const [notice, setNotice] = useState("");
  const [paymentReferences, setPaymentReferences] = useState<Record<string, string>>({});
  const [quotedAmounts, setQuotedAmounts] = useState<Record<string, string>>({});
  const [paymentLinks, setPaymentLinks] = useState<Record<string, string>>({});
  const [accessExpiry, setAccessExpiry] = useState<Record<string, string>>({});
  const [schoolCompPasses, setSchoolCompPasses] = useState<SchoolCompPass[]>([]);
  const [compPassLabel, setCompPassLabel] = useState("");
  const [compPassUseLimit, setCompPassUseLimit] = useState("1");
  const [compPassExpiry, setCompPassExpiry] = useState("");
  const [compPassPlans, setCompPassPlans] = useState<string[]>(["students_150", "students_400", "students_600"]);
  const [copiedCompPassId, setCopiedCompPassId] = useState("");
  const [passRecoveryInput, setPassRecoveryInput] = useState<Record<string, string>>({});
  const [compPassError, setCompPassError] = useState("");
  const [compPassBusy, setCompPassBusy] = useState(false);
  const [schoolOperations, setSchoolOperations] = useState<SchoolOperations | null>(null);
  const [operationsError, setOperationsError] = useState("");
  const [operationsBusy, setOperationsBusy] = useState(false);
  const [viewPartnerId, setViewPartnerId] = useState<string | null>(null);

  useEffect(() => {
    const updateClock = () => setCurrentTime(Date.now());
    updateClock();
    const interval = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const me = await api<{ user: User | null }>("/api/me");
        if (!active) return;
        if (!me.user || me.user.role !== "admin") {
          router.replace("/admin");
          return;
        }
        setUser(me.user);
        const result = await api<SchoolWorkspaceData>("/api/admin/schools");
        if (active) setData(result);
        try { const passResult = await api<SchoolCompPassList>("/api/admin/school-comp-passes"); if (active) setSchoolCompPasses(passResult.passes); }
        catch (passLoadError) { if (active) setCompPassError(passLoadError instanceof Error ? passLoadError.message : "Could not load complimentary passes."); }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load the school workspace.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [router]);

  const currentTab = useMemo(() => navigation.find((item) => item.id === tab), [tab]);

  async function refreshSchoolOperations() {
    setOperationsBusy(true); setOperationsError("");
    try { setSchoolOperations(await api<SchoolOperations>("/api/admin/school-operations")); }
    catch (cause) { setOperationsError(cause instanceof Error ? cause.message : "Could not load school billing operations."); }
    finally { setOperationsBusy(false); }
  }

  useEffect(() => {
    if (tab === "operations" && !schoolOperations && !operationsBusy) void refreshSchoolOperations();
  // refresh only when the admin opens Operations for the first time; manual refresh is available below.
  }, [tab]);

  async function createSchoolCompPass() {
    setCompPassBusy(true); setCompPassError("");
    try {
      const result = await api<{ pass: SchoolCompPass; code: string }>("/api/admin/school-comp-passes", { method: "POST", body: JSON.stringify({ label: compPassLabel, maxRedemptions: Number(compPassUseLimit), expiresAt: compPassExpiry || null, eligiblePlanCodes: compPassPlans }) });
      setSchoolCompPasses((current) => [result.pass, ...current]); setCompPassLabel(""); setCompPassExpiry(""); setCompPassUseLimit("1");
    } catch (cause) { setCompPassError(cause instanceof Error ? cause.message : "Could not create the complimentary pass."); }
    finally { setCompPassBusy(false); }
  }

  async function copySchoolCompPass(pass: SchoolCompPass) {
    if (!pass.code) return;
    try {
      await navigator.clipboard.writeText(pass.code);
      setCopiedCompPassId(pass.id);
      window.setTimeout(() => setCopiedCompPassId((current) => current === pass.id ? "" : current), 2000);
    } catch { setCompPassError("Could not copy the pass code. Select and copy it manually."); }
  }

  async function recoverSchoolCompPass(pass: SchoolCompPass) {
    setCompPassBusy(true); setCompPassError("");
    try {
      const result = await api<{ id: string; code: string }>("/api/admin/school-comp-passes", { method: "PATCH", body: JSON.stringify({ id: pass.id, code: passRecoveryInput[pass.id] || "" }) });
      setSchoolCompPasses((current) => current.map((item) => item.id === result.id ? { ...item, code: result.code } : item));
      setPassRecoveryInput((current) => ({ ...current, [pass.id]: "" }));
    } catch (cause) { setCompPassError(cause instanceof Error ? cause.message : "Could not restore this complimentary pass code."); }
    finally { setCompPassBusy(false); }
  }

  async function setSchoolCompPassActive(pass: SchoolCompPass, isActive: boolean) {
    setCompPassBusy(true); setCompPassError("");
    try {
      await api("/api/admin/school-comp-passes", { method: "PATCH", body: JSON.stringify({ id: pass.id, isActive }) });
      setSchoolCompPasses((current) => current.map((item) => item.id === pass.id ? { ...item, is_active: isActive } : item));
    } catch (cause) { setCompPassError(cause instanceof Error ? cause.message : "Could not update this complimentary pass."); }
    finally { setCompPassBusy(false); }
  }

  async function logout() {
    try { await api("/api/auth/logout", { method: "POST" }); } finally { router.push("/"); }
  }

  async function decideRequest(requestId: string, decision: "approve" | "reject", customAmount?: number) {
    setBusyRequest(requestId);
    setError("");
    setCredentials(null);
    try {
      const result = await api<{ credentials?: SchoolCredentials; notice?: string }>("/api/admin/schools", {
        method: "PATCH", body: JSON.stringify({ requestId, decision, customAmount }),
      });
      if (result.credentials) setCredentials(result.credentials);
      if (result.notice) setNotice(result.notice);
      setData(await api<SchoolWorkspaceData>("/api/admin/schools"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this partner request.");
    } finally {
      setBusyRequest("");
    }
  }

  async function activatePaidSchool(schoolId: string) {
    const paymentReference = paymentReferences[schoolId]?.trim() || "";
    if (paymentReference.length < 4) {
      setError("Add the Razorpay payment ID or bank/UPI reference after verifying the received payment.");
      return;
    }
    setBusyRequest(schoolId);
    setError("");
    setCredentials(null);
    try {
      const result = await api<{ credentials?: SchoolCredentials; notice?: string }>("/api/admin/schools", {
        method: "PATCH", body: JSON.stringify({ decision: "activate_paid", schoolId, paymentReference }),
      });
      if (result.credentials) setCredentials(result.credentials);
      if (result.notice) setNotice(result.notice);
      setData(await api<SchoolWorkspaceData>("/api/admin/schools"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not activate this institution.");
    } finally { setBusyRequest(""); }
  }

  async function createPaymentLink(schoolId: string) {
    setBusyRequest(schoolId);
    setError("");
    try {
      const result = await api<{ paymentLinkUrl: string }>("/api/admin/schools", {
        method: "PATCH", body: JSON.stringify({ decision: "create_payment_link", schoolId }),
      });
      setPaymentLinks((current) => ({ ...current, [schoolId]: result.paymentLinkUrl }));
      setData(await api<SchoolWorkspaceData>("/api/admin/schools"));
      setNotice("Payment link created. Send this link to the institution; verify the successful payment in Razorpay before activating its workspace.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the Razorpay payment link.");
    } finally { setBusyRequest(""); }
  }

  async function updateSchoolAccess(schoolId: string, status: "active" | "paused", currentExpiry: string) {
    setBusyRequest(schoolId); setError(""); setNotice("");
    const expiresAt = accessExpiry[schoolId] ?? localDateTimeValue(currentExpiry);
    try {
      await api("/api/admin/schools", { method: "PATCH", body: JSON.stringify({ decision: "update_access", schoolId, status, expiresAt }) });
      setData(await api<SchoolWorkspaceData>("/api/admin/schools"));
      setNotice(status === "active" ? "Institution access is active." : "Institution access has been deactivated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update institution access.");
    } finally { setBusyRequest(""); }
  }

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-bold text-slate-600 dark:bg-[#070b14] dark:text-slate-300">Loading B2B workspace…</div>;
  }

  const schools = data?.schools || [];
  const summary = data?.summary || { instituteCount: 0, rosteredStudents: 0, linkedStudents: 0 };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070b14] dark:text-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-[#0a0f1c] lg:flex lg:flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-5 dark:border-slate-800">
            <Logo size="responsive" href="/admin" />
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-300">B2B</span>
          </div>
          <p className="px-2 pt-6 text-[10px] font-black uppercase tracking-[.16em] text-slate-400">School & College SaaS</p>
          <nav className="mt-3 space-y-1" aria-label="B2B workspace navigation">
            {navigation.map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-current={tab === item.id ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${tab === item.id ? "border border-indigo-300/50 bg-indigo-50 text-indigo-700 shadow-sm dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-cyan-300" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"}`}>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-sm font-black dark:bg-slate-800">{item.icon}</span>
                <span className="min-w-0"><span className="block text-xs font-extrabold">{item.label}</span><span className="mt-0.5 block truncate text-[10px] text-slate-500 dark:text-slate-400">{item.detail}</span></span>
              </button>
            ))}
          </nav>
          <div className="mt-auto space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">← Main admin dashboard</Link>
            <button type="button" onClick={() => void logout()} className="w-full rounded-xl px-3 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/30">Log out</button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-[#070b14]/90">
            <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <Link href="/admin" className="lg:hidden"><Logo size="responsive" /></Link>
                <div className="hidden lg:block"><p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Brainorax · B2B workspace</p><p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{currentTab?.label}</p></div>
                <span className="lg:hidden truncate text-sm font-black">School & College SaaS</span>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/school" className="hidden rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold hover:border-indigo-400 dark:border-slate-700 sm:inline-flex">School sign-in preview</Link>
                <ThemeToggle />
                <span className="hidden max-w-36 truncate text-xs font-bold text-slate-500 dark:text-slate-300 sm:block">{user?.name || "Admin"}</span>
                <button type="button" onClick={() => void logout()} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-slate-700 lg:hidden">Exit</button>
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
              {navigation.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${tab === item.id ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>{item.label}</button>)}
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Institution management</p>
                <h1 className="mt-2 font-heading text-2xl font-black tracking-tight sm:text-3xl">School & College Workspace</h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">A separate B2B command center for institute onboarding, student access and assessment progress.</p>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"><span className="h-2 w-2 rounded-full bg-amber-500" /> Self-service billing · admin exception tools</span>
            </section>

            {error ? <div role="alert" className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}</div> : null}

            {tab === "overview" ? <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <MetricCard label="Institutions" value={summary.instituteCount} note="School and college records" accent="border-indigo-300/40 text-indigo-600 dark:border-indigo-500/30 dark:text-indigo-300" />
                <MetricCard label="Partner accounts" value={data?.partners.length || 0} note="Registered Brainorax partners" accent="border-violet-300/40 text-violet-700 dark:border-violet-500/30 dark:text-violet-300" />
                <MetricCard label="Rostered students" value={summary.rosteredStudents} note="Learners in institution rosters" accent="border-cyan-300/40 text-cyan-700 dark:border-cyan-500/30 dark:text-cyan-300" />
                <MetricCard label="Linked accounts" value={summary.linkedStudents} note="Roster entries linked to Brainorax accounts" accent="border-emerald-300/40 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300" />
                <MetricCard label="Assessment tracks" value="3" note="Class 9–10 · Class 11–12 · After Graduate" accent="border-amber-300/40 text-amber-700 dark:border-amber-500/30 dark:text-amber-300" />
              </section>

              <section className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><h2 className="text-lg font-black">Institution partners</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Institute records and current roster counts.</p></div>
                    <button type="button" onClick={() => setTab("institutions")} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold hover:border-indigo-400 dark:border-slate-700">View institutions →</button>
                  </div>
                  {schools.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead><tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500 dark:border-slate-700"><th className="px-3 py-3">Institution</th><th className="px-3 py-3">Contact</th><th className="px-3 py-3">Roster</th><th className="px-3 py-3">Plan / payment</th></tr></thead><tbody>{schools.slice(0, 6).map((school) => <tr key={school.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800"><td className="px-3 py-3"><span className="block font-extrabold">{school.name}</span><span className="mt-1 block text-[10px] text-slate-500">Principal: {school.principalName || "Not set"}</span></td><td className="px-3 py-3 text-slate-600 dark:text-slate-300"><span className="block">{school.phone ? <a href={`tel:${school.phone}`} className="font-semibold hover:underline">{school.phone}</a> : "Phone not set"}</span><span className="mt-1 block text-[10px] text-slate-500 dark:text-slate-400">{school.email || "Email not set"}</span></td><td className="px-3 py-3 font-black">{school.studentCount}/{school.seatLimit ?? "—"}</td><td className="px-3 py-3 text-slate-500">{school.planAmount ? `₹${school.planAmount.toLocaleString("en-IN")}/6 months` : "Custom / legacy"} · {school.paymentStatus}</td></tr>)}</tbody></table></div> : <div className="mt-5 rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700"><p className="font-bold">No institute records yet</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">This workspace is ready for the first school or college pilot.</p></div>}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6">
                  <p className="text-[10px] font-black uppercase tracking-[.15em] text-cyan-700 dark:text-cyan-300">Available assessment tracks</p>
                  <div className="mt-4 space-y-3">{tracks.map((track) => <article key={track.name} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><h3 className="text-sm font-extrabold">{track.name}</h3><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{track.note}</p></article>)}</div>
                </div>
              </section>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-500/25 dark:bg-indigo-500/10 sm:p-6"><h2 className="text-sm font-black">Institution self-service checkout</h2><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Fixed annual plan fees are registered from the website, paid through Razorpay with 18% GST added to the plan price, and activated after the server confirms the captured payment. Custom 600+ seat requests show GST separately in the quote; older manually created pending workspaces remain in the admin review and payment tools below.</p></div>
            </> : null}

            {credentials ? <div role="status" className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"><p className="font-black">Institution activated · copy initial credentials now</p><p className="mt-2">Login: <Link className="underline" href={credentials.loginUrl}>{credentials.loginUrl}</Link> · Email: <strong>{credentials.email}</strong> · Temporary password: <strong className="select-all">{credentials.initialPassword}</strong></p><p className="mt-1">Tenant slug: {credentials.tenantSlug}</p><p className="mt-2 text-xs">{notice}</p></div> : null}

            {tab === "institutions" ? <>
              <section className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm dark:border-violet-900/50 dark:bg-[#0d1322] sm:p-6">
                <div><h2 className="text-lg font-black">Partner accounts ({data?.partners.length || 0})</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Partner registrations are separate from school/institute workspaces. Each partner&apos;s created or invited schools appear under its account below.</p></div>
                {data?.partners.length ? <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{data.partners.map((partner) => { const linkedSchools = schools.filter((school) => school.partnerId === partner.id); const isOpen = viewPartnerId === partner.id; return <article key={partner.id} className="rounded-xl border border-violet-200 p-4 dark:border-violet-900/50"><div className="flex items-start justify-between gap-2"><div><h3 className="font-black">{partner.company}</h3><p className="mt-1 text-xs text-slate-500">{partner.name} · {partner.email}</p><p className="text-xs text-slate-500">{partner.phone}</p></div><span className="rounded-full bg-violet-100 px-2 py-1 text-[9px] font-black uppercase text-violet-800 dark:bg-violet-500/10 dark:text-violet-200">{partner.plan_code}</span></div><p className="mt-3 text-[11px] text-slate-500">Account: {partner.status} · {partner.plan_expires_at ? `plan expires ${new Date(partner.plan_expires_at).toLocaleDateString("en-IN")}` : "no paid-plan expiry"}</p><div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700"><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Linked institutions ({linkedSchools.length})</p><button type="button" onClick={() => setViewPartnerId(isOpen ? null : partner.id)} className="rounded-lg border border-violet-300 px-3 py-1.5 text-[10px] font-bold text-violet-700 dark:border-violet-800 dark:text-violet-200">{isOpen ? "Close view" : "View data"}</button></div>{isOpen && <div className="mt-3 space-y-3"><div className="grid gap-2 sm:grid-cols-2"><div className="rounded-lg bg-violet-50 p-3 text-xs dark:bg-violet-500/10"><p className="text-[9px] font-black uppercase text-violet-600 dark:text-violet-300">Partner contact</p><p className="mt-1 font-bold">{partner.name}</p><p>{partner.email}</p><p>{partner.phone}</p></div><div className="rounded-lg bg-violet-50 p-3 text-xs dark:bg-violet-500/10"><p className="text-[9px] font-black uppercase text-violet-600 dark:text-violet-300">Account summary</p><p className="mt-1">Plan: <strong>{partner.plan_code.replaceAll("_", " ")}</strong></p><p>Status: {partner.status}</p><p>Linked schools: {linkedSchools.length}</p><p>Plan expiry: {partner.plan_expires_at ? new Date(partner.plan_expires_at).toLocaleDateString("en-IN") : "No paid-plan expiry"}</p></div></div>{linkedSchools.length ? linkedSchools.map((school) => { const roster = data.rosters.filter((student) => student.schoolId === school.id); const schoolTeachers = data.teachers.filter((teacher) => teacher.schoolId === school.id); return <div key={school.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><div><h4 className="text-sm font-black">{school.name}</h4><p className="mt-1 text-[10px] text-slate-500">Principal: {school.principalName || "Not set"} · {school.email} · {school.phone}</p><p className="mt-1 text-[10px] text-slate-500">Plan: {school.planCode.replaceAll("_", " ")} · {school.paymentStatus} · {school.studentCount} students · {schoolTeachers.length} teachers</p></div><div className="mt-3 overflow-x-auto"><table className="w-full min-w-[480px] text-left text-[10px]"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="px-2 py-2">Student</th><th className="px-2 py-2">Class</th><th className="px-2 py-2">Mobile</th><th className="px-2 py-2">Account email</th></tr></thead><tbody>{roster.map((student) => <tr key={student.id} className="border-b border-slate-200/70 last:border-0 dark:border-slate-800"><td className="px-2 py-2 font-bold">{student.name}</td><td className="px-2 py-2">{student.classGrade}</td><td className="px-2 py-2">{student.phone || "—"}</td><td className="px-2 py-2">{student.userEmail || "Not linked"}</td></tr>)}</tbody></table>{!roster.length && <p className="py-3 text-center text-[10px] text-slate-500">No students are on this school roster yet.</p>}<p className="mt-2 text-[10px] font-bold text-slate-500">Teachers</p>{schoolTeachers.length ? <div className="mt-1 space-y-1">{schoolTeachers.map((teacher) => <p key={teacher.id} className="text-[10px] text-slate-600 dark:text-slate-300">{teacher.name} · {teacher.email} · {teacher.phone}</p>)}</div> : <p className="text-[10px] text-slate-500">No teacher accounts linked yet.</p>}</div></div>}) : <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900">No school workspaces linked to this partner yet. Partner account details are shown above; school and roster details will appear after the partner registers/invites a school.</p>}<button type="button" onClick={() => downloadPartnerRoster(partner, linkedSchools, data.rosters, data.teachers)} className="rounded-lg bg-emerald-700 px-3 py-2 text-[10px] font-bold text-white">Download Excel-compatible CSV</button></div>}</article>; })}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700">No partner registrations yet.</p>}
              </section>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6">
                <div><h2 className="text-lg font-black">Institutions</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Plan, payment status, enabled categories and student capacity.</p></div>
                  {schools.length ? <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{schools.map((school) => {
                    const expiry = school.demoOnly ? school.demoExpiresAt : school.subscriptionEndsAt;
                    const isExpired = Boolean(expiry && Date.parse(expiry) <= currentTime);
                    const accessLabel = isExpired ? "Expired" : school.status === "active" ? "Active" : "Deactivated";
                    return <article key={school.id} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="font-black">{school.name}</h3><p className="mt-1 text-xs capitalize text-slate-500 dark:text-slate-400">{school.institutionType} · {school.principalName || "Coordinator not set"}</p></div><span className={`rounded-full px-2 py-1 text-[9px] font-black uppercase ${accessLabel === "Active" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-amber-100 text-amber-800"}`}>{school.paymentStatus === "complimentary" ? "Complimentary" : school.paymentStatus === "pending" ? "Payment due" : accessLabel}</span></div>
                  <p className="mt-3 text-sm font-extrabold">{school.planCode === "legacy" ? "Legacy workspace" : school.planCode.replaceAll("_", " ")} {school.planAmount ? `· ₹${school.planAmount.toLocaleString("en-IN")}/6 months` : "· Custom quote"}</p>
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-xs"><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><dt className="text-slate-500">Students</dt><dd className="mt-1 text-lg font-black">{school.studentCount}/{school.seatLimit ?? "—"}</dd></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><dt className="text-slate-500">Linked</dt><dd className="mt-1 text-lg font-black">{school.linkedStudentCount}</dd></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"><dt className="text-slate-500">Teachers</dt><dd className="mt-1 text-lg font-black">{school.teacherCount}</dd></div></dl>
                  <div className="mt-4 space-y-1 text-xs"><p><span className="font-bold text-slate-500 dark:text-slate-400">Mobile: </span>{school.phone ? <a href={`tel:${school.phone}`} className="font-semibold hover:underline">{school.phone}</a> : "Not set"}</p><p className="break-all"><span className="font-bold text-slate-500 dark:text-slate-400">Email: </span>{school.email || "Not set"}</p>{school.partnerId ? <p className="text-violet-700 dark:text-violet-300"><span className="font-bold">Registered via partner: </span>{data?.partners.find((partner) => partner.id === school.partnerId)?.company || "Partner account"}</p> : null}</div><div className="mt-3 flex flex-wrap gap-1.5">{school.enabledCategories.map((category) => <span key={category} className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200">{category}</span>)}</div><p className="mt-3 text-[10px] text-slate-500">Tenant ID: {school.tenantSlug || school.id}</p><div className="mt-2 flex items-center gap-1.5"><span className="text-[10px] font-bold text-slate-500">Custom Domain:</span>{school.customDomain ? (<span className={"text-[10px] font-mono " + (school.domainVerified ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")}>{school.customDomain} {school.domainVerified ? "🟢" : "🟡"}</span>) : (<span className="text-[10px] text-slate-400">Not set</span>)}</div>
                  <div className="mt-4 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><label className="block text-[10px] font-bold text-slate-500">{school.demoOnly ? "Demo expiry" : "Subscription expiry"}<input type="datetime-local" value={accessExpiry[school.id] ?? localDateTimeValue(expiry)} onChange={(event) => setAccessExpiry((current) => ({ ...current, [school.id]: event.target.value }))} className="mt-1 w-full rounded-lg border border-slate-200 bg-transparent px-2 py-2 text-xs dark:border-slate-700" /></label><p className="mt-2 text-[10px] text-slate-500">{expiry ? `Expires: ${new Date(expiry).toLocaleString()}` : "No expiry set"}</p><div className="mt-2 flex gap-2"><button type="button" disabled={Boolean(busyRequest)} onClick={() => void updateSchoolAccess(school.id, school.status === "active" ? "active" : "paused", expiry)} className="flex-1 rounded-lg border border-indigo-300 px-2 py-2 text-[10px] font-bold text-indigo-700 disabled:opacity-50 dark:border-cyan-500/40 dark:text-cyan-200">Save expiry</button><button type="button" disabled={Boolean(busyRequest)} onClick={() => void updateSchoolAccess(school.id, school.status === "active" ? "paused" : "active", expiry)} className={`flex-1 rounded-lg px-2 py-2 text-[10px] font-bold disabled:opacity-50 ${school.status === "active" ? "border border-rose-300 text-rose-700 dark:border-rose-500/40 dark:text-rose-200" : "btn-primary"}`}>{school.status === "active" ? "Deactivate" : "Activate"}</button></div></div>
                  {school.status === "paused" && school.paymentStatus === "pending" ? <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700"><p className="text-xs font-bold">Payment link for the institution</p>{(paymentLinks[school.id] || school.paymentLinkUrl) ? <a className="mt-2 block break-all rounded-xl bg-indigo-50 p-3 text-xs font-bold text-indigo-700 underline dark:bg-indigo-500/10 dark:text-cyan-200" href={paymentLinks[school.id] || school.paymentLinkUrl} target="_blank" rel="noreferrer">{paymentLinks[school.id] || school.paymentLinkUrl}</a> : <button disabled={Boolean(busyRequest)} onClick={() => void createPaymentLink(school.id)} className="mt-2 w-full rounded-xl border border-indigo-300 px-3 py-2 text-xs font-bold text-indigo-700 disabled:opacity-50 dark:border-cyan-500/40 dark:text-cyan-200">{busyRequest === school.id ? "Creating link…" : `Create Razorpay payment link · ₹${school.planAmount?.toLocaleString("en-IN") || "—"}`}</button>}<p className="mt-2 text-[10px] leading-4 text-slate-500">Share the link with the institution. Verify “paid/captured” in Razorpay before recording the payment reference below.</p><p className="mt-4 text-xs font-bold">After verifying the payment in Razorpay:</p><input value={paymentReferences[school.id] || ""} onChange={(event) => setPaymentReferences((current) => ({ ...current, [school.id]: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-xs dark:border-slate-700" placeholder="Razorpay payment ID / UTR reference" /><button disabled={Boolean(busyRequest)} onClick={() => void activatePaidSchool(school.id)} className="btn-primary mt-2 w-full px-3 py-2 text-xs font-bold disabled:opacity-50">{busyRequest === school.id ? "Activating…" : "Record payment & activate"}</button></div> : null}
                </article>})}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">No schools or colleges have been added yet.</p>}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6"><div><h2 className="text-lg font-black">Institution registration requests <span className="ml-1 rounded-full bg-indigo-100 px-2 py-1 text-xs text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200">{data?.requests.filter((item) => item.status === "pending").length || 0} pending</span></h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Review the requested tier and categories. For custom capacity, enter the agreed six-month quote, approve to prepare a paused workspace, then contact the institution with payment steps. Access begins only after payment is verified.</p></div>{data?.requests.length ? <div className="mt-5 space-y-3">{data.requests.map((request) => <article key={request.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-[min(100%,22rem)] flex-1"><h3 className="font-black">{request.institution_name}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{request.institution_type} · {request.contact_name} · {request.email} · {request.phone}</p><p className="mt-2 text-xs">Plan: <strong>{request.plan_code.replaceAll("_", " ")}</strong> {request.plan_amount ? `· ₹${request.plan_amount.toLocaleString("en-IN")}/6 months` : "· custom quote"} · seats requested: <strong>{request.expected_students}</strong></p>{request.plan_code === "custom" && request.status === "pending" ? <label className="mt-3 block max-w-xs text-[11px] font-bold">Agreed custom six-month price (₹)<input type="number" min={1} step={1} value={quotedAmounts[request.id] || ""} onChange={(event) => setQuotedAmounts((current) => ({ ...current, [request.id]: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" placeholder="Enter quote before approval" /></label> : null}<div className="mt-2 flex flex-wrap gap-1.5">{(request.requested_categories || []).map((category) => <span key={category} className="rounded-full bg-cyan-50 px-2 py-1 text-[10px] font-bold text-cyan-800 dark:bg-cyan-500/10 dark:text-cyan-200">{category}</span>)}</div>{request.message ? <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">{request.message}</p> : null}</div><div className="flex items-center gap-2"><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-black uppercase dark:bg-slate-800">{request.status}</span>{request.status === "pending" ? <><button disabled={Boolean(busyRequest)} onClick={() => void decideRequest(request.id, "reject")} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50 dark:border-slate-700">{busyRequest === request.id ? "Saving…" : "Decline"}</button><button disabled={Boolean(busyRequest) || (request.plan_code === "custom" && !Number(quotedAmounts[request.id]))} onClick={() => void decideRequest(request.id, "approve", Number(quotedAmounts[request.id]))} className="btn-primary px-3 py-2 text-xs font-bold disabled:opacity-50">Approve · Await payment</button></> : null}</div></div></article>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">No institution applications yet. School contacts can submit one from /school/register.</p>}</section>
            </> : null}
            {tab === "categories" ? <section><div className="mb-4"><h2 className="text-lg font-black">Category tracks</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Institution requests and account creation are limited to the categories enabled at approval.</p></div><div className="grid gap-4 lg:grid-cols-3">{tracks.map((track) => <article key={track.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1322]"><span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">Assessment track</span><h3 className="mt-3 text-xl font-black">{track.name}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{track.note}</p><p className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400">On: assigned student accounts open the same track and receive institution assessment access.</p></article>)}</div></section> : null}

            {tab === "plans" ? <section>
<section className="mt-6 rounded-2xl border border-amber-300/60 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/5"><div><p className="text-[10px] font-black uppercase tracking-widest text-amber-800 dark:text-amber-300">For schools, colleges & universities · institution access</p><h3 className="mt-1 text-lg font-black">Issue complimentary six-month institution access for 150, 400, or 600 learners</h3><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600 dark:text-slate-300">This creates an SCHFREE pass for the selected fixed institution plan. It activates a school, college, or university workspace for six months with no payment. Pass codes are encrypted at rest and remain available here for admins to copy after a refresh. The redemption limit is shared across distinct institution accounts: each institution can use this pass once, up to the maximum shown.</p></div><div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4"><label className="text-xs font-bold">Internal label<input value={compPassLabel} onChange={(event) => setCompPassLabel(event.target.value)} maxLength={100} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="e.g. School pilot access" /></label><label className="text-xs font-bold">Maximum redemptions<input type="number" min={1} max={100000} value={compPassUseLimit} onChange={(event) => setCompPassUseLimit(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><label className="text-xs font-bold">Expiry date/time (optional)<input type="datetime-local" value={compPassExpiry} onChange={(event) => setCompPassExpiry(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><fieldset className="text-xs font-bold"><legend>Eligible plans</legend><div className="mt-2 flex flex-wrap gap-2">{[{code:"students_150",label:"150"},{code:"students_400",label:"400"},{code:"students_600",label:"600"}].map((item) => <label key={item.code} className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"><input type="checkbox" checked={compPassPlans.includes(item.code)} onChange={(event) => setCompPassPlans((current) => event.target.checked ? [...current, item.code] : current.filter((code) => code !== item.code))} />{item.label}</label>)}</div></fieldset></div><button type="button" disabled={compPassBusy || compPassPlans.length === 0} onClick={() => void createSchoolCompPass()} className="btn-primary mt-4 px-4 py-2.5 text-xs font-bold disabled:opacity-50">{compPassBusy ? "Saving…" : "Generate complimentary pass"}</button>{compPassError ? <p role="alert" className="mt-3 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{compPassError}</p> : null}<div className="mt-4 space-y-2">{schoolCompPasses.map((pass) => <article key={pass.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"><div className="min-w-0 flex-1"><p className="text-sm font-bold">{pass.label} · 100% complimentary</p><p className="mt-1 text-[10px] text-slate-500">{pass.redeemed_count}/{pass.max_redemptions} used · plans {pass.eligible_plan_codes.map((code) => code.replace("students_", "")).join(", ")} · {pass.expires_at ? "expires " + new Date(pass.expires_at).toLocaleString() : "no expiry"}</p>{pass.code ? <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 dark:border-emerald-900 dark:bg-emerald-950/30"><code className="break-all text-xs font-black tracking-wider text-emerald-800 dark:text-emerald-200">{pass.code}</code><button type="button" onClick={() => void copySchoolCompPass(pass)} className="ml-auto rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-[10px] font-bold text-emerald-800 dark:border-emerald-800 dark:bg-slate-950 dark:text-emerald-200">{copiedCompPassId === pass.id ? "Copied" : "Copy pass"}</button></div> : <div className="mt-2 flex flex-wrap items-center gap-2"><input aria-label={`Restore original code for ${pass.label}`} value={passRecoveryInput[pass.id] || ""} onChange={(event) => setPassRecoveryInput((current) => ({ ...current, [pass.id]: event.target.value.toUpperCase() }))} maxLength={19} placeholder="Enter existing SCHFREE code" className="min-w-56 flex-1 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs uppercase tracking-wider dark:border-amber-800 dark:bg-slate-900" /><button type="button" disabled={compPassBusy || !(passRecoveryInput[pass.id] || "").trim()} onClick={() => void recoverSchoolCompPass(pass)} className="rounded-lg border border-amber-300 px-3 py-2 text-[10px] font-bold text-amber-800 disabled:opacity-50 dark:border-amber-800 dark:text-amber-200">Save existing code</button></div>}</div><button type="button" disabled={compPassBusy} onClick={() => void setSchoolCompPassActive(pass, !pass.is_active)} className={pass.is_active ? "rounded-full px-3 py-1.5 text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200" : "rounded-full px-3 py-1.5 text-[10px] font-black bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}>{pass.is_active ? "Active · deactivate" : "Inactive · activate"}</button></article>)}{!schoolCompPasses.length && !compPassError ? <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">No complimentary passes yet.</p> : null}</div></section>
<p className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs leading-5 text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">Payments are verified against Razorpay’s captured payment and order amount before a new school workspace activates. Refunds and renewals remain admin-managed.</p></section> : null}

            {tab === "branding" ? <section className="grid gap-5 lg:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1322]"><p className="text-[10px] font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Institute portal URL</p><h2 className="mt-3 text-xl font-black">schoolname.brainorax.com</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">A Brainorax subdomain can provide each institute a distinct portal address. Automatic tenant slug routing still needs implementation.</p><span className="mt-5 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-black text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">Not connected yet</span></article><article className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1322]"><p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">White-label option</p><h2 className="mt-3 text-xl font-black">Institute-owned domain</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">A school-owned domain can hide Brainorax from the visible URL after its DNS is connected and verified. Domain mapping and branding controls are a later setup step.</p><span className="mt-5 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-black text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">Not connected yet</span></article></section> : null}
            {tab === "operations" ? <section className="space-y-5">
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-black">Billing and access operations</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Review Razorpay webhook processing and 100% complimentary grants. Payment activation itself remains automatic after verified capture.</p></div><button type="button" onClick={() => void refreshSchoolOperations()} disabled={operationsBusy} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50 dark:border-slate-700">{operationsBusy ? "Refreshing…" : "Refresh records"}</button></div>
                {operationsError ? <p role="alert" className="mt-4 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{operationsError}</p> : null}
                <h3 className="mt-6 text-sm font-black">Razorpay webhook events <span className="text-xs text-slate-500">({schoolOperations?.webhooks.length ?? 0} latest)</span></h3>
                {schoolOperations?.webhooks.length ? <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead><tr className="border-b text-[10px] uppercase tracking-wider text-slate-500 dark:border-slate-700"><th className="px-3 py-2">Received</th><th className="px-3 py-2">Event</th><th className="px-3 py-2">Order / payment</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Details</th></tr></thead><tbody>{schoolOperations.webhooks.map((event) => <tr key={event.event_id} className="border-b last:border-0 dark:border-slate-800"><td className="px-3 py-3">{new Date(event.received_at).toLocaleString()}</td><td className="px-3 py-3 font-bold">{event.event_type}</td><td className="px-3 py-3"><span className="block">{event.order_id || "—"}</span><span className="text-[10px] text-slate-500">{event.payment_id || "—"}</span></td><td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase ${event.processing_status === "processed" ? "bg-emerald-100 text-emerald-800" : event.processing_status === "failed" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>{event.processing_status}</span></td><td className="max-w-sm px-3 py-3 text-slate-500">{event.error_message || (event.processed_at ? `Processed ${new Date(event.processed_at).toLocaleString()}` : "No error details")}</td></tr>)}</tbody></table></div> : !operationsError ? <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700">No webhook events recorded yet.</p> : null}
              </article>
              <div className="grid gap-5 xl:grid-cols-2">
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6"><h3 className="text-base font-black">50% coupon redemptions</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Reserved attempts are distinct from successfully redeemed discounts.</p>{schoolOperations?.couponRedemptions.length ? <div className="mt-4 space-y-2">{schoolOperations.couponRedemptions.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><div className="flex flex-wrap justify-between gap-2"><strong className="text-xs">{item.school_name} · {item.coupon_label}</strong><span className="text-[10px] font-black uppercase">{item.status}</span></div><p className="mt-1 text-[10px] text-slate-500">{item.plan_code.replaceAll("_", " ")} · ₹{item.original_amount.toLocaleString("en-IN")} → ₹{item.charged_amount.toLocaleString("en-IN")} · {new Date(item.created_at).toLocaleString()}</p><p className="mt-1 break-all text-[10px] text-slate-500">Order: {item.order_id}</p></div>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700">No coupon reservations/redemptions yet.</p>}</article>
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6"><h3 className="text-base font-black">100% complimentary grants</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">These are access grants, not paid revenue; each expires on its recorded date.</p>{schoolOperations?.complimentaryGrants.length ? <div className="mt-4 space-y-2">{schoolOperations.complimentaryGrants.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><div className="flex flex-wrap justify-between gap-2"><strong className="text-xs">{item.school_name} · {item.pass_label}</strong><span className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-300">Complimentary</span></div><p className="mt-1 text-[10px] text-slate-500">{item.plan_code.replaceAll("_", " ")} · {item.granted_amount.toLocaleString("en-IN")} seats · granted {new Date(item.created_at).toLocaleString()}</p><p className="mt-1 text-[10px] text-slate-500">Access until {new Date(item.granted_until).toLocaleString()}</p></div>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700">No complimentary grants yet.</p>}</article>
              </div>
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322] sm:p-6"><h3 className="text-base font-black">Admin action history</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Records privileged access, application, payment-link, discount-code, and complimentary-pass changes.</p>{schoolOperations?.auditLog.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead><tr className="border-b text-[10px] uppercase tracking-wider text-slate-500 dark:border-slate-700"><th className="px-3 py-2">Time</th><th className="px-3 py-2">Action</th><th className="px-3 py-2">Institution</th><th className="px-3 py-2">Admin</th><th className="px-3 py-2">Details</th></tr></thead><tbody>{schoolOperations.auditLog.map((item) => <tr key={item.id} className="border-b last:border-0 dark:border-slate-800"><td className="px-3 py-3">{new Date(item.created_at).toLocaleString()}</td><td className="px-3 py-3 font-bold">{item.action.replaceAll("_", " ")}</td><td className="px-3 py-3">{item.school_name || item.school_id || "—"}</td><td className="px-3 py-3">{item.actor_email || "Admin"}</td><td className="max-w-sm px-3 py-3 text-[10px] text-slate-500">{Object.entries(item.details || {}).map(([key, value]) => `${key}: ${String(value)}`).join(" · ") || "—"}</td></tr>)}</tbody></table></div> : <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700">No admin actions recorded yet.</p>}</article>
              <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">Failed webhook events are visible here for investigation. The system does not offer a manual “mark paid” action from this view; verify captured payments through Razorpay and use the principal’s secure payment-status refresh or provider webhook retry. Admin payment-reference activation remains a legacy exception and must only be used after independently confirming receipt.</p>
            </section> : null}
          </div>
        </main>
      </div>
    </div>
  );
}
