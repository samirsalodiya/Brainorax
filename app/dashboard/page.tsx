"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ShareBar } from "@/components/share-bar";
import { RetestModal } from "@/components/retest-modal";
import { useLanguage } from "@/components/language-context";
import { api } from "@/lib/auth-client";
import type { Assessment, Payout, Referral, Track, User } from "@/lib/types";

type Me = {
  user: User | null;
  assessment?: Assessment;
  referrals?: Referral[];
  payouts?: Payout[];
  canWithdraw?: boolean;
  unusedCredit?: boolean;
  track?: Track;
};

export default function DashboardPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [me, setMe] = useState<Me | null>(null);
  const [retestOpen, setRetestOpen] = useState(false);

  useEffect(() => {
    api<Me>("/api/me").then((d) => {
      if (!d.user) router.push("/login");
      else if (d.user.role === "admin") router.push("/admin");
      else if (d.user.role === "school") router.push("/school/dashboard");
      else setMe(d);
    });
  }, [router]);

  if (!me?.user) return <div className="p-10 text-center font-bold text-indigo-600">Loading dashboard…</div>;
  const u = me.user;
  const a = me.assessment;
  const done = a?.status === "completed";
  const inProgress = a?.status === "in_progress";
  const progress = a ? Object.keys(a.answers).length : 0;
  const trackLabel = me.track === "senior" ? "Class 11-12 Career Lab" : "Class 9-10 Stream Lab";

  function goAssess() {
    const credit = Boolean(me?.unusedCredit);
    if (done && !credit) {
      setRetestOpen(true);
      return;
    }
    router.push("/assessment");
  }

  return (
    <AppShell name={u.name} role={u.role}>
      <div className="pop-in">
        <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-heading">
          {t("dash_greeting")}, Class {u.classGrade} · {trackLabel}
        </p>
        <h1 className="text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white mt-1">
          Hey {u.name.split(" ")[0]}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          {t("dash_sub")}
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {/* Wallet Card */}
          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{t("dash_wallet")}</p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">Rs {u.walletBalance}</p>
            <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">{u.referralCount} paid referrals</p>
          </div>

          {/* Referral Lock Card */}
          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{t("dash_referral_lock")}</p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">{u.referralCount}/10</p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-normal">
              10 referrals complete hone par hi withdraw active hoga ({u.referralCount}/10 done)
            </p>
          </div>

          {/* Assessment Card */}
          <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-900 p-6 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-400/20 rounded-full blur-2xl"></div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-300">{t("dash_assessment")}</p>
              <p className="mt-2 text-3xl font-black font-heading">
                {done ? t("dash_report_ready") : inProgress ? `${progress}/100` : t("dash_start_test")}
              </p>
            </div>
            <button
              onClick={goAssess}
              className="mt-5 self-start inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-extrabold text-indigo-700 shadow-md hover:bg-cyan-50 transition-all cursor-pointer"
            >
              {done ? t("dash_retest") : inProgress ? t("dash_continue_test") : t("dash_start_test")}
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <ShareBar code={u.referralCode} />
          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="font-bold text-slate-900 dark:text-white text-base font-heading">Kya next?</p>
            <ul className="mt-3 space-y-2.5 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">1.</span>
                <span>Class 9-10: 11th subject help. Class 11-12: field + job map.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">2.</span>
                <span>Graphs: MI, learning style, Science/Commerce/Arts/Diploma.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">3.</span>
                <span>Top 3 roadmap free. Full guide PDF ₹30 (Festive 50% OFF).</span>
              </li>
            </ul>
            {done ? (
              <Link
                href="/guide"
                className="mt-5 inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 hover:underline"
              >
                Unlock full guide @ ₹30 →
              </Link>
            ) : (
              <Link
                href="/wallet"
                className="mt-5 inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 hover:underline"
              >
                Wallet & history →
              </Link>
            )}
          </div>
        </div>

        <RetestModal
          open={retestOpen}
          onView={() => router.push("/report")}
          onRetest={() => router.push("/assessment?new=1")}
        />
      </div>
    </AppShell>
  );
}
