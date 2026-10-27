import type { Metadata } from "next";
import Link from "next/link";
import { DemoAssessment } from "@/components/demo-assessment";
import { OfferReviews } from "@/components/offer-reviews";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { COMBO_REGULAR_PRICE, getComboPrice, isLaunchOfferActive } from "@/lib/referral";

export const metadata: Metadata = {
  title: "Test Demo · Try 10 Questions | Brainorax",
  description: "Try Brainorax's 10-question Test Demo in English or Hinglish, see how the full assessment works, and review the ₹99 assessment and guidebook offer.",
};
export const dynamic = "force-dynamic";

const signupForBundle = "/signup?next=%2Fpay%3Fkind%3Dcombo%26autopay%3D1";
const loginForBundle = "/login?next=%2Fpay%3Fkind%3Dcombo%26autopay%3D1";

const included = [
  { icon: "🧭", title: "Full category assessment", detail: "A structured set of questions for the category you select, covering interests, preferences and ways of approaching decisions." },
  { icon: "📊", title: "Your result report", detail: "Review your responses and explore suggested directions and practical next steps in your account." },
  { icon: "📘", title: "Category career guidebook", detail: "A downloadable guide with worksheets and follow-up steps matched to your selected category. Included in this offer." },
  { icon: "🔐", title: "One-time checkout", detail: "Pay once for the bundle. No recurring plan or extra Brainorax charge is added at checkout." },
];

const steps = [
  ["01", "Try the Test Demo", "Answer 10 general questions here first. Demo answers are not scored or saved to your account."],
  ["02", "Create your account", "Enter your name, category, WhatsApp number and a 4-digit PIN for future sign-in."],
  ["03", "Pay securely", "Razorpay checkout opens for the one-time ₹99 festival bundle. The full test starts after payment is verified."],
  ["04", "Complete your assessment", "Continue with the assessment for your chosen category, then review your result and access the guidebook."],
] as const;

export default function DemoPage() {
  const offerActive = isLaunchOfferActive();
  const bundlePrice = getComboPrice();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070b14] dark:text-slate-100">
      <SiteNav ctaHref={signupForBundle} registerHref={signupForBundle} loginHref={loginForBundle} ctaLabel={`Get the ₹${bundlePrice} bundle`} focused />
      <main className="w-full flex-1">
        <section className="relative overflow-hidden border-b border-indigo-100 bg-[radial-gradient(ellipse_at_10%_0%,rgba(99,102,241,.18),transparent_45%),radial-gradient(ellipse_at_90%_5%,rgba(34,211,238,.18),transparent_42%),linear-gradient(180deg,#f8faff,#f2efff)] px-4 pb-12 pt-9 dark:border-slate-800 dark:bg-[radial-gradient(ellipse_at_10%_0%,rgba(99,102,241,.18),transparent_45%),radial-gradient(ellipse_at_90%_5%,rgba(34,211,238,.12),transparent_42%),linear-gradient(180deg,#0a1120,#100c20)] sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-5xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-300/60 bg-white/80 px-4 py-1.5 text-[11px] font-black uppercase tracking-[.14em] text-indigo-700 shadow-sm dark:border-cyan-400/30 dark:bg-slate-900/70 dark:text-cyan-300">
              {offerActive ? "🎉 Festival offer · until 20 November 2026" : "Brainorax career discovery"}
            </p>
            <h1 className="mx-auto mt-4 max-w-4xl font-heading text-3xl font-black leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl md:text-6xl">
              Test Demo: explore your next step
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">
              Try 10 general questions, see how Brainorax works, and explore the full assessment and category guidebook offer before you register.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="#test-demo" className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-500 px-7 text-sm font-black text-white shadow-lg shadow-indigo-600/20">Try the 10-question Test Demo ↓</Link>
              <Link href={signupForBundle} className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 bg-white/80 px-7 text-sm font-extrabold text-slate-800 shadow-sm transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white">Register and continue · ₹{bundlePrice}</Link>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">Classes 9–12 · Graduates · Job seekers · Working professionals · Business owners · Parents</p>

            <div id="overview-video" className="mx-auto mt-9 max-w-4xl scroll-mt-24">
              <div className="relative aspect-video overflow-hidden rounded-3xl border border-indigo-200 bg-slate-950 shadow-2xl shadow-indigo-950/15 dark:border-slate-700">
                {/* Replace this reserved video area with the supplied video URL when ready. */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(79,70,229,.4),transparent_42%),linear-gradient(135deg,#111827,#0b1020_58%,#16102b)] px-5 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-full border border-white/25 bg-white/10 text-2xl text-white shadow-lg backdrop-blur-sm" aria-hidden="true">▶</span>
                  <p className="mt-4 text-sm font-black text-white sm:text-lg">How Brainorax works</p>
                  <p className="mt-1 max-w-md text-xs leading-5 text-slate-300 sm:text-sm">3-minute walkthrough video space · video will be added here</p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">The video is a placeholder for now. You can explore the Test Demo without it.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-12 md:grid-cols-[1.1fr_.9fr] md:py-16">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[.16em] text-indigo-600 dark:text-cyan-300">What you get</p>
            <h2 className="mt-2 font-heading text-2xl font-black sm:text-3xl">One bundle for assessment and guidance</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Choose the category that fits you. The assessment is for exploration and planning; it is not a diagnosis or a promise of a specific job, admission or result.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {included.map((item) => (
                <article key={item.title} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/70">
                  <p className="text-xl" aria-hidden="true">{item.icon}</p>
                  <h3 className="mt-2 text-sm font-extrabold">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-6 dark:border-slate-800 dark:from-indigo-950/40 dark:via-slate-900 dark:to-cyan-950/30 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[.16em] text-indigo-600 dark:text-cyan-300">Simple process</p>
            <h2 className="mt-2 font-heading text-2xl font-black">From Test Demo to your report</h2>
            <ol className="mt-5 space-y-4">
              {steps.map(([number, title, detail]) => (
                <li key={number} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-600 text-xs font-black text-white">{number}</span>
                  <div><h3 className="text-sm font-extrabold">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">{detail}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="test-demo" className="scroll-mt-20 border-y border-slate-200 bg-white/70 px-2 py-10 dark:border-slate-800 dark:bg-slate-950/40 sm:px-5 sm:py-14">
          <div className="mx-auto mb-5 max-w-4xl px-2 text-center">
            <p className="text-xs font-black uppercase tracking-[.16em] text-indigo-600 dark:text-cyan-300">Try before you register</p>
            <h2 className="mt-2 font-heading text-2xl font-black sm:text-3xl">Answer 10 general Test Demo questions</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">English and Hinglish are available. Demo choices are not saved or used to make your result.</p>
          </div>
          <DemoAssessment signupHref={signupForBundle} loginHref={loginForBundle} asMain={false} />
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-black uppercase tracking-[.16em] text-indigo-600 dark:text-cyan-300">Community feedback</p>
            <h2 className="mt-2 font-heading text-2xl font-black sm:text-3xl">What users have shared</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">These are published user-submitted reviews from the Brainorax reviews page.</p>
          </div>
          <OfferReviews />
        </section>

        <section id="offer" className="px-4 pb-14 sm:pb-20">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-indigo-300/50 bg-[radial-gradient(ellipse_at_15%_10%,rgba(99,102,241,.22),transparent_45%),linear-gradient(135deg,#10172b,#17102e)] p-6 text-center text-white shadow-2xl shadow-indigo-950/20 sm:p-10">
            <p className="inline-flex rounded-full bg-amber-300 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-950">{offerActive ? "Festival bundle · ends 20 November 2026" : "Complete assessment bundle"}</p>
            <h2 className="mt-4 font-heading text-2xl font-black sm:text-4xl">Full assessment + category guidebook</h2>
            <div className="mt-4 flex items-center justify-center gap-3">
              {offerActive ? <span className="text-lg font-bold text-slate-400 line-through">₹{COMBO_REGULAR_PRICE}</span> : null}
              <span className="text-5xl font-black tracking-tight">₹{bundlePrice}</span>
            </div>
            <p className="mt-2 text-sm text-slate-300">{offerActive ? "One-time payment. The category guidebook is included in the bundle at no extra charge." : "One-time payment for the full assessment and category guidebook."}</p>
            <p className="mt-1 text-xs text-slate-400">No subscription. Full assessment starts after successful payment verification.</p>
            <Link href={signupForBundle} className="mt-6 inline-flex min-h-12 w-full max-w-sm items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 px-7 text-sm font-black text-white shadow-xl shadow-indigo-950/30 transition hover:brightness-110">Register · Pay ₹{bundlePrice} · Start assessment →</Link>
            <p className="mt-4 text-[11px] leading-5 text-slate-400">Secure checkout via Razorpay. Assessment guidance is exploratory and does not guarantee a career, admission or employment outcome.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
