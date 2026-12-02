"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/auth-client";

type InviteInfo = { invite: { role: "teacher" | "student"; category: string | null; categories: string[]; schoolWide: boolean; assignedSections?: string[]; paymentMethod?: "free" | "razorpay" | "offline"; approvalRequired?: boolean }; school: { name: string; logoUrl?: string | null } };

export default function SchoolJoinPage() {
  const router = useRouter();
  const params = useParams<{ tenant?: string }>();
  const schoolSlug = params?.tenant || "";
  const [token, setToken] = useState("");
  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [classSection, setClassSection] = useState("");
  const [password, setPassword] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const inviteToken = new URLSearchParams(window.location.search).get("token") || "";
    setToken(inviteToken);
    if (inviteToken) api<InviteInfo>(`/api/school/join?token=${encodeURIComponent(inviteToken)}${schoolSlug ? `&school=${encodeURIComponent(schoolSlug)}` : ""}`).then((result) => { setInfo(result); setCategory(result.invite.category || result.invite.categories[0] || ""); }).catch((cause) => setError(cause instanceof Error ? cause.message : "This invitation could not be opened."));
    else setError("Invitation token is missing from this link.");
  }, [schoolSlug]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api<{ redirect: string }>("/api/school/join", { method: "POST", body: JSON.stringify({ token, name, phone, password, category, classSection, activationCode: activationCode.trim().toUpperCase(), dataUseConsent: consent, schoolSlug }) });
      router.replace(result.redirect);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create the account."); setBusy(false); }
  }

  function clearErrorAnd(setter: (value: string) => void, value: string) {
    setError("");
    setter(value);
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950"><section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">{info?.school.logoUrl ? <img src={info.school.logoUrl} alt={`${info.school.name} logo`} className="mb-5 h-14 max-w-52 rounded-xl border border-slate-100 bg-white p-1.5 object-contain" /> : null}<p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600">{info?.school.name || "Institution invitation"}</p><h1 className="mt-2 text-2xl font-black">Join {info?.school.name || "your school"} workspace</h1>{info ? <><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">You are invited as a <strong>{info.invite.role}</strong>{info.invite.role === "teacher" ? <> for <strong>{info.invite.category}</strong>{info.invite.assignedSections?.length ? ` · Sections ${info.invite.assignedSections.join(", ")}` : " · all sections in this category"}</> : info.invite.schoolWide ? " using the school-wide registration link." : <> for <strong>{info.invite.category}</strong></>}.</p>{info.invite.role === "student" && info.invite.schoolWide ? <label className="mt-4 block text-xs font-bold">Assessment category<select required value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">{info.invite.categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label> : null}{info.invite.role === "student" ? <label className="mt-4 block text-xs font-bold">Class / section<input required maxLength={40} value={classSection} onChange={(e) => clearErrorAnd(setClassSection, e.target.value)} placeholder="For example, 9A or 11B" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label> : null}{info.invite.role === "student" && info.invite.approvalRequired ? <p className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm leading-5 text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-100">Your registration will appear in the teacher&apos;s pending list for your category and class/section. The assessment opens after your teacher confirms school payment and allows your account.</p> : info.invite.role === "student" && info.invite.paymentMethod === "offline" ? <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-5 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">Paid offline at school? Enter the one-time code printed on the receipt issued by your school to register and activate your account.</p> : info.invite.role === "student" && info.invite.paymentMethod === "razorpay" ? <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm leading-5 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">After registration, complete the school fee payment through the secure online gateway before using your dashboard.</p> : null}{error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p> : null}<form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-xs font-bold">Full name<input required maxLength={100} value={name} onChange={(e) => clearErrorAnd(setName, e.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label><label className="block text-xs font-bold">WhatsApp / mobile number<input required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={phone} onChange={(e) => clearErrorAnd(setPhone, e.target.value.replace(/\D/g, "").slice(0, 10))} autoComplete="tel-national" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="10-digit number" /></label>{info.invite.role === "student" && info.invite.paymentMethod === "offline" && !info.invite.approvalRequired ? <label className="block text-xs font-bold">One-time student activation code<input required autoComplete="off" maxLength={16} value={activationCode} onChange={(e) => clearErrorAnd(setActivationCode, e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16))} className="mt-1.5 w-full rounded-xl border border-violet-200 bg-transparent px-3 py-3 text-sm uppercase tracking-widest dark:border-slate-700" placeholder="SCH-XXXXXXXXXXXX" /><span className="mt-1 block font-normal text-slate-500">Enter the 12-character code shown on your school receipt.</span></label> : null}<label className="block text-xs font-bold">Create your password<input required type="password" inputMode={info.invite.role === "student" && info.invite.approvalRequired ? "numeric" : undefined} pattern={info.invite.role === "student" && info.invite.approvalRequired ? "[0-9]{6}" : undefined} minLength={info.invite.role === "student" && info.invite.approvalRequired ? 6 : 8} maxLength={info.invite.role === "student" && info.invite.approvalRequired ? 6 : 128} autoComplete="new-password" value={password} onChange={(e) => clearErrorAnd(setPassword, info.invite.role === "student" && info.invite.approvalRequired ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder={info.invite.role === "student" && info.invite.approvalRequired ? "6 digits" : "At least 8 characters"} /></label>{info.invite.role === "student" ? <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300"><input required type="checkbox" checked={consent} onChange={(e) => { setError(""); setConsent(e.target.checked); }} className="mt-1" /><span>I understand my assessment answers will be used to prepare my report and related guidance, and may be visible to authorized school staff.</span></label> : null}<button disabled={busy} className="btn-primary w-full py-3 text-sm font-bold disabled:opacity-60">{busy ? "Creating your account…" : `Join as ${info.invite.role}`}</button><p className="text-center text-xs text-slate-500">Use your mobile number and password to log in next time.</p><p className="text-center text-xs text-slate-500">Already joined? <Link className="font-bold text-indigo-600 dark:text-cyan-300" href={`/school/member-login?school=${encodeURIComponent(schoolSlug)}`}>Sign in to your institution</Link></p></form></> : <p role="status" className="mt-4 text-sm text-slate-500">{error || "Checking invitation…"}</p>}</section></main>;
}
