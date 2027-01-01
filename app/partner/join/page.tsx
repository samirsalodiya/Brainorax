"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";

type Info = { partner: { name: string; logoUrl: string | null }; demoHours: number; canRegister: boolean };

function JoinForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [info, setInfo] = useState<Info | null>(null);
  const [linkError, setLinkError] = useState("");
  const [mode, setMode] = useState<"register" | "login">("register");
  const [form, setForm] = useState({ name: "", institutionType: "school", principalName: "", email: "", phone: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const passwordMismatch = form.confirm.length > 0 && form.password !== form.confirm;
  const passwordMatch = form.confirm.length > 0 && form.password === form.confirm;

  useEffect(() => {
    if (!token) { setLinkError("Invite link is missing."); return; }
    fetch(`/api/partner/join?token=${encodeURIComponent(token)}`)
      .then(async (r) => { const d = await r.json(); if (!r.ok) setLinkError(d.error || "Invalid link."); else { setInfo(d); if (!d.canRegister) setMode("login"); } })
      .catch(() => setLinkError("Network error. Please retry."));
  }, [token]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "register" && !passwordMatch) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const res = mode === "login"
        ? await fetch("/api/school/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.email, password: form.password, partnerInviteToken: token }) })
        : await fetch("/api/partner/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, token }) });
      const d = await res.json();
      if (!res.ok) { setError(d.error || (mode === "login" ? "Login failed." : "Registration failed.")); return; }
      router.push(d.redirect || "/school/dashboard");
    } catch { setError("Network error. Please retry."); }
    finally { setLoading(false); }
  }

  const input = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const lbl = "block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 uppercase tracking-wide";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 dark:from-[#070b14] dark:via-[#0d1225] dark:to-[#070b14] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6 space-y-3">
          <div className="flex justify-center">
            {info?.partner.logoUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={info.partner.logoUrl} alt={info.partner.name} className="h-14 w-auto object-contain" />
              : <Logo size="md" href="/" />}
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">{mode === "login" ? "Log in to your institution" : "Register your institution"}</h1>
          {info && <p className="text-sm text-slate-500 dark:text-slate-400">Invited by <strong className="text-slate-700 dark:text-slate-200">{info.partner.name}</strong></p>}
        </div>

        {/* Prominent demo notice */}
        {info && mode === "register" && (
          <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 dark:border-amber-700/50 dark:bg-amber-950/30 px-4 py-3 text-sm">
            <p className="font-black text-amber-900 dark:text-amber-200">⚠️ This is a FREE {info.demoHours}-hour demo account</p>
            <p className="mt-1 text-xs leading-5 text-amber-800 dark:text-amber-300">
              After the demo, your account will expire and show a &ldquo;Contact your administrator&rdquo; message.
              For a full paid plan, your administrator must activate your account through <strong>Brainorax</strong>.
              If you have already paid and your account is not activated,
              contact Brainorax support at{" "}
              <a href="mailto:support@brainorax.com" className="underline font-bold">support@brainorax.com</a>.
            </p>
          </div>
        )}

        {linkError ? (
          <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-red-200 dark:border-red-700/40 p-8 text-center space-y-3">
            <div className="text-4xl">🔒</div>
            <p className="font-bold text-red-700 dark:text-red-400">{linkError}</p>
            <Link href="/school" className="inline-block text-sm font-bold text-indigo-600 hover:underline">Already registered? Login →</Link>
          </div>
        ) : !info ? (
          <div className="text-center text-sm text-slate-400 py-10">Checking invite link…</div>
        ) : (
          <>
          {mode === "login" ? (
            <form id="partner-join-login-form" onSubmit={submit} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-7 space-y-4 shadow-sm">
              {error && <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>}
              {!info.canRegister && <p className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs leading-5 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200">This invitation is no longer accepting new registrations. Existing institution accounts can still sign in here.</p>}
              <div><label className={lbl} htmlFor="partner-join-login-email">Institution email *</label><input id="partner-join-login-email" type="email" autoComplete="username" className={input} value={form.email} onChange={set("email")} placeholder="principal@school.com" required /></div>
              <div><label className={lbl} htmlFor="partner-join-login-password">Password *</label><div className="relative"><input id="partner-join-login-password" type={showLoginPassword ? "text" : "password"} autoComplete="current-password" className={`${input} pr-11`} value={form.password} onChange={set("password")} required /><button type="button" onClick={() => setShowLoginPassword((visible) => !visible)} aria-label={showLoginPassword ? "Hide password" : "Show password"} aria-pressed={showLoginPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-500 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-cyan-300"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg></button></div></div>
              <button id="partner-join-login-submit" type="submit" disabled={loading || !form.email || !form.password} className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 disabled:opacity-60">{loading ? "Logging in…" : "Log in →"}</button>
            </form>
          ) : (
          <form id="partner-join-form" onSubmit={submit} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-7 space-y-4 shadow-sm">
            {error && <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2"><label className={lbl}>Institution Name *</label><input className={input} value={form.name} onChange={set("name")} placeholder="Delhi Public School" required /></div>
              <div><label className={lbl} htmlFor="partner-join-education-category">Education category</label>
                <select id="partner-join-education-category" className={input} value={form.institutionType} onChange={set("institutionType")}>
                  <option value="school">School</option><option value="college">College</option><option value="university">University</option><option value="institute">Institute</option>
                </select>
              </div>
            </div>
            <div><label className={lbl}>Principal / Admin Name *</label><input className={input} value={form.principalName} onChange={set("principalName")} placeholder="Dr. Anita Verma" required /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={lbl}>Email *</label><input type="email" className={input} value={form.email} onChange={set("email")} placeholder="principal@school.com" required /></div>
              <div><label className={lbl}>Phone (10 digits) *</label><input className={input} value={form.phone} onChange={set("phone")} placeholder="9876543210" maxLength={10} required /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={lbl} htmlFor="partner-join-password">Password *</label><div className="relative"><input id="partner-join-password" type={showPassword ? "text" : "password"} autoComplete="new-password" className={`${input} pr-11`} value={form.password} onChange={set("password")} placeholder="Min 8 characters" required minLength={8} /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-500 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-cyan-300"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">{showPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A11.7 11.7 0 0112 5c5.2 0 8.6 4.2 9.5 6-.4.8-1.3 2-2.6 3.1M6.2 6.2C4.1 7.4 2.9 9.3 2.5 11c.9 1.8 4.3 8 9.5 8 1.3 0 2.5-.3 3.5-.8" /></> : <><path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>}</svg></button></div></div>
              <div><label className={lbl} htmlFor="partner-join-confirm-password">Confirm Password *</label><div className="relative"><input id="partner-join-confirm-password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" aria-invalid={passwordMismatch} aria-describedby={form.confirm ? "partner-join-password-match" : undefined} className={`${input} pr-11 ${passwordMismatch ? "border-red-500 focus:ring-red-500" : passwordMatch ? "border-emerald-500 focus:ring-emerald-500" : ""}`} value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" required minLength={8} /><button type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-500 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-cyan-300"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">{showConfirmPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A11.7 11.7 0 0112 5c5.2 0 8.6 4.2 9.5 6-.4.8-1.3 2-2.6 3.1M6.2 6.2C4.1 7.4 2.9 9.3 2.5 11c.9 1.8 4.3 8 9.5 8 1.3 0 2.5-.3 3.5-.8" /></> : <><path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>}</svg></button></div></div>
              {form.confirm ? <p id="partner-join-password-match" role="status" aria-live="polite" className={`sm:col-span-2 -mt-2 flex items-center gap-1.5 text-xs font-semibold ${passwordMismatch ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>{passwordMismatch ? <><svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm2.12-10.71a.75.75 0 10-1.06-1.06L10 7.29 8.94 6.23a.75.75 0 10-1.06 1.06L8.94 8.35 7.88 9.41a.75.75 0 101.06 1.06L10 10.47l1.06 1.06a.75.75 0 001.06-1.06l-1.06-1.06 1.06-1.06z" clipRule="evenodd" /></svg>Passwords do not match.</> : <><svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.78-9.72a.75.75 0 00-1.06-1.06l-3.47 3.47-1.47-1.47a.75.75 0 00-1.06 1.06l2 2a.75.75 0 001.06 0l4-4z" clipRule="evenodd" /></svg>Passwords match.</>}</p> : null}
            </div>
            <button id="partner-join-submit" type="submit" disabled={loading || !passwordMatch} className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 disabled:opacity-60">
              {loading ? "Creating workspace…" : "Start free demo →"}
            </button>
            <p className="text-[11px] text-slate-400 text-center">
              This is a <strong>{info?.demoHours}-hour demo</strong> — not a paid subscription.
              For a full plan, ask your administrator to activate via Brainorax. Issues?{" "}
              <a href="mailto:support@brainorax.com" className="underline text-indigo-500">support@brainorax.com</a>
            </p>
          </form>
          )}
          {info.canRegister && <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">{mode === "login" ? "New institution?" : "Already registered?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="font-bold text-indigo-600 hover:underline dark:text-cyan-300">{mode === "login" ? "Register using this link" : "Log in here"}</button></p>}
          </>
        )}
      </div>
    </div>
  );
}

export default function PartnerJoinPage() {
  return <Suspense fallback={null}><JoinForm /></Suspense>;
}
