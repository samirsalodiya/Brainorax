"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { api, deviceId } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [name, setName] = useState("");
  const [classGrade, setClassGrade] = useState("10");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [needPin, setNeedPin] = useState(false);
  const [pinMessage, setPinMessage] = useState("");
  const [ref, setRef] = useState(params.get("ref")?.toUpperCase() || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup" && (!name || !classGrade)) {
        throw new Error("Name and class are required for signup.");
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
          name,
          classGrade,
          referredByCode: ref,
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
        if (res.user.role === "admin") router.push("/admin");
        else if (res.user.role === "school") router.push("/school/dashboard");
        else router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 aptora-grid">
      <div className="w-full max-w-md pop-in glass rounded-[32px] p-8 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold font-heading text-slate-900 dark:text-white">
          {mode === "signup" ? "Start your Mind Capture" : "Welcome Back"}
        </h1>

        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {mode === "login"
            ? "Direct 1-Click login for your saved device. Demo student accounts: 9876543210 (Riya), 9876543211 (Arjun)."
            : "Enter details to create your student account and access test."}
        </p>

        {error ? (
          <p className="mt-4 rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
            ⚠️ {error}
          </p>
        ) : null}

        {needPin && (
          <div className="mt-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-700 dark:text-amber-300 font-medium leading-relaxed">
            {pinMessage}
            <span className="block mt-1 font-bold text-amber-800 dark:text-amber-200">
              💡 Demo Security PIN: 1234
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" ? (
            <>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Full Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  placeholder="E.g. Samir Kumar"
                  required
                />
              </label>

              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Class
                <select
                  value={classGrade}
                  onChange={(e) => setClassGrade(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                >
                  {["9", "10", "11", "12"].map((c) => (
                    <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      Class {c}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : null}

          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Phone Number
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm font-semibold tracking-wider text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              placeholder="10-digit mobile number"
              required
            />
          </label>

          {(mode === "signup" || needPin) && (
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              4-Digit Security PIN {mode === "signup" ? "(Default: 1234)" : ""}
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm font-mono tracking-[0.5em] text-center text-slate-900 dark:text-white placeholder:tracking-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                placeholder="4-digit PIN"
                required={needPin}
              />
            </label>
          )}

          {mode === "signup" ? (
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Referral Code (Optional)
              <input
                type="text"
                value={ref}
                onChange={(e) => setRef(e.target.value.toUpperCase())}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 text-sm font-semibold tracking-widest text-indigo-600 dark:text-cyan-400 placeholder:text-slate-400 placeholder:font-normal uppercase focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                placeholder="E.g. ABC12X"
              />
            </label>
          ) : null}

          <button
            disabled={loading}
            className="btn-primary w-full py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-500/25 mt-2 cursor-pointer"
          >
            {loading
              ? "Authenticating…"
              : needPin
              ? "Verify PIN & Login"
              : mode === "signup"
              ? "Create Account & Login →"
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
