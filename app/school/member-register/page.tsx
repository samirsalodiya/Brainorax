"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/auth-client";
import { Logo } from "@/components/logo";

type InviteInfo = {
  invite: { role: "teacher" | "student"; category: string | null; categories: string[]; sectionsByCategory?: Record<string, string[]>; schoolWide: boolean; paymentMethod?: "free" | "razorpay" | "offline"; approvalRequired?: boolean };
  school: { name: string; logoUrl?: string | null; demoOnly?: boolean };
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
  const [registered, setRegistered] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [classSection, setClassSection] = useState("");
  const [password, setPassword] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkingInvite, setCheckingInvite] = useState(true);

  useEffect(() => {
    let active = true;
    if (!token) {
      setError("Open the student invitation link shared by your school to register.");
      setCheckingInvite(false);
      return () => { active = false; };
    }

    const invitationUrl = `/api/school/join?token=${encodeURIComponent(token)}${schoolSlug ? `&school=${encodeURIComponent(schoolSlug)}` : ""}`;
    api<InviteInfo>(invitationUrl)
      .then((result) => {
        if (!active) return;
        if (result.invite.role === "student") { setInfo(result); setCategory(result.invite.category || result.invite.categories[0] || ""); }
        else setError("This link is for a teacher. Ask your school for the correct student invitation link.");
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "This invitation could not be opened.");
      })
      .finally(() => { if (active) setCheckingInvite(false); });

    return () => { active = false; };
  }, [schoolSlug, token]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (registered) return;
    setBusy(true);
    setError("");
    try {
      if (!info || info.invite.role !== "student") return;
      const result = await api<{ redirect: string }>("/api/school/join", {
        method: "POST",
        body: JSON.stringify({ token, name, phone, password, category, classSection, activationCode: activationCode.trim().toUpperCase(), dataUseConsent: consent, schoolSlug }),
      });
      setRegistered(true);
      router.replace(result.redirect || "/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the student account.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-950 dark:bg-[#070b14] dark:text-white">
      <section className="w-full max-w-md rounded-[32px] border border-violet-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        {info?.school.logoUrl ? <Image src={info.school.logoUrl} alt={`${info.school.name} logo`} width={208} height={56} unoptimized className="mb-5 h-14 max-w-52 rounded-xl border border-slate-100 bg-white p-1.5 object-contain" /> : <div className="mb-5"><Logo size="md" href="/" /></div>}
        {info?.school.demoOnly ? <div role="status" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-black text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">This is a demo account</div> : null}
        <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">School student access</p>
        <h1 className="mt-2 text-2xl font-extrabold">{registered ? "Account ready" : "Your school creates your account"}</h1>
        {registered ? <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Your student account is linked to {info?.school.name}. Sign in with your mobile number and 8-digit numeric password.</p> : info ? <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Student account · {info.invite.schoolWide ? "choose your category" : info.invite.category}. {info.invite.approvalRequired ? "Create your account with your name, mobile number, and 8-digit numeric password. Your assigned teacher will allow test access." : info.invite.paymentMethod === "offline" ? "Enter the one-time code printed on the receipt issued by your school." : "Enter your details and create an 8-digit numeric password to join the school."}</p> : <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Register through the student invitation shared by your school.</p>}

        {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}
        {checkingInvite ? <p role="status" className="mt-5 text-sm text-slate-500">Checking your school invitation…</p> : null}

        {registered ? <Link href={`/school/member-login?school=${encodeURIComponent(schoolSlug || "")}`} className="btn-primary mt-6 block w-full py-3 text-center">Sign in</Link> : null}
        {info && !registered ? <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
          {info.invite.schoolWide ? <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Assessment category
            <select required value={category} onChange={(event) => { setCategory(event.target.value); setClassSection(""); }} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white">{info.invite.categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>
          </label> : null}
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Class / section
            <select required value={classSection} onChange={(event) => setClassSection(event.target.value)} disabled={!(info.invite.sectionsByCategory?.[category] || []).length} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:disabled:bg-slate-800">
              <option value="">{(info.invite.sectionsByCategory?.[category] || []).length ? "Choose your class / section" : "No assigned classes for this category"}</option>
              {(info.invite.sectionsByCategory?.[category] || []).map((section) => <option key={section} value={section}>{section}</option>)}
            </select>
            {!(info.invite.sectionsByCategory?.[category] || []).length ? <span className="mt-1 block font-normal leading-5 text-amber-700 dark:text-amber-300">Your school has not assigned a teacher to a class/section in this category yet. Please contact the school.</span> : null}
          </label>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Student full name
            <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Enter your name" />
          </label>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">WhatsApp / mobile number
            <input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} autoComplete="tel-national" className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="10-digit mobile number" />
          </label>
          {!info.invite.approvalRequired && info.invite.paymentMethod === "offline" ? <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">One-time student activation code
            <input required autoComplete="off" maxLength={16} value={activationCode} onChange={(event) => setActivationCode(event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16))} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 uppercase tracking-widest text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="SCH-XXXXXXXXXXXX" />
            <span className="mt-1 block font-normal leading-5">Enter the one-time code printed on the receipt issued by your school. It can be used for this registration only.</span>
          </label> : null}
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Create an 8-digit password
            <input required type="password" inputMode="numeric" pattern="[0-9]{8}" minLength={8} maxLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value.replace(/\D/g, "").slice(0, 8))} className="mt-1.5 w-full rounded-2xl border border-violet-100 bg-white px-4 py-3 text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="8 digits" />
          </label>
          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300"><input required type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" /><span>I understand my assessment answers will be used to prepare my report and related guidance, and may be visible to authorized school staff.</span></label>
          <button disabled={busy || phone.length !== 10 || !classSection || !/^\d{8}$/.test(password) || !consent || (!info.invite.approvalRequired && info.invite.paymentMethod === "offline" && activationCode.length !== 16)} className="btn-primary w-full py-3 disabled:opacity-60">{busy ? "Creating your student account…" : "Register as a student"}</button>
          <p className="text-center text-xs text-slate-500">After registration, use your mobile number and password to sign in. Your teacher must allow your account before you can start the test.</p>
        </form> : null}

        {!info && !checkingInvite && !error ? <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-slate-700 dark:bg-slate-950 dark:text-slate-300">Open your school’s student invitation link to register.</p> : null}
        {!registered ? <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">Already registered? <Link href={`/school/member-login?school=${encodeURIComponent(schoolSlug)}`} className="font-bold text-indigo-700 hover:underline dark:text-cyan-300">Student sign in</Link></p> : null}
      </section>
    </main>
  );
}
