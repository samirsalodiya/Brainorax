"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PARTNER_PLANS, PARTNER_TOPUP } from "@/lib/partner-plans";
import { Logo } from "@/components/logo";
import { PartnerInvitePanel } from "@/components/partner-invite-panel";

// ── Types ────────────────────────────────────────────────────────────────────
type Partner = {
  id: string; name: string; company: string; email: string; phone: string;
  status: "active" | "blocked"; planCode: "demo" | "starter" | "growth" | "pro";
  seatsTotal: number; maxSchools: number;
  planStartedAt: string | null; planExpiresAt: string | null;
  demoExpiresAt: string; logoUrl: string | null; brandName: string | null;
  gatewayKeyId: string | null;
  priceStudents100: number | null; priceStudents300: number | null; priceStudents500: number | null;
};
type School = {
  id: string; name: string; email: string; phone: string; principalName: string;
  status: string; demoOnly: boolean; demoExpiresAt: string | null;
  planCode: string; partnerStudentSeats: number | null; subscriptionEndsAt: string | null;
  seatLimit: number; logoUrl: string | null;
};
type Stats = { totalSchools: number; activeSchools: number; demoSchools: number; usedSeats: number; availableSeats: number };
type SchoolSale = { orderId: string; schoolName: string; seats: number; amountPaise: number; status: string; paymentId: string | null; createdAt: string; paidAt: string | null };
type MeResponse = { partner: Partner; stats: Stats; schools: School[]; schoolSales: SchoolSale[] };

type RazorpaySchoolCheckout = new (options: Record<string, unknown>) => { open: () => void };
function getSchoolCheckoutConstructor() {
  return (window as Window & { Razorpay?: RazorpaySchoolCheckout }).Razorpay;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function isExpired(d: string | null) { return d ? new Date(d).getTime() <= Date.now() : false; }

// ── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="relative bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5 flex flex-col gap-2 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
      <span className="absolute top-4 right-4 w-8 h-8 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /></span>
      <p className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.15em]">{label}</p>
      <p className={`text-3xl font-black mt-2 ${color || "text-slate-900 dark:text-white"}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

// ── Tab nav ──────────────────────────────────────────────────────────────────
const TABS = ["Overview", "Schools", "Buy Plan", "Settings", "Habit Tracker", "Weekly Challenge"] as const;
type Tab = typeof TABS[number];
const TAB_META: Record<Tab, { icon: string; desc: string }> = {
  Overview: { icon: "▦", desc: "Workspace summary" },
  Schools: { icon: "🏫", desc: "Create & manage schools" },
  "Buy Plan": { icon: "◈", desc: "Seats & capacity" },
  Settings: { icon: "⚙", desc: "Branding & gateway" },
  "Habit Tracker": { icon: "✓", desc: "Leadership daily practice" },
  "Weekly Challenge": { icon: "✦", desc: "LIFE365 daily practice" },
};

// ── Partner 2FA Card ──────────────────────────────────────────────────────────
function PartnerTwoFactorCard() {
  const [enabled, setEnabled] = useState(false);
  const [enabledAt, setEnabledAt] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState<"idle" | "scanning" | "confirming" | "done" | "disabling">("idle");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/partner/2fa").then((r) => r.json()).then((d) => {
      setEnabled(d.enabled || false); setEnabledAt(d.enabledAt || null); setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  async function call(action: string, codeArg?: string) {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/partner/2fa", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, code: codeArg }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Error."); return null; }
      return d;
    } catch { setMsg("Network error."); return null; }
    finally { setBusy(false); }
  }

  async function startSetup() {
    const d = await call("setup");
    if (!d) return;
    setQrDataUrl(d.qrDataUrl); setSecret(d.secret); setStep("scanning");
  }
  async function confirmSetup() {
    const d = await call("confirm", code);
    if (!d) return;
    setBackupCodes(d.backupCodes || []); setEnabled(true); setStep("done");
  }
  async function disable2FA() {
    const d = await call("disable", code);
    if (!d) return;
    setEnabled(false); setEnabledAt(null); setStep("idle"); setCode(""); setMsg("2FA has been disabled.");
  }

  if (!loaded) return null;

  return (
    <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <p className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            🔐 Two-Factor Authentication
            {enabled
              ? <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300">🟢 Active</span>
              : <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-700 dark:text-slate-400">Off</span>
            }
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Use Google Authenticator — protects your account even if password is stolen.</p>
          {enabled && enabledAt && <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">Active since {new Date(enabledAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>}
        </div>
      </div>

      {/* Not enabled — show setup button */}
      {step === "idle" && !enabled && (
        <button onClick={startSetup} disabled={busy} className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {busy ? "Setting up…" : "🔐 Enable Two-Factor Authentication"}
        </button>
      )}

      {/* QR scan step */}
      {step === "scanning" && (
        <div className="space-y-3">
          <p className="text-xs font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">Step 1 — Scan QR Code</p>
          <p className="text-xs text-slate-500">Open Google Authenticator → tap <strong>+</strong> → Scan QR code</p>
          {qrDataUrl && <div className="flex justify-center"><img src={qrDataUrl} alt="2FA QR Code" className="rounded-xl border-4 border-white dark:border-slate-700 shadow-lg" width={180} height={180} /></div>}
          <p className="text-xs text-slate-400 text-center">Can&apos;t scan? Use this key: <code className="font-mono text-indigo-600 dark:text-indigo-300 text-[11px] break-all">{secret.match(/.{1,4}/g)?.join(" ")}</code></p>
          <p className="text-xs font-black text-emerald-700 dark:text-emerald-300 uppercase tracking-wide mt-2">Step 2 — Enter Code</p>
          <input type="text" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="w-full text-center text-xl font-black tracking-[0.5em] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 outline-none focus:border-indigo-500" />
          <button onClick={confirmSetup} disabled={busy || code.length < 6} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-50">{busy ? "Verifying…" : "✅ Confirm & Enable 2FA"}</button>
        </div>
      )}

      {/* Backup codes */}
      {step === "done" && (
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-300 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 p-4 space-y-3">
            <p className="text-xs font-black text-amber-800 dark:text-amber-300">⚠️ Save backup codes — shown only once!</p>
            <div className="grid grid-cols-2 gap-1.5">
              {backupCodes.map((c) => <code key={c} className="font-mono text-sm font-black text-center bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-700 rounded-lg px-2 py-1.5 tracking-widest select-all">{c}</code>)}
            </div>
            <button type="button" onClick={() => { navigator.clipboard.writeText(backupCodes.join("\n")); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="w-full py-2 rounded-xl bg-amber-100 dark:bg-amber-800/40 text-amber-800 dark:text-amber-300 font-bold text-sm border border-amber-300 dark:border-amber-700">
              {copied ? "Copied ✓" : "📋 Copy All Backup Codes"}
            </button>
          </div>
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">🎉 2FA is now active on your partner account!</p>
        </div>
      )}

      {/* Disable */}
      {enabled && step !== "done" && step !== "scanning" && (
        step !== "disabling"
          ? <button onClick={() => { setStep("disabling"); setCode(""); setMsg(""); }} className="text-xs text-red-500 hover:text-red-700 font-medium underline">Disable 2FA</button>
          : <div className="space-y-3 rounded-xl border border-red-200 dark:border-red-700/50 bg-red-50 dark:bg-red-900/20 p-4">
              <p className="text-xs font-black text-red-700 dark:text-red-300">Enter your 6-digit code to disable 2FA</p>
              <input type="text" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="w-full text-center text-xl font-black tracking-[0.5em] rounded-xl border border-red-200 dark:border-red-700 bg-white dark:bg-slate-900 px-4 py-3 outline-none focus:border-red-500" />
              <div className="flex gap-2">
                <button onClick={() => { setStep("idle"); setCode(""); setMsg(""); }} className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300">Cancel</button>
                <button onClick={disable2FA} disabled={busy || code.length < 6} className="flex-1 py-2 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 disabled:opacity-50">{busy ? "Disabling…" : "Disable 2FA"}</button>
              </div>
            </div>
      )}

      {msg && <p className={`rounded-xl px-4 py-3 text-sm border ${msg.includes("disabled") ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300" : "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300"}`}>{msg}</p>}
    </div>
  );
}

// ── Badge ────────────────────────────────────────────────────────────────────
function PlanBadge({ code }: { code: string }) {
  const colors: Record<string, string> = {
    demo: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    starter: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
    growth: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
    pro: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    partner_demo: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    partner_managed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${colors[code] || "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}>
      {code.replace(/_/g, " ")}
    </span>
  );
}

// ── Create School Modal ──────────────────────────────────────────────────────
function CreateSchoolModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: "", principalName: "", email: "", phone: "", password: "", institutionType: "school" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  const inp = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res = await fetch("/api/partner/schools", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed."); return; }
      onCreated();
    } catch { setError("Network error."); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white">New Demo School (48hr)</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-xl font-bold">✕</button>
        </div>
        {error && <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-4 py-2 text-sm text-red-700 dark:text-red-400">{error}</div>}
        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Institution Name *</label>
            <input className={inp} value={form.name} onChange={set("name")} placeholder="Green Valley School" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Principal Name *</label>
            <input className={inp} value={form.principalName} onChange={set("principalName")} placeholder="Dr. Suresh Kumar" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Work Email *</label>
            <input type="email" className={inp} value={form.email} onChange={set("email")} placeholder="principal@greenvalley.in" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Phone *</label>
              <input className={inp} value={form.phone} onChange={set("phone")} placeholder="9876543210" maxLength={10} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Type</label>
              <select className={inp} value={form.institutionType} onChange={set("institutionType")}>
                <option value="school">School</option>
                <option value="college">College</option>
                <option value="university">University</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Password (for principal login) *</label>
            <input type="password" className={inp} value={form.password} onChange={set("password")} placeholder="Min 8 characters" required minLength={8} />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-60">
            {loading ? "Creating…" : "Create Demo School →"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Activate School Modal ─────────────────────────────────────────────────────
function ActivateModal({ school, availableSeats, gatewayKeyId, brandName, prices, onClose, onDone }: { school: School; availableSeats: number; gatewayKeyId: string | null; brandName: string; prices: Record<100 | 300 | 500, number | null>; onClose: () => void; onDone: () => void }) {
  const [seats, setSeats] = useState<100 | 300 | 500>(100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function activate() {
    if (seats > availableSeats) { setError(`Only ${availableSeats} seats available. Buy top-up first.`); return; }
    const price = prices[seats];
    if (!gatewayKeyId || !price) { setError("Connect your Razorpay gateway and set this school plan price in Settings first."); return; }
    setError(""); setLoading(true);
    try {
      const res = await fetch(`/api/partner/schools/${school.id}/order`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seats }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Could not start checkout."); return; }
      if (!getSchoolCheckoutConstructor()) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(); script.onerror = () => reject(new Error("Could not load Razorpay checkout.")); document.head.appendChild(script);
        });
      }
      const RazorpayCheckout = getSchoolCheckoutConstructor();
      if (!RazorpayCheckout) throw new Error("Razorpay checkout did not load.");
      const checkout = new RazorpayCheckout({
        key: data.keyId, order_id: data.orderId, amount: data.amount, currency: data.currency,
        name: brandName, description: `School plan · ${data.seats} students`,
        prefill: { name: data.schoolName, email: data.schoolEmail, contact: data.schoolPhone },
        notes: { school: data.schoolName, seats: String(data.seats) },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verified = await fetch("/api/partner/schools/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(response) });
          const result = await verified.json();
          if (!verified.ok) { setError(result.error || "Payment verification failed."); return; }
          onDone();
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      checkout.open();
    } catch { setError("Network error."); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-black text-slate-900 dark:text-white">Activate School</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-xl font-bold">✕</button>
        </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
          <strong className="text-slate-900 dark:text-white">{school.name}</strong> ke liye plan choose karke partner gateway par payment collect karein.
        </p>
        {error && <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-4 py-2 text-sm text-red-700 dark:text-red-400">{error}</div>}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {([100, 300, 500] as const).map((s) => (
            <button key={s} onClick={() => setSeats(s)} className={`py-3 rounded-xl font-bold text-sm border transition-colors ${seats === s ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-500"}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 mb-5 text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
          <p>+ 20 teacher accounts included</p>
          <p>School pays partner: ₹{(prices[seats] || 0).toLocaleString("en-IN")}</p>
          <p>Available partner seats: {availableSeats} → after: {Math.max(0, availableSeats - seats)}</p>
        </div>
        <button onClick={activate} disabled={loading || seats > availableSeats} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60">
          {loading ? "Opening checkout…" : `Collect ₹${(prices[seats] || 0).toLocaleString("en-IN")} & activate →`}
        </button>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function PartnerDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Overview");
  const [data, setData] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [activateSchool, setActivateSchool] = useState<School | null>(null);

  // Plan checkout state
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");

  // Settings state
  const [settForm, setSettForm] = useState({ keyId: "", keySecret: "", p100: "", p300: "", p500: "" });
  const [settLoading, setSettLoading] = useState(false);
  const [settMsg, setSettMsg] = useState("");

  // Custom domain state
  const [domainInput, setDomainInput] = useState("");
  const [domainSaved, setDomainSaved] = useState<string | null>(null);
  const [domainVerified, setDomainVerified] = useState(false);
  const [domainVerifiedAt, setDomainVerifiedAt] = useState<string | null>(null);
  const [domainLoading, setDomainLoading] = useState(false);
  const [domainMsg, setDomainMsg] = useState("");
  const [domainCopied, setDomainCopied] = useState(false);
  const proxyWorkerHost = process.env.NEXT_PUBLIC_PROXY_WORKER_HOST || "brainorax-proxy.samirsalodiya.workers.dev";

  const fetchMe = useCallback(async () => {
    try {
      const res = await fetch("/api/partner/me");
      if (res.status === 401) { router.push("/partner/login"); return; }
      if (!res.ok) return;
      const d: MeResponse = await res.json();
      setData(d);
      setSettForm(f => ({
        ...f,
        keyId: d.partner.gatewayKeyId || "",
        p100: d.partner.priceStudents100?.toString() || "",
        p300: d.partner.priceStudents300?.toString() || "",
        p500: d.partner.priceStudents500?.toString() || "",
      }));
    } catch { router.push("/partner/login"); }
    finally { setLoading(false); }
  }, [router]);

  // Load custom domain status
  const fetchDomain = useCallback(async () => {
    try {
      const r = await fetch("/api/partner/custom-domain");
      if (!r.ok) return;
      const d = await r.json();
      setDomainSaved(d.domain || null);
      setDomainInput(d.domain || "");
      setDomainVerified(d.verified || false);
      setDomainVerifiedAt(d.verifiedAt || null);
    } catch {}
  }, []);

  useEffect(() => { fetchMe(); fetchDomain(); }, [fetchMe, fetchDomain]);


  async function logout() {
    await fetch("/api/partner/logout", { method: "POST" });
    router.push("/partner/login");
  }

  async function buyPlan(planCode: string) {
    setPlanError(""); setPlanLoading(true);
    try {
      const res = await fetch("/api/partner/plan/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planCode }) });
      const orderData = await res.json();
      if (!res.ok) { setPlanError(orderData.error || "Order failed."); return; }

      // Load Razorpay checkout script dynamically
      if (typeof (window as any).Razorpay === "undefined") {
        await new Promise<void>((resolve) => {
          const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => resolve(); document.head.appendChild(s);
        });
      }
      const rzp = new (window as any).Razorpay({
        key: orderData.keyId,
        order_id: orderData.orderId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: isDemo ? "Brainorax" : partner.company,
        description: `Partner Plan: ${orderData.planName}`,
        prefill: { name: orderData.partnerName, email: orderData.email, contact: orderData.phone },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const vRes = await fetch("/api/partner/plan/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(response) });
          const vData = await vRes.json();
          if (vRes.ok) { await fetchMe(); setTab("Overview"); alert("Plan activated successfully! 🎉"); }
          else { setPlanError(vData.error || "Payment verification failed."); }
        },
        modal: { ondismiss: () => setPlanLoading(false) },
      });
      rzp.open();
    } catch { setPlanError("Could not start payment."); }
    finally { setPlanLoading(false); }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault(); setSettMsg(""); setSettLoading(true);
    try {
      const res = await fetch("/api/partner/billing-settings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyId: settForm.keyId, keySecret: settForm.keySecret, price100: Number(settForm.p100) || null, price300: Number(settForm.p300) || null, price500: Number(settForm.p500) || null }),
      });
      const d = await res.json();
      if (!res.ok) { setSettMsg(d.error || "Failed."); return; }
      setSettMsg("Settings saved successfully!");
      setSettForm(f => ({ ...f, keySecret: "" }));
      await fetchMe();
    } catch { setSettMsg("Network error."); }
    finally { setSettLoading(false); }
  }

  async function saveDomain() {
    setDomainMsg(""); setDomainLoading(true);
    try {
      const r = await fetch("/api/partner/custom-domain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "save", domain: domainInput }) });
      const d = await r.json();
      if (!r.ok) { setDomainMsg(d.error || "Could not save domain."); return; }
      setDomainSaved(d.domain);
      setDomainVerified(false);
      setDomainMsg("Domain saved! Now add the CNAME record below and click Verify DNS.");
    } catch { setDomainMsg("Network error."); }
    finally { setDomainLoading(false); }
  }

  async function verifyDomain() {
    setDomainMsg(""); setDomainLoading(true);
    try {
      const r = await fetch("/api/partner/custom-domain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify" }) });
      const d = await r.json();
      setDomainVerified(d.verified || false);
      if (d.verified) setDomainVerifiedAt(new Date().toISOString());
      setDomainMsg(d.message || "");
    } catch { setDomainMsg("Network error."); }
    finally { setDomainLoading(false); }
  }

  async function removeDomain() {
    if (!confirm("Remove your custom domain? Your portal will fall back to brainorax.com.")) return;
    setDomainLoading(true);
    try {
      await fetch("/api/partner/custom-domain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "remove" }) });
      setDomainSaved(null); setDomainInput(""); setDomainVerified(false); setDomainVerifiedAt(null); setDomainMsg("");
    } finally { setDomainLoading(false); }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-[#070b14] dark:to-[#0d1225] flex items-center justify-center">
        <div className="text-slate-500 dark:text-slate-400 text-sm animate-pulse">Loading dashboard…</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-red-500">Could not load dashboard. <Link href="/partner/login" className="underline">Login again</Link></p>
      </div>
    );
  }

  const { partner, stats, schools } = data;
  const schoolSales = data.schoolSales || [];
  const isDemo = partner.planCode === "demo";
  const planActive = isDemo ? new Date(partner.demoExpiresAt).getTime() > Date.now() : (partner.planExpiresAt ? new Date(partner.planExpiresAt).getTime() > Date.now() : false);

  const inp = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const lbl = "block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide";

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-100 dark:from-[#070b14] dark:via-[#0d1225] dark:to-[#070b14]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 flex-col sticky top-0 h-screen bg-white dark:bg-[#0b1020] border-r border-slate-200 dark:border-slate-800">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          {/* Paid partners: show their company name, not Brainorax logo */}
          {isDemo
            ? <><Logo size="md" href="/partner/dashboard" /><span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-300 dark:border-cyan-700">PARTNER</span></>
            : <span className="text-sm font-black text-slate-800 dark:text-white truncate">{partner.company}</span>
          }
        </div>
        <p className="px-5 pt-5 pb-2 text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase">Partner Workspace</p>
        <nav className="flex-1 px-3 space-y-1">
          {TABS.map((t) => (
            <button
              key={t}
              id={`partner-nav-${t.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => setTab(t)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${tab === t ? "bg-indigo-50 dark:bg-indigo-900/30 ring-1 ring-indigo-200 dark:ring-indigo-700" : "hover:bg-slate-50 dark:hover:bg-slate-800/60"}`}
            >
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${tab === t ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`}>{TAB_META[t].icon}</span>
              <span>
                <span className={`block text-sm font-bold ${tab === t ? "text-indigo-700 dark:text-indigo-300" : "text-slate-800 dark:text-slate-200"}`}>{t}</span>
                <span className="block text-[11px] text-slate-400">{TAB_META[t].desc}</span>
              </span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button id="partner-logout" onClick={logout} className="w-full px-3 py-2 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors">⎋ Logout</button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#070b14]/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="px-4 md:px-8 h-14 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black tracking-[0.2em] text-indigo-600 dark:text-indigo-400 uppercase">
              {isDemo ? "Brainorax · " : ""}{"Partner Workspace"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{tab}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-sm font-bold text-slate-700 dark:text-slate-200">{partner.company}</span>
            <button onClick={logout} className="md:hidden text-xs text-slate-500 hover:text-red-500 font-medium">Logout</button>
          </div>
        </div>
        {/* Mobile tabs */}
        <nav className="md:hidden flex gap-1 px-4 pb-2 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${tab === t ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800"}`}>{TAB_META[t].icon} {t}</button>
          ))}
        </nav>
      </header>

      <main className="w-full max-w-6xl px-4 md:px-8 py-8 space-y-8">
        {/* Plan banner */}
        {!planActive && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 text-sm font-bold">
              ⚠️ {isDemo ? "Demo expired — purchase a plan to continue" : "Partner plan expired — please renew"}
            </div>
            <button onClick={() => setTab("Buy Plan")} className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-colors">
              Buy Plan →
            </button>
          </div>
        )}

        {/* ── OVERVIEW ─────────────────────────────────────────────────── */}
        {tab === "Overview" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
              <div>
                <p className="text-[10px] font-black tracking-[0.2em] text-indigo-600 dark:text-indigo-400 uppercase">School Distribution</p>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{partner.company} Workspace</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your command center for school onboarding, seat allocation and billing.</p>
              </div>
              <span className="inline-flex items-center gap-2 self-start md:self-auto px-3 py-1.5 rounded-full border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 text-[11px] font-black text-amber-700 dark:text-amber-300 uppercase">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <PlanBadge code={partner.planCode} />
                {isDemo ? ` Demo till ${fmtDate(partner.demoExpiresAt)}` : ` Valid till ${fmtDate(partner.planExpiresAt)}`}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Schools" value={stats.totalSchools} />
              <StatCard label="Active Schools" value={stats.activeSchools} color="text-emerald-600 dark:text-emerald-400" />
              <StatCard label="Used Seats" value={stats.usedSeats} sub={`of ${partner.seatsTotal} total`} />
              <StatCard label="Available Seats" value={stats.availableSeats} color={stats.availableSeats < 100 ? "text-amber-600 dark:text-amber-400" : "text-indigo-600 dark:text-indigo-400"} />
            </div>

            {/* Seat bar */}
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Seat Usage</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all"
                    style={{ width: partner.seatsTotal > 0 ? `${Math.min(100, (stats.usedSeats / partner.seatsTotal) * 100)}%` : "0%" }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex-shrink-0">
                  {stats.usedSeats}/{partner.seatsTotal}
                </span>
              </div>
            </div>

            {/* Recent schools */}
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60">
              <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700/60">
                <p className="font-bold text-slate-900 dark:text-white text-sm">Recent Schools</p>
                <button onClick={() => setTab("Schools")} className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline">View all →</button>
              </div>
              {schools.length === 0
                ? <div className="p-8 text-center text-sm text-slate-400">No schools yet. <button onClick={() => setTab("Schools")} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Create one →</button></div>
                : schools.slice(0, 4).map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-4 border-b border-slate-50 dark:border-slate-700/40 last:border-0">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.email}</p>
                    </div>
                    <PlanBadge code={s.demoOnly ? "partner_demo" : "partner_managed"} />
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ── SCHOOLS ──────────────────────────────────────────────────── */}
        {tab === "Schools" && (
          <div className="grid lg:grid-cols-[minmax(0,420px)_1fr] gap-6 items-start">
          <PartnerInvitePanel partnerName={partner.brandName || partner.company} />
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Schools ({stats.totalSchools})</h2>
              <button onClick={() => setShowCreate(true)} disabled={!planActive && partner.planCode !== "demo"} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50">
                + New Demo School
              </button>
            </div>

            {schools.length === 0
              ? (
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-12 text-center space-y-3">
                  <p className="text-4xl">🏫</p>
                  <p className="font-bold text-slate-900 dark:text-white">No schools yet</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Create a 48-hour demo school to show prospects</p>
                  <button onClick={() => setShowCreate(true)} className="mt-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700">
                    Create Demo School →
                  </button>
                </div>
              )
              : schools.map((s) => {
                const expired = s.demoOnly ? isExpired(s.demoExpiresAt) : isExpired(s.subscriptionEndsAt);
                const canActivate = s.demoOnly && planActive && partner.planCode !== "demo";
                return (
                  <div key={s.id} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-black text-slate-900 dark:text-white">{s.name}</p>
                          <PlanBadge code={s.demoOnly ? "partner_demo" : "partner_managed"} />
                          {expired && <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-[10px] font-bold">Expired</span>}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{s.email} · {s.phone}</p>
                        <p className="text-xs text-slate-400">Principal: {s.principalName}</p>
                        <p className="text-xs text-slate-400">
                          {s.demoOnly
                            ? `Demo expires: ${fmtDate(s.demoExpiresAt)}`
                            : `Active · ${s.partnerStudentSeats} student seats · valid till ${fmtDate(s.subscriptionEndsAt)}`}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 items-end">
                        {canActivate && (
                          <button onClick={() => setActivateSchool(s)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap">
                            Activate (Paid) →
                          </button>
                        )}
                        {s.demoOnly && expired && (
                          <span className="text-xs text-slate-400 italic">Demo expired — activate after payment</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            {schoolSales.length > 0 && (
              <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800/60">
                <h3 className="font-black text-slate-900 dark:text-white">School sales & payment records</h3>
                <p className="mt-1 text-xs text-slate-500">These school-plan payments are collected by you. School student fees are separate and belong to each school.</p>
                <div className="mt-4 space-y-2">
                  {schoolSales.map((sale) => (
                    <div key={sale.orderId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-xs dark:border-slate-700">
                      <div><p className="font-bold text-slate-800 dark:text-white">{sale.schoolName} · {sale.seats} students</p><p className="text-slate-400">Order {sale.orderId}{sale.paymentId ? ` · Payment ${sale.paymentId}` : ""}</p></div>
                      <div className="text-right"><p className="font-black text-slate-800 dark:text-white">₹{(sale.amountPaise / 100).toLocaleString("en-IN")}</p><p className={sale.status === "paid" ? "text-emerald-600" : "text-amber-600"}>{sale.status === "paid" ? `Paid · ${fmtDate(sale.paidAt)}` : "Checkout pending"}</p></div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
          </div>
        )}

        {/* ── BUY PLAN ─────────────────────────────────────────────────── */}
        {tab === "Buy Plan" && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Buy / Renew Plan</h2>
            {planError && <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-4 py-3 text-sm text-red-700 dark:text-red-400">{planError}</div>}
            <div className="grid md:grid-cols-3 gap-5">
              {PARTNER_PLANS.map((plan) => (
                <div key={plan.code} className={`rounded-2xl border p-6 flex flex-col gap-5 ${plan.highlight ? "border-indigo-500 bg-gradient-to-b from-indigo-50 to-white dark:from-indigo-900/20 dark:to-slate-800/60 shadow-xl" : "border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/60"}`}>
                  <div>
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{plan.name}</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">₹{plan.amount.toLocaleString()}<span className="text-sm font-medium text-slate-500">/yr</span></p>
                  </div>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300 flex-1">
                    <li>✅ {plan.seats.toLocaleString()} student seats</li>
                    <li>✅ Max {plan.maxSchools} schools</li>
                    <li>✅ 20 teachers / school</li>
                    <li>✅ 1 year validity</li>
                  </ul>
                  <button
                    onClick={() => buyPlan(plan.code)}
                    disabled={planLoading}
                    className={`py-2.5 rounded-xl text-sm font-bold transition-colors disabled:opacity-60 ${plan.highlight ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600"}`}
                  >
                    {planLoading ? "Opening…" : `Buy ${plan.name} →`}
                  </button>
                </div>
              ))}
            </div>

            {/* Topup */}
            {!isDemo && planActive && (
              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{PARTNER_TOPUP.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{PARTNER_TOPUP.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">₹{PARTNER_TOPUP.amount.toLocaleString()}</p>
                  <button onClick={() => buyPlan(PARTNER_TOPUP.code)} disabled={planLoading} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors disabled:opacity-60">
                    Buy Top-up →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── SETTINGS ─────────────────────────────────────────────────── */}
        {tab === "Settings" && (
          <div className="space-y-6 max-w-xl">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Payment & Pricing Settings</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Apna Razorpay gateway aur school ko bechne wale plans ke apne prices save karein. School-plan payments aapke gateway mein aayengi. School ke students se li gayi fees school ke apne gateway mein jayengi.
            </p>

            {settMsg && (
              <div className={`rounded-xl px-4 py-3 text-sm font-medium border ${settMsg.includes("success") ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-400"}`}>
                {settMsg}
              </div>
            )}

            <form onSubmit={saveSettings} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-6 space-y-5">
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white mb-4">Razorpay Gateway</p>
                {partner.gatewayKeyId && (
                  <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    ✅ Gateway connected: {partner.gatewayKeyId}
                  </div>
                )}
                <div className="space-y-3">
                  <div>
                    <label className={lbl}>Razorpay Key ID</label>
                    <input className={inp} value={settForm.keyId} onChange={(e) => setSettForm(f => ({ ...f, keyId: e.target.value }))} placeholder="rzp_live_xxxxxxxxxxxx" />
                  </div>
                  <div>
                    <label className={lbl}>Razorpay Key Secret {partner.gatewayKeyId ? "(leave blank to keep existing)" : ""}</label>
                    <input type="password" className={inp} value={settForm.keySecret} onChange={(e) => setSettForm(f => ({ ...f, keySecret: e.target.value }))} placeholder="••••••••••••••••" />
                  </div>
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-700" />

              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white mb-1">Price for schools (₹)</p>
                <p className="text-xs text-slate-400 mb-4">Aap har seat package ka price khud set karte hain. School checkout par yahi amount aapke Razorpay account mein collect hoga.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[{ k: "p100" as const, label: "100 students" }, { k: "p300" as const, label: "300 students" }, { k: "p500" as const, label: "500 students" }].map(({ k, label }) => (
                    <div key={k}>
                      <label className={lbl}>{label}</label>
                      <input type="number" className={inp} value={settForm[k]} onChange={(e) => setSettForm(f => ({ ...f, [k]: e.target.value }))} placeholder="eg 4999" min={1} />
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={settLoading} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-60">
                {settLoading ? "Saving…" : "Save Settings →"}
              </button>
            </form>

            {/* ── TWO-FACTOR AUTHENTICATION ──────────────────────── */}
            <PartnerTwoFactorCard />

            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5 space-y-2">
              <p className="text-sm font-black text-slate-900 dark:text-white">Account Info</p>
              <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                <p>Name: {partner.name}</p>
                <p>Company: {partner.company}</p>
                <p>Email: {partner.email}</p>
                <p>Phone: {partner.phone}</p>
                <p>Partner ID: {partner.id}</p>
              </div>
            </div>

            {/* ── CUSTOM DOMAIN ─────────────────────────────────── */}
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    🌐 Custom Domain
                    {isDemo
                      ? <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700">Paid plans only</span>
                      : domainVerified
                        ? <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700">🟢 Active</span>
                        : domainSaved
                          ? <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700">🟡 DNS Pending</span>
                          : <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600">Not set</span>
                    }
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Connect your own domain — your schools will never see brainorax.com.</p>
                </div>
              </div>

              {isDemo ? (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                  🔒 Custom domain is available for paid partners. <button onClick={() => setTab("Buy Plan")} className="underline font-bold">Upgrade your plan →</button>
                </div>
              ) : (
                <>
                  {/* Domain input */}
                  <div className="space-y-2">
                    <label className={lbl}>Your app subdomain</label>
                    <div className="flex gap-2">
                      <input
                        className={`${inp} flex-1`}
                        value={domainInput}
                        onChange={(e) => setDomainInput(e.target.value.toLowerCase().trim())}
                        placeholder="app.yourcompany.com"
                        disabled={domainLoading}
                      />
                      <button
                        type="button"
                        onClick={saveDomain}
                        disabled={domainLoading || !domainInput || domainInput === domainSaved}
                        className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
                      >
                        {domainLoading ? "Saving…" : "Save"}
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Use a dedicated hostname such as app.yourcompany.com so your existing website domain stays unchanged.</p>
                  </div>

                  {/* DNS Instructions */}
                  {domainSaved && (
                    <div className="rounded-xl border border-indigo-200 dark:border-indigo-700/50 bg-indigo-50/60 dark:bg-indigo-900/20 p-4 space-y-3">
                      <p className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">Step 1 — Add this DNS record</p>
                      <p className="text-xs text-indigo-700 dark:text-indigo-300">Go to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.) and add:</p>
                      <div className="rounded-lg border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 overflow-hidden">
                        <table className="w-full text-xs">
                          <thead><tr className="border-b border-indigo-100 dark:border-indigo-800"><th className="text-left px-3 py-2 text-indigo-600 dark:text-indigo-400 font-black">Type</th><th className="text-left px-3 py-2 text-indigo-600 dark:text-indigo-400 font-black">Name</th><th className="text-left px-3 py-2 text-indigo-600 dark:text-indigo-400 font-black">Value (CNAME Target)</th></tr></thead>
                          <tbody>
                            <tr>
                              <td className="px-3 py-2 font-black text-slate-800 dark:text-white">CNAME</td>
                              <td className="px-3 py-2 font-mono text-slate-700 dark:text-slate-200">{domainSaved.split(".").slice(0, -2).join(".") || "@"}</td>
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <code className="font-mono text-indigo-700 dark:text-indigo-300 text-[11px] break-all">{proxyWorkerHost}</code>
                                  <button
                                    type="button"
                                    onClick={() => { navigator.clipboard.writeText(proxyWorkerHost); setDomainCopied(true); setTimeout(() => setDomainCopied(false), 1500); }}
                                    className="shrink-0 px-2 py-1 rounded-md bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] hover:bg-indigo-200 dark:hover:bg-indigo-700"
                                  >{domainCopied ? "Copied ✓" : "Copy"}</button>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <p className="text-[11px] text-indigo-600 dark:text-indigo-400">⏱ DNS changes can take 15 min – 24 hours to propagate.</p>

                      {/* Step 2 — Verify */}
                      <div className="pt-1 border-t border-indigo-200 dark:border-indigo-700">
                        <p className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wide mb-2">Step 2 — Verify DNS</p>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={verifyDomain}
                            disabled={domainLoading}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {domainLoading ? "Checking…" : "Verify DNS →"}
                          </button>
                          {domainVerified && domainVerifiedAt && (
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                              Verified {new Date(domainVerifiedAt).toLocaleDateString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Message */}
                  {domainMsg && (
                    <div className={`rounded-xl px-4 py-3 text-sm border ${domainMsg.includes("✅") || domainMsg.includes("saved") ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400" : "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300"}`}>
                      {domainMsg}
                    </div>
                  )}

                  {/* Remove */}
                  {domainSaved && (
                    <button type="button" onClick={removeDomain} disabled={domainLoading} className="text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 font-medium underline">
                      Remove custom domain
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
        {tab === "Weekly Challenge" && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-6">
              <div><h1 className="text-lg font-black text-slate-900 dark:text-white">LIFE365 · Weekly Challenge</h1><p className="text-xs text-slate-500 dark:text-slate-400">Your partner workspace navigation stays available while you practice.</p></div>
              <button type="button" onClick={() => setTab("Overview")} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-200">Back to Overview</button>
            </div>
            <iframe title="LIFE365 partner professional development challenge" src="/life365/LIFE365_30_Day_Challenge_FINAL_ALIGNED_STORIES.html" className="block h-[calc(100dvh-13rem)] min-h-[32rem] w-full border-0 bg-white" />
          </section>
        )}
        {tab === "Habit Tracker" && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-6">
              <div><h1 className="text-lg font-black text-slate-900 dark:text-white">Leadership · Habit Tracker</h1><p className="text-xs text-slate-500 dark:text-slate-400">A private daily reflection for school and partner leaders.</p></div>
              <button type="button" onClick={() => setTab("Overview")} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-200">Back to Overview</button>
            </div>
            <iframe title="Partner leadership Habit Tracker" src={`/school-partner-principal-habit-tracker.html?account=${encodeURIComponent(partner.id)}`} className="block h-[calc(100dvh-13rem)] min-h-[38rem] w-full border-0 bg-[#f4f7ff] dark:bg-slate-950" />
          </section>
        )}
      </main>
      </div>

      {/* Modals */}
      {showCreate && (
        <CreateSchoolModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); fetchMe(); setTab("Schools"); }}
        />
      )}
      {activateSchool && (
        <ActivateModal
          school={activateSchool}
          availableSeats={stats.availableSeats}
          gatewayKeyId={partner.gatewayKeyId}
          brandName={partner.brandName || partner.company}
          prices={{ 100: partner.priceStudents100, 300: partner.priceStudents300, 500: partner.priceStudents500 }}
          onClose={() => setActivateSchool(null)}
          onDone={() => { setActivateSchool(null); fetchMe(); }}
        />
      )}
    </div>
  );
}
