import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

const plans = [
  { seats: "100 students", price: "₹3,999", detail: "Annual access for up to 100 learners" },
  { seats: "300 students", price: "₹7,999", detail: "Annual access for up to 300 learners", featured: true },
  { seats: "500 students", price: "₹13,999", detail: "Annual access for up to 500 learners" },
  { seats: "1,000+ students", price: "Custom", detail: "Contact Brainorax for capacity and campus pricing" },
];

const benefits = [
  { icon: "◎", title: "Career discovery by stage", body: "Choose the assessment tracks that fit your learners: Class 9–10, Class 11–12, and After Graduate." },
  { icon: "▤", title: "A dedicated institution workspace", body: "Keep your institution’s roster, enabled tracks, and assessment progress together in its own dashboard." },
  { icon: "↗", title: "Simple learner onboarding", body: "Share institution-issued teacher and student access links. Each person sets their own password when joining." },
  { icon: "◷", title: "Useful progress visibility", body: "Review roster and assessment progress to support follow-up conversations with learners." },
  { icon: "◈", title: "Capacity plans that scale", body: "Start with a 100, 300, or 500 learner annual plan, or request a custom quote for 1,000+ learners." },
  { icon: "☼", title: "Positive, practical guidance", body: "Give learners structured reflection and next-step guidance without presenting results as a fixed prediction of their future." },
];

const steps = [
  ["01", "Tell us about your institution", "Enter the school, college, or university contact details and choose the assessment tracks you want."],
  ["02", "Choose capacity and pay securely", "Select an annual seat plan. Razorpay checkout confirms the payment before workspace access is activated."],
  ["03", "Open your institution dashboard", "Use the principal account to manage the institution workspace and share the appropriate teacher and student joining links."],
];

export default function SchoolPlansLandingPage() {
  return <><SiteNav />
    <main className="overflow-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,.13),transparent_42%),radial-gradient(ellipse_at_top_right,rgba(6,182,212,.12),transparent_36%)]">
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-[15px] sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-6xl text-center">
          <span className="inline-flex rounded-full border border-indigo-200 bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[.15em] text-indigo-700 shadow-sm dark:border-indigo-400/30 dark:bg-slate-900/70 dark:text-cyan-200">Brainorax for schools · colleges · universities</span>
          <h1 className="mt-3 whitespace-normal font-heading text-4xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl xl:whitespace-nowrap xl:text-[3.25rem]">Give every learner a clearer next step</h1>
          <div className="mx-auto mt-5 flex aspect-video w-full max-w-4xl flex-col items-center justify-center rounded-3xl border border-indigo-200/80 bg-[radial-gradient(circle_at_center,rgba(99,102,241,.3),transparent_54%),linear-gradient(135deg,#0b1020,#101a31_55%,#07111d)] px-5 text-center text-white shadow-xl shadow-indigo-950/10 dark:border-slate-700 sm:mt-6" aria-label="Institution walkthrough video placeholder">
            <span className="grid h-14 w-14 place-items-center rounded-full border border-white/30 bg-white/10 text-2xl shadow-lg backdrop-blur">▶</span>
            <p className="mt-4 text-sm font-black sm:text-base">Brainorax institution walkthrough</p>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">Video link will be added here</p>
          </div>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">Bring structured career discovery to your institution with age-appropriate assessment tracks, a dedicated workspace, and practical guidance for students and graduates.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/school/register/apply" className="btn-primary px-7 py-4 text-sm font-black">Register your institution →</Link>
            <a href="#plans" className="rounded-2xl border border-slate-300 bg-white/80 px-7 py-4 text-sm font-black text-slate-800 shadow-sm transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white">Explore annual plans</a>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">No referral codes for institution plans · Secure online payment · Dashboard access after payment confirmation</p>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-3 sm:grid-cols-3">
          {["Class 9–10", "Class 11–12", "After Graduate"].map((track, index) => <article key={track} className="rounded-2xl border border-white/80 bg-white/85 p-5 text-center shadow-lg shadow-indigo-950/5 backdrop-blur dark:border-slate-700 dark:bg-slate-950/80"><span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 font-black text-indigo-700 dark:bg-cyan-400/10 dark:text-cyan-200">{index + 1}</span><h2 className="mt-3 font-black text-slate-900 dark:text-white">{track}</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Select the tracks that match your learners</p></article>)}
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white/65 py-14 dark:border-slate-800 dark:bg-slate-950/40 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Built for institutional use</p><h2 className="mt-3 font-heading text-3xl font-black text-slate-950 dark:text-white sm:text-4xl">A practical workspace for learner guidance</h2><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Support thoughtful career conversations with a consistent assessment and a clear way to organize access.</p></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{benefits.map((benefit) => <article key={benefit.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1322]"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-xl font-black text-indigo-700 dark:bg-cyan-400/10 dark:text-cyan-200">{benefit.icon}</span><h3 className="mt-4 font-black text-slate-900 dark:text-white">{benefit.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{benefit.body}</p></article>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">How onboarding works</p><h2 className="mt-3 font-heading text-3xl font-black text-slate-950 dark:text-white">From application to learner access</h2><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">The institution submits its details and selected plan, completes payment, then uses the separate Brainorax institution workspace to onboard its team and learners.</p><Link href="/school/register/apply" className="btn-primary mt-6 inline-flex px-6 py-3 text-sm font-black">Start institution registration →</Link></div>
          <div className="space-y-3">{steps.map(([number, title, body]) => <article key={number} className="flex gap-4 rounded-2xl border border-slate-200 bg-white/85 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950/75"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 font-black text-white">{number}</span><div><h3 className="font-black text-slate-900 dark:text-white">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{body}</p></div></article>)}</div>
        </div>
      </section>

      <section id="plans" className="border-y border-slate-200/70 bg-white/65 py-14 dark:border-slate-800 dark:bg-slate-950/40 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600 dark:text-cyan-300">Annual institution plans</p><h2 className="mt-3 font-heading text-3xl font-black text-slate-950 dark:text-white sm:text-4xl">Choose the learner capacity you need</h2><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Plan prices are annual and apply to the institution workspace.</p></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{plans.map((plan, index) => { const codes = ["students_100", "students_300", "students_500", "custom"]; return <article key={plan.seats} className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm dark:bg-[#0d1322] ${plan.featured ? "border-indigo-500 ring-2 ring-indigo-200 dark:border-cyan-400 dark:ring-cyan-900" : "border-slate-200 dark:border-slate-800"}`}><h3 className="font-black text-slate-900 dark:text-white">{plan.seats}</h3><p className="mt-4 text-3xl font-black text-indigo-700 dark:text-cyan-300">{plan.price}</p><p className="mt-1 text-xs font-bold text-slate-500">{plan.price === "Custom" ? "Custom annual quote" : "per year"}</p><p className="mt-4 min-h-10 text-sm leading-5 text-slate-600 dark:text-slate-400">{plan.detail}</p><Link href={`/school/register/apply?plan=${codes[index]}`} className="mt-5 inline-flex justify-center rounded-xl border border-indigo-200 px-4 py-3 text-sm font-black text-indigo-700 transition hover:bg-indigo-50 dark:border-slate-700 dark:text-cyan-200 dark:hover:bg-slate-800">{plan.price === "Custom" ? "Request a quote" : "Choose this plan"}</Link></article>; })}</div>
          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">Final plan and annual amount are confirmed in the registration checkout. 1,000+ capacity is arranged by custom quote.</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 sm:py-16"><h2 className="font-heading text-3xl font-black text-slate-950 dark:text-white">Explore Brainorax with your institution</h2><p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Share your institution details and choose the capacity and assessment tracks you want. Your separate workspace is available after successful payment confirmation.</p><Link href="/school/register/apply" className="btn-primary mt-6 inline-flex px-8 py-4 text-sm font-black">Register school, college, or university →</Link><p className="mt-4 text-xs text-slate-500">Already have an institution account? <Link className="font-bold text-indigo-600 dark:text-cyan-300" href="/school">Sign in to your dashboard</Link></p></section>
    </main><SiteFooter /></>;
}
