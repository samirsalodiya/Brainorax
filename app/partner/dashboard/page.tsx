"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getPartnerCommissionRate, hasUnlimitedPartnerCapacity, isCommissionPartnerPlan, PARTNER_LICENSE_PLAN } from "@/lib/partner-plans";
import { getInstitutionPlanAmount, getInstitutionPlanBaseAmount, getInstitutionPlanTaxAmount } from "@/lib/b2b-plans";
import { Logo } from "@/components/logo";
import { PartnerInvitePanel } from "@/components/partner-invite-panel";
import { InstitutionVideoGallery } from "@/components/institution-video-gallery";
import { SupportInbox } from "@/components/support-inbox";
import { SupportBell } from "@/components/support-bell";

// ── Types ────────────────────────────────────────────────────────────────────
type Partner = {
  id: string; name: string; company: string; email: string; phone: string;
  status: "active" | "blocked"; planCode: "demo" | "starter" | "growth" | "pro" | "license_2m" | "commission_30" | "commission_50" | "custom";
  seatsTotal: number; maxSchools: number;
  planStartedAt: string | null; planExpiresAt: string | null;
  demoExpiresAt: string; logoUrl: string | null; brandName: string | null;
  gatewayKeyId: string | null;
  priceStudents150: number | null; priceStudents400: number | null; priceStudents600: number | null;
};
type School = {
  id: string; name: string; email: string; phone: string; principalName: string;
  status: string; demoOnly: boolean; demoExpiresAt: string | null;
  planCode: string; partnerStudentSeats: number | null; subscriptionEndsAt: string | null;
  seatLimit: number; logoUrl: string | null;
  institutionType: string;
  planRequest: null | { id: string; planCode: string; seats: 150 | 400 | 600; status: string; expiresAt: string };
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
function fmtDateTime(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata", timeZoneName: "short" });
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
const TABS = ["Overview", "Schools", "Buy Plan", "Settings", "Help"] as const;
type Tab = typeof TABS[number];
const TAB_META: Record<Tab, { icon: string; desc: string }> = {
  Overview: { icon: "▦", desc: "Workspace summary" },
  Schools: { icon: "🏫", desc: "Create & manage schools" },
  "Buy Plan": { icon: "◈", desc: "Seats & capacity" },
  Settings: { icon: "⚙", desc: "Branding & gateway" },
  Help: { icon: "?", desc: "Partner walkthrough videos" },
};

// ── Badge ────────────────────────────────────────────────────────────────────
function PlanBadge({ code }: { code: string }) {
  const colors: Record<string, string> = {
    demo: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    starter: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
    growth: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
    pro: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    commission_30: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    commission_50: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    license_2m: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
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
    } catch (cause) {
      console.error("Partner school Brainorax checkout could not be opened:", cause);
      const message = cause instanceof Error ? cause.message : "";
      setError(message.toLowerCase().includes("razorpay checkout") || message.toLowerCase().includes("load razorpay")
        ? "Razorpay checkout could not load. Check the network and retry."
        : "Could not reach the Brainorax payment service. Check the Razorpay keys in the production environment and the deployment logs.");
    }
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
function ActivateModal({ school, initialSeats, requestId, onClose }: { school: School; initialSeats: 150 | 400 | 600; requestId?: string | null; onClose: () => void }) {
  const [seats, setSeats] = useState<150 | 400 | 600>(initialSeats);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function activate() {
    const price = getInstitutionPlanAmount(`students_${seats}`, "school");
    if (!price) { setError("This plan price is not available."); return; }
    setError(""); setLoading(true);
    try {
      const res = await fetch(`/api/partner/schools/${school.id}/order`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId, seats }) });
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
        name: "Brainorax", description: `Prepay school plan · ${data.seats} students`,
        prefill: { name: data.schoolName, email: data.schoolEmail, contact: data.schoolPhone },
        notes: { school: data.schoolName, seats: String(data.seats) },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verified = await fetch("/api/partner/schools/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(response) });
          const result = await verified.json();
          if (!verified.ok) { setError(result.error || "Payment verification failed."); return; }
          setNotice("Brainorax payment verified. This school's matching plan payment button is now active.");
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      checkout.open();
    } catch { setError("Network error."); }
    finally { setLoading(false); }
  }

  const planCode = `students_${seats}`;
  const baseAmount = getInstitutionPlanBaseAmount(planCode, school.institutionType) || 0;
  const taxAmount = getInstitutionPlanTaxAmount(baseAmount);
  const totalAmount = getInstitutionPlanAmount(planCode, school.institutionType) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-7 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-black text-slate-900 dark:text-white">Activate School</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-xl font-bold">✕</button>
        </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
          <strong className="text-slate-900 dark:text-white">{school.name}</strong> ke liye student capacity choose karke Brainorax ko pay karein. Payment verify hote hi isi school ke plan ka partner checkout unlock hoga.
        </p>
        {error && <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-4 py-2 text-sm text-red-700 dark:text-red-400">{error}</div>}
        {notice && <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {([150, 400, 600] as const).map((s) => (
            <button key={s} onClick={() => setSeats(s)} className={`py-3 rounded-xl font-bold text-sm border transition-colors ${seats === s ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 opacity-50"}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 mb-5 text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
          <p>+ 20 teacher accounts included</p>
          <><p>Plan before GST: ₹{baseAmount.toLocaleString("en-IN")}</p><p>GST (18%): ₹{taxAmount.toLocaleString("en-IN")}</p><p className="font-bold text-slate-800 dark:text-slate-200">Partner pays Brainorax: ₹{totalAmount.toLocaleString("en-IN")}</p><p>After payment, this school's matching plan payment button activates automatically.</p></>
        </div>
        {!notice ? <button onClick={activate} disabled={loading} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60">
          {loading ? "Opening Brainorax checkout…" : `Pay Brainorax ₹${totalAmount.toLocaleString("en-IN")} →`}
        </button> : <button onClick={onClose} className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white">Done · refresh school status</button>}
      </div>
    </div>
  );
}

type PartnerSchoolDetails = {
  school: {
    name: string; institutionType: string; status: string; demoOnly: boolean; demoExpiresAt: string | null;
    planCode: string; seatLimit: number; partnerStudentSeats: number | null; subscriptionEndsAt: string | null;
    principal: { name: string | null; email: string | null; phone: string | null };
    planRequest: null | { id: string; planCode: string; seats: 150 | 400 | 600; status: string; expiresAt: string };
    teachers: Array<{ id: string; name: string; email: string | null; phone: string | null }>;
    students: Array<{ id: string; name: string; email: string | null; phone: string | null; classGrade: string | null }>;
    rosterCount: number; linkedAccounts: number;
  };
};

function SchoolDetailsModal({ school, onClose, onFund }: { school: School; onClose: () => void; onFund: (seats: 150 | 400 | 600, requestId?: string | null) => void }) {
  const [details, setDetails] = useState<PartnerSchoolDetails["school"] | null>(null);
  const [error, setError] = useState("");
  const [selectedSeats, setSelectedSeats] = useState<150 | 400 | 600>(school.planRequest?.seats || 150);
  useEffect(() => {
    let active = true;
    fetch(`/api/partner/schools/${school.id}`).then(async (res) => {
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not load school details.");
      return body as PartnerSchoolDetails;
    }).then((body) => { if (active) { setDetails(body.school); if (body.school.planRequest) setSelectedSeats(body.school.planRequest.seats); } }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load school details."); });
    return () => { active = false; };
  }, [school.id]);
  const chosenSeats = details?.planRequest && details.planRequest.status !== "requested" ? details.planRequest.seats : selectedSeats;
  const planBase = getInstitutionPlanBaseAmount(`students_${chosenSeats}`, details?.institutionType || "school") || 0;
  const planTax = getInstitutionPlanTaxAmount(planBase);
  const planTotal = getInstitutionPlanAmount(`students_${chosenSeats}`, details?.institutionType || "school") || 0;
  const peopleBlock = (title: string, people: Array<{ id: string; name: string; email: string | null; phone: string | null; classGrade?: string | null }>) => <section className="mt-4"><h4 className="text-sm font-black">{title} ({people.length})</h4>{people.length ? <div className="mt-2 max-h-48 space-y-2 overflow-auto">{people.map((person) => <div key={person.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700"><p className="font-bold">{person.name || "Name unavailable"}{person.classGrade ? ` · ${person.classGrade}` : ""}</p><p className="mt-1 text-slate-500">{person.email || "No email"} · {person.phone || "No phone"}</p></div>)}</div> : <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800">No {title.toLowerCase()} are linked yet.</p>}</section>;
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">School details</p><h3 className="mt-1 text-xl font-black">{school.name}</h3></div><button onClick={onClose} className="text-xl font-bold text-slate-400">✕</button></div>
    {error ? <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : !details ? <p className="mt-5 text-sm text-slate-500">Loading principal, teacher and student details…</p> : <>
      <section className="mt-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-700"><p className="font-black">Principal</p><p className="mt-1">{details.principal.name || "Name unavailable"}</p><p className="text-xs text-slate-500">{details.principal.email || "No email"} · {details.principal.phone || "No phone"}</p><p className="mt-2 text-xs text-slate-500">Workspace: {details.demoOnly ? `Demo · expires ${fmtDate(details.demoExpiresAt)}` : `${details.partnerStudentSeats || details.seatLimit || 0} seats · until ${fmtDate(details.subscriptionEndsAt)}`}</p></section>
      <section className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30"><p className="font-black">{details.planRequest && details.planRequest.status !== "requested" ? `Funded school plan · ${details.planRequest.seats} students` : "Choose a school plan"}</p>{details.planRequest ? <p className="mt-1 text-xs">Status: {details.planRequest.status.replaceAll("_", " ")}</p> : null}{(!details.planRequest || details.planRequest.status === "requested") ? <div className="mt-3 grid grid-cols-3 gap-2">{([150, 400, 600] as const).map((seats) => <button key={seats} onClick={() => setSelectedSeats(seats)} className={`rounded-lg border px-2 py-2 text-xs font-bold ${selectedSeats === seats ? "border-indigo-600 bg-indigo-600 text-white" : "border-indigo-200 bg-white text-indigo-800"}`}>{seats} students</button>)}</div> : null}<p className="mt-2 text-xs">Brainorax plan fee ₹{planBase.toLocaleString("en-IN")} + GST ₹{planTax.toLocaleString("en-IN")} = <strong>₹{planTotal.toLocaleString("en-IN")}</strong></p>{details.planRequest && ["funded", "checkout_pending"].includes(details.planRequest.status) ? <p className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">Brainorax payment confirmed. This school&apos;s {details.planRequest.seats}-student payment button is active.</p> : null}{(!details.planRequest || details.planRequest.status === "requested") ? <button onClick={() => onFund(chosenSeats, details.planRequest?.id)} className="mt-3 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white">Pay Brainorax & activate school payment →</button> : null}</section>
      {peopleBlock("Teachers", details.teachers)}{peopleBlock("Students", details.students)}
    </>}</div></div>;
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function PartnerDashboard() {
  const router = useRouter();
  const [clockNow, setClockNow] = useState(() => Date.now());
  const [tab, setTab] = useState<Tab>("Overview");
  const [data, setData] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [activateSchool, setActivateSchool] = useState<School | null>(null);
  const [activateRequestId, setActivateRequestId] = useState<string | null>(null);
  const [viewSchool, setViewSchool] = useState<School | null>(null);
  const [selectedSchoolSeats, setSelectedSchoolSeats] = useState<150 | 400 | 600>(150);

  // Partner license checkout state
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");
  const [partnerPassCode, setPartnerPassCode] = useState("");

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
        p100: d.partner.priceStudents150?.toString() || "",
        p300: d.partner.priceStudents400?.toString() || "",
        p500: d.partner.priceStudents600?.toString() || "",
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
    const timer = window.setInterval(() => setClockNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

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

  async function buyPartnerLicense() {
    setPlanError("");
    setPlanLoading(true);
    try {
      const res = await fetch("/api/partner/plan/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode: PARTNER_LICENSE_PLAN.code }),
      });
      const orderData = await res.json();
      if (!res.ok) { setPlanError(orderData.error || "Could not start license checkout."); return; }

      if (!getSchoolCheckoutConstructor()) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Could not load Razorpay checkout."));
          document.head.appendChild(script);
        });
      }
      const RazorpayCheckout = getSchoolCheckoutConstructor();
      if (!RazorpayCheckout) throw new Error("Razorpay checkout did not load.");
      const checkout = new RazorpayCheckout({
        key: orderData.keyId,
        order_id: orderData.orderId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Brainorax",
        description: "Partner License · 2 months (including GST)",
        prefill: { name: orderData.partnerName, email: orderData.email, contact: orderData.phone },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verify = await fetch("/api/partner/plan/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = await verify.json();
          if (!verify.ok) { setPlanError(result.error || "Payment verification failed."); return; }
          await fetchMe();
          setTab("Overview");
          if (result.inviteError) window.alert(`Partner license activated. ${result.inviteError}`);
        },
        modal: { ondismiss: () => setPlanLoading(false) },
      });
      checkout.open();
    } catch (error) {
      setPlanError(error instanceof Error ? error.message : "Could not start payment.");
    } finally {
      setPlanLoading(false);
    }
  }

  async function redeemPartnerPass(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPlanError("");
    setPlanLoading(true);
    try {
      const response = await fetch("/api/partner/plan/redeem-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: partnerPassCode }),
      });
      const result = await response.json();
      if (!response.ok) { setPlanError(result.error || "Could not redeem partner pass."); return; }
      setPartnerPassCode("");
      await fetchMe();
      setTab("Overview");
      window.alert("Partner licence activated. Your two-month pass has been redeemed.");
    } catch {
      setPlanError("Could not redeem this pass right now. Please retry.");
    } finally {
      setPlanLoading(false);
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault(); setSettMsg(""); setSettLoading(true);
    try {
      const res = await fetch("/api/partner/billing-settings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyId: settForm.keyId, keySecret: settForm.keySecret, price150: Number(settForm.p100) || null, price400: Number(settForm.p300) || null, price600: Number(settForm.p500) || null }),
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
  const planActive = isDemo
    ? Boolean(partner.demoExpiresAt && Date.parse(partner.demoExpiresAt) > clockNow)
    : Boolean(partner.planExpiresAt && Date.parse(partner.planExpiresAt) > clockNow);
  const paidPartnerLicenseActive = !isDemo && planActive;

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
            <SupportBell audience="partner" />
            <span className="hidden sm:inline text-sm font-bold text-slate-700 dark:text-slate-200">{partner.company}</span>
            <button onClick={logout} className="md:hidden text-xs text-slate-500 hover:text-red-500 font-medium">Logout</button>
          </div>
        </div>
        {/* Mobile tabs */}
        <nav className="md:hidden flex gap-1 px-4 pb-2 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${tab === t ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800"}`}>{TAB_META[t].icon} {t}</button>
          ))}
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
                {isDemo ? ` Demo till ${fmtDateTime(partner.demoExpiresAt)}` : ` Valid till ${fmtDateTime(partner.planExpiresAt)}`}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Schools" value={stats.totalSchools} />
              <StatCard label="Active Schools" value={stats.activeSchools} color="text-emerald-600 dark:text-emerald-400" />
              <StatCard label="Used Seats" value={stats.usedSeats} sub={hasUnlimitedPartnerCapacity(partner.planCode) ? "Across active school plans" : `of ${partner.seatsTotal} total`} />
              <StatCard label={hasUnlimitedPartnerCapacity(partner.planCode) ? "School sales" : "Available Seats"} value={hasUnlimitedPartnerCapacity(partner.planCode) ? stats.activeSchools : stats.availableSeats} color={stats.availableSeats < 100 && !hasUnlimitedPartnerCapacity(partner.planCode) ? "text-amber-600 dark:text-amber-400" : "text-indigo-600 dark:text-indigo-400"} />
            </div>

            <PartnerInvitePanel partnerName={partner.brandName || partner.company} isDemo={partner.planCode === "demo"} />

            {/* Seat bar */}
            {!hasUnlimitedPartnerCapacity(partner.planCode) && <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-5">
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

            <SupportInbox audience="partner" />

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
          <div className="grid gap-6 items-start">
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
                const canActivate = Boolean(s.planRequest?.status === "requested" && planActive && partner.planCode !== "demo");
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
                        {s.planRequest && <div className="text-xs text-indigo-700 dark:text-indigo-300"><p>{s.planRequest.seats}-student plan · {s.planRequest.status.replaceAll("_", " ")}</p></div>}
                        {canActivate && (
                          <button onClick={() => { setSelectedSchoolSeats(s.planRequest!.seats); setActivateRequestId(s.planRequest!.id); setActivateSchool(s); }} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap">
                            Prepay Brainorax →
                          </button>
                        )}
                        <button onClick={() => setViewSchool(s)} className="rounded-xl border border-indigo-300 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:text-indigo-300 dark:hover:bg-indigo-950/40">View school & roster →</button>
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
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Partner license & school plan prices</h2>
            {planError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">{planError}</div>}
            <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-6 shadow-sm dark:border-indigo-800 dark:from-indigo-950/40 dark:via-slate-800 dark:to-cyan-950/20">
              <div className="grid gap-6 lg:grid-cols-[minmax(250px,0.8fr)_1.2fr]">
                <div className="rounded-xl border border-indigo-200 bg-white p-5 dark:border-indigo-700 dark:bg-slate-900/70">
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">Partner license · 2 months</p>
                  <p className="mt-3 text-3xl font-black text-slate-900 dark:text-white">₹3,000 <span className="text-base font-semibold text-slate-500">+ 18% GST</span></p>
                  <div className="mt-4 border-t border-slate-100 pt-3 text-sm dark:border-slate-700">
                    <p className="text-slate-600 dark:text-slate-300">GST (18%) <span className="float-right font-semibold">₹540</span></p>
                    <p className="mt-2 font-bold text-slate-900 dark:text-white">Total for 2 months <span className="float-right text-indigo-700 dark:text-indigo-300">₹3,540</span></p>
                  </div>
                  {!isDemo && partner.planExpiresAt && <p role="status" className={`mt-4 rounded-lg border px-3 py-2 text-xs font-bold leading-5 ${paidPartnerLicenseActive ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>{paidPartnerLicenseActive ? "License active until" : "License expired on"} {fmtDateTime(partner.planExpiresAt)}{paidPartnerLicenseActive ? ". A new license can be purchased after expiry." : ". You can purchase a new license now."}</p>}
                  <button type="button" onClick={() => void buyPartnerLicense()} disabled={planLoading || paidPartnerLicenseActive} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-black text-white shadow-md transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                    {planLoading ? "Opening secure checkout…" : paidPartnerLicenseActive ? "License active · purchase disabled" : "Pay Now for License · ₹3,540 →"}
                  </button>
                  <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /><span>or redeem an admin pass</span><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
                  <form onSubmit={redeemPartnerPass} className="space-y-2">
                    <label htmlFor="partner-license-pass" className="block text-xs font-bold text-slate-700 dark:text-slate-300">Complimentary partner pass</label>
                    <input id="partner-license-pass" value={partnerPassCode} onChange={(event) => setPartnerPassCode(event.target.value.toUpperCase())} placeholder="BP-XXXXXXXXXXXXXXXXXXXXXXXX" maxLength={27} autoComplete="off" disabled={paidPartnerLicenseActive} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm tracking-wider text-slate-900 outline-none focus:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
                    <button type="submit" disabled={planLoading || paidPartnerLicenseActive || partnerPassCode.trim().length !== 27} className="w-full rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-black text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                      {planLoading ? "Checking pass…" : "Redeem Free Partner Pass →"}
                    </button>
                    <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">Passes are single-use, linked to the partner account selected by Brainorax Admin, and activate the two-month licence.</p>
                  </form>
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">School plan prices</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Base price, 18% GST, and total payable for each student capacity.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {([150, 400, 600] as const).map((seats) => { const base = getInstitutionPlanBaseAmount(`students_${seats}`, "school") || 0; const gst = getInstitutionPlanTaxAmount(base); const total = getInstitutionPlanAmount(`students_${seats}`, "school") || 0; return (
                      <div key={seats} className="rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-700 dark:bg-slate-900/70">
                        <p className="font-bold text-slate-900 dark:text-white">{seats} students</p>
                        <p className="mt-3 text-slate-600 dark:text-slate-300">Base price <span className="float-right font-semibold">₹{base.toLocaleString("en-IN")}</span></p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">18% GST <span className="float-right font-semibold">₹{gst.toLocaleString("en-IN")}</span></p>
                        <p className="mt-3 border-t border-slate-100 pt-2 font-black text-indigo-700 dark:border-slate-700 dark:text-indigo-300">Partner prepays Brainorax <span className="float-right">₹{total.toLocaleString("en-IN")}</span></p>
                        <button type="button" onClick={() => setTab("Schools")} className="mt-3 w-full rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">View school requests →</button>
                      </div>
                    ); })}
                  </div>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* ── SETTINGS ─────────────────────────────────────────────────── */}
        {tab === "Settings" && (
          <div className="space-y-6 max-w-xl">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Payment & Pricing Settings</h2>
            {isDemo ? <p className="text-sm text-slate-500 dark:text-slate-400">Your 7-day trial lets you set school pricing and connect your Razorpay gateway. School sales unlock after you buy a partner licence.</p> : isCommissionPartnerPlan(partner.planCode) ? <p className="text-sm text-slate-500 dark:text-slate-400">Brainorax collects school plan payments. Student fees go to each school&apos;s gateway.</p> : <p className="text-sm text-slate-500 dark:text-slate-400">Connect your Razorpay account and set school plan prices. Student fees go to each school&apos;s gateway.</p>}

            {settMsg && (
              <div className={`rounded-xl px-4 py-3 text-sm font-medium border ${settMsg.includes("success") ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-400"}`}>
                {settMsg}
              </div>
            )}

            {isDemo && !planActive ? <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-5 text-sm text-slate-700 dark:text-slate-300">Your 7-day trial has ended. Activate a partner licence to resume school pricing and gateway settings.</div> : isCommissionPartnerPlan(partner.planCode) ? <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/30 p-5 text-sm text-slate-700 dark:text-slate-300">The standard plan uses Brainorax checkout with fixed pre-GST school prices. 18% GST is added to the school checkout total. Custom gateway and pricing are enabled only after a custom partnership is approved.</div> : <form onSubmit={saveSettings} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-6 space-y-5">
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
                    <input className={inp} value={settForm.keyId} onChange={(e) => setSettForm(f => ({ ...f, keyId: e.target.value }))} placeholder="rzp_test_xxxxxxxxxxxx" />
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
                <p className="text-xs text-slate-400 mb-4">Set a price for each student package. Payments go to your connected Razorpay account.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[{ k: "p100" as const, label: "150 students" }, { k: "p300" as const, label: "400 students" }, { k: "p500" as const, label: "600 students" }].map(({ k, label }) => (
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

        {tab === "Help" && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">Partner help center</p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">Partner walkthrough videos</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Watch guides for managing schools and your partner workspace.</p>
            </div>
            <InstitutionVideoGallery />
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
          initialSeats={selectedSchoolSeats}
          requestId={activateRequestId}
          onClose={() => { setActivateSchool(null); setActivateRequestId(null); void fetchMe(); }}
        />
      )}
      {viewSchool && <SchoolDetailsModal school={viewSchool} onClose={() => setViewSchool(null)} onFund={(seats, requestId) => { setViewSchool(null); setSelectedSchoolSeats(seats); setActivateRequestId(requestId || null); setActivateSchool(viewSchool); }} />}
    </div>
  );
}
