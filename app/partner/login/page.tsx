"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} className={`${inputCls} pr-12`} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        className="absolute inset-y-0 right-2 flex w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                      >
                        {showPassword ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.7 10.7 0 0112 5c5 0 8.5 4.2 9.5 6-.4.8-1.3 2-2.7 3.2M6.2 6.2C3.9 7.5 2.7 9.7 2.5 11c1 1.8 4.5 6 9.5 6 1 0 1.9-.2 2.8-.5" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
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
