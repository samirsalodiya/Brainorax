"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";

type LoginResponse = { redirect?: string; school?: { name: string; logoUrl?: string | null } };

export default function SchoolMemberLoginPage() {
  return <Suspense fallback={<main className="min-h-screen bg-slate-50 dark:bg-slate-950" />}><SchoolMemberLoginForm /></Suspense>;
}

function SchoolMemberLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolSlug = searchParams.get("school") || "";
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await api<LoginResponse>("/api/school/member-login", {
        method: "POST",
        body: JSON.stringify({ phone, password, schoolSlug }),
      });
      window.dispatchEvent(new Event("brainorax:authenticated"));
      router.replace(result.redirect || "/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950 dark:bg-[#070b14] dark:text-white">
      <SiteNav />
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <form onSubmit={submit} className="w-full max-w-md rounded-[32px] border border-violet-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <Link href="/school" className="mb-5 inline-flex rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 dark:border-slate-700 dark:text-cyan-300 dark:hover:bg-slate-800">← Principal sign in</Link>
          <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Institution workspace</p>
          <h1 className="mt-2 text-2xl font-extrabold">Teacher and student sign in</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Use the mobile number and password you set when joining through your school invitation.</p>
          {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
          <label className="mt-6 block text-xs font-bold text-slate-700 dark:text-slate-200">WhatsApp / mobile number
            <input required type="tel" inputMode="numeric" autoComplete="username" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="10-digit mobile number" />
          </label>
          <label className="mt-3 block text-xs font-bold text-slate-700 dark:text-slate-200">Password
            <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Your school account password" />
          </label>
          <button disabled={loading || phone.length !== 10 || password.length < 8} className="btn-primary mt-5 w-full py-3 disabled:opacity-60">{loading ? "Signing in…" : "Enter my school workspace"}</button>
          <p className="mt-4 text-center text-xs text-slate-500">Need access? Ask your principal or teacher for a new invitation link.</p>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
