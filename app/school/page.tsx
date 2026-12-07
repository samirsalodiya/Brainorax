"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";

export default function SchoolLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const search = new URLSearchParams(window.location.search);
    const existingEmail = search.get("email");
    const requestedUpgrade = search.get("next") === "/school/upgrade";
    if (existingEmail) setEmail(existingEmail);
    api<{ user: { role?: string; schoolId?: string } | null }>("/api/me?view=identity")
      .then(({ user }) => {
        if (!active || !user) return;
        if (user.role === "school") router.replace(requestedUpgrade ? "/school/upgrade" : "/school/dashboard");
        else if (user.role === "teacher") router.replace("/school/dashboard");
        else if (user.role === "student" && user.schoolId) router.replace("/dashboard");
      })
      .catch(() => {});
    return () => { active = false; };
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await api<{ redirect?: string }>("/api/school/login", { method: "POST", body: JSON.stringify({ email, password }) });
      const requestedUpgrade = new URLSearchParams(window.location.search).get("next") === "/school/upgrade";
      router.replace(requestedUpgrade ? "/school/upgrade" : result.redirect || "/school/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950 dark:bg-[#070b14] dark:text-white">
      <SiteNav />
      <main className="flex flex-1 items-center justify-center px-4 py-8">
      <form onSubmit={submit} className="w-full max-w-md rounded-[32px] border border-violet-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <Link href="/school/register" className="mb-5 inline-flex rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 dark:border-slate-700 dark:text-cyan-300 dark:hover:bg-slate-800">← Back to school plans</Link>
        <Logo />
        <h1 className="mt-6 text-2xl font-extrabold text-slate-950 dark:text-white">School Principal Login</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Sign in to your institution workspace. If a 48-hour demo has ended, the principal can still sign in to choose a plan and reactivate the same workspace. <Link className="font-bold text-indigo-600 dark:text-cyan-300" href="/school/register">View School Plans and register</Link></p>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Teacher or student? <Link className="font-bold text-indigo-600 dark:text-cyan-300" href="/school/member-login">Sign in with your mobile number and password</Link></p>
        {error ? <p role="alert" className="mt-3 text-sm text-red-600 dark:text-rose-300">{error}</p> : null}
        <label className="mt-6 block text-xs font-bold text-slate-700 dark:text-slate-200">Work email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500" /></label>
        <label className="mt-3 block text-xs font-bold text-slate-700 dark:text-slate-200">Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500" /></label>
        <button disabled={loading} className="btn-primary mt-4 w-full py-3 disabled:opacity-60">
          {loading ? "Entering…" : "Enter school dashboard"}
        </button>
      </form>
      </main>
      <SiteFooter />
    </div>
  );
}
