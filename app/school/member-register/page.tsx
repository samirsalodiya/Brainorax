"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/auth-client";

type InviteInfo = {
  invite: { role: "teacher" | "student"; category: string };
  school: { name: string; logoUrl?: string | null };
};

export default function SchoolMemberRegisterPage() {
  return <Suspense fallback={<main className="min-h-screen bg-slate-50 dark:bg-slate-950" />}><SchoolMemberRegisterForm /></Suspense>;
}

function SchoolMemberRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const schoolSlug = searchParams.get("school")?.trim().toLowerCase() || "";
  const token = searchParams.get("token")?.trim() || "";
  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkingInvite, setCheckingInvite] = useState(true);

  useEffect(() => {
    let active = true;
    if (!token) {
      setError("This registration link is missing its school invitation. Ask your principal or teacher for a student link.");
      setCheckingInvite(false);
      return () => { active = false; };
    }

    const invitationUrl = `/api/school/join?token=${encodeURIComponent(token)}${schoolSlug ? `&school=${encodeURIComponent(schoolSlug)}` : ""}`;
    api<InviteInfo>(invitationUrl)
      .then((result) => {
        if (!active) return;
        if (result.invite.role !== "student") {
          setError("This link is not a student invitation. Ask your school for the student registration link.");
          return;
        }
        setInfo(result);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "This invitation could not be opened.");
      })
      .finally(() => { if (active) setCheckingInvite(false); });

    return () => { active = false; };
  }, [schoolSlug, token]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!info || info.invite.role !== "student") return;
    setBusy(true);
    setError("");
    try {
      const result = await api<{ redirect: string }>("/api/school/join", {
        method: "POST",
        body: JSON.stringify({ token, name, phone, password, dataUseConsent: consent, schoolSlug }),
      });
      router.replace(result.redirect || "/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the student account.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-950 dark:bg-[#070b14] dark:text-white">
      <section className="w-full max-w-md rounded-[32px] border border-violet-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        {info?.school.logoUrl ? <Image src={info.school.logoUrl} alt={`${info.school.name} logo`} width={208} height={56} unoptimized className="mb-5 h-14 max-w-52 rounded-xl border border-slate-100 bg-white p-1.5 object-contain" /> : null}
        <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Student registration</p>
        <h1 className="mt-2 text-2xl font-extrabold">{info ? `Register with ${info.school.name}` : "Register with your school"}</h1>
        {info ? <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Student account · {info.invite.category}. Enter your details and choose a password to join the school.</p> : <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Register through the student invitation your school sent you.</p>}

        {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
        {checkingInvite ? <p role="status" className="mt-5 text-sm text-slate-500">Checking your school invitation…</p> : null}

        {info ? <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Student full name
            <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Enter your name" />
          </label>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">WhatsApp / mobile number
            <input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} autoComplete="tel-national" className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="10-digit mobile number" />
          </label>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Create your password
            <input required type="password" minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="At least 8 characters" />
          </label>
          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300"><input required type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" /><span>I understand my assessment answers will be used to prepare my report and related guidance, and may be visible to authorized school staff.</span></label>
          <button disabled={busy || phone.length !== 10 || password.length < 8 || !consent} className="btn-primary w-full py-3 disabled:opacity-60">{busy ? "Creating your student account…" : "Register as a student"}</button>
          <p className="text-center text-xs text-slate-500">After registration, sign in with this mobile number and password.</p>
        </form> : null}

        {!info && !checkingInvite ? <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-slate-700 dark:bg-slate-950 dark:text-slate-300">Student accounts are created only from a valid school invitation and use one of the school plan’s available seats.</p> : null}
        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">Already registered? <Link href={`/school/member-login?school=${encodeURIComponent(schoolSlug)}`} className="font-bold text-indigo-700 hover:underline dark:text-cyan-300">Student sign in</Link></p>
      </section>
    </main>
  );
}
