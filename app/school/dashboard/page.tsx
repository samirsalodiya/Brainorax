"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { SchoolBillingPanel } from "@/components/school-billing-panel";
import { SchoolOfflinePayments } from "@/components/school-offline-payments";
import type { SchoolStudent, User } from "@/lib/types";

type SafeSchool = { id: string; name: string; principalName: string; institutionType: string; enabledCategories: string[]; seatLimit: number | null; status: string; demoOnly?: boolean; demoExpiresAt?: string | null; planCode?: string | null; planAmount?: number | null; paymentStatus?: string | null; subscriptionEndsAt?: string | null };
type Member = { id: string; name: string; phone: string; category: string; role: "student" | "teacher"; createdAt: string; assessment: { top_career: string | null } | null };
type Invite = { id: string; role: "student" | "teacher"; default_category: string; max_uses: number; used_count: number; expires_at: string; revoked_at: string | null; created_at: string; inviteUrl?: string | null };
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
  const [category, setCategory] = useState("");
  const [inviteRole, setInviteRole] = useState<"student" | "teacher">("student");
  const [maxUses, setMaxUses] = useState("10");
  const [invites, setInvites] = useState<Invite[]>([]);
  const [trialResults, setTrialResults] = useState<TrialResult[]>([]);
  const [trialResultError, setTrialResultError] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberMessage, setMemberMessage] = useState("");
  const [copiedInviteId, setCopiedInviteId] = useState("");
  const [brandingFile, setBrandingFile] = useState<File | null>(null);
  const [brandingBusy, setBrandingBusy] = useState(false);
  const [brandingMessage, setBrandingMessage] = useState("");
  const [revokingInviteId, setRevokingInviteId] = useState("");

  useEffect(() => {
    const updateNow = () => setNowMs(Date.now());
    updateNow();
    const timer = window.setInterval(updateNow, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("branding") === "upload-failed") {
      setBrandingMessage("Your workspace is active, but the logo upload did not finish. Choose the WebP logo below and retry.");
    }
    let alive = true;
    (async () => {
      const me = await api<{ user: User | null }>("/api/me");
      if (!alive) return;
      if (!me.user || (me.user.role !== "school" && me.user.role !== "teacher" && me.user.role !== "admin")) {
        router.push("/school");
        return;
      }
      setUser(me.user);
      let s: Stats;
      try { s = await api<Stats>("/api/school/stats"); }
      catch (cause) {
        if (cause instanceof Error && cause.message.toLowerCase().includes("expired")) {
          if (me.user.role === "school") {
            router.replace("/school/upgrade");
          } else {
            setMemberMessage("This institution access period has ended. Please contact your principal to renew the workspace.");
          }
          return;
        }
        throw cause;
      }
      if (!alive) return;
      setStats(s);
      if (s.school?.demoOnly) setMaxUses("1");
      const m = await api<{ members: Member[] }>("/api/school/members");
      if (alive) setMembers(m.members);
      const i = await api<{ invites: Invite[] }>("/api/school/invites");
      if (alive) setInvites(i.invites);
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
      const result = await api<{ invite: Invite; inviteUrl: string }>("/api/school/invites", {
        method: "POST", body: JSON.stringify({ category, role: inviteRole, maxUses: inviteRole === "teacher" ? 1 : Number(maxUses) }),
      });
      const invite = { ...result.invite, inviteUrl: result.inviteUrl };
      setInvites((current) => [invite, ...current]);
      setMemberMessage("Invitation link created. Share it with the teacher or student; they set their own password during registration.");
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

  async function saveBranding(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!brandingFile) { setBrandingMessage("Choose a WebP logo first."); return; }
    setBrandingBusy(true);
    setBrandingMessage("");
    const form = new FormData();
    form.set("logo", brandingFile);
    try {
      await api("/api/school/branding", { method: "POST", body: form });
      setBrandingMessage("School logo updated. Refresh to see it across the school workspace.");
      setBrandingFile(null);
    } catch (cause) {
      setBrandingMessage(cause instanceof Error ? cause.message : "Could not update the school logo.");
    } finally { setBrandingBusy(false); }
  }

  if (!user || !stats) return <div className="p-10 text-center">Loading school…</div>;
  const maxCluster = Math.max(1, ...Object.values(stats.clusters));
  const enabledCategories = stats.school?.enabledCategories || [];
  const trialRoleMemberCount = members.filter((member) => member.role === inviteRole).length;
  const trialRoleReservedCount = invites.filter((invite) => invite.role === inviteRole && !invite.revoked_at && new Date(invite.expires_at).getTime() > nowMs)
    .reduce((sum, invite) => sum + Math.max(0, invite.max_uses - invite.used_count), 0);
  const trialRoleSlotsRemaining = Math.max(0, (inviteRole === "teacher" ? 2 : 3) - trialRoleMemberCount - trialRoleReservedCount);
  const subscriptionEndsAt = stats.school?.subscriptionEndsAt ? new Date(stats.school.subscriptionEndsAt) : null;
  const renewalDaysLeft = subscriptionEndsAt ? Math.ceil((subscriptionEndsAt.getTime() - nowMs) / 86_400_000) : null;

  return (
    <AppShell name={user.name} role={user.role}>
      <h1 className="text-3xl font-extrabold">{stats.school?.name || "School"}</h1>
      <p className="text-violet-900/60">{user.role === "teacher" ? "Teacher workspace" : "Institution administrator workspace"} · student access · assessment progress</p>

      {user.role === "school" && !stats.school?.demoOnly && ["paid", "complimentary"].includes(stats.school?.paymentStatus || "") ? <form onSubmit={saveBranding} className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"><label className="min-w-56 flex-1 text-xs font-bold">School logo · WebP, max 2 MB<input type="file" accept="image/webp,.webp" onChange={(event) => setBrandingFile(event.target.files?.[0] || null)} className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs dark:border-slate-700" /></label><button disabled={brandingBusy || !brandingFile} className="btn-primary px-4 py-2.5 text-xs font-bold disabled:opacity-50">{brandingBusy ? "Saving logo…" : "Update school logo"}</button>{brandingMessage ? <p role="status" className="w-full text-xs text-slate-600 dark:text-slate-300">{brandingMessage}</p> : null}</form> : null}
      {user.role === "school" && !stats.school?.demoOnly ? <><SchoolBillingPanel />{["paid", "complimentary"].includes(stats.school?.paymentStatus || "") ? <SchoolOfflinePayments students={members} /> : null}</> : null}

      {stats.school?.demoOnly ? <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950/30"><p className="font-extrabold">48-hour full-product trial</p><p className="mt-1 text-xs leading-5">Ends {stats.school.demoExpiresAt ? new Date(stats.school.demoExpiresAt).toLocaleString() : "48 hours after registration"}. Includes this principal account, up to 2 teachers and 3 students. Each student can complete one full assessment; staff can review results and career guidance here. Brainorax watermark is included and downloads/printing are disabled during trial. School logo branding and student fee collection unlock with a paid plan.</p><a href="/school/upgrade" className="btn-primary mt-3 inline-flex px-4 py-2 text-xs font-bold">Choose a six-month plan and keep this workspace →</a></div> : null}

      {stats.school?.demoOnly ? <section className="print:hidden mt-6 rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-950"><div><h2 className="font-extrabold">Student results & career guidebooks</h2><p className="mt-1 text-xs text-slate-500">Full assessment results and tailored guidance are available to staff. Brainorax watermark is included; downloads and printing are disabled during trial.</p></div>{trialResultError ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{trialResultError}</p> : trialResults.length ? <div className="mt-4 space-y-3">{trialResults.map((result) => <details key={result.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer font-bold">{result.studentName} · {result.category} · {new Date(result.completedAt).toLocaleString()}</summary><div className="relative mt-3 overflow-hidden rounded-xl border border-indigo-100 p-4"><span aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -rotate-12 text-3xl font-black text-indigo-600/10">Brainorax Trial</span><h3 className="font-bold">Result</h3><p className="mt-2 text-sm">{result.report?.summary || "Result summary is being prepared."}</p><h4 className="mt-4 text-xs font-black uppercase">Career paths to explore</h4><ul className="mt-2 list-disc pl-5 text-sm">{(result.report?.topCareers || []).slice(0,3).map((career,index)=><li key={index}>{career.title}{career.cluster ? ` · ${career.cluster}` : ""}</li>)}</ul><h4 className="mt-4 text-xs font-black uppercase">Career guidebook steps</h4><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{(result.report?.roadmap || []).slice(0,5).map((step,index)=><li key={index}>{step}</li>)}</ol><a href={`/school/student-guidebook?studentId=${encodeURIComponent(result.studentId)}`} className="btn-primary mt-4 inline-flex px-4 py-2 text-xs font-bold">Open full career guidebook →</a></div></details>)}</div> : <p className="mt-4 rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">Completed assessment results will appear here.</p>}</section> : null}
      {user.role === "school" && renewalDaysLeft !== null && renewalDaysLeft >= 0 && renewalDaysLeft <= 14 ? <div role="status" className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950/30"><p className="font-extrabold">{renewalDaysLeft === 0 ? "Your institution plan expires today" : `Institution plan renewal · ${renewalDaysLeft} day${renewalDaysLeft === 1 ? "" : "s"} left`}</p><p className="mt-1 text-xs leading-5">Your current access ends {subscriptionEndsAt?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}. This is an in-dashboard reminder; your workspace remains active through that date. Renewal checkout opens after the current term ends.</p></div> : null}

      <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-sm dark:border-cyan-900 dark:bg-cyan-950/30">
        <p className="font-extrabold">Enabled assessment categories</p>
        <div className="mt-2 flex flex-wrap gap-2">{enabledCategories.map((item) => <span key={item} className="rounded-full bg-white px-3 py-1 text-xs font-bold dark:bg-slate-900">{item}</span>)}</div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Teachers and students sign in at brainorax.com/school/member-login using the phone and password they set from their invitation. Students open their dashboard with the category assigned below.</p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-5">
          <p className="text-xs font-bold uppercase text-violet-400">Students</p>
          <p className="text-3xl font-extrabold">{stats.students.length}</p>
        </div>
        {Object.entries(stats.byClass).map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-white p-5">
            <p className="text-xs font-bold uppercase text-violet-400">{k.startsWith("Class") ? k : `Class ${k}`}</p>
            <p className="text-3xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-3xl bg-white p-5">
        <h2 className="font-extrabold">Top career clusters</h2>
        <div className="mt-4 space-y-2">
          {Object.entries(stats.clusters).map(([k, v]) => (
            <div key={k}>
              <div className="flex justify-between text-sm">
                <span>{k}</span>
                <span>{v}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-violet-100">
                <div className="h-full rounded-full bg-violet-600" style={{ width: `${(v / maxCluster) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
        <form onSubmit={createInvite} className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-950">
          <div><h2 className="font-extrabold">Invite teachers and students</h2><p className="mt-1 text-xs text-slate-500">Create an official school link. Each person enters their own details and sets a private password.</p></div>
          <label className="mt-4 block text-xs font-bold">Invite as<select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as "student" | "teacher")} className="mt-1.5 w-full rounded-xl border border-violet-200 bg-white px-3 py-3 text-xs font-bold dark:bg-slate-900">{user.role === "school" ? <option value="teacher">Teacher</option> : null}<option value="student">Student</option></select></label>
          <label className="mt-3 block text-xs font-bold">Assessment category<select required value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-xl border border-violet-100 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900"><option value="">Choose enabled category</option>{enabledCategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          {inviteRole === "student" ? <label className="mt-3 block text-xs font-bold">Student registrations allowed on this link<input type="number" min={1} max={stats.school?.demoOnly ? Math.max(1, trialRoleSlotsRemaining) : 10000} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} className="mt-1.5 w-full rounded-xl border border-violet-100 px-3 py-3 dark:border-slate-700 dark:bg-slate-900" /></label> : <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">Teacher links are single-use and can only be created by the principal. Trial limit: 2 teacher accounts total.</p>}
          <button disabled={memberLoading || enabledCategories.length === 0 || !category || Boolean(stats.school?.demoOnly && trialRoleSlotsRemaining === 0)} className="btn-primary mt-4 w-full py-3 text-sm font-bold disabled:opacity-50">{memberLoading ? "Creating invitation…" : `Create ${inviteRole} invitation link`}</button>
          {memberMessage ? <p role="status" className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 dark:bg-slate-900">{memberMessage}</p> : null}
          <p className="mt-3 text-[10px] leading-4 text-slate-500">{stats.school?.demoOnly ? `${trialRoleSlotsRemaining} ${inviteRole} trial slot(s) remain. Teacher links allow one registration; student links may reserve the remaining student slots.` : "Student links expire after 30 days and are limited by this plan’s remaining seats. Teacher links allow one registration."}</p>
          <div className="mt-5 space-y-2">{invites.slice(0, 8).map((invite) => {
            const inactive = Boolean(invite.revoked_at) || new Date(invite.expires_at).getTime() <= nowMs || invite.used_count >= invite.max_uses;
            return <article key={invite.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
              <p className="mb-2 font-semibold text-indigo-700 dark:text-cyan-300">{stats.school?.name || "School workspace"}</p>
              <div className="flex justify-between gap-2"><strong className="capitalize">{invite.role} · {invite.default_category}</strong><span>{invite.used_count}/{invite.max_uses} used</span></div>
              {invite.inviteUrl ? <div className="mt-2 flex items-center gap-2"><input readOnly aria-label={`${stats.school?.name || "School"} ${invite.role} invitation link`} value={invite.inviteUrl} onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1 truncate rounded-lg bg-slate-100 px-2 py-2 text-indigo-700 dark:bg-slate-900 dark:text-cyan-300" /><button type="button" disabled={inactive} onClick={() => void copyInviteLink(invite)} className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{inactive ? "Used / expired" : copiedInviteId === invite.id ? "Copied" : "Copy link"}</button></div> : <p className="mt-1 text-slate-500">This older link was created before secure link recovery. Create a new invitation to get a copyable link here.</p>}
              <div className="mt-2 flex items-center justify-between gap-2"><p className="text-[10px] text-slate-500">Expires {new Date(invite.expires_at).toLocaleDateString()}{invite.revoked_at ? " · revoked" : ""}</p>{user.role === "school" && !invite.revoked_at && invite.used_count < invite.max_uses && new Date(invite.expires_at).getTime() > nowMs ? <button type="button" disabled={revokingInviteId === invite.id} onClick={() => void revokeInvite(invite)} className="rounded-lg border border-rose-200 px-2 py-1 text-[10px] font-bold text-rose-700 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300">{revokingInviteId === invite.id ? "Revoking…" : "Revoke unused link"}</button> : null}</div>
            </article>;
          })}</div>
        </form>
        <section className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-950"><div className="flex items-start justify-between gap-3"><div><h2 className="font-extrabold">Institution accounts</h2><p className="mt-1 text-xs text-slate-500">Student accounts appear here after creation; teachers can log in to this workspace.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200">{members.length} accounts</span></div><div className="mt-4 max-h-[560px] space-y-2 overflow-auto">{members.length ? members.map((member) => <article key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"><div><p className="text-sm font-bold">{member.name} <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] uppercase dark:bg-slate-800">{member.role}</span></p><p className="mt-1 text-xs text-slate-500">{member.phone} · {member.category}</p></div><div className="text-right text-xs"><p>{member.role === "student" ? member.assessment?.top_career || "Assessment not completed" : "Staff access"}</p><p className="mt-1 text-slate-400">{new Date(member.createdAt).toLocaleDateString()}</p></div></article>) : <p className="rounded-xl border border-dashed p-8 text-center text-sm text-slate-500">No linked teacher or student accounts yet.</p>}</div></section>
      </div>

      <div className="mt-6 overflow-x-auto rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-violet-400">
              <th className="p-3">Name</th>
              <th className="p-3">Class</th>
              <th className="p-3">Top career</th>
              <th className="p-3">Mindset</th>
              <th className="p-3">Aptitude</th>
              {!stats.school?.demoOnly ? <th className="p-3">Report</th> : null}
            </tr>
          </thead>
          <tbody>
            {stats.students.map((s) => (
              <tr key={s.id} className="border-b border-violet-50">
                <td className="p-3 font-semibold">{s.name}</td>
                <td className="p-3">{s.classGrade}</td>
                <td className="p-3">{s.topCareer || "Pending"}</td>
                <td className="p-3">{s.mindsetScore ?? "—"}</td>
                <td className="p-3">{s.aptitudeScore ?? "—"}</td>
                {!stats.school?.demoOnly ? <td className="p-3"><button onClick={() => window.print()} className="text-violet-700">Download</button></td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
