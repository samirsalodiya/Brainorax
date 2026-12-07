"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";
import { SCHOOL_PLANS } from "@/lib/b2b-plans";

const categories = ["Class 9–10", "Class 11–12", "After Graduate"];

export default function InstitutionRegistrationPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; phone?: string }>({});
  const [principalEmail, setPrincipalEmail] = useState("");
  const [principalPhone, setPrincipalPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [planCode, setPlanCode] = useState<string>(SCHOOL_PLANS[0].code);
  const [expectedStudents, setExpectedStudents] = useState("600");
  const hasExistingAccountError = (message: string) => /already (?:uses|has|attached)|account already/i.test(message);
  const schoolSignInHref = principalEmail ? `/school?email=${encodeURIComponent(principalEmail)}` : "/school";

  useEffect(() => {
    const requestedPlan = new URLSearchParams(window.location.search).get("plan");
    if (requestedPlan && SCHOOL_PLANS.some((plan) => plan.code === requestedPlan)) setPlanCode(requestedPlan);
  }, []);

  function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "");
    const nextFieldErrors: { email?: string; phone?: string } = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) nextFieldErrors.email = "Enter a valid email address, such as name@example.com.";
    if (!/^\d{10}$/.test(phone)) nextFieldErrors.phone = "Enter exactly 10 digits for the WhatsApp number.";
    setFieldErrors(nextFieldErrors);
    if (nextFieldErrors.email || nextFieldErrors.phone) { setError(""); return; }
    if (!String(data.get("institutionName") || "").trim() || !String(data.get("contactName") || "").trim()) { setError("Enter the institution name and principal/coordinator name."); return; }
    if (selected.length === 0) { setError("Choose at least one assessment category."); return; }
    const password = String(data.get("password") || "");
    if (planCode !== "custom" && (password.length < 8 || password.length > 128)) { setError("Set a password between 8 and 128 characters."); return; }
    if (planCode === "custom" && (!Number.isInteger(Number(expectedStudents)) || Number(expectedStudents) < 600 || Number(expectedStudents) > 100000)) { setError("Enter a custom learner capacity between 600 and 100,000."); return; }
    const values = Object.fromEntries([...data.entries()].filter(([, value]) => typeof value === "string").map(([key, value]) => [key, String(value)]));
    setError("");
    setNotice("");
    setLoading(true);
    if (planCode === "custom") {
      void api<{ custom?: boolean; message?: string }>("/api/school/register", {
        method: "POST",
        body: JSON.stringify({ ...values, categories: selected, planCode, expectedStudents: Number(expectedStudents) }),
      }).then((result) => {
        setNotice(result.message || "Your custom capacity request was received. Our team will contact you with a quote.");
        setLoading(false);
      }).catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Could not submit the custom capacity request.");
        setLoading(false);
      });
      return;
    }
    void api<{ redirect: string }>("/api/school/demo/register", {
      method: "POST",
      body: JSON.stringify({ ...values, categories: selected }),
    }).then((result) => {
      router.replace(result.redirect);
    }).catch((cause) => {
      setError(cause instanceof Error ? cause.message : "Could not start the 48-hour school trial.");
      setLoading(false);
    });
  }

  return <><SiteNav /><main className="mx-auto flex min-h-[70vh] justify-center px-4 py-8 sm:py-12">
    <section className="w-full rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950 sm:p-9 lg:w-[40vw]">
      <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/school/register" className="text-xs font-bold text-indigo-600">← School plans</Link><Link href="/school" className="text-xs font-bold text-indigo-600">Already registered? School sign in →</Link></div>
      <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-cyan-700 dark:text-cyan-300">Institution onboarding</p>
      <h1 className="mt-2 text-3xl font-black">Create your school, college, university, or institute workspace</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Submit your institution details to start a 48-hour trial.</p>
      {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}{hasExistingAccountError(error) ? <> <Link href={schoolSignInHref} className="font-black underline">Open existing school account</Link></> : null}</p> : null}
      {notice ? <p role="status" className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">{notice}</p> : null}
      <form noValidate onSubmit={submitDetails} className="mt-6 grid gap-4">
        <label className="text-xs font-bold">Institution name<input required name="institutionName" maxLength={140} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="e.g. Sunrise College" /></label>
        <label className="text-xs font-bold">Institution type<select required name="institutionType" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="school">School</option><option value="college">College</option><option value="university">University</option><option value="institute">Institute</option></select></label>
        <label className="text-xs font-bold">Principal / coordinator name<input required name="contactName" maxLength={100} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Work email<input required type="email" name="email" value={principalEmail} onChange={(event) => { const value = event.target.value; setPrincipalEmail(value); setError(""); if (fieldErrors.email) setFieldErrors((current) => ({ ...current, email: /^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : "Enter a valid email address, such as name@example.com." })); }} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "institution-email-error" : undefined} autoComplete="email" className={`mt-1.5 w-full rounded-xl border px-3 py-3 text-sm dark:border-slate-700 ${fieldErrors.email ? "border-rose-500" : "border-slate-300"}`} />{fieldErrors.email ? <span id="institution-email-error" className="mt-1 block font-normal text-rose-600" role="alert">{fieldErrors.email}</span> : null}</label>
        <label className="text-xs font-bold">Principal WhatsApp number<input required type="tel" name="phone" value={principalPhone} onChange={(event) => { const value = event.target.value.replace(/\D/g, "").slice(0, 10); setPrincipalPhone(value); setError(""); if (fieldErrors.phone) setFieldErrors((current) => ({ ...current, phone: /^\d{10}$/.test(value) ? undefined : "Enter exactly 10 digits for the WhatsApp number." })); }} inputMode="numeric" pattern="[0-9]{10}" minLength={10} maxLength={10} autoComplete="tel-national" aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "institution-phone-error" : undefined} className={`mt-1.5 w-full rounded-xl border px-3 py-3 text-sm dark:border-slate-700 ${fieldErrors.phone ? "border-rose-500" : "border-slate-300"}`} placeholder="10-digit WhatsApp number" />{fieldErrors.phone ? <span id="institution-phone-error" className="mt-1 block font-normal text-rose-600" role="alert">{fieldErrors.phone}</span> : null}</label>
        {planCode === "custom" ? <label className="text-xs font-bold">Expected learner capacity<input required type="number" min={600} max={100000} step={1} value={expectedStudents} onChange={(event) => setExpectedStudents(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /><span className="mt-1 block font-normal text-slate-500">Custom quotes are for 600 or more learners; the final quote includes applicable GST.</span></label> : null}
        {planCode !== "custom" ? <label className="text-xs font-bold">Principal dashboard password<span className="relative mt-1.5 block"><input required type={showPassword ? "text" : "password"} name="password" minLength={8} maxLength={128} autoComplete="new-password" className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 pr-12 text-sm dark:border-slate-700" placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} title={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-2 flex w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyan-300">{showPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.3 9.5 6-.4.8-1.3 2-2.7 3.2M6.2 6.3C4.2 7.5 2.9 9.4 2.5 11c1 1.7 4.5 6 9.5 6 1 0 2-.2 2.9-.5" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>}</button></span></label> : null}
        <fieldset><legend className="text-xs font-bold">Assessment categories</legend><div className="mt-2 flex flex-wrap gap-2">{categories.map((category) => <label key={category} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs dark:border-slate-700"><input type="checkbox" checked={selected.includes(category)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, category] : current.filter((value) => value !== category))} />{category}</label>)}</div></fieldset>
        <button disabled={loading} className="btn-primary py-3 text-sm font-bold disabled:opacity-60">{loading ? "Submitting…" : planCode === "custom" ? "Submit custom quote request" : "Create workspace · Start 48-hour free trial"}</button>
      </form>
      <p className="mt-4 text-[11px] leading-5 text-slate-500">Standard registration opens a 48-hour demo immediately. Fixed annual plan totals include 18% GST for all institution types. Teachers and students join through institution-issued links and set their own passwords.</p>
    </section>
  </main><SiteFooter />
  </>;
}
