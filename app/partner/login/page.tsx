"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // 2FA state
  const [needs2fa, setNeeds2fa] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [twoFaError, setTwoFaError] = useState("");
  const [lastPayload, setLastPayload] = useState<{ email: string; password: string }>({ email: "", password: "" });

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = { email, password };
      setLastPayload(payload);
      const res = await fetch("/api/partner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json() as { ok?: boolean; needs2fa?: boolean; error?: string; redirect?: string };
      if (data.needs2fa) { setNeeds2fa(true); return; }
      if (!res.ok) { setError(data.error || "Login failed."); return; }
      router.push(data.redirect || "/partner/dashboard");
    } catch { setError("Network error. Please retry."); }
    finally { setLoading(false); }
  }

  async function handle2fa(e: React.FormEvent) {
    e.preventDefault();
    setTwoFaError(""); setLoading(true);
    try {
      const res = await fetch("/api/partner/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lastPayload, totpCode: totpCode.replace(/\s/g, "") }),
      });
      const data = await res.json() as { ok?: boolean; needs2fa?: boolean; error?: string; redirect?: string };
      if (data.needs2fa && data.error) { setTwoFaError(data.error); return; }
      if (!res.ok) { setTwoFaError(data.error || "Verification failed."); return; }
      router.push(data.redirect || "/partner/dashboard");
    } catch { setTwoFaError("Network error. Please retry."); }
    finally { setLoading(false); }
  }

  const inputCls = "w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 dark:from-[#070b14] dark:via-[#0d1225] dark:to-[#070b14] flex flex-col">
      {/* Top bar */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60 bg-white/60 dark:bg-[#0b1020]/60 backdrop-blur-sm">
        <span className="text-xs font-black tracking-widest text-slate-400 uppercase">Partner Portal</span>
        <Link href="/" className="text-xs text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium">brainorax.com</Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30 mb-4">
              <span className="text-2xl">{needs2fa ? "🔐" : "🤝"}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {needs2fa ? "2-Factor Authentication" : "Partner Login"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {needs2fa ? "Enter the 6-digit code from your authenticator app" : "Brainorax Partner Dashboard"}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-7 shadow-sm">

            {/* ── Normal login form ── */}
            {!needs2fa && (
              <>
                {error && (
                  <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>
                )}
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 uppercase tracking-wide">Email</label>
                    <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required autoFocus />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 uppercase tracking-wide">Password</label>
                    <input type="password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                  </div>
                  <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 transition-opacity disabled:opacity-60 mt-1">
                    {loading ? "Signing in…" : "Open Dashboard →"}
                  </button>
                </form>
              </>
            )}

            {/* ── 2FA form ── */}
            {needs2fa && (
              <>
                <div className="mb-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700/40 px-4 py-3 text-xs text-indigo-800 dark:text-indigo-300 font-medium">
                  📱 Open <strong>Google Authenticator</strong> and enter the 6-digit code for <strong>Brainorax</strong>.
                </div>
                {twoFaError && (
                  <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{twoFaError}</div>
                )}
                <form onSubmit={handle2fa} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 uppercase tracking-wide">Authenticator Code</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9A-Fa-f]/g, "").slice(0, 8))}
                      placeholder="000000"
                      autoFocus
                      className="w-full px-4 py-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-2xl font-black tracking-[0.6em] text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="mt-1 text-[10px] text-slate-400">Lost phone? Enter one of your 8-character backup codes instead.</p>
                  </div>
                  <button type="submit" disabled={loading || totpCode.length < 6} className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 disabled:opacity-60 transition-opacity">
                    {loading ? "Verifying…" : "Verify & Login →"}
                  </button>
                  <button type="button" onClick={() => { setNeeds2fa(false); setTotpCode(""); setTwoFaError(""); }} className="w-full text-center text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                    ← Back to login
                  </button>
                </form>
              </>
            )}
          </div>

          {!needs2fa && (
            <div className="text-center mt-5 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <p>Not a partner yet?{" "}<Link href="/partner#apply" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Apply now →</Link></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
