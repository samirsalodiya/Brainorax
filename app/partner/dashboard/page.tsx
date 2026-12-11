"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getPartnerCommissionRate, isCommissionPartnerPlan, PARTNER_PLANS } from "@/lib/partner-plans";
import { getInstitutionPlanAmount, getInstitutionPlanBaseAmount, getInstitutionPlanTaxAmount, SCHOOL_PLANS } from "@/lib/b2b-plans";
import { Logo } from "@/components/logo";
import { PartnerInvitePanel } from "@/components/partner-invite-panel";

// ── Types ────────────────────────────────────────────────────────────────────
type Partner = {
  id: string; name: string; company: string; email: string; phone: string;
  status: "active" | "blocked"; planCode: "demo" | "starter" | "growth" | "pro" | "commission_30" | "commission_50" | "custom";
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
type SchoolSale = { orderId: string; schoolName: string; seats: number; amountPaise: number; status: string; paymentId: string | null; createdAt: string; paidAt: string | null; commissionAmountPaise: number; payoutDueAt: string | null; payoutStatus: "pending" | "paid" | null; payoutReference: string | null };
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
const TABS = ["Overview", "Schools", "Buy Plan", "Settings"] as const;
type Tab = typeof TABS[number];
const TAB_META: Record<Tab, { icon: string; desc: string }> = {
  Overview: { icon: "▦", desc: "Workspace summary" },
  Schools: { icon: "🏫", desc: "Create & manage schools" },
  "Buy Plan": { icon: "◈", desc: "Seats & capacity" },
  Settings: { icon: "⚙", desc: "Branding & gateway" },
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
    commission_30: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    commission_50: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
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
                <option value="institute">Institute</option>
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
function ActivateModal({ school, availableSeats, gatewayKeyId, brandName, prices, commissionRatePercent, onClose, onDone }: { school: School; availableSeats: number; gatewayKeyId: string | null; brandName: string; prices: Record<100 | 300 | 500, number | null>; commissionRatePercent: number; onClose: () => void; onDone: () => void }) {
  const [seats, setSeats] = useState<100 | 300 | 500>(100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function activate() {
    const commissionPlan = commissionRatePercent > 0;
    if (!commissionPlan && seats > availableSeats) { setError(`Only ${availableSeats} seats available. Buy top-up first.`); return; }
    const price = commissionPlan ? getInstitutionPlanAmount(`students_${seats}`, "school") : prices[seats];
    if (!commissionPlan && (!gatewayKeyId || !price)) { setError("Connect your Razorpay gateway and set this school plan price in Settings first."); return; }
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
        name: data.checkoutName || brandName, description: `School plan · ${data.seats} students`,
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

  const commissionPlan = commissionRatePercent > 0;
  const planCode = `students_${seats}`;
  const baseAmount = commissionPlan ? getInstitutionPlanBaseAmount(planCode, "school") || 0 : prices[seats] || 0;
  const taxAmount = commissionPlan ? getInstitutionPlanTaxAmount(baseAmount) : 0;
  const totalAmount = commissionPlan ? getInstitutionPlanAmount(planCode, "school") || 0 : prices[seats] || 0;
  const commissionAmount = Math.round(baseAmount * 100 * commissionRatePercent) / 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-black text-slate-900 dark:text-white">Activate School</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-xl font-bold">✕</button>
        </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
          <strong className="text-slate-900 dark:text-white">{school.name}</strong> ke liye student package choose karein. {commissionPlan ? `School ka payment Brainorax ko milega; aapki ${commissionRatePercent}% commission GST ke bina plan price par calculate hogi aur 3 poore working days ke baad, agle working day par payout hogi.` : "School payment aapke connected gateway par collect hoga."}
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
          {commissionPlan ? <><p>School plan (before GST): ₹{baseAmount.toLocaleString("en-IN")}</p><p>GST (18%, rounded): ₹{taxAmount.toLocaleString("en-IN")}</p><p className="font-bold text-slate-800 dark:text-slate-200">School pays: ₹{totalAmount.toLocaleString("en-IN")}</p><p>Your {commissionRatePercent}% commission (before GST): ₹{commissionAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · paid after 3 full working days</p></> : <><p>School plan price: ₹{totalAmount.toLocaleString("en-IN")}</p><p>Available partner seats: {availableSeats} → after: {Math.max(0, availableSeats - seats)}</p></>}
        </div>
        <button onClick={activate} disabled={loading || (!commissionPlan && seats > availableSeats)} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60">
          {loading ? "Opening checkout…" : `Pay ₹${totalAmount.toLocaleString("en-IN")} & activate →`}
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
  const [payoutMethod, setPayoutMethod] = useState<"upi" | "bank">("upi");
  const [payoutForm, setPayoutForm] = useState({ upiId: "", accountName: "", accountNumber: "", ifsc: "" });
  const [payoutConfigured, setPayoutConfigured] = useState(false);
  const [payoutMask, setPayoutMask] = useState<Record<string, string> | null>(null);
  const [payoutMsg, setPayoutMsg] = useState("");
  const [payoutLoading, setPayoutLoading] = useState(false);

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

  useEffect(() => {
    if (!data?.partner || !isCommissionPartnerPlan(data.partner.planCode)) return;
    fetch("/api/partner/payout-details").then(r => r.json()).then(d => {
      setPayoutConfigured(Boolean(d.configured));
      if (d.payout?.method) setPayoutMethod(d.payout.method);
      setPayoutMask(d.payout || null);
    }).catch(() => {});
  }, [data?.partner.planCode]);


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
      if (!getSchoolCheckoutConstructor()) {
        await new Promise<void>((resolve) => {
          const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => resolve(); document.head.appendChild(s);
        });
      }
      const PartnerCheckout = getSchoolCheckoutConstructor();
      if (!PartnerCheckout) throw new Error("Razorpay checkout did not load.");
      const rzp = new PartnerCheckout({
        key: orderData.keyId,
        order_id: orderData.orderId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Brainorax",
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

  async function savePayoutDetails(e: React.FormEvent) {
    e.preventDefault(); setPayoutMsg(""); setPayoutLoading(true);
    try {
      const response = await fetch("/api/partner/payout-details", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ method: payoutMethod, ...payoutForm }) });
      const body = await response.json();
      if (!response.ok) { setPayoutMsg(body.error || "Could not save payout details."); return; }
      setPayoutConfigured(true);
      setPayoutMask(payoutMethod === "upi" ? { method: "upi", upiId: payoutForm.upiId.replace(/^(.{2}).*(@.*)$/, "$1••••$2") } : { method: "bank", accountName: payoutForm.accountName, accountNumber: `••••${payoutForm.accountNumber.slice(-4)}`, ifsc: payoutForm.ifsc });
      setPayoutForm({ upiId: "", accountName: "", accountNumber: "", ifsc: "" });
      setPayoutMsg("Payout details saved securely.");
    } catch { setPayoutMsg("Network error."); } finally { setPayoutLoading(false); }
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
  const planActive = isDemo ? !isExpired(partner.demoExpiresAt) : !isExpired(partner.planExpiresAt);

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
          <Link href="/contact" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"><span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm bg-slate-100 dark:bg-slate-800">?</span><span className="text-sm font-bold">Help</span></Link>
          <Link href="/upcoming-tests?from=partner" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"><span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm bg-slate-100 dark:bg-slate-800">◷</span><span className="text-sm font-bold">Upcoming Tests</span></Link>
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
          <Link href="/contact" className="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800">? Help</Link>
          <Link href="/upcoming-tests?from=partner" className="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800">◷ Upcoming Tests</Link>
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
              <StatCard label="Used Seats" value={stats.usedSeats} sub={isCommissionPartnerPlan(partner.planCode) ? "Across active school plans" : `of ${partner.seatsTotal} total`} />
              <StatCard label={isCommissionPartnerPlan(partner.planCode) ? "School sales" : "Available Seats"} value={isCommissionPartnerPlan(partner.planCode) ? stats.activeSchools : stats.availableSeats} color={stats.availableSeats < 100 && !isCommissionPartnerPlan(partner.planCode) ? "text-amber-600 dark:text-amber-400" : "text-indigo-600 dark:text-indigo-400"} />
            </div>

            {/* Seat bar */}
            {!isCommissionPartnerPlan(partner.planCode) && <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5">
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
            </div>}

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
                <p className="mt-1 text-xs text-slate-500">{isCommissionPartnerPlan(partner.planCode) ? `Brainorax collects school-plan payments. Your ${getPartnerCommissionRate(partner.planCode)}% commission is tracked below and becomes payable after three full working days (due the next working day).` : "These school-plan payments are collected by you. School student fees are separate and belong to each school."}</p>
                <div className="mt-4 space-y-2">
                  {schoolSales.map((sale) => (
                    <div key={sale.orderId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-xs dark:border-slate-700">
                      <div><p className="font-bold text-slate-800 dark:text-white">{sale.schoolName} · {sale.seats} students</p><p className="text-slate-400">Order {sale.orderId}{sale.paymentId ? ` · Payment ${sale.paymentId}` : ""}</p></div>
                      <div className="text-right"><p className="font-black text-slate-800 dark:text-white">Sale ₹{(sale.amountPaise / 100).toLocaleString("en-IN")}</p><p className={sale.status === "paid" ? "text-emerald-600" : "text-amber-600"}>{sale.status === "paid" ? `Paid · ${fmtDate(sale.paidAt)}` : "Checkout pending"}</p>{sale.commissionAmountPaise > 0 && <p className="mt-1 text-indigo-700 dark:text-indigo-300">Commission ₹{(sale.commissionAmountPaise / 100).toFixed(2)} · {sale.payoutStatus === "paid" ? `Paid ${sale.payoutReference ? `(${sale.payoutReference})` : ""}` : `Due ${fmtDate(sale.payoutDueAt)}`}</p>}</div>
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
            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
              {PARTNER_PLANS.map((plan) => (
                <div key={plan.code} className={`rounded-2xl border p-6 flex flex-col gap-5 ${plan.highlight ? "border-indigo-500 bg-gradient-to-b from-indigo-50 to-white dark:from-indigo-900/20 dark:to-slate-800/60 shadow-xl" : "border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/60"}`}>
                  <div>
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{plan.name}</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">₹{plan.amount.toLocaleString("en-IN")}<span className="text-sm font-medium text-slate-500">/month</span></p>
                  </div>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300 flex-1">
                    <li>✅ {plan.commissionPercent}% commission per paid sale</li>
                    <li>✅ No monthly school-sales quota</li>
                    <li>✅ Brainorax collects school-plan payments</li>
                    <li>✅ Payout on the fourth working day (after 3 full working days)</li>
                  </ul>
                  <button
                    onClick={() => buyPlan(plan.code)}
                    disabled={planLoading}
                    className={`py-2.5 rounded-xl text-sm font-bold transition-colors disabled:opacity-60 ${plan.highlight ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600"}`}
                  >
                    {planLoading ? "Opening…" : `Join for ₹${plan.amount.toLocaleString("en-IN")}/month →`}
                  </button>
                </div>
              ))}
            </div>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-5">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">School plan prices & partner commissions</h3>
              <p className="mt-1 text-sm text-slate-500">Annual plan price is shown before GST. 18% GST is added at checkout (rounded to the nearest rupee). Commission is calculated on the pre-GST plan price.</p>
              <div className="mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {SCHOOL_PLANS.map((schoolPlan) => {
                  const base = schoolPlan.amount;
                  const gst = base === null ? null : getInstitutionPlanTaxAmount(base);
                  const total = base === null ? null : base + gst!;
                  return <div key={schoolPlan.code} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><p className="font-bold text-slate-800 dark:text-white">{schoolPlan.name}</p>{base === null ? <><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Custom quote</p><p className="mt-1 text-xs text-slate-500">GST and commission terms agreed with Brainorax.</p></> : <><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Plan: ₹{base.toLocaleString("en-IN")} + GST ₹{gst!.toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-slate-500">School checkout total: ₹{total!.toLocaleString("en-IN")}</p><p className="mt-3 font-bold text-emerald-700 dark:text-emerald-300">30% partner commission: ₹{(base * 0.3).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p><p className="mt-1 font-black text-emerald-700 dark:text-emerald-300">50% partner commission: ₹{(base * 0.5).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p></>}</div>;
                })}
              </div>
              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                {([{ rate: 30, fee: 3000, tone: "border-cyan-200 bg-cyan-50 dark:border-cyan-800 dark:bg-cyan-950/25" }, { rate: 50, fee: 5000, tone: "border-violet-200 bg-violet-50 dark:border-violet-800 dark:bg-violet-950/25" }] as const).map(({ rate, fee, tone }) => (
                  <section key={rate} className={`rounded-xl border p-4 ${tone}`}>
                    <h4 className="font-black text-slate-900 dark:text-white">{rate}% partner · monthly commission estimate</h4>
                    <p className="mt-1 text-xs text-slate-500">₹{fee.toLocaleString("en-IN")}/month subscription is separate. GST is excluded from commission.</p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {[10, 50, 100].map((count) => (
                        <div key={count} className="rounded-lg bg-white p-3 dark:bg-slate-900">
                          <p className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-300">{count} school sales / month</p>
                          {[{ seats: 100, base: 3999 }, { seats: 300, base: 9999 }, { seats: 500, base: 19999 }].map(({ seats, base }) => (
                            <p key={seats} className="mt-1 text-xs text-slate-600 dark:text-slate-300">{seats} students: <strong className="text-sm text-slate-900 dark:text-white">₹{(count * base * rate / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-cyan-200 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-950/20 p-4 text-sm text-slate-700 dark:text-slate-300"><strong>Custom partnership:</strong> Use your own payment gateway and your own school prices. Contact Brainorax to agree custom terms; the standard 30%/50% commission and Brainorax payment flow do not apply to custom accounts. <a className="ml-1 font-bold text-indigo-700 underline dark:text-cyan-300" href="mailto:support@brainorax.com?subject=Custom%20Partner%20Plan">Request custom terms</a>.</div>
            </section>

          </div>
        )}

        {/* ── SETTINGS ─────────────────────────────────────────────────── */}
        {tab === "Settings" && (
          <div className="space-y-6 max-w-xl">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Payment & Pricing Settings</h2>
            {isCommissionPartnerPlan(partner.planCode) ? <p className="text-sm text-slate-500 dark:text-slate-400">Standard {getPartnerCommissionRate(partner.planCode)}% commission partner ke liye school payments Brainorax collect karta hai; school fees school ke apne gateway mein hi jayengi. Apne gateway/prices ke liye custom partnership request karein.</p> : <p className="text-sm text-slate-500 dark:text-slate-400">Apna Razorpay gateway aur school ko bechne wale plans ke apne prices save karein. School-plan payments aapke gateway mein aayengi. School ke students se li gayi fees school ke apne gateway mein jayengi.</p>}

            {settMsg && (
              <div className={`rounded-xl px-4 py-3 text-sm font-medium border ${settMsg.includes("success") ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-400"}`}>
                {settMsg}
              </div>
            )}

            {isCommissionPartnerPlan(partner.planCode) ? <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/30 p-5 text-sm text-slate-700 dark:text-slate-300">The standard plan uses Brainorax checkout with fixed pre-GST school prices. 18% GST is added to the school checkout total. Custom gateway and pricing are enabled only after a custom partnership is approved.</div> : <form onSubmit={saveSettings} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-6 space-y-5">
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
            </form>}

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

            {isCommissionPartnerPlan(partner.planCode) && <form onSubmit={savePayoutDetails} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-5 space-y-4">
              <div><h3 className="font-black text-slate-900 dark:text-white">Commission payout details</h3><p className="text-xs text-slate-500 mt-1">Save UPI or bank details for your partner commission. Details are encrypted; the dashboard displays only a masked version. {payoutConfigured && `Saved: ${payoutMask?.method === "upi" ? payoutMask.upiId : `${payoutMask?.accountName} · A/C ${payoutMask?.accountNumber} · IFSC ${payoutMask?.ifsc}`}. Re-enter full details to change them.`}</p></div>
              <select value={payoutMethod} onChange={e => setPayoutMethod(e.target.value as "upi" | "bank")} className={inp}><option value="upi">UPI</option><option value="bank">Bank transfer</option></select>
              {payoutMethod === "upi" ? <div><label className={lbl}>UPI ID</label><input className={inp} value={payoutForm.upiId} onChange={e => setPayoutForm(f => ({ ...f, upiId:e.target.value }))} placeholder="name@bank" required /></div> : <div className="grid sm:grid-cols-2 gap-3"><div><label className={lbl}>Account holder name</label><input className={inp} value={payoutForm.accountName} onChange={e=>setPayoutForm(f=>({...f,accountName:e.target.value}))} required /></div><div><label className={lbl}>Account number</label><input className={inp} value={payoutForm.accountNumber} onChange={e=>setPayoutForm(f=>({...f,accountNumber:e.target.value}))} required /></div><div><label className={lbl}>IFSC</label><input className={inp} value={payoutForm.ifsc} onChange={e=>setPayoutForm(f=>({...f,ifsc:e.target.value.toUpperCase()}))} required /></div></div>}
              {payoutMsg && <p className="text-sm text-indigo-700 dark:text-indigo-300">{payoutMsg}</p>}<button disabled={payoutLoading} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{payoutLoading?"Saving…":"Save payout details"}</button>
            </form>}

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
          commissionRatePercent={getPartnerCommissionRate(partner.planCode)}
          onClose={() => setActivateSchool(null)}
          onDone={() => { setActivateSchool(null); fetchMe(); }}
        />
      )}
    </div>
  );
}
