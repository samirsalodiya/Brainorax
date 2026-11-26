"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function SchoolMemberRegisterPage() {
  return <Suspense fallback={<main className="min-h-screen bg-slate-50 dark:bg-slate-950" />}><SchoolMemberRegisterForm /></Suspense>;
}

function SchoolMemberRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolSlug = searchParams.get("school")?.trim().toLowerCase() || "";
  const [invitation, setInvitation] = useState("");
  const [error, setError] = useState("");

  function continueRegistration(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!schoolSlug) {
      setError("Open registration from your school's student portal or use the invitation link sent by your school.");
      return;
    }

    const entered = invitation.trim();
    let token = entered;
    try {
      if (/^https?:\/\//i.test(entered) || entered.includes("token=")) {
        token = new URL(entered, window.location.origin).searchParams.get("token") || "";
      }
    } catch {
      token = "";
    }

    if (!token || token.length > 512) {
      setError("Paste the student invitation link or token provided by your school.");
      return;
    }

    router.push(`/school/${encodeURIComponent(schoolSlug)}/join?token=${encodeURIComponent(token)}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-950 dark:bg-[#070b14] dark:text-white">
      <section className="w-full max-w-md rounded-[32px] border border-violet-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Student registration</p>
        <h1 className="mt-2 text-2xl font-extrabold">Register with your school</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Enter the invitation link or token your school shared. The invitation connects your account to the school and checks its remaining student seats.</p>
        {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
        <form onSubmit={continueRegistration} className="mt-6">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200" htmlFor="school-invitation">School invitation link or token</label>
          <textarea id="school-invitation" required rows={3} maxLength={2048} value={invitation} onChange={(event) => setInvitation(event.target.value)} className="mt-1.5 w-full resize-y rounded-2xl border border-violet-100 bg-white px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Paste the invitation your principal sent" />
          <button disabled={!schoolSlug || !invitation.trim()} className="btn-primary mt-4 w-full py-3 disabled:opacity-60">Continue to student registration</button>
        </form>
        <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-slate-700 dark:bg-slate-950 dark:text-slate-300">No invitation yet? Ask your principal or teacher to create a student link. Registration closes when the school plan has no seats left.</p>
        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">Already registered? <Link href={`/school/member-login?school=${encodeURIComponent(schoolSlug)}`} className="font-bold text-indigo-700 hover:underline dark:text-cyan-300">Student sign in</Link></p>
      </section>
    </main>
  );
}
