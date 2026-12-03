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
  const [principalEmail, setPrincipalEmail] = useState("");
  const [planCode, setPlanCode] = useState<string>(SCHOOL_PLANS[0].code);
  const [expectedStudents, setExpectedStudents] = useState("1000");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [complimentaryCode, setComplimentaryCode] = useState("");
  const hasExistingAccountError = (message: string) => /already (?:uses|has|attached)|account already/i.test(message);
  const schoolSignInHref = principalEmail ? `/school?email=${encodeURIComponent(principalEmail)}` : "/school";

  async function uploadLogoIfSelected() {
    if (!logoFile) return true;
    const form = new FormData();
    form.set("logo", logoFile);
    await api("/api/school/branding", { method: "POST", body: form });
    return true;
  }

  useEffect(() => {
    const requestedPlan = new URLSearchParams(window.location.search).get("plan");
    if (requestedPlan && SCHOOL_PLANS.some((plan) => plan.code === requestedPlan)) setPlanCode(requestedPlan);
  }, []);

  function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (selected.length === 0) { setError("Choose at least one assessment category."); return; }
    if (data.get("password") !== data.get("confirmPassword")) { setError("The principal passwords do not match."); return; }
    const values = Object.fromEntries([...data.entries()].filter(([, value]) => typeof value === "string").map(([key, value]) => [key, String(value)]));
    setError("");
    setNotice("");
    setLoading(true);
    if (planCode === "custom" && !complimentaryCode.trim()) {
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
    if (complimentaryCode.trim()) {
      void api<{ redirect: string }>("/api/school/complimentary/redeem", {
        method: "POST",
        body: JSON.stringify({ ...values, categories: selected, planCode, code: complimentaryCode }),
      }).then(async (result) => {
        let brandingFailed = false;
        try { await uploadLogoIfSelected(); } catch { brandingFailed = Boolean(logoFile); }
        router.replace(`${result.redirect}${brandingFailed ? "?branding=upload-failed" : ""}`);
      }).catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Could not activate the complimentary institution plan.");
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

  return <><SiteNav /><main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-8 sm:py-12">
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950 sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/school/register" className="text-xs font-bold text-indigo-600">← School plans</Link><Link href="/school" className="text-xs font-bold text-indigo-600">Already registered? School sign in →</Link></div>
      <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-cyan-700 dark:text-cyan-300">Institution onboarding</p>
      <h1 className="mt-2 text-3xl font-black">Create your school, college, university, or institute workspace</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Submit your institution details to start a 48-hour trial, request a custom 1,000+ learner quote, or redeem a complimentary annual plan pass.</p>
      {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}{hasExistingAccountError(error) ? <> <Link href={schoolSignInHref} className="font-black underline">Open existing school account</Link></> : null}</p> : null}
      {notice ? <p role="status" className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">{notice}</p> : null}
      <form onSubmit={submitDetails} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold">Institution name<input required name="institutionName" maxLength={140} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="e.g. Sunrise College" /></label>
        <label className="text-xs font-bold">Institution type<select required name="institutionType" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="school">School</option><option value="college">College</option><option value="university">University</option><option value="institute">Institute</option></select></label>
        <label className="text-xs font-bold">Principal / coordinator name<input required name="contactName" maxLength={100} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Work email<input required type="email" name="email" value={principalEmail} onChange={(event) => setPrincipalEmail(event.target.value)} autoComplete="email" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Principal contact phone<input required name="phone" inputMode="numeric" pattern="[0-9+() -]{10,18}" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="10-digit mobile number" /></label>
        {planCode === "custom" && !complimentaryCode.trim() ? <label className="text-xs font-bold sm:col-span-2">Expected learner capacity<input required type="number" min={1000} max={100000} step={1} value={expectedStudents} onChange={(event) => setExpectedStudents(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /><span className="mt-1 block font-normal text-slate-500">Custom quotes are for 1,000 or more learners.</span></label> : null}
        {planCode !== "custom" || complimentaryCode.trim() ? <><label className="text-xs font-bold">Principal dashboard password<input required type="password" name="password" minLength={8} maxLength={128} autoComplete="new-password" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="At least 8 characters" /></label>
        <label className="text-xs font-bold">Confirm password<input required type="password" name="confirmPassword" minLength={8} maxLength={128} autoComplete="new-password" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label></> : null}
        <label className="text-xs font-bold sm:col-span-2">Institution logo (optional · WebP, up to 2 MB)<input type="file" accept="image/webp,.webp" onChange={(event) => setLogoFile(event.target.files?.[0] || null)} className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-bold dark:border-slate-700 dark:file:bg-slate-800" /><span className="mt-1 block font-normal text-slate-500">The 48-hour trial does not change branding. A selected logo is applied with a valid complimentary pass; otherwise upload it later from the dashboard after plan activation.</span></label>
        <label className="text-xs font-bold sm:col-span-2">School complimentary full-access pass (optional)<input value={complimentaryCode} onChange={(event) => setComplimentaryCode(event.target.value.toUpperCase())} autoCapitalize="characters" maxLength={19} autoComplete="off" className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-emerald-50/50 px-3 py-3 text-sm uppercase tracking-wider dark:border-emerald-900 dark:bg-emerald-950/20" placeholder="SCHFREE… · leave blank for automatic 48-hour trial" /><span className="mt-1 block font-normal text-slate-500">Leave blank to start the free trial immediately. A valid SCHFREE pass activates a six-month institution plan instead.</span></label>
        {complimentaryCode.trim() ? <label className="text-xs font-bold sm:col-span-2">Plan capacity for this complimentary pass<select value={planCode} onChange={(event) => setPlanCode(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">{SCHOOL_PLANS.filter((plan) => plan.code !== "custom").map((plan) => <option key={plan.code} value={plan.code}>{plan.name} · ₹{plan.amount?.toLocaleString("en-IN")} / 6 months</option>)}</select><span className="mt-1 block font-normal text-slate-500">The pass must allow the selected plan size.</span></label> : null}
        <fieldset className="sm:col-span-2"><legend className="text-xs font-bold">Assessment categories</legend><div className="mt-2 flex flex-wrap gap-2">{categories.map((category) => <label key={category} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs dark:border-slate-700"><input type="checkbox" checked={selected.includes(category)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, category] : current.filter((value) => value !== category))} />{category}</label>)}</div></fieldset>
        <label className="text-xs font-bold sm:col-span-2">Rollout notes (optional)<textarea name="message" maxLength={1000} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="Pilot batch, expected start date…" /></label>
        <button disabled={loading} className="btn-primary py-3 text-sm font-bold disabled:opacity-60 sm:col-span-2">{loading ? "Submitting…" : complimentaryCode.trim() ? "Create workspace · Activate complimentary plan" : planCode === "custom" ? "Submit custom quote request" : "Create workspace · Start 48-hour free trial"}</button>
      </form>
      <p className="mt-4 text-[11px] leading-5 text-slate-500">Standard registration opens a 48-hour demo immediately. School plan totals shown on the pricing page already include GST; college, university, and institute checkout uses the same higher-education plan fee, with GST added. Teachers and students join through institution-issued links and set their own passwords.</p>
    </section>
  </main><SiteFooter />
  </>;
}
