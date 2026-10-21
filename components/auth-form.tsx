"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { api, deviceId } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [name, setName] = useState("");
  const [classGrade, setClassGrade] = useState("10");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [partnerSharingConsent, setPartnerSharingConsent] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [signupStep, setSignupStep] = useState<1 | 2>(1);
  const [needPin, setNeedPin] = useState(false);
  const [pinMessage, setPinMessage] = useState("");
  const ref = params.get("ref")?.toUpperCase() || "";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const requestedClass = params.get("class");
    const classByQuery: Record<string, string> = {
      "9": "9", "10": "10", "11": "11", "12": "12",
      graduate: "After Graduate", jobseeker: "Job Seeker Career Discovery",
      workingprofessional: "Working Professionals",
      businessowner: "Business Owners",
      parents: "Parents",
    };
    if (requestedClass && classByQuery[requestedClass.toLowerCase()]) {
      setClassGrade(classByQuery[requestedClass.toLowerCase()]);
    }
  }, [params]);

  useEffect(() => {
    let active = true;
    api<{ user: { role: string } | null }>("/api/me?view=identity")
      .then(({ user }) => {
        if (!active || !user) return;
        const destination = user.role === "admin" ? "/admin" : user.role === "school" ? "/school/dashboard" : "/dashboard";
        const requestedNext = mode === "login" ? params.get("next") : null;
        const safeNext = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") && requestedNext !== "/login" && requestedNext !== "/signup"
          ? requestedNext
          : destination;
        router.replace(user.role === "student" ? safeNext : destination);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [mode, params, router]);

  const inputClass =
    "mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all";
  const needsSchoolDetails = ["9", "10", "11", "12"].includes(classGrade);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "signup" && needsSchoolDetails && signupStep === 1) {
      setSignupStep(2);
      return;
    }
    setLoading(true);

    try {
      if (mode === "signup" && (!name || !classGrade)) {
        throw new Error("Name and category are required for signup.");
      }

      const res = await api<{
        ok?: boolean;
        needPin?: boolean;
        message?: string;
        user?: { role: string };
      }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({
          phone,
          whatsapp: whatsapp || phone,
          name,
          classGrade,
          email,
          ...(needsSchoolDetails ? { schoolName, city: `${city.trim()}, ${state}` } : {}),
          referredByCode: ref,
          ...(mode === "signup" ? {
            marketingConsent,
            partnerSharingConsent,
          } : {}),
          deviceId: deviceId(),
          pin,
          isSignup: mode === "signup",
        }),
      });

      if (res.needPin) {
        setNeedPin(true);
        setPinMessage(res.message || "New device detected. Enter 4-digit Security PIN.");
        setLoading(false);
        return;
      }

      if (res.user) {
        window.dispatchEvent(new Event("brainorax:authenticated"));
        if (res.user.role === "admin") router.push("/admin");
        else if (res.user.role === "school") router.push("/school/dashboard");
        else {
          const requestedNext = mode === "login" ? params.get("next") : null;
          const safeNext = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") && requestedNext !== "/login" && requestedNext !== "/signup"
            ? requestedNext
            : "/dashboard";
          router.replace(mode === "signup" && ["Business Owners", "Parents"].includes(classGrade) ? "/assessment" : safeNext);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10 aptora-grid">
      <div className="w-full max-w-md pop-in glass rounded-[32px] p-8 shadow-2xl relative overflow-hidden">
        <div className="mb-5 flex items-center justify-between gap-3">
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
        </div>

        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold font-heading text-slate-900 dark:text-white">
          {mode === "signup" ? "Start your Mind Capture" : "Welcome Back"}
        </h1>

        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {mode === "login"
            ? "Direct 1-Click login for your saved device."
            : "Enter your details to create an account and open the assessment for your category."}
        </p>

        {error ? (
          <p className="mt-4 rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
            ⚠️ {error}
          </p>
        ) : null}

        {needPin && (
          <div className="mt-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-700 dark:text-amber-300 font-medium leading-relaxed">
            {pinMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && needsSchoolDetails ? (
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-600 dark:text-cyan-300">
              Part {signupStep} of 2 · {signupStep === 1 ? "Basic details" : "School details"}
            </p>
          ) : null}
          {mode === "signup" ? (
            <>
              {/* Full Name */}
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Full Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="E.g. Samir Kumar"
                  required
                />
              </label>

              {/* Education category */}
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Category
                <select
                  value={classGrade}
                  onChange={(e) => {
                    setClassGrade(e.target.value);
                    setSignupStep(1);
                  }}
                  className={inputClass + " cursor-pointer"}
                >
                  {["9", "10", "11", "12", "After Graduate", "Job Seeker Career Discovery", "Working Professionals", "Business Owners", "Parents"].map((c) => (
                    <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      {["After Graduate", "Job Seeker Career Discovery", "Working Professionals", "Business Owners", "Parents"].includes(c) ? c : `Class ${c}`}
                    </option>
                  ))}
                </select>
              </label>

            </>
          ) : null}

          {/* WhatsApp Number (both login & signup) */}
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp Number
            </span>
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm font-semibold tracking-wider text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-normal focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all"
              placeholder="10-digit WhatsApp number"
              required
            />
          </label>

          {mode === "signup" ? (
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Email ID
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="E.g. student@gmail.com"
                required
              />
            </label>
          ) : null}

          {mode === "signup" && !needsSchoolDetails ? (
            <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-700 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <label className="flex cursor-pointer items-start gap-2.5 normal-case tracking-normal">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(event) => setMarketingConsent(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600"
                />
                <span>Send me Brainorax offers on WhatsApp/SMS/email (optional; opt out via support).</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 normal-case tracking-normal">
                <input
                  type="checkbox"
                  checked={partnerSharingConsent}
                  onChange={(event) => setPartnerSharingConsent(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600"
                />
                <span>I agree to share my details with relevant partners for related services (optional; withdraw via support).</span>
              </label>
            </div>
          ) : null}

          {(mode === "signup" || mode === "login" || needPin) && (
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              4-Digit Security PIN {mode === "signup" ? "(Set your own)" : ""}
              <span className="relative mt-1.5 block">
                <input
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 pr-12 text-sm font-mono tracking-[0.5em] text-center text-slate-900 dark:text-white placeholder:tracking-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  placeholder="4-digit PIN"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin((visible) => !visible)}
                  aria-label={showPin ? "Hide Security PIN" : "Show Security PIN"}
                  aria-pressed={showPin}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 dark:hover:text-cyan-300"
                >
                  {showPin ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 6.2a1.8 1.8 0 010 1.6 12 12 0 01-3 3.7M6.2 6.2A12.5 12.5 0 002.5 11.2a1.8 1.8 0 000 1.6c1 2 4.5 6.2 9.5 6.2 1 0 2-.2 2.9-.5" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.5" />
                    </svg>
                  )}
                </button>
              </span>
            </label>
          )}

          {mode === "signup" && needsSchoolDetails && signupStep === 2 ? (
            <>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                School Name
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className={inputClass}
                  placeholder="E.g. DPS Ahmedabad"
                  required
                />
              </label>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                City / District
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputClass}
                  placeholder="E.g. Junagadh"
                  required
                />
              </label>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                State / Union Territory
                <select value={state} onChange={(e) => setState(e.target.value)} className={inputClass} required>
                  <option value="">Select your state</option>
                  {["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"].map((stateName) => (
                    <option key={stateName} value={stateName}>{stateName}</option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={() => setSignupStep(1)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200">
                ← Back to basic details
              </button>
            </>
          ) : null}

          <button
            disabled={loading}
            className="btn-primary w-full py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-500/25 mt-2 cursor-pointer"
          >
            {loading
              ? "Authenticating…"
              : needPin
              ? "Verify PIN & Login"
              : mode === "signup" && needsSchoolDetails && signupStep === 1
              ? "Continue to school details →"
              : mode === "signup"
              ? "Create Account & Login →"
              : mode === "login"
              ? "Verify PIN & Login →"
              : "Login to Dashboard →"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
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
