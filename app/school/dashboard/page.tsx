"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import type { School, SchoolStudent, User } from "@/lib/types";

type Stats = {
  school?: School;
  students: SchoolStudent[];
  byClass: Record<string, number>;
  clusters: Record<string, number>;
};

export default function SchoolDash() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [csv, setCsv] = useState("name,class,phone\nAarav Mehta,10,9111100099");
  const [msg, setMsg] = useState("");

  async function load() {
    const me = await api<{ user: User | null }>("/api/me");
    if (!me.user || (me.user.role !== "school" && me.user.role !== "admin")) return router.push("/school");
    setUser(me.user);
    const s = await api<Stats>("/api/school/stats");
    setStats(s);
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      const me = await api<{ user: User | null }>("/api/me");
      if (!alive) return;
      if (!me.user || (me.user.role !== "school" && me.user.role !== "admin")) {
        router.push("/school");
        return;
      }
      setUser(me.user);
      const s = await api<Stats>("/api/school/stats");
      if (!alive) return;
      setStats(s);
    })();
    return () => {
      alive = false;
    };
  }, [router]);

  async function upload() {
    const rows = csv
      .split("\n")
      .slice(1)
      .map((line) => {
        const [name, classGrade, phone] = line.split(",").map((x) => x?.trim());
        return { name, classGrade, phone };
      });
    const res = await api<{ count: number }>("/api/school/upload", {
      method: "POST",
      body: JSON.stringify({ rows }),
    });
    setMsg(`${res.count} students uploaded`);
    await load();
  }

  if (!user || !stats) return <div className="p-10 text-center">Loading school…</div>;
  const maxCluster = Math.max(1, ...Object.values(stats.clusters));

  return (
    <AppShell name={user.name} role={user.role}>
      <h1 className="text-3xl font-extrabold">{stats.school?.name || "School"}</h1>
      <p className="text-violet-900/60">Principal dashboard · class-wise analytics · bulk Excel/CSV</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-5">
          <p className="text-xs font-bold uppercase text-violet-400">Students</p>
          <p className="text-3xl font-extrabold">{stats.students.length}</p>
        </div>
        {Object.entries(stats.byClass).map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-white p-5">
            <p className="text-xs font-bold uppercase text-violet-400">Class {k}</p>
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

      <div className="mt-6 rounded-3xl bg-white p-5">
        <h2 className="font-extrabold">Upload Excel / CSV of students</h2>
        <textarea value={csv} onChange={(e) => setCsv(e.target.value)} className="mt-3 h-32 w-full rounded-2xl border border-violet-100 p-3 font-mono text-sm" />
        <button onClick={upload} className="btn-primary mt-3 px-4 py-2">
          Upload roster
        </button>
        {msg ? <p className="mt-2 text-sm text-emerald-700">{msg}</p> : null}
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
