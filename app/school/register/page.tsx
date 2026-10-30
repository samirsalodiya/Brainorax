"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";
import { SCHOOL_PLANS } from "@/lib/b2b-plans";

const categories = ["Class 9–10", "Class 11–12", "After Graduate"];

export default function InstitutionRegistrationPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>([categories[0], categories[1]]);
  const [planCode, setPlanCode] = useState<string>(SCHOOL_PLANS[0].code);
  const selectedPlan = SCHOOL_PLANS.find((plan) => plan.code === planCode) || SCHOOL_PLANS[0];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setLoading(true);
    setMessage("");
    setError("");
    const form = new FormData(formElement);
    try {
      const result = await api<{ message: string }>("/api/school/register", {
        method: "POST",
        body: JSON.stringify({
          institutionName: form.get("institutionName"), contactName: form.get("contactName"),
          email: form.get("email"), phone: form.get("phone"), institutionType: form.get("institutionType"),
          categories: selected, planCode, expectedStudents: selectedPlan.seats || Number(form.get("expectedStudents")), message: form.get("message"),
        }),
      });
      setMessage(result.message);
      formElement.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit the request.");
    } finally {
      setLoading(false);
    }
  }

  return <><SiteNav /><main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-10 sm:py-16">
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-950 sm:p-9">
      <Link href="/school" className="text-xs font-bold text-indigo-600">← School sign in</Link>
      <p className="mt-6 text-xs font-black uppercase tracking-[.18em] text-cyan-700 dark:text-cyan-300">Institution onboarding</p>
      <h1 className="mt-2 text-3xl font-black">Request a school or college workspace</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Choose an annual student-capacity plan and assessment categories. Brainorax reviews the request, shares payment instructions, then activates the school workspace after payment is verified.</p>
      {message ? <p role="status" className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">{message}</p> : null}
      {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold">Institution name<input required name="institutionName" maxLength={140} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="e.g. Sunrise College" /></label>
        <label className="text-xs font-bold">Institution type<select required name="institutionType" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"><option value="school">School</option><option value="college">College</option><option value="university">University</option></select></label>
        <label className="text-xs font-bold">Principal / coordinator name<input required name="contactName" maxLength={100} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Work email<input required type="email" name="email" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" /></label>
        <label className="text-xs font-bold">Phone<input required name="phone" inputMode="numeric" pattern="[0-9+() -]{10,18}" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="10-digit mobile number" /></label>
        <label className="text-xs font-bold">Annual plan<select required name="planCode" value={planCode} onChange={(event) => setPlanCode(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">{SCHOOL_PLANS.map((plan) => <option key={plan.code} value={plan.code}>{plan.name}{plan.amount ? ` · ₹${plan.amount.toLocaleString("en-IN")}/year` : " · Contact us"}</option>)}</select></label>
        {selectedPlan.code === "custom" ? <label className="text-xs font-bold">Expected students (1,000+)<input required type="number" name="expectedStudents" min={1000} max={100000} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900" placeholder="e.g. 1,200" /></label> : <div className="rounded-xl bg-indigo-50 px-4 py-3 text-xs font-bold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">Capacity: {selectedPlan.seats} student accounts · ₹{selectedPlan.amount?.toLocaleString("en-IN")}/year</div>}
        <fieldset className="sm:col-span-2"><legend className="text-xs font-bold">Assessment categories requested</legend><div className="mt-2 flex flex-wrap gap-2">{categories.map((category) => <label key={category} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs dark:border-slate-700"><input type="checkbox" checked={selected.includes(category)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, category] : current.filter((value) => value !== category))} />{category}</label>)}</div></fieldset>
        <label className="text-xs font-bold sm:col-span-2">What would you like to set up?<textarea name="message" maxLength={1000} rows={3} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-3 text-sm dark:border-slate-700" placeholder="Pilot batch, teacher access, preferred rollout date…" /></label>
        <button disabled={loading || selected.length === 0} className="btn-primary py-3 text-sm font-bold disabled:opacity-60 sm:col-span-2">{loading ? "Submitting request…" : "Submit institution request"}</button>
      </form>
      <p className="mt-4 text-[11px] leading-5 text-slate-500">This request does not collect payment or enable access yet. After review, Brainorax shares payment instructions. Admin verifies payment and activates the plan; then the institution receives its first login credentials.</p>
    </section>
  </main><SiteFooter /></>;
}
