"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ShareBar } from "@/components/share-bar";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { LanguageSelector } from "@/components/language-selector";
import { api, deviceId } from "@/lib/auth-client";
import type { Payout, Referral, User } from "@/lib/types";

type Me = {
  user: User | null;
  referrals?: Referral[];
  referralSummary?: {
    signups: number;
    testsCompleted: number;
    booksPurchased: number;
    rewardsCredited: number;
  };
  payouts?: Payout[];
  canWithdraw?: boolean;
  hasCompletedAssessment?: boolean;
};

export default function WalletPage() {
  const [me, setMe] = useState<Me | null>({ user: null });
  const [loading, setLoading] = useState(true);
  const [upi, setUpi] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const d = await api<Me>("/api/me");
      setMe(d);
      if (d.user) {
        setUpi(`${d.user.phone}@upi`);
      }
    } catch {
      setMe({ user: null });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let alive = true;
    api<Me>("/api/me")
      .then((d) => {
        if (!alive) return;
        setMe(d);
        if (d.user) {
          setUpi(`${d.user.phone}@upi`);
        }
      })
      .catch(() => {
        if (!alive) return;
        setMe({ user: null });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  async function withdraw(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await api<{ payout: Payout }>("/api/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify({ upiId: upi }),
      });
      setMsg(`Payout requested. 12-hour deadline: ${new Date(res.payout.payBeforeAt).toLocaleString()}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoWalletLogin() {
    setDemoLoading(true);
    try {
      await api<{ user?: User }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({
          phone: "9876543210",
          deviceId: deviceId(),
          isSignup: false,
          pin: "1234",
        }),
      });
      await load();
    } catch {
      // ignore
    } finally {
      setDemoLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center aptora-grid">
        <div className="h-12 w-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
        <p className="mt-4 text-base font-extrabold text-slate-800 dark:text-slate-100 font-heading">
          Opening Brainorax Wallet…
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Fetching your referral credits and UPI payout balance
        </p>
      </div>
    );
  }

  if (me?.user?.schoolId && me.user.role === "student") {
    return (
      <AppShell name={me.user.name} role={me.user.role} schoolMember>
        <section className="mx-auto max-w-2xl rounded-3xl border border-indigo-100 bg-white p-7 text-slate-900 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-white">
          <h1 className="text-2xl font-black">School student account</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">School accounts use the school assessment and guidebook access. Personal referral rewards and wallet payouts are not part of this account.</p>
          <Link href="/dashboard" className="btn-primary mt-6 inline-flex px-5 py-3 text-sm font-bold">Back to dashboard</Link>
        </section>
      </AppShell>
    );
  }

  // --- UNREGISTERED / NOT LOGGED IN OVERVIEW VIEW ---
  if (!me?.user) {
    return (
      <div className="min-h-screen aptora-grid pb-24 md:pb-12">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-40 glass border-b border-indigo-100/60 dark:border-indigo-900/50">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Logo size="responsive" />
            <div className="flex items-center gap-2">
              <LanguageSelector compact />
              <ThemeToggle />
              <Link
                href="/login?redirect=/wallet"
                className="btn-primary px-4 py-1.5 text-xs font-bold shadow-sm"
              >
                Login
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl px-4 py-8 space-y-8">
          {/* Hero Banner */}
          <div className="pop-in glass rounded-[32px] p-6 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden border border-indigo-100 dark:border-indigo-900/60 bg-white/85 dark:bg-slate-900/85">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              🎁 Refer Friends & Earn · ₹9 Per Verified Referral
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black font-heading text-slate-900 dark:text-white leading-[1.15]">
              Brainorax Referral Wallet
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Complete your assessment and view your result to unlock a referral code. Earn <strong className="text-indigo-600 dark:text-cyan-400">₹9</strong> when a new user registers with your code, or when an existing user uses it for a successfully paid Guidebook or Combo purchase. Only one reward is credited per referred account. Request a UPI payout after 10 verified referrals.
            </p>

            {/* Live Balance Preview Card */}
            <div className="mt-6 rounded-2xl bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-800/90 dark:to-indigo-950/50 p-5 sm:p-6 border border-indigo-100 dark:border-indigo-900/40">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                    Wallet Balance Preview
                  </p>
                  <p className="mt-1 text-4xl sm:text-5xl font-black text-slate-900 dark:text-white font-heading">
                    ₹0.00
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Sign in to access your wallet. Complete the assessment and view your result to unlock a referral code.
                  </p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Link
                    href="/signup?redirect=/wallet"
                    className="btn-primary px-6 py-3 text-xs sm:text-sm font-extrabold text-center shadow-lg shadow-indigo-500/25"
                  >
                    ✨ Create Free Account & Start Assessment
                  </Link>
                  <Link
                    href="/login?redirect=/wallet"
                    className="glass rounded-full px-6 py-2.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-slate-800"
                  >
                    🔑 Already Registered? Login to Wallet
                  </Link>
                </div>
              </div>

              {/* Progress Bar towards 10 referrals threshold */}
              <div className="mt-5 pt-4 border-t border-indigo-100 dark:border-indigo-900/30">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span>UPI Withdrawal Unlock Threshold</span>
                  <span className="text-indigo-600 dark:text-cyan-400">0 / 10 Referrals (0%)</span>
                </div>
                <div className="mt-2 h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 w-[5%] rounded-full" />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  🔒 UPI payout requests unlock after 10 verified referrals and a positive wallet balance. The 10th referral earns ₹90 in total at the current rate.
                </p>
              </div>
            </div>

            {/* 1-Tap Demo Student Wallet Button */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-center sm:text-left">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  ⚡ Want to test the Live Wallet right now?
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Load demo student Riya (Class 10) with ₹18 balance and active referral history.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDemoWalletLogin}
                disabled={demoLoading}
                className="glass-pill rounded-full px-5 py-2.5 text-xs font-extrabold text-indigo-700 dark:text-cyan-300 border border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-all cursor-pointer shrink-0 shadow-sm"
              >
                {demoLoading ? "Opening Demo…" : "👤 1-Tap Demo Wallet (Riya · ₹18)"}
              </button>
            </div>
          </div>

          {/* 3-Step Program Guide */}
          <div className="glass rounded-[32px] p-6 sm:p-8 shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80">
            <h2 className="text-xl sm:text-2xl font-black font-heading text-slate-900 dark:text-white">
              How the ₹9 Referral Program Works
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/70 dark:bg-slate-800/70 p-5 border border-slate-100 dark:border-slate-800">
                <span className="text-2xl">📱</span>
                <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white font-heading">
                  1. Share Your Link
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Complete the assessment and view your result to unlock your referral code. Sharing a review is appreciated but optional.
                </p>
              </div>

              <div className="rounded-2xl bg-white/70 dark:bg-slate-800/70 p-5 border border-slate-100 dark:border-slate-800">
                <span className="text-2xl">💰</span>
                <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white font-heading">
                  2. Friend Buys Guidebook
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  The referred user can qualify once: either by registering with your code (credited after account creation), or by using your code for a successfully paid Guidebook/Combo purchase. The reward is ₹9.
                </p>
              </div>

              <div className="rounded-2xl bg-white/70 dark:bg-slate-800/70 p-5 border border-slate-100 dark:border-slate-800">
                <span className="text-2xl">🏦</span>
                <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white font-heading">
                  3. Direct UPI Payout
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  After 10 unique referred accounts have earned a reward, enter your UPI ID (PhonePe/GPay) to request the available wallet balance.
                </p>
              </div>
            </div>
          </div>

          {/* Earnings Potential Grid */}
          <div className="glass rounded-[32px] p-6 sm:p-8 shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80">
            <h2 className="text-xl sm:text-2xl font-black font-heading text-slate-900 dark:text-white">
              Referral Earnings Potential
            </h2>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ["10 Friends", "₹90", "Payout Eligible"],
                ["25 Friends", "₹475", "At current rate"],
                ["50 Friends", "₹950", "At current rate"],
                ["100 Friends", "₹1,900", "At current rate"],
              ].map(([friends, earnings, badge]) => (
                <div
                  key={friends}
                  className="rounded-2xl bg-white/70 dark:bg-slate-800/70 p-4 border border-slate-100 dark:border-slate-800 text-center"
                >
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-300 border border-indigo-200/50 dark:border-indigo-800/50">
                    {badge}
                  </span>
                  <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white font-heading">
                    {earnings}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                    {friends}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // --- LOGGED IN ACTIVE USER WALLET VIEW ---
  const u = me.user;
  const locked = !me.canWithdraw;

  return (
    <AppShell name={u.name} role={u.role} schoolMember={Boolean(u.schoolId)}>
      <div className="pop-in space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white">
            Wallet & Referrals
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track your referral earnings and request payouts to your UPI ID.
          </p>
        </div>

        <section aria-label="Referral summary" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            { label: "Signups", value: me.referralSummary?.signups ?? 0, detail: "Registered with your code", color: "text-cyan-600 dark:text-cyan-300" },
            { label: "Tests completed", value: me.referralSummary?.testsCompleted ?? 0, detail: "Referred users with results", color: "text-indigo-600 dark:text-indigo-300" },
            { label: "Books purchased", value: me.referralSummary?.booksPurchased ?? 0, detail: "Paid Guidebook / Combo", color: "text-amber-600 dark:text-amber-300" },
            { label: "Rewards credited", value: `₹${me.referralSummary?.rewardsCredited ?? 0}`, detail: "Total referral rewards", color: "text-emerald-600 dark:text-emerald-300" },
          ].map((metric) => (
            <div key={metric.label} className="glass rounded-2xl border border-indigo-100 p-4 shadow-lg dark:border-indigo-900/50">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">{metric.label}</p>
              <p className={`mt-2 text-2xl font-black font-heading ${metric.color}`}>{metric.value}</p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{metric.detail}</p>
            </div>
          ))}
        </section>

        {/* Top Stats Grid */}
        <div className="grid gap-5 md:grid-cols-3">
          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
              Balance
            </p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">
              Rs {u.walletBalance}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              ₹9 per verified referred account (one reward each)
            </p>
          </div>

          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
              Paid / Pending
            </p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">
              {u.referralCount} / {u.pendingReferrals}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {u.referralCount} unique rewarded referrals
            </p>
          </div>

          <div className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80">
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
              Withdraw Lock
            </p>
            <p className="mt-2 text-4xl font-black text-slate-900 dark:text-white font-heading">
              {u.referralCount}/10
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {locked ? "Unlock at 10 rewarded referrals" : "🎉 Withdrawal unlocked!"}
            </p>
          </div>
        </div>

        {/* Withdraw Section */}
        <form
          onSubmit={withdraw}
          className="glass rounded-3xl p-6 shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80"
        >
          <h2 className="text-lg font-black text-slate-900 dark:text-white font-heading">
            Withdraw Earnings (Instant UPI Payout)
          </h2>
          <p className="mt-1 text-xs md:text-sm text-slate-600 dark:text-slate-300">
            10 unique referrals complete hone par withdraw active hoga ({u.referralCount}/10 done). Wallet balance positive hona zaroori hai.
          </p>
          <div className="mt-4 flex flex-col md:flex-row gap-3">
            <input
              value={upi}
              onChange={(e) => setUpi(e.target.value)}
              className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 px-4 py-3 text-slate-900 dark:text-white font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              placeholder="yourupi@bank"
            />
            <button
              disabled={locked || busy}
              className="btn-primary px-8 py-3 text-xs md:text-sm font-extrabold shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {locked ? "🔒 Withdraw Locked" : busy ? "Requesting…" : "Request Payout →"}
            </button>
          </div>
          {msg ? <p className="mt-3 text-sm font-bold text-emerald-600 dark:text-emerald-400">{msg}</p> : null}
          {error ? <p className="mt-3 text-sm font-bold text-rose-600 dark:text-rose-400">{error}</p> : null}
        </form>

        {/* Referral Card (Locked or Unlocked) */}
        <div>
          <ShareBar code={u.referralCode} />
        </div>

        {/* Referral History Table */}
        <h2 className="text-xl font-black text-slate-900 dark:text-white font-heading">
          Referral History
        </h2>
        <div className="overflow-hidden rounded-3xl glass shadow-xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-800/50 text-indigo-600 dark:text-cyan-400 font-extrabold text-xs uppercase tracking-wider">
                <th className="p-4">Referred Student</th>
                <th className="p-4">Test + Result</th>
                <th className="p-4">Guidebook</th>
                <th className="p-4">Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(me.referrals || []).map((r) => (
                <tr key={r.id} className="text-slate-800 dark:text-slate-200 font-semibold">
                  <td className="p-4">
                    {r.referredUserName || "Student"}
                    {r.referredUserPhoneLast4 ? <span className="ml-1 text-slate-400">· ••••{r.referredUserPhoneLast4}</span> : null}
                  </td>
                  <td className="p-4">{r.testCompleted ? "✓ Completed" : "Not completed"}</td>
                  <td className="p-4">{r.bookPurchased ? "✓ Purchased" : "Not purchased"}</td>
                  <td className="p-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                        r.status === "paid"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {r.status === "paid" ? `₹${r.amount} credited · ${r.source === "registration" ? "signup" : r.source === "book_purchase" ? "purchase" : "verified"}` : r.bookPurchased ? "Payment checking" : "Awaiting eligibility"}
                    </span>
                  </td>
                </tr>
              ))}
              {!me.referrals?.length ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
                    {me.hasCompletedAssessment ? "No students have joined through your code yet. Share it to start tracking referrals." : "Complete your test and view the result to unlock your referral code."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {/* Payout History */}
        <h2 className="text-xl font-black text-slate-900 dark:text-white font-heading">
          Payout Requests
        </h2>
        <ul className="space-y-2.5">
          {(me.payouts || []).map((p) => (
            <li
              key={p.id}
              className="rounded-2xl glass p-4 text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-between"
            >
              <span>Rs {p.amount} · <strong className="uppercase text-indigo-600 dark:text-cyan-400">{p.status}</strong></span>
              <span className="text-xs text-slate-500">Pay before: {new Date(p.payBeforeAt).toLocaleString()}</span>
            </li>
          ))}
          {!me.payouts?.length ? (
            <li className="text-xs font-bold text-slate-500 dark:text-slate-400 p-4 rounded-2xl glass border border-slate-200/50 dark:border-slate-800/50 text-center">
              No payout requests yet
            </li>
          ) : null}
        </ul>
      </div>
    </AppShell>
  );
}
