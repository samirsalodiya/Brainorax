"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import type { SchoolStudent, User } from "@/lib/types";

type SafeSchool = { id: string; name: string; principalName: string; institutionType: string; enabledCategories: string[]; seatLimit: number | null; status: string };
type Member = { id: string; name: string; phone: string; category: string; role: "student" | "teacher"; createdAt: string; assessment: { top_career: string | null } | null };

type Stats = {
  school?: SafeSchool;
  students: SchoolStudent[];
  byClass: Record<string, number>;
  clusters: Record<string, number>;
};

export default function SchoolDash() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [memberRole, setMemberRole] = useState<"student" | "teacher">("student");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [pin, setPin] = useState("");
  const [dataConsent, setDataConsent] = useState(false);
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberMessage, setMemberMessage] = useState("");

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
      const s = await api<Stats>("/api/school/stats");
      if (!alive) return;
      setStats(s);
      const m = await api<{ members: Member[] }>("/api/school/members");
      if (alive) setMembers(m.members);
    })();
    return () => {
      alive = false;
    };
  }, [router]);

  async function createMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMemberLoading(true);
    setMemberMessage("");
    try {
      const result = await api<{ nextStep: string }>("/api/school/members", {
        method: "POST", body: JSON.stringify({ name, phone, category, pin, role: memberRole, dataUseConsent: dataConsent }),
      });
      setMemberMessage(`${memberRole === "student" ? "Student" : "Teacher"} account created. ${result.nextStep}`);
      setName(""); setPhone(""); setPin(""); setDataConsent(false);
      const m = await api<{ members: Member[] }>("/api/school/members");
      setMembers(m.members);
      const s = await api<Stats>("/api/school/stats");
      setStats(s);
    } catch (err) {
      setMemberMessage(err instanceof Error ? err.message : "Could not create the account.");
    } finally { setMemberLoading(false); }
  }

  if (!user || !stats) return <div className="p-10 text-center">Loading school…</div>;
  const maxCluster = Math.max(1, ...Object.values(stats.clusters));
  const enabledCategories = stats.school?.enabledCategories || [];

  return (
    <AppShell name={user.name} role={user.role}>
      <h1 className="text-3xl font-extrabold">{stats.school?.name || "School"}</h1>
      <p className="text-violet-900/60">{user.role === "teacher" ? "Teacher workspace" : "Institution administrator workspace"} · student access · assessment progress</p>

      <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-sm dark:border-cyan-900 dark:bg-cyan-950/30">
        <p className="font-extrabold">Enabled assessment categories</p>
        <div className="mt-2 flex flex-wrap gap-2">{enabledCategories.map((item) => <span key={item} className="rounded-full bg-white px-3 py-1 text-xs font-bold dark:bg-slate-900">{item}</span>)}</div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Students sign in at brainorax.com/login, open Assessment and receive the question track matching the category assigned below.</p>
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
        <form onSubmit={createMember} className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-950">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-extrabold">Register a teacher or student</h2><p className="mt-1 text-xs text-slate-500">Creates a Brainorax login linked to this institution.</p></div><select value={memberRole} onChange={(e) => setMemberRole(e.target.value as "student" | "teacher")} className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold dark:bg-slate-900"><option value="student">Student</option><option value="teacher">Teacher</option></select></div>
          <label className="mt-4 block text-xs font-bold">Full name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-violet-100 px-3 py-3 dark:border-slate-700 dark:bg-slate-900" placeholder="Student or teacher name" /></label>
          <label className="mt-3 block text-xs font-bold">WhatsApp / mobile<input required inputMode="numeric" maxLength={14} value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 w-full rounded-xl border border-violet-100 px-3 py-3 dark:border-slate-700 dark:bg-slate-900" placeholder="10-digit phone number" /></label>
          <label className="mt-3 block text-xs font-bold">Assigned category<select required value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-xl border border-violet-100 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900"><option value="">Choose enabled category</option>{enabledCategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="mt-3 block text-xs font-bold">4-digit login PIN<input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} className="mt-1.5 w-full rounded-xl border border-violet-100 px-3 py-3 tracking-[.35em] dark:border-slate-700 dark:bg-slate-900" placeholder="Set with the account holder" /></label>
          {memberRole === "student" ? <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300"><input type="checkbox" checked={dataConsent} onChange={(e) => setDataConsent(e.target.checked)} className="mt-1" required />I confirm the student (and parent/guardian where applicable) has been informed that assessment answers are used to prepare their report and related guidance.</label> : null}
          <button disabled={memberLoading || enabledCategories.length === 0} className="btn-primary mt-4 w-full py-3 text-sm font-bold disabled:opacity-50">{memberLoading ? "Creating account…" : `Create ${memberRole} login`}</button>
          {memberMessage ? <p role="status" className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 dark:bg-slate-900">{memberMessage}</p> : null}
          <p className="mt-3 text-[10px] leading-4 text-slate-500">Share the phone and PIN privately. PINs are stored as salted hashes; never post them in a group message.</p>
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
              <th className="p-3">Report</th>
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
                <td className="p-3">
                  <button onClick={() => window.print()} className="text-violet-700">
                    Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
