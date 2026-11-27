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
  const isStudentPortal = Boolean(schoolSlug);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [offlineCode, setOfflineCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await api<LoginResponse>("/api/school/member-login", {
        method: "POST",
        body: JSON.stringify({ phone, password, schoolSlug, offlineCode: isStudentPortal ? offlineCode : "" }),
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
      {!isStudentPortal ? <SiteNav /> : null}
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <form onSubmit={submit} className="w-full max-w-md rounded-[32px] border border-violet-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          {!isStudentPortal ? <Link href="/school" className="mb-5 inline-flex rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 dark:border-slate-700 dark:text-cyan-300 dark:hover:bg-slate-800">← Principal sign in</Link> : null}
          <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Institution workspace</p>
          <h1 className="mt-2 text-2xl font-extrabold">{isStudentPortal ? "Student sign in" : "Teacher and student sign in"}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Use the mobile number and password you set when joining through your school invitation.</p>
          {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
          <label className="mt-6 block text-xs font-bold text-slate-700 dark:text-slate-200">WhatsApp / mobile number
            <input required type="tel" inputMode="numeric" autoComplete="username" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="10-digit mobile number" />
          </label>
          <label className="mt-3 block text-xs font-bold text-slate-700 dark:text-slate-200">Password
            <span className="relative mt-1.5 block">
              <input required type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 pr-12 text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Your school account password" />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-2 flex w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyan-300">
                {showPassword ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.3 9.5 6-.4.8-1.3 2-2.7 3.2M6.2 6.3C4.2 7.5 2.9 9.4 2.5 11c1 1.7 4.5 6 9.5 6 1 0 2-.2 2.9-.5" /></svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </span>
          </label>
          {isStudentPortal ? <label className="mt-3 block text-xs font-bold text-slate-700 dark:text-slate-200">Offline payment activation code (optional)
            <input type="text" autoComplete="off" maxLength={16} value={offlineCode} onChange={(event) => setOfflineCode(event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16))} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 uppercase tracking-widest text-slate-950 placeholder:normal-case placeholder:tracking-normal dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="SCH-XXXXXXXXXXXX" />
            <span className="mt-1.5 block font-normal leading-5 text-slate-500">If your principal verified an offline payment, enter the one-time code printed on your receipt. Leave blank for regular sign-in.</span>
          </label> : null}
          <button disabled={loading || phone.length !== 10 || password.length < 8} className="btn-primary mt-5 w-full py-3 disabled:opacity-60">{loading ? "Signing in…" : "Enter my school workspace"}</button>
          <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-slate-700 dark:bg-slate-950 dark:text-slate-300"><p><strong className="text-slate-900 dark:text-white">Forgot your password?</strong> Contact your principal for help. If you already joined, sign in instead of registering again so your account stays linked to your school.</p><p className="mt-2">You can sign in through this browser without installing the app. Installing Brainorax from your browser menu is optional and gives you a quick Home Screen shortcut.</p></div>
          {isStudentPortal ? <p className="mt-5 text-center text-xs text-slate-500">New student? Open the student registration link sent by your school.</p> : <p className="mt-3 text-center text-xs text-slate-500">Need access? Ask your principal to create a new invitation if you have not joined yet.</p>}
        </form>
      </main>
      {!isStudentPortal ? <SiteFooter /> : null}
    </div>
  );
}
