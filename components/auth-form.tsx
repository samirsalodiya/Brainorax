"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, deviceId } from "@/lib/auth-client";
import { trackMetaEvent } from "@/lib/meta-pixel";

type AuthQuery = {
  class?: string | string[];
  ref?: string | string[];
  next?: string | string[];
};

function firstQueryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function PasswordVisibilityButton({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-label={visible ? "Hide password" : "Show password"}
      aria-pressed={visible}
      title={visible ? "Hide password" : "Show password"}
      onClick={onToggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
    >
      {visible ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.9 10.9 0 0 1 12 5c5.5 0 9 7 9 7a16 16 0 0 1-3.2 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7c1 0 1.9-.2 2.7-.6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12s3.3-7 9-7 9 7 9 7-3.3 7-9 7-9-7-9-7Z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      )}
    </button>
  );
}

const classByQuery: Record<string, string> = {
  "9": "9", "10": "10", "11": "11", "12": "12",
  graduate: "After Graduate",
};

export function AuthForm({ mode, query = {}, embedded = false, redirectAuthenticated = true }: { mode: "signup" | "login"; query?: AuthQuery; embedded?: boolean; redirectAuthenticated?: boolean }) {
  const router = useRouter();
  const requestedClass = firstQueryValue(query.class)?.toLowerCase();
  const requestedNext = firstQueryValue(query.next);
  const [name, setName] = useState("");
  const [classGrade, setClassGrade] = useState(() => classByQuery[requestedClass || ""] || "");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [needsPin, setNeedsPin] = useState(false);
  const [pin, setPin] = useState("");
  const [dataUseConsent, setDataUseConsent] = useState(false);
  const requestedReferralCode = firstQueryValue(query.ref)?.trim().toUpperCase() || "";
  const [referralCode, setReferralCode] = useState(requestedReferralCode);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needs2fa, setNeeds2fa] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [twoFaError, setTwoFaError] = useState("");
  const [lastPayload, setLastPayload] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (requestedClass && classByQuery[requestedClass]) {
      setClassGrade(classByQuery[requestedClass]);
    }
  }, [requestedClass]);

  useEffect(() => {
    setReferralCode(requestedReferralCode);
  }, [requestedReferralCode]);

  useEffect(() => {
    if (!redirectAuthenticated) return;
    let active = true;
    api<{ user: { role: string } | null }>("/api/me?view=identity")
      .then(({ user }) => {
        if (!active || !user) return;
        const destination = user.role === "admin" ? "/admin" : user.role === "school" || user.role === "teacher" ? "/school/dashboard" : "/dashboard";
        const safeNext = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") && requestedNext !== "/login" && requestedNext !== "/signup"
          ? requestedNext
          : destination;
        router.replace(user.role === "student" ? safeNext : destination);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [mode, requestedNext, redirectAuthenticated, router]);

  const inputClass =
    "mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all";
  const passwordInputClass = inputClass.replace("mt-1.5 ", "");
  const normalizedPhone = phone.replace(/\D/g, "");

  // Signup: name + category + phone + consent required
  const signupComplete = name.trim().length > 0 && classGrade.length > 0 && normalizedPhone.length === 10 && dataUseConsent;
  const passwordSetupComplete = newPassword.length >= 8;
  // Student login may be phone-only; staff/admin accounts ask for a password/PIN after phone lookup.
  const loginComplete = normalizedPhone.length === 10 && (!needsPin || pin.trim().length > 0);

  const labelClass = "block text-sm font-semibold text-slate-700 dark:text-slate-200";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup" && (!name || !classGrade)) {
        throw new Error("Name and category are required for signup.");
      }

      const payload: Record<string, unknown> = {
        phone,
        whatsapp: phone,
        name,
        classGrade,
        ...(mode === "signup" ? { dataUseConsent } : {}),
        referredByCode: mode === "signup" ? referralCode.trim().toUpperCase() : "",
        newPassword: mode === "signup" ? newPassword : "",
        deviceId: deviceId(),
        pin: mode === "login" ? pin : "", // Passwordless students can leave this blank; password/PIN accounts can submit both fields together.
        isSignup: mode === "signup",
      };
      setLastPayload(payload);

      const res = await api<{
        ok?: boolean;
        needPin?: boolean;
        needs2fa?: boolean;
        message?: string;
        error?: string;
        user?: { role: string };
      }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // 2FA required — show authenticator code screen
      if (res.needs2fa) {
        setNeeds2fa(true);
        if (res.error) setTwoFaError(res.error);
        setLoading(false);
        return;
      }

      if (res.needPin) {
        setNeedsPin(true);
        setError("");
        setLoading(false);
        return;
      }

      if (res.user) {
        window.dispatchEvent(new Event("brainorax:authenticated"));
        if (mode === "signup") trackMetaEvent("CompleteRegistration", { content_name: "Brainorax account" });
        if (res.user.role === "admin") router.push("/admin");
        else if (res.user.role === "school" || res.user.role === "teacher") router.push("/school/dashboard");
        else {
          const safeNext = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") && requestedNext !== "/login" && requestedNext !== "/signup"
            ? requestedNext
            : mode === "signup" ? "/assessment" : "/dashboard";
          router.replace(safeNext);
        }
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function handle2faSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTwoFaError(""); setLoading(true);
    try {
      const res = await api<{ ok?: boolean; needs2fa?: boolean; error?: string; user?: { role: string } }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({ ...lastPayload, totpCode: totpCode.replace(/\s/g, "") }),
      });
      if (res.needs2fa && res.error) { setTwoFaError(res.error); return; }
      if (res.user) {
        window.dispatchEvent(new Event("brainorax:authenticated"));
        if (res.user.role === "admin") router.push("/admin");
        else if (res.user.role === "school" || res.user.role === "teacher") router.push("/school/dashboard");
        else {
          const safeNext = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") && requestedNext !== "/login" && requestedNext !== "/signup" ? requestedNext : "/dashboard";
          router.replace(safeNext);
        }
      }
    } catch (err) { setTwoFaError(err instanceof Error ? err.message : "Authentication failed"); }
    finally { setLoading(false); }
  }

  // ── 2FA Screen ─────────────────────────────────────────────────────────────
  if (needs2fa) {
    return (
      <div className={embedded ? "w-full" : `flex min-h-[70vh] items-center justify-center px-3 py-4 sm:px-4 sm:py-8 aptora-grid`}>
        <div className={embedded ? "w-full" : "w-full max-w-md pop-in glass rounded-[28px] p-6 sm:rounded-[32px] sm:p-8 shadow-2xl"}>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-2xl text-white shrink-0">🔐</span>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">2-Factor Authentication</h1>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Open your authenticator app for the code</p>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-700/50 bg-indigo-50/80 dark:bg-indigo-900/20 p-4 mb-4">
            <p className="text-xs text-indigo-800 dark:text-indigo-300 font-medium">
              📱 Open <strong>Google Authenticator</strong> (or your TOTP app) and enter the 6-digit code shown for <strong>Brainorax</strong>.
            </p>
          </div>

          {twoFaError && (
            <p className="mb-4 rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {twoFaError}
            </p>
          )}

          <form onSubmit={handle2faSubmit} className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Authenticator Code
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9A-Fa-f]/g, "").slice(0, 8))}
                placeholder="000000"
                autoFocus
                className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-4 text-2xl font-black tracking-[0.6em] text-center text-slate-900 dark:text-white placeholder:text-slate-300 placeholder:tracking-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
              <span className="mt-1 block text-[10px] font-normal normal-case text-slate-500">
                Lost phone? Enter one of your 8-character backup codes instead.
              </span>
            </label>

            <button
              disabled={loading || totpCode.length < 6}
              className="btn-primary w-full py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-500/25 disabled:opacity-50"
            >
              {loading ? "Verifying…" : "Verify & Login →"}
            </button>

            <button
              type="button"
              onClick={() => { setNeeds2fa(false); setTotpCode(""); setTwoFaError(""); }}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              ← Back to login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={embedded ? "w-full" : `flex ${mode === "signup" ? "min-h-0 items-start py-3 sm:py-4" : "min-h-[70vh] items-center py-4 sm:py-8"} justify-center px-3 sm:px-4 ${mode === "signup" ? "signup-auth-backdrop" : "aptora-grid"}`}>
      <div className={embedded ? "w-full" : `w-full ${mode === "signup" ? "max-w-lg signup-auth-card p-4 sm:p-5" : "max-w-xl pop-in glass p-5 sm:p-7"} rounded-[24px] sm:rounded-[28px] shadow-2xl relative ${mode === "signup" ? "overflow-visible" : "overflow-hidden"}`}>
        {!embedded ? <div className={`${mode === "signup" ? "mb-3" : "mb-5"} flex items-center justify-between gap-3`}>
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white/70 px-3 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:text-cyan-300"
          >
            <span aria-hidden="true">←</span> Back to home
          </Link>
          <Link
            href="/"
            aria-label="Close and return to homepage"
            title="Close and return to homepage"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-lg font-bold text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-rose-950/40"
          >
            ×
          </Link>
        </div> : null}

        <h1 className={`${mode === "signup" ? "mt-1 sm:mt-2 text-xl sm:text-2xl" : "mt-6 text-2xl"} font-extrabold font-heading text-slate-900 dark:text-white`}>
          {mode === "signup" ? "Start your Mind Capture" : "Welcome Back"}
        </h1>

        {mode === "signup" ? (
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Enter your details to create an account and open the assessment for your category.
          </p>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
            ⚠️ {error}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className={`${mode === "signup" ? "mt-3 space-y-2.5 sm:mt-4 sm:space-y-3" : "mt-4 space-y-3 sm:mt-5 sm:space-y-4"}`}>
          {mode === "signup" ? (
            <div className="grid grid-cols-1 gap-y-2.5 sm:gap-y-3">
              {/* Full Name */}
              <label className={labelClass}>
                Full name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass + " px-3 py-2"}
                  placeholder="E.g. Samir Kumar"
                  required
                />
              </label>

              {/* Education category */}
              <label className={labelClass}>
                Category
                <select
                  value={classGrade}
                  required
                  onChange={(e) => {
                    setClassGrade(e.target.value);
                  }}
                  className={inputClass + " cursor-pointer px-3 py-2"}
                >
                  <option value="" disabled>Choose your category</option>
                  {["9", "10", "11", "12", "After Graduate"].map((c) => (
                    <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      {c === "After Graduate" ? c : `Class ${c}`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}

          {/* WhatsApp Number (both login & signup) */}
          <label className={labelClass}>
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp number
            </span>
            <span className="relative mt-1.5 block">
              {mode === "login" ? <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-semibold text-slate-600 dark:text-slate-300">+91</span> : null}
              <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              minLength={10}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, ""));
                setNeedsPin(false);
                setPin("");
                setError("");
              }}
              className={`w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 ${mode === "login" ? "pl-14 pr-4" : "px-4"} ${mode === "signup" ? "py-2.5" : "py-3"} text-sm font-semibold tracking-wider text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-normal focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all`}
              placeholder="10-digit WhatsApp number"
              required
              />
            </span>
          </label>

          {mode === "signup" ? (
            <label className={labelClass}>
              Create your password
              <div className="relative mt-1.5">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value.slice(0, 128))}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  className={passwordInputClass + " px-3 py-2.5 pr-12"}
                  placeholder="At least 8 characters"
                  aria-describedby="signup-password-hint"
                />
                <PasswordVisibilityButton visible={showNewPassword} onToggle={() => setShowNewPassword((visible) => !visible)} />
              </div>
              <span id="signup-password-hint" className="mt-1 block text-[10px] font-normal text-slate-500">Use this password with your WhatsApp number to sign in.</span>
              {newPassword.length > 0 && newPassword.length < 8 ? (
                <span role="status" className="mt-1 block text-[10px] font-semibold text-amber-700">Use at least 8 characters.</span>
              ) : null}
            </label>
          ) : null}

          {mode === "login" ? (
            <label className={labelClass}>
              Password or Security PIN
              <div className="relative mt-1.5">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  value={pin}
                  onChange={(event) => setPin(event.target.value.slice(0, 128))}
                  autoComplete="current-password"
                  className={passwordInputClass + " pr-12"}
                  placeholder="Enter your password (if set)"
                  required={needsPin}
                />
                <PasswordVisibilityButton visible={showLoginPassword} onToggle={() => setShowLoginPassword((visible) => !visible)} />
              </div>
            </label>
          ) : null}

          {mode === "signup" ? (
            <>
              <label className="flex cursor-pointer items-start gap-2 text-[10px] leading-[1.35] sm:text-[11px] sm:leading-4 text-slate-600 dark:text-slate-300">
                <input type="checkbox" required checked={dataUseConsent} onChange={(event) => setDataUseConsent(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600" />
                <span>I agree that Brainorax may use my registration details and assessment answers to prepare my report and related guidance, as described in the <Link href="/privacy" className="font-bold text-indigo-600 underline dark:text-cyan-300">Privacy Policy</Link>. This does not authorize selling or sharing my data with partners.</span>
              </label>
            </>
          ) : null}

          <button
            disabled={loading || (mode === "signup" ? !signupComplete || !passwordSetupComplete : !loginComplete)}
            aria-disabled={loading || (mode === "signup" ? !signupComplete || !passwordSetupComplete : !loginComplete)}
            className={`btn-primary w-full ${mode === "signup" ? "py-3" : "py-3.5"} text-sm font-extrabold shadow-lg shadow-indigo-500/25 mt-1 cursor-pointer`}
          >
            {loading
              ? "Authenticating…"
              : mode === "signup"
              ? "Create Account & Login →"
              : "Login"}
          </button>
        </form>

        <p className={`${mode === "signup" ? "mt-3" : "mt-6"} text-center text-xs font-semibold text-slate-600 dark:text-slate-300`}>
          {mode === "signup" ? (
            <a href="/login" className="text-indigo-600 dark:text-cyan-400 hover:underline">
              Pehle se account hai? Login karein
            </a>
          ) : (
            <a href="/signup" className="text-indigo-600 dark:text-cyan-400 hover:underline">
              Naya student account banayein (Signup)
            </a>
          )}
        </p>
      </div>
    </div>
  );
}
