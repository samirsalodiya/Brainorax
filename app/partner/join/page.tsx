"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";

type Info = { partner: { name: string; logoUrl: string | null }; demoHours: number };

function JoinForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [info, setInfo] = useState<Info | null>(null);
  const [linkError, setLinkError] = useState("");
  const [form, setForm] = useState({ name: "", institutionType: "school", principalName: "", email: "", phone: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) { setLinkError("Invite link is missing."); return; }
    fetch(`/api/partner/join?token=${encodeURIComponent(token)}`)
      .then(async (r) => { const d = await r.json(); if (!r.ok) setLinkError(d.error || "Invalid link."); else setInfo(d); })
      .catch(() => setLinkError("Network error. Please retry."));
  }, [token]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/partner/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, token }) });
      const d = await res.json();
      if (!res.ok) { setError(d.error || "Registration failed."); return; }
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Register your institution</h1>
          {info && <p className="text-sm text-slate-500 dark:text-slate-400">Invited by <strong className="text-slate-700 dark:text-slate-200">{info.partner.name}</strong></p>}
        </div>

        {/* Prominent demo notice */}
        {info && (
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
          <form id="partner-join-form" onSubmit={submit} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-7 space-y-4 shadow-sm">
            {error && <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2"><label className={lbl}>Institution Name *</label><input className={input} value={form.name} onChange={set("name")} placeholder="Delhi Public School" required /></div>
              <div><label className={lbl}>Type</label>
                <select className={input} value={form.institutionType} onChange={set("institutionType")}>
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
              <div><label className={lbl}>Password *</label><input type="password" className={input} value={form.password} onChange={set("password")} placeholder="Min 8 characters" required minLength={8} /></div>
              <div><label className={lbl}>Confirm Password *</label><input type="password" className={input} value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" required minLength={8} /></div>
            </div>
            <button id="partner-join-submit" type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 disabled:opacity-60">
              {loading ? "Creating workspace…" : "Start free demo →"}
            </button>
            <p className="text-[11px] text-slate-400 text-center">
              This is a <strong>{info?.demoHours}-hour demo</strong> — not a paid subscription.
              For a full plan, ask your administrator to activate via Brainorax. Issues?{" "}
              <a href="mailto:support@brainorax.com" className="underline text-indigo-500">support@brainorax.com</a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function PartnerJoinPage() {
  return <Suspense fallback={null}><JoinForm /></Suspense>;
}
