"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ShareBar } from "@/components/share-bar";
import { RetestModal } from "@/components/retest-modal";
import { useLanguage } from "@/components/language-context";
import { api } from "@/lib/auth-client";
import { getGuidePrice, isLaunchOfferActive, GUIDE_REGULAR_PRICE } from "@/lib/referral";
import type { Assessment, Payout, Referral, Track, User } from "@/lib/types";
import { InstitutionSignInHelp } from "@/components/institution-signin-help";
import { SavedRoadmaps } from "@/components/saved-roadmaps";
import { MonthlyPersonalReports } from "@/components/monthly-personal-reports";

type Me = {
  user: User | null;
  assessment?: Assessment;
  referrals?: Referral[];
  referralSummary?: {
    signups: number;
    testsCompleted: number;
    booksPurchased: number;
    rewardsCredited: number;
  };
  payouts?: Payout[];
  canWithdraw?: boolean;
  unusedCredit?: boolean;
  track?: Track;
  hasCompletedAssessment?: boolean;
  pendingApproval?: boolean;
};

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const launchOfferActive = isLaunchOfferActive();
  const [me, setMe] = useState<Me | null>(null);
  const [retestOpen, setRetestOpen] = useState(false);
  const [approvalNoticeOpen, setApprovalNoticeOpen] = useState(false);
  const guidePrice = getGuidePrice(Boolean(me?.user?.schoolId));

  useEffect(() => {
    let active = true;
    let hydrateTimer = 0;
    const routeUser = (d: Me) => {
      if (!d.user) { router.push("/login"); return false; }
      if (d.user.role === "admin") { router.push("/admin"); return false; }
      if (d.user.role === "school" || d.user.role === "teacher") { router.push("/school/dashboard"); return false; }
      return true;
    };
    void api<Me>("/api/me?view=dashboard").then((snapshot) => {
      if (!active || !routeUser(snapshot)) return;
      setMe(snapshot);
      // Load referral, wallet, and extended report data after the core dashboard
      // is visible instead of holding the first screen for noncritical details.
      hydrateTimer = window.setTimeout(() => {
        void api<Me>("/api/me").then((details) => {
          if (active && details.user?.id === snapshot.user?.id) setMe(details);
        }).catch(() => undefined);
      }, 700);
    }).catch(() => {
      if (active) router.push("/login");
    });
    return () => { active = false; window.clearTimeout(hydrateTimer); };
  }, [router]);

  if (!me?.user) return <main aria-busy="true" aria-label="Loading student dashboard" className="min-h-screen aptora-grid p-4 sm:p-6"><div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-[220px_1fr]"><aside className="hidden space-y-3 md:block"><div className="h-20 animate-pulse rounded-2xl bg-white/70 dark:bg-slate-900/70"/><div className="h-64 animate-pulse rounded-2xl bg-white/70 dark:bg-slate-900/70"/></aside><section className="space-y-5"><div className="h-14 animate-pulse rounded-xl bg-white/70 dark:bg-slate-900/70"/><div className="h-44 animate-pulse rounded-3xl bg-white/70 dark:bg-slate-900/70"/><div className="grid gap-4 sm:grid-cols-2"><div className="h-36 animate-pulse rounded-3xl bg-white/70 dark:bg-slate-900/70"/><div className="h-36 animate-pulse rounded-3xl bg-white/70 dark:bg-slate-900/70"/></div></section></div></main>;
  const u = me.user;
  const a = me.assessment;
  const done = a?.status === "completed";
  const guideIncluded = Boolean(a?.guideUnlocked);
  const inProgress = a?.status === "in_progress";
  const progress = a ? a.questionIds.filter((id) => Object.hasOwn(a.answers, id)).length : 0;
  const trackLabel = me.track === "parents" ? "Parents Family Guidance" : me.track === "graduate" ? "After Graduate Career Lab" : me.track === "jobseeker" ? "Job Seeker Career Discovery" : me.track === "senior" ? "Class 11-12 Career Lab" : "Class 9-10 Stream Lab";

  function goAssess() {
    if (me?.pendingApproval) { setApprovalNoticeOpen(true); return; }
    const credit = Boolean(me?.unusedCredit);
    if (done && !credit) {
      setRetestOpen(true);
      return;
    }
    router.push(u.schoolId ? "/assessment/select" : "/assessment");
  }

  function startSchoolAssessment() {
    if (me?.pendingApproval) {
      setApprovalNoticeOpen(true);
      return;
    }
    if (done) {
      router.push("/assessment/select");
      return;
    }
    router.push("/assessment/select");
  }

  return (
    <AppShell name={u.name} role={u.role} schoolMember={Boolean(u.schoolId)}>
      <div className="pop-in">
        <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-heading">
          {t("dash_greeting")} · Student Dashboard
        </p>
        <h1 className="text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white mt-1">
          Welcome, {u.name.split(" ")[0]}
        </h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200">{u.classGrade || "Student"}</span>
          <span className="inline-flex rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">{trackLabel}</span>
        </div>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          {u.schoolId ? "Your school assessment, report, and personalized career guidebook are all in this dashboard." : t("dash_sub")}
        </p>

        {u.schoolId ? <InstitutionSignInHelp installOnly /> : null}

        {!u.schoolId && !me.pendingApproval ? <SavedRoadmaps userId={u.id} /> : null}
        {!u.schoolId && !me.pendingApproval ? <MonthlyPersonalReports userId={u.id} /> : null}

        {u.schoolId ? <section className="mt-5 space-y-5" aria-label="School learning steps">
          <div role="status" className={`rounded-2xl border p-4 text-sm ${me.pendingApproval ? "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100" : "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100"}`}>
            <strong>{me.pendingApproval ? "Waiting for teacher approval" : done ? "Assessment complete — your result is ready" : inProgress ? "Your assessment is in progress" : "Teacher approved your assessment"}</strong>
            <p className="mt-1 text-xs leading-5">{me.pendingApproval ? "Your account is ready. Your teacher needs to confirm the school payment and allow test access. You can see what each section does below." : done ? "Open My Report to review your result, then open Career Guidebook for your personalized guidance." : inProgress ? "Choose Quick test start to continue from where you stopped." : "Choose Quick test start to begin your school assessment."}</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-900 p-6 text-white shadow-xl shadow-indigo-600/20">
              <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-200">{me.pendingApproval ? "Next step" : "School assessment"}</p>
              <h2 className="mt-2 text-2xl font-black font-heading">{me.pendingApproval ? "Ask your teacher to allow the test" : done ? "Your test is complete" : inProgress ? "Continue your assessment" : "Quick test start"}</h2>
              <p className="mt-2 text-sm leading-6 text-indigo-50">{me.pendingApproval ? "The test opens after your teacher confirms your school payment and approves your account." : done ? "Your one-time assessment is finished. Go to My Report to see your result." : "Start or continue the assessment assigned by your school."}</p>
              <button type="button" onClick={startSchoolAssessment} className="mt-5 inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-extrabold text-indigo-700 shadow-md hover:bg-cyan-50">
                {me.pendingApproval ? "Contact your teacher" : done ? "Open My Report" : inProgress ? "Continue test" : "Quick test start"}
              </button>
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/assessment/select" onClick={(event) => { if (me.pendingApproval) { event.preventDefault(); setApprovalNoticeOpen(true); } }} className="glass rounded-2xl border border-indigo-100 p-4 transition hover:border-indigo-300 dark:border-indigo-900/50 dark:hover:border-cyan-800">
                <h3 className="font-heading font-black text-slate-900 dark:text-white">Assessment</h3>
                <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{done ? "Choose your student or parent result, or review either test." : `Choose your student assessment. The parent test unlocks after the student test is complete. ${me.pendingApproval ? "Teacher approval is needed first." : ""}`}</p>
              </Link>
              <Link href="/assessment/select" className="glass rounded-2xl border border-indigo-100 p-4 transition hover:border-indigo-300 dark:border-indigo-900/50 dark:hover:border-cyan-800">
                <h3 className="font-heading font-black text-slate-900 dark:text-white">My Report</h3>
                <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">After you submit the test, your generated result appears here. {done ? "Your result is ready." : "It will be ready after the assessment."}</p>
              </Link>
              <Link href="/assessment/select?view=guides" className="glass rounded-2xl border border-indigo-100 p-4 transition hover:border-indigo-300 dark:border-indigo-900/50 dark:hover:border-cyan-800">
                <h3 className="font-heading font-black text-slate-900 dark:text-white">Career Guidebook</h3>
                <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">Open your personalized career guidance after your assessment result is ready.</p>
              </Link>
              <button type="button" onClick={() => setApprovalNoticeOpen(true)} className="glass rounded-2xl border border-indigo-100 p-4 text-left transition hover:border-indigo-300 dark:border-indigo-900/50 dark:hover:border-cyan-800">
                <h3 className="font-heading font-black text-slate-900 dark:text-white">Help</h3>
                <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">Questions about access or your school test? See what to ask your teacher.</p>
              </button>
            </div>
          </div>
        </section> : null}

        {!u.schoolId && me.pendingApproval ? <section role="status" className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><strong>Waiting for teacher approval</strong><p className="mt-1 text-xs leading-5">Your school account is ready. Once your teacher confirms the offline fee and allows your account, the assessment will become available.</p></section> : null}

        {!u.schoolId ? <div className="mt-6 grid gap-5 md:grid-cols-3">
          {/* Wallet Card */}
          {!u.schoolId ? <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{t("dash_wallet")}</p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">Rs {u.walletBalance}</p>
            <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">{u.referralCount} unique rewarded referrals</p>
          </div> : null}

          {/* Referral Lock Card */}
          {!u.schoolId ? <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{t("dash_referral_lock")}</p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">{u.referralCount}/10</p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-normal">
              10 unique rewarded referrals aur positive balance hone par withdraw active hoga ({u.referralCount}/10 done)
            </p>
          </div> : null}

          {/* Assessment Card */}
          <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-900 p-6 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-400/20 rounded-full blur-2xl"></div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-300">{t("dash_assessment")}</p>
              <p className="mt-2 text-3xl font-black font-heading">
                {done ? t("dash_report_ready") : inProgress ? `${progress}/${a?.questionIds.length || (me.track === "parents" ? 60 : me.track === "graduate" || me.track === "jobseeker" ? 120 : 100)}` : t("dash_start_test")}
              </p>
            </div>
            <button
              onClick={goAssess}
              className="mt-5 self-start inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-extrabold text-indigo-700 shadow-md hover:bg-cyan-50 transition-all cursor-pointer"
            >
                {me.pendingApproval ? "Contact your teacher" : done ? t("dash_retest") : inProgress ? t("dash_continue_test") : t("dash_start_test")}
            </button>
          </div>
        </div> : null}

        {!u.schoolId ? <div className="mt-6 grid gap-5 md:grid-cols-2">
          <ShareBar code={u.referralCode} />
          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="font-bold text-slate-900 dark:text-white text-base font-heading">Kya next?</p>
            <ul className="mt-3 space-y-2.5 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {me.track === "parents" ? (
                <><li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">1.</span><span>Reflect on everyday connection, digital safety, learning support, wellbeing, career exploration and family follow-through across six modules.</span></li><li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">2.</span><span>Your report preserves selected answers and gentle conversation prompts. It does not grade parenting or diagnose a child.</span></li></>
              ) : me.track === "graduate" ? (
                <>
                  <li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">1.</span><span>After Graduate: explore role directions, practical skills, work evidence, and next steps.</span></li>
                  <li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">2.</span><span>Your result summarizes selected response themes; it is not an employability score or job prediction.</span></li>
                </>
              ) : me.track === "jobseeker" ? (
                <>
                  <li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">1.</span><span>Explore your role preferences, self-reported skills, job-search preparation and work-style choices across six modules.</span></li>
                  <li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">2.</span><span>Your report reflects the answers you selected. It is not a score, diagnosis, employability rating or hiring prediction.</span></li>
                </>
              ) : (
                <>
                  <li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">1.</span><span>Class 9-10: 11th subject help. Class 11-12: field + job map.</span></li>
                  <li className="flex items-start gap-2"><span className="text-indigo-500 font-bold">2.</span><span>Graphs: MI, learning style, Science/Commerce/Arts/Diploma.</span></li>
                </>
              )}
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">3.</span>
                <span>{u.schoolId ? "Your school plan includes the personalized career guidebook. Open it after completing your assessment." : guideIncluded ? "Your one-time ₹129 payment includes the full assessment, result, and Career Guidebook." : me.track === "parents" ? `Parents family reflection result free. Guidebook: family conversation prompts and a four-week support plan · ₹${guidePrice}${launchOfferActive ? ` launch offer; regular ₹${GUIDE_REGULAR_PRICE}` : ""}.` : me.track === "graduate" ? `Career reflection result free. Graduate guidebook: role research, skills, project evidence, applications and action planning · ₹${guidePrice}.` : me.track === "jobseeker" ? `Job-search reflection result free. Job Seeker Guidebook: role research, skill practice, truthful resume evidence, vacancy checks and interview planning · ₹${guidePrice}${launchOfferActive ? ` launch offer; regular ₹${GUIDE_REGULAR_PRICE}` : ""}.` : `Exploratory roadmap result free. Career guidebook ₹${guidePrice}${launchOfferActive ? ` (launch offer; regular ₹${GUIDE_REGULAR_PRICE})` : ""}.`}</span>
              </li>
            </ul>
            {me.pendingApproval ? <button type="button" onClick={() => setApprovalNoticeOpen(true)} className="mt-5 inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 hover:underline">Contact your teacher →</button> : done ? (
              <Link
                href={u.schoolId || a?.guideUnlocked ? "/guide" : "/pay?kind=guide"}
                className="mt-5 inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 hover:underline"
              >
                {me.track === "parents" ? "Open Parents Guidebook" : me.track === "jobseeker" ? "Open Job Seeker Guidebook" : "Open Career Guidebook"}{u.schoolId || guideIncluded ? " →" : ` · ₹${guidePrice} →`}
              </Link>
            ) : (
              !u.schoolId ? <Link
                href="/wallet"
                className="mt-5 inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 hover:underline"
              >
                Wallet & history →
              </Link> : null
            )}
          </div>
        </div> : null}

        {!u.schoolId ? <section className="mt-6 hidden glass flex-col gap-5 rounded-3xl border border-emerald-200/70 p-5 shadow-xl dark:border-emerald-900/60 sm:flex-row sm:items-center sm:justify-between sm:p-6 md:flex">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20" aria-hidden="true">
              <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor">
                <path d="M16 3.2A12.7 12.7 0 0 0 5.1 22.4L3.4 28.6l6.4-1.7A12.8 12.8 0 1 0 16 3.2Zm0 23.3c-2 0-4-.5-5.7-1.6l-.4-.2-3.8 1 1-3.7-.2-.4A10.4 10.4 0 1 1 16 26.5Zm5.7-7.8c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6 0-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.2 3.2c.2.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4Z" />
              </svg>
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                {t("dash_whatsapp_label")}
              </p>
              <h2 className="mt-1 font-heading text-lg font-black text-slate-900 dark:text-white">
                {t("dash_whatsapp_title")}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t("dash_whatsapp_desc")}
              </p>
            </div>
          </div>
          <a
            href="https://whatsapp.com/channel/0029Vb9BOBW6xCSHeBZ5RK2S"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            {t("dash_whatsapp_cta")} <span className="ml-2" aria-hidden="true">→</span>
          </a>
        </section> : null}
        {!u.schoolId ? <section className="mt-6 glass rounded-3xl border border-indigo-100 p-6 shadow-xl dark:border-indigo-900/50">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-heading text-xl font-black text-slate-900 dark:text-white">Referral Activity</h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Earn ₹11 once per qualifying referred account. Payout requests unlock at 10 rewarded referrals.
              </p>
            </div>
            <Link href="/wallet" className="text-xs font-bold text-indigo-600 hover:underline dark:text-cyan-400">Wallet details →</Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              { label: "Signups", value: me.referralSummary?.signups ?? 0, detail: "Registered with your code", color: "text-cyan-600 dark:text-cyan-300" },
              { label: "Tests completed", value: me.referralSummary?.testsCompleted ?? 0, detail: "Referred users with results", color: "text-indigo-600 dark:text-indigo-300" },
              { label: "Books purchased", value: me.referralSummary?.booksPurchased ?? 0, detail: "Paid Guidebook / Combo", color: "text-amber-600 dark:text-amber-300" },
              { label: "Rewards credited", value: `₹${me.referralSummary?.rewardsCredited ?? 0}`, detail: "Total referral rewards", color: "text-emerald-600 dark:text-emerald-300" },
            ].map((metric) => (
              <div key={metric.label} className="rounded-2xl border border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">{metric.label}</p>
                <p className={`mt-2 text-2xl font-black font-heading ${metric.color}`}>{metric.value}</p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{metric.detail}</p>
              </div>
            ))}
          </div>

          {me.referrals?.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500 dark:border-slate-700">
                    <th className="py-3 pr-3">Referred student</th>
                    <th className="py-3 pr-3">Test + result</th>
                    <th className="py-3 pr-3">Guidebook</th>
                    <th className="py-3">Referral reward</th>
                  </tr>
                </thead>
                <tbody>
                  {me.referrals.map((referral) => (
                    <tr key={referral.id} className="border-b border-slate-100 text-slate-700 last:border-0 dark:border-slate-800 dark:text-slate-200">
                      <td className="py-3 pr-3 font-semibold">
                        {referral.referredUserName || "Student"}
                        {referral.referredUserPhoneLast4 ? <span className="ml-1 text-slate-400">· ••••{referral.referredUserPhoneLast4}</span> : null}
                      </td>
                      <td className="py-3 pr-3">{referral.testCompleted ? "✓ Completed" : "Not completed"}</td>
                      <td className="py-3 pr-3">{referral.bookPurchased ? "✓ Purchased" : "Not purchased"}</td>
                      <td className="py-3 font-bold">
                        {referral.status === "paid" ? `₹${referral.amount} credited · ${referral.source === "registration" ? "signup" : referral.source === "book_purchase" ? "purchase" : "verified"}` : referral.bookPurchased ? "Checking payment" : "Awaiting eligibility"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              {me.hasCompletedAssessment ? "No students have joined through your code yet. Share it to start tracking referrals." : "Complete the assessment and view your result to unlock your referral code. Sharing a review is welcome but optional."}
            </p>
          )}
        </section> : null}

        <RetestModal
          open={retestOpen}
          schoolStudent={Boolean(u.schoolId)}
          onView={() => router.push("/report")}
          onRetest={() => router.push(u.schoolId ? "/pay?kind=retest" : "/assessment?new=1")}
          onBack={() => router.push("/dashboard")}
        />
      </div>
      {approvalNoticeOpen ? <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/60 p-4" onClick={() => setApprovalNoticeOpen(false)}><section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900" onClick={(event) => event.stopPropagation()}><h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Contact your teacher</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{me.pendingApproval ? "Your account is waiting for approval. Ask your school teacher to confirm payment and allow your test access." : "For help with your school assessment, report, or guidebook, please contact your school teacher."}</p><button type="button" className="btn-primary mt-4 w-full py-2.5" onClick={() => setApprovalNoticeOpen(false)}>Got it</button></section></div> : null}
    </AppShell>
  );
}
