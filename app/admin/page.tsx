"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { api } from "@/lib/auth-client";
import { AdminBlogManager } from "@/components/admin-blog-manager";
import { AdminWeeklyChallenge } from "@/components/admin-weekly-challenge";
import type { FraudFlag, FreeCode, Payment, Payout, Referral, Review, School, Track, User } from "@/lib/types";


type AssessmentSummary = {
  id: string;
  userId: string;
  track: Track;
  status: "in_progress" | "completed";
  currentIndex: number;
  totalQuestions?: number;
  scoresJson?: Record<string, any>;
  report?: {
    topStreams?: string[];
    topCareers?: string[];
  };
  createdAt: string;
};

type SupportTicket = {
  id: string;
  user_id: string | null;
  user_name: string;
  ticket_code: string;
  category: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  response: string | null;
  created_at: string;
  updated_at: string;
};

type Overview = {
  users: User[];
  payments: Payment[];
  referrals: Referral[];
  payouts: Payout[];
  fraudFlags: FraudFlag[];
  schools?: School[];
  assessments?: AssessmentSummary[];
  reviews?: Review[];
  habitActivity?: {
    today: string;
    eligiblePaidUsers: number;
    todayCheckins: number | null;
    last7Days: Array<{ date: string; checkins: number | null }>;
  };
};

type ActiveModule =
  | "overview"
  | "users"
  | "payments"
  | "payouts"
  | "referrals"
  | "fraud"
  | "schools"
  | "reviews"
  | "freecodes"
  | "weekly"
  | "blogs"
  | "support";

const STUDENT_CATEGORIES = [
  { value: "9", label: "Class 9" },
  { value: "10", label: "Class 10" },
  { value: "11", label: "Class 11" },
  { value: "12", label: "Class 12" },
  { value: "After Graduate", label: "After Graduate" },
  { value: "Job Seeker Career Discovery", label: "Job Seeker" },
  { value: "Working Professionals", label: "Working Professional" },
  { value: "Business Owners", label: "Business Owner" },
  { value: "Parents", label: "Parent" },
] as const;

function categoryLabel(classGrade: string) {
  return STUDENT_CATEGORIES.find((category) => category.value === classGrade)?.label || classGrade || "Uncategorized";
}

function categoryForTrack(track: Track) {
  const trackLabels: Record<Track, string> = {
    junior: "Class 9–10",
    senior: "Class 11–12",
    graduate: "After Graduate",
    jobseeker: "Job Seeker",
    workingprofessional: "Working Professional",
    businessowner: "Business Owner",
    parents: "Parent",
  };
  return trackLabels[track];
}


export default function AdminPage() {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveModule>("overview");

  // Filters & Search
  const [userSearch, setUserSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [userAssessmentFilter, setUserAssessmentFilter] = useState("all");
  const [userConsentFilter, setUserConsentFilter] = useState("all");
  const [joinedFrom, setJoinedFrom] = useState("");
  const [joinedTo, setJoinedTo] = useState("");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Reviews Moderation State
  const [reviewFilter, setReviewFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewActionLoading, setReviewActionLoading] = useState<string | null>(null);

  // Free Codes State
  const [freeCodes, setFreeCodes] = useState<FreeCode[]>([]);
  const [freeCodeType, setFreeCodeType] = useState<"free" | "discount" | "school_demo" | "school_comp">("free");
  const [freeCodeKind, setFreeCodeKind] = useState<"assessment" | "combo" | "guide">("combo");
  const [freeCodeDiscount, setFreeCodeDiscount] = useState<40 | 50>(50);
  const [freeCodeLabel, setFreeCodeLabel] = useState("");
  const [freeCodeExpiresAt, setFreeCodeExpiresAt] = useState("");
  const [freeCodeCreating, setFreeCodeCreating] = useState(false);
  const [freeCodeError, setFreeCodeError] = useState("");
  const [freeCodeDetail, setFreeCodeDetail] = useState("");
  const [schoolCompPlans, setSchoolCompPlans] = useState<string[]>(["students_100"]);
  const [schoolCompUseLimit, setSchoolCompUseLimit] = useState("1");
  const [newCode, setNewCode] = useState("");
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [supportResponses, setSupportResponses] = useState<Record<string, string>>({});
  const [supportFilter, setSupportFilter] = useState<"all" | SupportTicket["status"]>("all");
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState("");
  const [supportActionId, setSupportActionId] = useState<string | null>(null);

  async function loadFreeCodes() {
    try {
      const res = await api<{ codes: FreeCode[] }>("/api/admin/freecodes");
      setFreeCodes(res.codes || []);
    } catch {}
  }

  async function loadSupportTickets() {
    setSupportLoading(true);
    setSupportError("");
    try {
      const result = await api<{ tickets: SupportTicket[] }>("/api/admin/support");
      setSupportTickets(result.tickets || []);
      setSupportResponses(Object.fromEntries((result.tickets || []).map((ticket) => [ticket.id, ticket.response || ""])));
    } catch (error) {
      setSupportError(error instanceof Error ? error.message : "Could not load support tickets.");
    } finally { setSupportLoading(false); }
  }

  async function saveSupportTicket(ticket: SupportTicket, status: SupportTicket["status"]) {
    setSupportActionId(ticket.id);
    setSupportError("");
    try {
      const result = await api<{ request: SupportTicket }>("/api/admin/support", {
        method: "PATCH",
        body: JSON.stringify({ id: ticket.id, status, response: supportResponses[ticket.id] ?? "" }),
      });
      setSupportTickets((current) => current.map((item) => item.id === ticket.id ? { ...item, ...result.request } : item));
    } catch (error) {
      setSupportError(error instanceof Error ? error.message : "Could not update support ticket.");
    } finally { setSupportActionId(null); }
  }

  async function createFreeCode() {
    setFreeCodeCreating(true);
    setNewCode("");
    setFreeCodeError("");
    setFreeCodeDetail("");
    try {
      const expiresAt = freeCodeExpiresAt ? new Date(freeCodeExpiresAt).toISOString() : undefined;
      if (freeCodeType === "school_demo") {
        const res = await api<{ ok: boolean; code: string; message: string; expiresAt: string }>("/api/admin/school-demo-passes", {
          method: "POST", body: JSON.stringify({ expiresAt }),
        });
        setNewCode(res.code);
        setFreeCodeDetail(`One-time school demo pass: 48 hours, up to 3 teachers and 3 students. Redeem before ${new Date(res.expiresAt).toLocaleString()}.`);
        return;
      }
      if (freeCodeType === "school_comp") {
        if (!schoolCompPlans.length) throw new Error("Choose at least one eligible institution plan.");
        const res = await api<{ code: string }>("/api/admin/school-comp-passes", {
          method: "POST",
          body: JSON.stringify({ label: freeCodeLabel || "Institution complimentary plan", maxRedemptions: Number(schoolCompUseLimit), expiresAt, eligiblePlanCodes: schoolCompPlans }),
        });
        setNewCode(res.code);
        setFreeCodeDetail(`Complimentary six-month institution plan · ${schoolCompPlans.map((plan) => plan.replace("students_", "") + " seats").join(", ")} · up to ${schoolCompUseLimit} redemption(s).`);
        return;
      }
      const res = await api<{ ok: boolean; code: string }>("/api/admin/freecodes", {
        method: "POST",
        body: JSON.stringify({ codeType: freeCodeType, kind: freeCodeKind, discountPercent: freeCodeDiscount, label: freeCodeLabel || (freeCodeType === "discount" ? `${freeCodeDiscount}% social campaign coupon` : `Free ${freeCodeKind} code`), expiresAt: freeCodeExpiresAt ? new Date(freeCodeExpiresAt).toISOString() : undefined }),
      });
      if (res.ok) {
        setNewCode(res.code);
        await loadFreeCodes();
      }
    } catch (error) {
      setFreeCodeError(error instanceof Error ? error.message : "Could not generate this code.");
    }
    finally { setFreeCodeCreating(false); }
  }

  async function deleteFreeCode(code: string) {
    await api("/api/admin/freecodes?code=" + code, { method: "DELETE" });
    await loadFreeCodes();
  }

  async function toggleDiscountCoupon(code: string, isActive: boolean) {
    await api("/api/admin/freecodes", { method: "PATCH", body: JSON.stringify({ code, isActive }) });
    await loadFreeCodes();
  }

  // Inspection Drawer
  const [inspectedUser, setInspectedUser] = useState<User | null>(null);

  // Quick UPI Payout Helpers
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrModalPayout, setQrModalPayout] = useState<Payout | null>(null);

  function copyUpi(upiId: string, id: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(upiId);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const session = await api<{ user: User | null }>("/api/me");
      if (!session.user) {
        router.push("/login");
        return;
      }
      if (session.user.role !== "admin") {
        router.push("/dashboard");
        return;
      }
      setMe(session.user);
      const overview = await api<Overview>("/api/admin/overview");
      setData(overview);
    } catch (err) {
      console.error("Admin load error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function deleteStudent(user: User) {
    const confirmed = window.confirm(
      `Permanently delete ${user.name} (${user.phone}) and their assessment/account records? This cannot be undone.`,
    );
    if (!confirmed) return;

    setActionLoading(`delete-user:${user.id}`);
    try {
      await api(`/api/admin/users?id=${encodeURIComponent(user.id)}`, { method: "DELETE" });
      if (inspectedUser?.id === user.id) setInspectedUser(null);
      await loadData();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to delete this user.");
    } finally {
      setActionLoading(null);
    }
  }

  useEffect(() => {
    loadData();
    void loadSupportTickets();
  }, [router]);

  useEffect(() => {
    if (activeTab === "freecodes") loadFreeCodes();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "support") void loadSupportTickets();
  }, [activeTab]);

  async function markPayout(id: string, status: string) {
    setActionLoading(id);
    try {
      await api("/api/admin/payout", {
        method: "POST",
        body: JSON.stringify({ payoutId: id, status }),
      });
      await loadData();
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReviewAction(reviewId: string, action: "approve" | "reject" | "pending" | "delete") {
    setReviewActionLoading(reviewId);
    try {
      await api("/api/admin/reviews", {
        method: "POST",
        body: JSON.stringify({ reviewId, action }),
      });
      await loadData();
    } catch (err) {
      console.error("Failed to update review:", err);
    } finally {
      setReviewActionLoading(null);
    }
  }

  async function handleLogout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  // Export to CSV helper
  function exportCSV(type: "users" | "payments") {
    if (!data) return;
    let csvContent = "";
    let filename = "";

    if (type === "users") {
      filename = "aptora_students.csv";
      csvContent =
        "Name,Phone,Class,Referral Code,Wallet Balance,Referrals Count,Joined Date\n" +
        data.users
          .map(
            (u) =>
              `"${u.name}","${u.phone}","${u.classGrade}","${u.referralCode}",${u.walletBalance},${u.referralCount},"${u.createdAt}"`
          )
          .join("\n");
    } else {
      filename = "aptora_payments.csv";
      csvContent =
        "Razorpay ID,Amount,Status,UPI ID,Kind,Created Date\n" +
        data.payments
          .map(
            (p) =>
              `"${p.razorpayId || p.id}",${p.amount},"${p.status}","${p.upiId || ""}","${p.kind}","${p.createdAt}"`
          )
          .join("\n");
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Derived Calculations
  const revenue = useMemo(() => {
    if (!data?.payments) return 0;
    return data.payments
      .filter((p) => p.status === "success")
      .reduce((s, p) => s + p.amount, 0);
  }, [data?.payments]);

  const assessmentCount = useMemo(() => {
    if (!data?.assessments) return 0;
    return data.assessments.filter((a) => a.status === "completed").length;
  }, [data?.assessments]);

  const pendingPayoutsTotal = useMemo(() => {
    if (!data?.payouts) return 0;
    return data.payouts
      .filter((p) => p.status === "requested" || p.status === "processing")
      .reduce((s, p) => s + p.amount, 0);
  }, [data?.payouts]);

  const pendingReviewsCount = useMemo(() => {
    if (!data?.reviews) return 0;
    return data.reviews.filter((r) => r.status === "pending").length;
  }, [data?.reviews]);

  const filteredUsers = useMemo(() => {
    if (!data?.users) return [];
    return data.users.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.phone.includes(userSearch) ||
        u.referralCode.toLowerCase().includes(userSearch.toLowerCase());
      const matchClass =
        classFilter === "all" ? true : u.classGrade === classFilter;
      const userAssessments = (data.assessments || []).filter((assessment) => assessment.userId === u.id);
      const latestAssessment = userAssessments.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
      const matchAssessment = userAssessmentFilter === "all"
        || (userAssessmentFilter === "not_started" && !latestAssessment)
        || latestAssessment?.status === userAssessmentFilter;
      const consentStatus = !u.dataUseConsentAt ? "not_recorded" : u.dataUseConsent ? "agreed" : "not_agreed";
      const matchConsent = userConsentFilter === "all" || consentStatus === userConsentFilter;
      const joinedAt = Date.parse(u.createdAt);
      const matchJoinedFrom = !joinedFrom || joinedAt >= Date.parse(`${joinedFrom}T00:00:00`);
      const matchJoinedTo = !joinedTo || joinedAt < Date.parse(`${joinedTo}T00:00:00`) + 86400000;
      return matchSearch && matchClass && matchAssessment && matchConsent && matchJoinedFrom && matchJoinedTo;
    });
  }, [data?.users, data?.assessments, userSearch, classFilter, userAssessmentFilter, userConsentFilter, joinedFrom, joinedTo]);

  const categoryMetrics = useMemo(() => {
    if (!data) return [];
    return STUDENT_CATEGORIES.map(({ value, label }) => {
      const users = data.users.filter((user) => user.classGrade === value);
      const userIds = new Set(users.map((user) => user.id));
      const assessments = (data.assessments || []).filter((assessment) => userIds.has(assessment.userId));
      const completed = assessments.filter((assessment) => assessment.status === "completed");
      const successfulPayments = data.payments.filter((payment) => payment.status === "success" && userIds.has(payment.userId));
      const convertedUserIds = new Set(successfulPayments.map((payment) => payment.userId));
      const successfulRevenue = successfulPayments.reduce((sum, payment) => sum + payment.amount, 0);
      const guidePurchases = successfulPayments.filter((payment) => payment.kind === "guide" || payment.kind === "combo").length;
      return {
        value,
        label,
        enrolled: users.length,
        started: assessments.length,
        completed: completed.length,
        inProgress: assessments.filter((assessment) => assessment.status === "in_progress").length,
        reportPending: completed.filter((assessment) => !assessment.report).length,
        paidUsers: convertedUserIds.size,
        conversionRate: users.length ? Math.round((convertedUserIds.size / users.length) * 100) : 0,
        revenue: successfulRevenue,
        guidePurchases,
      };
    }).filter((metric) => metric.enrolled > 0 || metric.started > 0 || metric.revenue > 0);
  }, [data]);

  const filteredPayments = useMemo(() => {
    if (!data?.payments) return [];
    return data.payments.filter((p) => {
      const matchSearch =
        (p.razorpayId || "").toLowerCase().includes(paymentSearch.toLowerCase()) ||
        (p.upiId || "").toLowerCase().includes(paymentSearch.toLowerCase()) ||
        p.id.toLowerCase().includes(paymentSearch.toLowerCase());
      const matchStatus =
        paymentFilter === "all" ? true : p.status === paymentFilter;
      return matchSearch && matchStatus;
    });
  }, [data?.payments, paymentSearch, paymentFilter]);

  if (loading || !data || !me) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center text-white">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center animate-pulse">
            <span className="text-2xl font-black text-indigo-400">A</span>
          </div>
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-2xl blur-lg opacity-40 animate-pulse"></div>
        </div>
        <p className="mt-4 text-sm font-bold tracking-widest uppercase text-slate-400 font-heading">
          Loading Brainorax Command Center…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col lg:flex-row antialiased font-sans selection:bg-indigo-500 selection:text-white">
      {/* ============================================================== */}
      {/* LEFT SIDEBAR NAVIGATION (Exact Zodark SaaS Command Style) */}
      {/* ============================================================== */}
      <aside className="w-full lg:w-72 bg-[#0b101c] border-b lg:border-b-0 lg:border-r border-slate-800/80 p-5 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo & SaaS Admin Pill */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-800/80">
            <Logo size="sm" />
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm">
              SAAS ADMIN
            </span>
          </div>

          {/* Module Command Navigation */}
          <div className="mt-6">
            <p className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2.5 font-heading">
              MODULE COMMAND NAVIGATION
            </p>
            <nav className="space-y-1.5">
              {[
                { id: "overview", label: "SaaS Dashboard", icon: "📊", badge: null },
                {
                  id: "users",
                  label: "Students & Labs",
                  icon: "👥",
                  badge: `${data.users.length}`,
                },
                {
                  id: "payments",
                  label: "Payments & Revenue",
                  icon: "💳",
                  badge: "Engine",
                },
                {
                  id: "payouts",
                  label: "Payout Requests",
                  icon: "💸",
                  badge: data.payouts.filter((p) => p.status === "requested").length
                    ? `${data.payouts.filter((p) => p.status === "requested").length} New`
                    : null,
                },
                {
                  id: "referrals",
                  label: "Referral Network",
                  icon: "🎁",
                  badge: `${data.referrals.length}`,
                },
                {
                  id: "fraud",
                  label: "Fraud Radar Security",
                  icon: "🛡️",
                  badge: data.fraudFlags.length ? `${data.fraudFlags.length} Alert` : null,
                },
                { id: "schools", label: "School Partners", icon: "🏫", badge: "B2B" },
                {
                  id: "reviews",
                  label: "User Reviews",
                  icon: "⭐",
                  badge: pendingReviewsCount > 0 ? `${pendingReviewsCount} New` : null,
                },
                { id: "freecodes", label: "Free Access Codes", icon: "🎁", badge: null },
                { id: "weekly", label: "Weekly Challenge", icon: "🧠", badge: "20 Qs" },
                { id: "blogs", label: "Blog Manager", icon: "📝", badge: null },
                { id: "support", label: "Support Tickets", icon: "🎫", badge: supportTickets.filter((ticket) => ticket.status === "open" || ticket.status === "in_progress").length ? `${supportTickets.filter((ticket) => ticket.status === "open" || ticket.status === "in_progress").length}` : null },
              ].map((m) => {
                const active = activeTab === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setActiveTab(m.id as ActiveModule)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-indigo-600/20 text-cyan-300 border border-indigo-500/40 shadow-md shadow-indigo-950"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">{m.icon}</span>
                      <span>{m.label}</span>
                    </div>
                    {m.badge ? (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          active
                            ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                            : m.id === "support" || m.badge.includes("Alert") || m.badge.includes("New")
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {m.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Quick Action + Logged in Tag */}
        <div className="pt-6 border-t border-slate-800/80 space-y-2.5">
          <button
            onClick={() => setActiveTab("reviews")}
            className="w-full py-2.5 px-4 rounded-xl font-extrabold text-xs text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:brightness-110 shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>⭐</span> Update User Reviews {pendingReviewsCount > 0 ? `(${pendingReviewsCount} New)` : ""}
          </button>

          <button
            onClick={() => exportCSV("users")}
            className="w-full py-2 px-4 rounded-xl font-extrabold text-xs text-slate-300 bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>+</span> Export Students CSV
          </button>

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="truncate pr-2">
              <p className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">
                LOGGED IN ADMIN
              </p>
              <p className="text-xs font-bold text-slate-300 truncate">
                {me.email || me.name || "admin@brainorax.ai"}
              </p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN DASHBOARD CONTENT AREA */}
      {/* ============================================================== */}
      <main className="flex-1 p-5 md:p-8 overflow-y-auto">
        {/* Top Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white font-heading">
              Welcome to Brainorax Digital Admin!
            </h2>
            <p className="mt-1 text-xs md:text-sm text-slate-400 max-w-3xl leading-relaxed">
              Monitor key metrics, student assessments, stream lab reports, payment transactions,
              referral payouts, user reviews moderation, and fraud detection from a single high-performance dashboard.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadData}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🔄</span> Refresh
            </button>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25 hover:brightness-110 transition-all"
            >
              Student Portal →
            </Link>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 5 TOP METRIC KPI CARDS (Including User Reviews Box) */}
        {/* ============================================================== */}
        <div
          className="grid gap-3.5 mt-6"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          }}
        >
          {/* Card 1: Assessment Pipeline */}
          <div className="rounded-2xl bg-[#0d1322] border border-slate-800/90 p-5 relative overflow-hidden group hover:border-amber-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-heading">
                  ASSESSMENT PIPELINE
                </p>
                <div className="h-8 w-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center text-sm border border-amber-500/30">
                  📄
                </div>
              </div>
              <h3 className="mt-3 text-2xl font-black text-white font-heading">
                {data.users.length} Students
              </h3>
              <p className="text-xs font-semibold text-amber-400 mt-0.5">
                ₹{revenue.toLocaleString()} Total Revenue
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-bold">
                {assessmentCount} Completed
              </span>
              <button
                onClick={() => setActiveTab("users")}
                className="text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
              >
                View All →
              </button>
            </div>
          </div>

          {/* Card 2: Stream Lab Breakdown */}
          <div className="rounded-2xl bg-[#0d1322] border border-slate-800/90 p-5 relative overflow-hidden group hover:border-cyan-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-heading">
                  STREAM LAB PROFILES
                </p>
                <div className="h-8 w-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center text-sm border border-cyan-500/30">
                  👥
                </div>
              </div>
              <h3 className="mt-3 text-2xl font-black text-white font-heading">
                Class 9-12 Labs
              </h3>
              <p className="text-xs font-semibold text-cyan-400 mt-0.5">
                Active Career Discovery
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Stream & Career Maps</span>
              <button
                onClick={() => setActiveTab("users")}
                className="text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
              >
                Manage →
              </button>
            </div>
          </div>

          {/* Card 3: Referral & Payouts */}
          <div className="rounded-2xl bg-[#0d1322] border border-slate-800/90 p-5 relative overflow-hidden group hover:border-purple-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-heading">
                  REFERRAL & PAYOUTS
                </p>
                <div className="h-8 w-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center text-sm border border-purple-500/30">
                  💼
                </div>
              </div>
              <h3 className="mt-3 text-2xl font-black text-white font-heading">
                {data.referrals.filter((r) => r.status === "paid").length} Paid Referrals
              </h3>
              <p className="text-xs font-semibold text-purple-400 mt-0.5">
                ₹{pendingPayoutsTotal} Pending Vault
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-purple-300 font-semibold">Student Wallet Vault</span>
              <button
                onClick={() => setActiveTab("payouts")}
                className="text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
              >
                Inspect →
              </button>
            </div>
          </div>

          {/* Card 4: Fraud Radar & Security */}
          <div className="rounded-2xl bg-[#0d1322] border border-slate-800/90 p-5 relative overflow-hidden group hover:border-emerald-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-heading">
                  FRAUD RADAR & SECURITY
                </p>
                <div className="h-8 w-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-sm border border-emerald-500/30">
                  🛡️
                </div>
              </div>
              <h3 className="mt-3 text-2xl font-black text-white font-heading">
                {data.fraudFlags.length} Threat Flags
              </h3>
              <p className="text-xs font-semibold text-emerald-400 mt-0.5">
                Device & IP Watchlist
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-emerald-300 font-bold">Security Active</span>
              <button
                onClick={() => setActiveTab("fraud")}
                className="text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
              >
                Radar →
              </button>
            </div>
          </div>

          {/* Card 5: User Reviews & Feedback (Requested Box on Dashboard) */}
          <div className="rounded-2xl bg-[#0d1322] border border-slate-800/90 p-5 relative overflow-hidden group hover:border-amber-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-heading">
                  USER REVIEWS
                </p>
                <div className="h-8 w-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center text-sm border border-amber-500/30">
                  ⭐
                </div>
              </div>
              <h3 className="mt-3 text-2xl font-black text-white font-heading">
                {(data.reviews || []).length} Reviews
              </h3>
              {pendingReviewsCount > 0 ? (
                <p className="text-xs font-extrabold text-amber-400 mt-0.5 flex items-center gap-1.5">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                  {pendingReviewsCount} New Review{pendingReviewsCount > 1 ? "s" : ""}
                </p>
              ) : (
                <p className="text-xs font-semibold text-emerald-400 mt-0.5">
                  All Live (4.9 ★)
                </p>
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className={pendingReviewsCount > 0 ? "text-amber-400 font-bold animate-pulse" : "text-emerald-400 font-bold"}>
                {pendingReviewsCount > 0 ? "⚠️ Needs Update" : "✓ 0 Pending"}
              </span>
              <button
                onClick={() => setActiveTab("reviews")}
                className="text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
              >
                Update Reviews →
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SAAS DEDICATED MODULES CONTAINER */}
        {/* ============================================================== */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black text-white font-heading tracking-tight">
              SaaS Dedicated Modules
            </h3>
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold py-1">
              {[
                { id: "overview", label: "Overview" },
                { id: "users", label: `Students (${data.users.length})` },
                { id: "payments", label: `Payments (₹${revenue})` },
                { id: "payouts", label: `Payouts (${data.payouts.length})` },
                { id: "referrals", label: `Referrals (${data.referrals.length})` },
                { id: "fraud", label: `Fraud Radar (${data.fraudFlags.length})` },
                {
                  id: "reviews",
                  label: `Reviews Moderation (${(data.reviews || []).filter((r) => r.status === "pending").length} Pending)`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as ActiveModule)}
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "bg-[#0d1322] text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* MODULE: OVERVIEW HUB (4-Card layout including User Reviews) */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <section className="rounded-2xl bg-[#0d1322] border border-slate-800 p-5 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-4">
                  <div>
                    <h4 className="text-lg font-black text-white font-heading">Category performance</h4>
                    <p className="text-xs text-slate-400 mt-1">Registrations, assessment progress, report readiness and paid conversion by audience.</p>
                  </div>
                  <span className="text-[11px] text-slate-500">Successful payment records only</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-3">Category</th><th className="py-3 px-3">Enrolled</th>
                        <th className="py-3 px-3">Started</th><th className="py-3 px-3">Completed</th>
                        <th className="py-3 px-3">In progress</th><th className="py-3 px-3">Report pending</th>
                        <th className="py-3 px-3">Paid users</th><th className="py-3 px-3">Conversion</th>
                        <th className="py-3 px-3">Revenue</th><th className="py-3 px-3">Guide buys</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {categoryMetrics.map((metric) => (
                        <tr key={metric.value} className="hover:bg-slate-800/30">
                          <td className="py-3 px-3 font-bold text-white">{metric.label}</td>
                          <td className="py-3 px-3">{metric.enrolled}</td>
                          <td className="py-3 px-3">{metric.started}</td>
                          <td className="py-3 px-3 text-emerald-300">{metric.completed}</td>
                          <td className="py-3 px-3 text-amber-300">{metric.inProgress}</td>
                          <td className="py-3 px-3">{metric.reportPending ? <span className="text-rose-300">{metric.reportPending}</span> : "0"}</td>
                          <td className="py-3 px-3">{metric.paidUsers}</td>
                          <td className="py-3 px-3">{metric.conversionRate}%</td>
                          <td className="py-3 px-3 font-bold text-cyan-300">₹{metric.revenue.toLocaleString("en-IN")}</td>
                          <td className="py-3 px-3">{metric.guidePurchases}</td>
                        </tr>
                      ))}
                      {!categoryMetrics.length && <tr><td colSpan={10} className="py-8 text-center text-slate-500">No category activity yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
                {categoryMetrics.some((metric) => metric.reportPending > 0) && (
                  <p className="mt-3 text-[11px] text-amber-300">Completed assessments without a saved report are flagged above for review.</p>
                )}
              </section>
              <section className="rounded-2xl bg-[#0d1322] border border-slate-800 p-5 shadow-xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[.16em] text-cyan-300">Daily participation · Habit Tracker</p>
                    <h4 className="mt-1 text-lg font-black text-white font-heading">Today’s check-ins</h4>
                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">Unique eligible paid learners who saved a check-in, compared with eligible paid Class 9–12 and After Graduate accounts. Personal habit answers are not shown here.</p>
                  </div>
                  <div className="min-w-44 rounded-2xl border border-cyan-900/70 bg-cyan-950/25 p-4 text-center">
                    {data.habitActivity?.todayCheckins === null || !data.habitActivity ? <p className="text-sm font-bold text-amber-300">Activity unavailable</p> : <>
                      <p className="font-heading text-3xl font-black text-cyan-300">{data.habitActivity.todayCheckins} <span className="text-base text-slate-500">/ {data.habitActivity.eligiblePaidUsers}</span></p>
                      <p className="mt-1 text-[11px] font-bold text-slate-400">paid eligible accounts</p>
                      <p className="mt-2 text-xs font-extrabold text-emerald-300">{data.habitActivity.eligiblePaidUsers ? Math.round((data.habitActivity.todayCheckins / data.habitActivity.eligiblePaidUsers) * 100) : 0}% check-in rate</p>
                    </>}
                    <p className="mt-2 text-[10px] text-slate-500">{data.habitActivity?.today ?? "Today"}</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {(data.habitActivity?.last7Days ?? []).map((day) => {
                    const count = day.checkins ?? 0;
                    const denominator = data.habitActivity?.eligiblePaidUsers ?? 0;
                    const height = count && denominator ? Math.max(6, Math.round((count / denominator) * 64)) : 4;
                    const weekday = new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" });
                    return <div key={day.date} title={`${day.date}: ${day.checkins ?? "unavailable"} check-ins`} className="flex min-h-24 flex-col items-center justify-end rounded-xl border border-slate-800 bg-[#090d18] px-2 pb-2 pt-3">
                      <span className="mb-2 text-xs font-bold text-slate-300">{day.checkins ?? "—"}</span>
                      <div className="w-full max-w-8 rounded-t-md bg-gradient-to-t from-indigo-600 to-cyan-400" style={{ height: `${height}px` }} />
                      <span className="mt-2 text-[10px] font-bold text-slate-500">{weekday}</span>
                    </div>;
                  })}
                  {!data.habitActivity?.last7Days.length && <p className="col-span-full text-xs text-slate-500">No weekly activity data available.</p>}
                </div>
              </section>
              <section className="flex flex-col gap-4 rounded-2xl border border-violet-900/60 bg-gradient-to-r from-violet-950/45 to-cyan-950/30 p-5 shadow-xl sm:flex-row sm:items-center sm:justify-between">
                <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-violet-300">Admin content controls</p><h4 className="mt-1 text-lg font-black text-white font-heading">Prepare the next Sunday Challenge</h4><p className="mt-1 text-xs text-slate-400">Edit 20 bilingual questions, preview the four options and publish an in-app bell reminder.</p></div>
                <button onClick={() => setActiveTab("weekly")} className="shrink-0 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2.5 text-xs font-extrabold text-white">Edit weekly questions →</button>
              </section>
              <div
                className="grid gap-5"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                }}
              >
                {/* Module Box 1: Assessment Engine */}
                <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 flex flex-col justify-between hover:border-amber-500/40 transition-all">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      Assessment & Stream Engine
                    </span>
                    <h4 className="mt-3 text-lg font-black text-white font-heading">
                      Class 9-10 & 11-12 Labs
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      100-question stream test, RIASEC interest scores, aptitude mapping, and
                      personalized career discovery roadmaps.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      {data.users.length} Total Enrolled
                    </span>
                    <button
                      onClick={() => setActiveTab("users")}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-bold cursor-pointer"
                    >
                      Open Students →
                    </button>
                  </div>
                </div>

                {/* Module Box 2: Revenue & Razorpay Gateway */}
                <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 flex flex-col justify-between hover:border-cyan-500/40 transition-all">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      Revenue & Payment Gateway
                    </span>
                    <h4 className="mt-3 text-lg font-black text-white font-heading">
                      Transactions & Invoicing
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      Rs 39 festive full test unlock and Rs 30 guidance booklet payments processed via
                      Razorpay UPI/QR gateway.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      ₹{revenue} Successful
                    </span>
                    <button
                      onClick={() => setActiveTab("payments")}
                      className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-bold cursor-pointer"
                    >
                      View Payments →
                    </button>
                  </div>
                </div>

                {/* Module Box 3: Referral Vault & UPI Payouts */}
                <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 flex flex-col justify-between hover:border-purple-500/40 transition-all">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/15 text-purple-400 border border-purple-500/30">
                      Referral Escrow & Payouts
                    </span>
                    <h4 className="mt-3 text-lg font-black text-white font-heading">
                      Student Commission Vault
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      ₹9 per unique signup or verified paid Guidebook/Combo referral; payout unlocks at 10 rewarded referrals.
                      fraud and incentivize organic virality.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      {data.payouts.length} Requests
                    </span>
                    <button
                      onClick={() => setActiveTab("payouts")}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-bold cursor-pointer"
                    >
                      Process Payouts →
                    </button>
                  </div>
                </div>

                {/* Module Box 4: User Reviews & Feedback */}
                <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 flex flex-col justify-between hover:border-amber-500/40 transition-all">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        Reviews & Voice
                      </span>
                      {pendingReviewsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950 uppercase tracking-wider animate-pulse">
                          ⚠️ {pendingReviewsCount} New
                        </span>
                      )}
                    </div>
                    <h4 className="mt-3 text-lg font-black text-white font-heading">
                      User Reviews Vault
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      Real-time student & parent feedback. Submissions are saved as drafts until approved by admin before appearing live on /reviews.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      {pendingReviewsCount > 0 ? (
                        <span className="text-amber-400 font-extrabold">{pendingReviewsCount} Waiting Approval</span>
                      ) : (
                        <span className="text-emerald-400 font-extrabold">All {(data.reviews || []).length} Live</span>
                      )}
                    </span>
                    <button
                      onClick={() => setActiveTab("reviews")}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-bold cursor-pointer flex items-center gap-1"
                    >
                      <span>⭐</span> Update & Moderate →
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Activity Live Stream */}
              <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-base font-black text-white font-heading">
                    Live System Activity Feed
                  </h4>
                  <span className="text-xs text-slate-400">Real-time sync</span>
                </div>
                <div className="space-y-3">
                  {data.payments.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#090d18] border border-slate-800/80 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="h-7 w-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                          ₹
                        </span>
                        <div>
                          <p className="font-bold text-slate-200">
                            Payment of ₹{p.amount} received ({p.kind})
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            Razorpay ID: {p.razorpayId || p.id}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {p.status}
                        </span>
                        <p className="text-[10px] text-slate-500 mt-1">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODULE: STUDENTS & LABS (Data Grid with Search & Filters) */}
          {activeTab === "users" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h4 className="text-lg font-black text-white font-heading">
                    Student Registrations ({filteredUsers.length})
                  </h4>
                  <p className="text-xs text-slate-400">
                    Filter by audience, registration date, assessment progress and recorded data-use consent.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, phone, code…"
                    className="px-3.5 py-2 rounded-xl text-xs bg-slate-900 border border-slate-700 text-white placeholder-slate-500 outline-none focus:border-cyan-400 w-52"
                  />
                  <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="all">All Categories</option>
                    {STUDENT_CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </select>
                  <select
                    value={userAssessmentFilter}
                    onChange={(e) => setUserAssessmentFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="all">All Assessment Status</option>
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <select
                    value={userConsentFilter}
                    onChange={(e) => setUserConsentFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="all">All Consent Records</option>
                    <option value="agreed">Data-use consent agreed</option>
                    <option value="not_agreed">Consent not agreed</option>
                    <option value="not_recorded">Consent not recorded</option>
                  </select>
                  <label className="flex items-center gap-2 text-[11px] text-slate-400">From
                    <input type="date" value={joinedFrom} onChange={(e) => setJoinedFrom(e.target.value)} className="px-2 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
                  </label>
                  <label className="flex items-center gap-2 text-[11px] text-slate-400">To
                    <input type="date" value={joinedTo} onChange={(e) => setJoinedTo(e.target.value)} className="px-2 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
                  </label>
                  <button
                    onClick={() => { setUserSearch(""); setClassFilter("all"); setUserAssessmentFilter("all"); setUserConsentFilter("all"); setJoinedFrom(""); setJoinedTo(""); }}
                    className="px-3 py-2 rounded-xl text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700"
                  >
                    Clear filters
                  </button>
                  <button
                    onClick={() => exportCSV("users")}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-all cursor-pointer"
                  >
                    📥 Export CSV
                  </button>
                </div>
              </div>

              <p className="mb-3 text-[11px] text-slate-500">Started and completed figures count assessment attempts; paid users count each person once.</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-heading">
                      <th className="py-3 px-3">Student Name</th>
                      <th className="py-3 px-3">Contact</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Assessment</th>
                      <th className="py-3 px-3">Data-use consent</th>
                      <th className="py-3 px-3">Referral Code</th>
                      <th className="py-3 px-3">Wallet</th>
                      <th className="py-3 px-3">Referrals</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-3 font-bold text-white flex items-center gap-2.5">
                          <span className="h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-extrabold text-[11px]">
                            {u.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p>{u.name}</p>
                            <span className="text-[10px] text-slate-500 font-normal">
                              Role: {u.role}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-300 font-mono">{u.phone}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                            {categoryLabel(u.classGrade)}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {(() => {
                            const latest = [...(data.assessments || [])].filter((assessment) => assessment.userId === u.id).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
                            return <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${latest?.status === "completed" ? "bg-emerald-500/15 text-emerald-300" : latest ? "bg-amber-500/15 text-amber-300" : "bg-slate-700/60 text-slate-400"}`}>{latest?.status === "completed" ? "Completed" : latest ? "In progress" : "Not started"}</span>;
                          })()}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${!u.dataUseConsentAt ? "bg-slate-700/60 text-slate-400" : u.dataUseConsent ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
                            {!u.dataUseConsentAt ? "Not recorded" : u.dataUseConsent ? "Agreed" : "Not agreed"}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                          {u.referralCode}
                        </td>
                        <td className="py-3 px-3 font-bold text-emerald-400">
                          ₹{u.walletBalance}
                        </td>
                        <td className="py-3 px-3 text-slate-300 font-semibold">
                          {u.referralCount} refs
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => setInspectedUser(u)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 text-[11px] font-bold cursor-pointer transition-colors"
                            >
                              Inspect 🔍
                            </button>
                            {u.role === "student" ? (
                              <button
                                onClick={() => void deleteStudent(u)}
                                disabled={actionLoading === `delete-user:${u.id}`}
                                className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[11px] font-bold cursor-pointer transition-colors disabled:cursor-wait disabled:opacity-50"
                              >
                                {actionLoading === `delete-user:${u.id}` ? "Deleting…" : "Delete"}
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!filteredUsers.length && (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-500">
                          No matching students found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODULE: PAYMENTS & REVENUE VAULT */}
          {activeTab === "payments" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h4 className="text-lg font-black text-white font-heading">
                    Transaction Logs ({filteredPayments.length})
                  </h4>
                  <p className="text-xs text-slate-400">
                    Live payments from Rs 39 full test unlock and Rs 30 guidance booklet downloads.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    placeholder="Search by ID or UPI…"
                    className="px-3.5 py-2 rounded-xl text-xs bg-slate-900 border border-slate-700 text-white placeholder-slate-500 outline-none focus:border-cyan-400 w-52"
                  />
                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="all">All Status</option>
                    <option value="success">Success</option>
                    <option value="created">Created</option>
                    <option value="failed">Failed</option>
                  </select>
                  <button
                    onClick={() => exportCSV("payments")}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-all cursor-pointer"
                  >
                    📥 Export CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-heading">
                      <th className="py-3 px-3">Razorpay / Ref ID</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">UPI ID</th>
                      <th className="py-3 px-3 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-slate-200">
                          {p.razorpayId || p.id}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                              p.kind === "assessment"
                                ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                                : "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                            }`}
                          >
                            {p.kind}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold text-white">₹{p.amount}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === "success"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-400">
                          {p.upiId || "—"}
                        </td>
                        <td className="py-3 px-3 text-right text-slate-400">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {!filteredPayments.length && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          No transactions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODULE: PAYOUT APPROVALS ENGINE */}
          {activeTab === "payouts" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-black text-white font-heading">
                    Referral Payout Approvals ({data.payouts.length})
                  </h4>
                  <p className="text-xs text-slate-400">
                    Approve or mark student UPI payout requests. Eligibility: 10 unique rewarded referrals and a positive balance.
                  </p>
                </div>
                <div className="px-3.5 py-1.5 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30 text-xs font-bold">
                  Escrow Pending: ₹{pendingPayoutsTotal}
                </div>
              </div>

              <div className="space-y-3.5">
                {data.payouts.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-[#090d18] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-black text-white font-heading">
                          ₹{p.amount}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === "paid"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : p.status === "processing"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {p.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        UPI ID: <span className="font-mono text-cyan-300 font-bold">{p.upiId}</span> ·
                        User ID: <span className="font-mono">{p.userId.slice(0, 8)}</span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Pay before deadline: {new Date(p.payBeforeAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => copyUpi(p.upiId, p.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer flex items-center gap-1 transition-all"
                      >
                        {copiedId === p.id ? "✓ Copied!" : "📋 Copy UPI"}
                      </button>

                      <a
                        href={`upi://pay?pa=${encodeURIComponent(p.upiId)}&pn=Brainorax&am=${p.amount}&cu=INR&tn=Brainorax_Payout_${p.id.slice(0, 6)}`}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 cursor-pointer flex items-center gap-1 transition-all"
                      >
                        ⚡ Open UPI App
                      </a>

                      <button
                        onClick={() => setQrModalPayout(p)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/40 cursor-pointer flex items-center gap-1 transition-all"
                      >
                        📷 Scan QR
                      </button>

                      {p.status !== "processing" && p.status !== "paid" && (
                        <button
                          disabled={actionLoading === p.id}
                          onClick={() => markPayout(p.id, "processing")}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading === p.id ? "Updating…" : "Process"}
                        </button>
                      )}
                      {p.status !== "paid" && (
                        <button
                          disabled={actionLoading === p.id}
                          onClick={() => markPayout(p.id, "paid")}
                          className="px-4 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/30 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading === p.id ? "Updating…" : "Mark Paid ✓"}
                        </button>
                      )}
                      {p.status === "paid" && (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          ✓ Settled & Completed
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {!data.payouts.length && (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    No payout requests submitted yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE: REFERRAL NETWORK */}
          {activeTab === "referrals" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-black text-white font-heading">
                    Referral Network ({data.referrals.length})
                  </h4>
                  <p className="text-xs text-slate-400">
                    Track viral referral trees, inviter vs invitee mappings, and commission qualification.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-heading">
                      <th className="py-3 px-3">Referrer User ID</th>
                      <th className="py-3 px-3">Referred Student ID</th>
                      <th className="py-3 px-3">Commission Status</th>
                      <th className="py-3 px-3 text-right">Recorded At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {data.referrals.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                          {r.referrerUserId}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-300">
                          {r.referredUserId}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.status === "paid"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                            }`}
                          >
                            {r.status.toUpperCase()} (₹{r.amount})
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-slate-400">
                          {new Date(r.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {!data.referrals.length && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-500">
                          No referrals recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODULE: FRAUD DETECTION RADAR */}
          {activeTab === "fraud" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-black text-white font-heading">
                    Fraud Threat Radar ({data.fraudFlags.length})
                  </h4>
                  <p className="text-xs text-slate-400">
                    Automated anti-cheat security flagging multi-accounting, duplicate device IDs, and IP cycling.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  Radar Active
                </span>
              </div>

              <div className="space-y-3">
                {data.fraudFlags.map((f) => (
                  <div
                    key={f.id}
                    className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 flex items-start gap-3.5"
                  >
                    <span className="text-xl">⚠️</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-black uppercase tracking-wider text-rose-400">
                          {f.type}
                        </p>
                        <span className="text-[10px] text-slate-500">
                          {new Date(f.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {f.detail}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 font-mono">
                        Target User ID: {f.userId}
                      </p>
                    </div>
                  </div>
                ))}
                {!data.fraudFlags.length && (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    Clean record — no suspicious activities flagged!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE: SCHOOL PARTNERS */}
          {activeTab === "schools" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-black text-white font-heading">
                    Institutional School Partners ({data.schools?.length || 0})
                  </h4>
                  <p className="text-xs text-slate-400">
                    B2B bulk student assessment codes and school counselor dashboards.
                  </p>
                </div>
                <Link
                  href="/admin/schools"
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600/20 text-cyan-300 border border-indigo-500/40 hover:bg-indigo-600/30 transition-all"
                >
                  Open B2B Workspace →
                </Link>
              </div>

              <div className="space-y-3">
                {data.schools?.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-xl bg-[#090d18] border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <h5 className="font-bold text-white text-sm">{s.name}</h5>
                      <p className="text-xs text-slate-400">
                        Principal: <span className="text-slate-300 font-semibold">{s.principalName}</span> ·
                        Contact: {s.email || s.phone}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${s.demoOnly && s.demoExpiresAt && Date.parse(s.demoExpiresAt) <= Date.now() ? "bg-amber-950 text-amber-300" : s.status === "active" ? "bg-emerald-950 text-emerald-300" : "bg-slate-800 text-slate-300"}`}>
                      {s.demoOnly && s.demoExpiresAt && Date.parse(s.demoExpiresAt) <= Date.now() ? "Expired" : s.status === "active" ? "Active" : "Deactivated"}
                    </span>
                    {s.demoOnly && s.demoExpiresAt ? <p className="mt-1 text-right text-[10px] text-slate-500">Demo ends {new Date(s.demoExpiresAt).toLocaleString()}</p> : null}
                  </div>
                ))}
                {!data.schools?.length && (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    No school partners onboarded yet. Open the B2B workspace to review the SaaS framework.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE: FREE ACCESS CODES */}
          {activeTab === "freecodes" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  <span>🎁</span> Free Access Code Generator
                </div>
                <h4 className="mt-2 text-xl font-black text-white font-heading">Generate Free Access Codes</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Generate learner assessment codes, learner coupons, school demo passes, and complimentary institution plans. Institution codes are handled separately from learner codes.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-4">
                <div>
                  <p className="text-sm font-black text-cyan-200">School, college, or university codes</p>
                  <p className="mt-1 text-xs text-slate-400">Choose a school code type in the generator below. Demo passes start with BD-; six-month complimentary passes start with SCHFREE.</p>
                </div>
                <Link href="/admin/schools" className="rounded-xl border border-cyan-500/40 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-900/40">Open School Partners →</Link>
              </div>

              {/* Create New Code */}
              <div className="rounded-2xl bg-[#0d1830] border border-amber-500/30 p-5 space-y-4">
                <h5 className="text-sm font-black text-white">✨ Generate a code</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Code type</label>
                    <select value={freeCodeType} onChange={(e) => setFreeCodeType(e.target.value as "free" | "discount" | "school_demo" | "school_comp")} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500">
                      <option value="free">Free access · bypass payment</option>
                      <option value="discount">Social coupon · discount</option>
                      <option value="school_demo">School · 48-hour demo pass</option>
                      <option value="school_comp">Institution · 6-month complimentary plan</option>
                    </select>
                  </div>
                  <div>
                    {freeCodeType === "discount" ? <>
                      <label className="text-[10px] font-bold uppercase text-slate-400">Discount · assessment bundle</label>
                      <select value={freeCodeDiscount} onChange={(e) => setFreeCodeDiscount(Number(e.target.value) as 40 | 50)} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500">
                        <option value={40}>40% off</option><option value={50}>50% off</option>
                      </select>
                    </> : freeCodeType === "free" ? <>
                      <label className="text-[10px] font-bold uppercase text-slate-400">Code Unlocks</label>
                      <select value={freeCodeKind} onChange={(e) => setFreeCodeKind(e.target.value as "assessment" | "combo" | "guide")} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500">
                        <option value="combo">Full Combo (Test + Book) — ₹0</option><option value="assessment">Assessment Only — ₹0</option><option value="guide">Career Guide Book Only — ₹0</option>
                      </select>
                    </> : freeCodeType === "school_demo" ? <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-xs leading-5 text-cyan-100">One redemption · 48 hours · maximum 3 teacher accounts and 3 student accounts.</div> : <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
                      <label className="text-[10px] font-bold uppercase text-emerald-200">Eligible seat plans</label>
                      <div className="flex flex-wrap gap-3 text-xs text-white">{[{ code: "students_100", label: "100 seats" }, { code: "students_300", label: "300 seats" }, { code: "students_500", label: "500 seats" }].map((plan) => <label key={plan.code} className="flex items-center gap-1.5"><input type="checkbox" checked={schoolCompPlans.includes(plan.code)} onChange={(event) => setSchoolCompPlans((current) => event.target.checked ? [...current, plan.code] : current.filter((item) => item !== plan.code))} />{plan.label}</label>)}</div>
                      <label className="block text-[10px] font-bold uppercase text-emerald-200">Maximum redemptions<input type="number" min={1} max={100000} value={schoolCompUseLimit} onChange={(event) => setSchoolCompUseLimit(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white" /></label>
                    </div>}
                  </div>
                  {freeCodeType !== "school_demo" ? <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Campaign / admin note</label>
                    <input
                      type="text"
                      value={freeCodeLabel}
                      onChange={(e) => setFreeCodeLabel(e.target.value)}
                      placeholder={freeCodeType === "discount" ? "e.g. Sunday Reel · November" : freeCodeType === "school_comp" ? "e.g. School pilot access" : freeCodeType === "school_demo" ? "Optional admin note" : "e.g. For Riya · tester"}
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-amber-500"
                    />
                  </div> : null}
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Expiry date &amp; time · optional</label>
                    <input type="datetime-local" value={freeCodeExpiresAt} onChange={(e) => setFreeCodeExpiresAt(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" />
                    <p className="mt-1 text-[10px] text-slate-500">{freeCodeType === "school_demo" ? "Leave blank to use the default 30-day pass expiry. A selected date/time must be in the future." : "Leave blank for no automatic expiry. For school passes, a selected date/time is the last moment they can be redeemed."}</p>
                  </div>
                </div>
                {freeCodeType === "school_comp" ? <p className="text-[10px] text-emerald-200">This grants the selected six-month plan without payment. The generated code starts with SCHFREE.</p> : null}
                {freeCodeError ? <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">{freeCodeError}</p> : null}
                <button
                  onClick={createFreeCode}
                  disabled={freeCodeCreating}
                  className="px-6 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
                >
                  {freeCodeCreating ? "Generating..." : freeCodeType === "discount" ? "🎟 Generate Discount Coupon" : freeCodeType === "school_demo" ? "🏫 Generate 48-hour Demo Pass" : freeCodeType === "school_comp" ? "🎓 Generate Complimentary Pass" : "🎁 Generate Free Code"}
                </button>

                {newCode && (
                  <div className="mt-3 p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-emerald-400">New Code Generated! Share this:</p>
                      <p className="text-3xl font-black font-mono text-white tracking-[0.3em] mt-1">{newCode}</p>
                      {freeCodeDetail ? <p className="mt-2 text-xs text-emerald-200">{freeCodeDetail}</p> : null}
                    </div>
                    <button
                      onClick={() => navigator.clipboard?.writeText(newCode)}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30 cursor-pointer"
                    >
                      📋 Copy
                    </button>
                  </div>
                )}
              </div>

              {/* Existing Codes Table */}
              <div>
                <h5 className="text-sm font-black text-white mb-3">📋 Existing learner codes ({freeCodes.length})</h5>
                {freeCodes.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No codes generated yet. Create your first one above!</p>
                ) : (
                  <div className="space-y-2">
                    {freeCodes.map((fc) => (
                      <div key={fc.id} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border text-xs ${fc.usedBy ? "bg-[#090d18] border-slate-800 opacity-60" : "bg-[#101728] border-amber-500/30"}`}>
                        <div className="flex items-center gap-4">
                          <span className="font-mono font-black text-white text-lg tracking-widest">{fc.code}</span>
                          <div>
                            <p className="font-bold text-slate-300">{fc.label}</p>
                            <p className="text-slate-500">{fc.codeType === "discount" ? `${fc.discountPercent}% off assessment bundle` : `Free ${fc.kind}`} · Created {new Date(fc.createdAt).toLocaleDateString()}</p>
                            <p className="text-slate-500">{fc.expiresAt ? `Expires ${new Date(fc.expiresAt).toLocaleString()}` : "No expiry"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {fc.codeType === "discount" ? (
                            <>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${fc.isActive === false || (fc.expiresAt && new Date(fc.expiresAt).getTime() <= Date.now()) ? "bg-rose-500/15 text-rose-300" : "bg-emerald-500/15 text-emerald-300"}`}>{fc.isActive === false || (fc.expiresAt && new Date(fc.expiresAt).getTime() <= Date.now()) ? "Inactive / Expired" : "Active"}</span>
                              <button onClick={() => toggleDiscountCoupon(fc.code, fc.isActive === false)} className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer">{fc.isActive === false ? "Activate" : "Deactivate"}</button>
                              <button onClick={() => navigator.clipboard?.writeText(fc.code)} className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer">📋 Copy</button>
                            </>
                          ) : fc.usedBy ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-700 text-slate-400">✓ Used</span>
                          ) : (
                            <>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">Available</span>
                              <button
                                onClick={() => navigator.clipboard?.writeText(fc.code)}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                              >
                                📋 Copy
                              </button>
                              <button
                                onClick={() => deleteFreeCode(fc.code)}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-900/40 text-rose-400 hover:bg-rose-900/60 cursor-pointer"
                              >
                                🗑
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE: REVIEWS MODERATION */}
          {activeTab === "reviews" && (
            <div className="rounded-2xl bg-[#0d1322] border border-slate-800 p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/30">
                    <span>✍️</span> Student & Parent Voice
                  </div>
                  <h4 className="mt-2 text-xl font-black text-white font-heading">
                    Review Moderation Vault
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    User submissions are draft/pending by default. Approved reviews appear publicly on /reviews.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={loadData}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 hover:brightness-110 text-white shadow-md shadow-indigo-500/25 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🔄</span> Update & Refresh Reviews
                  </button>
                  <Link
                    href="/reviews"
                    target="_blank"
                    className="px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-800/90 text-cyan-300 border border-slate-700 hover:bg-slate-700 transition-all flex items-center gap-1.5"
                  >
                    <span>👁️</span> View Live /reviews
                  </Link>
                </div>
              </div>

              {/* Status KPI Counters */}
              {(() => {
                const allRevs = data.reviews || [];
                const pendingCount = allRevs.filter((r) => r.status === "pending").length;
                const approvedCount = allRevs.filter((r) => r.status === "approved").length;
                const rejectedCount = allRevs.filter((r) => r.status === "rejected").length;

                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#090d18] border border-slate-800">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Total Submissions</p>
                      <p className="text-xl font-black text-white font-heading mt-0.5">{allRevs.length}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40">
                      <p className="text-[10px] font-bold text-amber-400 uppercase">Pending Approval</p>
                      <p className="text-xl font-black text-amber-400 font-heading mt-0.5">{pendingCount}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase">Approved & Live</p>
                      <p className="text-xl font-black text-emerald-400 font-heading mt-0.5">{approvedCount}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Rejected / Hidden</p>
                      <p className="text-xl font-black text-slate-400 font-heading mt-0.5">{rejectedCount}</p>
                    </div>
                  </div>
                );
              })()}

              {/* Filters & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
                  {(["pending", "approved", "rejected", "all"] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setReviewFilter(st)}
                      className={`px-3 py-1.5 rounded-xl capitalize transition-all cursor-pointer ${
                        reviewFilter === st
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-800/80 text-slate-400 hover:text-white"
                      }`}
                    >
                      {st === "all" ? "All Submissions" : `${st} Reviews`}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Search reviewer or city…"
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-[#090d18] px-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 sm:w-64"
                />
              </div>

              {/* Review Cards List */}
              {(() => {
                const list = (data.reviews || []).filter((r) => {
                  if (reviewFilter !== "all" && r.status !== reviewFilter) return false;
                  if (reviewSearch) {
                    const q = reviewSearch.toLowerCase();
                    return (
                      r.name.toLowerCase().includes(q) ||
                      r.city.toLowerCase().includes(q) ||
                      r.comment.toLowerCase().includes(q)
                    );
                  }
                  return true;
                });

                if (list.length === 0) {
                  return (
                    <div className="py-12 text-center text-slate-500 text-xs">
                      No reviews found matching the current filter ({reviewFilter}).
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {list.map((r) => (
                      <div
                        key={r.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          r.status === "pending"
                            ? "bg-[#101728] border-amber-500/40 shadow-md"
                            : r.status === "approved"
                            ? "bg-[#090d18] border-slate-800 hover:border-emerald-500/40"
                            : "bg-[#070a12] border-slate-900 opacity-60"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h5 className="font-bold text-white text-sm">{r.name}</h5>
                              {r.city ? <span className="text-xs text-cyan-400 font-semibold">📍 {r.city}</span> : null}
                              {r.role && r.role !== "Not specified" ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">{r.role}</span> : null}
                              {r.product ? <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyan-300">{r.product === "pdf_guide" ? "PDF Career Guide" : "Assessment"}</span> : null}
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs">
                              <span className="text-amber-400">
                                {"★".repeat(r.rating)}
                                <span className="text-slate-600">{"★".repeat(5 - r.rating)}</span>
                              </span>
                              <span className="text-slate-500 font-mono text-[11px]">
                                {new Date(r.createdAt).toLocaleString("en-IN")}
                              </span>
                              <span className={r.consentToPublish ? "text-emerald-400" : "text-rose-400"}>
                                {r.consentToPublish ? "Publication permission recorded" : "No publication permission recorded"}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                r.status === "pending"
                                  ? "bg-amber-400/20 text-amber-300 border border-amber-400/40"
                                  : r.status === "approved"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                  : "bg-red-500/20 text-red-400 border border-red-500/40"
                              }`}
                            >
                              {r.status}
                            </span>
                          </div>
                        </div>

                        {/* Comment Body */}
                        <p className="mt-3 text-xs text-slate-300 bg-[#070b14] p-3 rounded-xl border border-slate-800/80 leading-relaxed italic">
                          &ldquo;{r.comment}&rdquo;
                        </p>

                        {/* Action Buttons */}
                        <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center justify-end gap-2 text-xs font-bold">
                          {r.status !== "approved" ? (
                            <button
                              disabled={reviewActionLoading === r.id}
                              onClick={() => handleReviewAction(r.id, "approve")}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1"
                            >
                              <span>✓</span> {reviewActionLoading === r.id ? "Updating…" : "Approve & Publish Live"}
                            </button>
                          ) : (
                            <button
                              disabled={reviewActionLoading === r.id}
                              onClick={() => handleReviewAction(r.id, "pending")}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all cursor-pointer disabled:opacity-50"
                            >
                              Move to Draft / Unpublish
                            </button>
                          )}

                          {r.status !== "rejected" && (
                            <button
                              disabled={reviewActionLoading === r.id}
                              onClick={() => handleReviewAction(r.id, "reject")}
                              className="px-3 py-1.5 rounded-xl bg-amber-600/60 hover:bg-amber-600 text-white transition-all cursor-pointer disabled:opacity-50"
                            >
                              ✕ Reject
                            </button>
                          )}

                          <button
                            disabled={reviewActionLoading === r.id}
                            onClick={() => {
                              if (confirm(`Are you sure you want to permanently delete review from ${r.name}?`)) {
                                handleReviewAction(r.id, "delete");
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/50 transition-all cursor-pointer disabled:opacity-50"
                          >
                            🗑 Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {activeTab === "support" && (
            <section className="rounded-2xl border border-slate-800 bg-[#0d1322] p-5 shadow-xl md:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-white font-heading">Support Tickets ({supportTickets.length})</h2>
                  <p className="mt-1 text-xs text-slate-400">Open and in-progress tickets need attention. Resolved tickets stay under the Resolved filter; closed tickets remain under Closed. Replies appear in the user's dashboard and bell notifications.</p>
                </div>
                <div className="flex gap-2">
                  <select value={supportFilter} onChange={(event) => setSupportFilter(event.target.value as typeof supportFilter)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200">
                    <option value="all">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option>
                  </select>
                  <button onClick={() => void loadSupportTickets()} disabled={supportLoading} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 disabled:opacity-50">{supportLoading ? "Refreshing…" : "Refresh"}</button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-amber-200">Needs attention: {supportTickets.filter((ticket) => ticket.status === "open" || ticket.status === "in_progress").length}</span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">Resolved: {supportTickets.filter((ticket) => ticket.status === "resolved").length}</span>
                <span className="rounded-full border border-slate-600 bg-slate-800 px-3 py-1.5 text-slate-300">Closed: {supportTickets.filter((ticket) => ticket.status === "closed").length}</span>
              </div>
              {supportError ? <p role="alert" className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-sm text-rose-300">{supportError}</p> : null}
              {supportLoading && !supportTickets.length ? <p className="mt-6 text-sm text-slate-400">Loading support requests…</p> : null}
              {!supportLoading && !supportTickets.length && !supportError ? <p className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-center text-sm text-slate-400">No support requests yet.</p> : null}
              <div className="mt-5 space-y-4">
                {supportTickets.filter((ticket) => supportFilter === "all" || ticket.status === supportFilter).map((ticket) => (
                  <article key={ticket.id} className="rounded-2xl border border-slate-700 bg-slate-900/70 p-4 md:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-cyan-300">{ticket.ticket_code}</p>
                        <h3 className="mt-1 text-base font-extrabold text-white">{ticket.subject}</h3>
                        <p className="mt-1 text-xs text-slate-400">From {ticket.user_name} · {ticket.category.replaceAll("_", " ")} · {new Date(ticket.created_at).toLocaleString()}</p>
                      </div>
                      <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[10px] font-bold uppercase text-indigo-200">{ticket.status.replaceAll("_", " ")}</span>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-800 bg-[#090d18] p-3 text-sm leading-relaxed text-slate-200">{ticket.message}</p>
                    <label className="mt-4 block text-xs font-bold text-slate-300">Reply to user<textarea value={supportResponses[ticket.id] ?? ""} onChange={(event) => setSupportResponses((current) => ({ ...current, [ticket.id]: event.target.value }))} maxLength={3000} rows={3} placeholder="Write a reply visible in the user's dashboard" className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090d18] px-3 py-2 text-sm text-white placeholder:text-slate-500" /></label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(["open", "in_progress", "resolved", "closed"] as const).map((status) => (
                        <button key={status} disabled={supportActionId === ticket.id} onClick={() => void saveSupportTicket(ticket, status)} className={`rounded-lg px-3 py-2 text-xs font-bold capitalize disabled:opacity-50 ${ticket.status === status ? "bg-cyan-600 text-white" : "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>
                          {supportActionId === ticket.id ? "Saving…" : status.replaceAll("_", " ")}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === "blogs" && <AdminBlogManager />}
          {activeTab === "weekly" && <AdminWeeklyChallenge />}
        </div>
      </main>

      {/* ============================================================== */}
      {/* STUDENT INSPECTION SLIDING DRAWER / MODAL */}
      {/* ============================================================== */}
      {inspectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-[#0b101c] border border-indigo-500/30 p-6 shadow-2xl text-slate-200 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-black">
                  {inspectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-base font-black text-white font-heading">
                    {inspectedUser.name}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Class {inspectedUser.classGrade} · Phone: {inspectedUser.phone}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectedUser(null)}
                className="h-8 w-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090d18] px-3 py-2.5">
                <span className="text-[10px] font-bold uppercase text-slate-500">Security PIN</span>
                <span className="font-mono font-bold tracking-widest text-slate-400" aria-label="Security PIN hidden">•••• <span className="font-sans tracking-normal">Private</span></span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#090d18] border border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Referral Code</p>
                  <p className="text-sm font-mono font-black text-cyan-400 mt-0.5">
                    {inspectedUser.referralCode}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#090d18] border border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Wallet Balance</p>
                  <p className="text-sm font-black text-emerald-400 mt-0.5">
                    ₹{inspectedUser.walletBalance}
                  </p>
                </div>
              </div>

              {/* Assessment Progress */}
              {(() => {
                const userAssess = data.assessments?.find(
                  (a) => a.userId === inspectedUser.id
                );
                return (
                  <div className="p-4 rounded-xl bg-[#090d18] border border-slate-800 space-y-2">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">
                      Assessment & Stream Lab Status
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {userAssess
                          ? userAssess.status === "completed"
                            ? `Completed ${userAssess.totalQuestions || 100}/${userAssess.totalQuestions || 100} Questions`
                            : `In Progress (${userAssess.currentIndex}/${userAssess.totalQuestions || 100})`
                          : "Not Started"}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          userAssess?.status === "completed"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-amber-500/20 text-amber-400"
                        }`}
                      >
                        {userAssess?.status || "unattempted"}
                      </span>
                    </div>
                    {userAssess && (
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Assessment audience</span>
                        <span className="font-semibold text-cyan-300">{categoryForTrack(userAssess.track)}</span>
                      </div>
                    )}

                    {userAssess?.report && (
                      <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5">
                        {userAssess.report.topStreams && userAssess.report.topStreams.length > 0 && (
                          <p className="text-[11px] font-bold text-cyan-400">
                            Recommended Streams:{" "}
                            <span className="text-white">{userAssess.report.topStreams.join(", ")}</span>
                          </p>
                        )}
                        {userAssess.report.topCareers && userAssess.report.topCareers.length > 0 && (
                          <p className="text-[11px] font-bold text-purple-400">
                            Recommended Careers:{" "}
                            <span className="text-white">{userAssess.report.topCareers.join(", ")}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="p-4 rounded-xl bg-[#090d18] border border-slate-800 space-y-2">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Consent records</p>
                <div className="flex items-center justify-between text-[11px]">
                  <span>Assessment data use</span>
                  <span className={inspectedUser.dataUseConsentAt ? (inspectedUser.dataUseConsent ? "text-emerald-300" : "text-rose-300") : "text-slate-500"}>
                    {!inspectedUser.dataUseConsentAt ? "Not recorded" : inspectedUser.dataUseConsent ? "Agreed" : "Not agreed"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span>Marketing updates</span>
                  <span className={inspectedUser.marketingConsent ? "text-emerald-300" : "text-slate-500"}>{inspectedUser.marketingConsent ? "Opted in" : "Not opted in"}</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span>Partner sharing</span>
                  <span className={inspectedUser.partnerSharingConsent ? "text-emerald-300" : "text-slate-500"}>{inspectedUser.partnerSharingConsent ? "Opted in" : "Not opted in"}</span>
                </div>
                {inspectedUser.dataUseConsentAt && <p className="text-[10px] text-slate-500">Recorded {new Date(inspectedUser.dataUseConsentAt).toLocaleString()} · {inspectedUser.dataUseConsentVersion || "version not recorded"}</p>}
              </div>

              <div className="p-3 rounded-xl bg-[#090d18] border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <p>
                  <b>User ID:</b> <span className="font-mono">{inspectedUser.id}</span>
                </p>
                <p>
                  <b>Device ID:</b>{" "}
                  <span className="font-mono">{inspectedUser.deviceId || "Web Browser"}</span>
                </p>
                <p>
                  <b>Registered At:</b> {new Date(inspectedUser.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setInspectedUser(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic UPI Payment QR Modal */}
      {qrModalPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-[#0b101c] border border-cyan-500/40 p-6 shadow-2xl text-center relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-black uppercase text-cyan-400 font-heading">
                Instant UPI Settlement
              </span>
              <button
                onClick={() => setQrModalPayout(null)}
                className="h-7 w-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center">
              <div className="p-3 bg-white rounded-2xl shadow-xl">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    `upi://pay?pa=${qrModalPayout.upiId}&pn=Brainorax&am=${qrModalPayout.amount}&cu=INR&tn=Brainorax_Payout_${qrModalPayout.id.slice(0, 6)}`
                  )}`}
                  alt="UPI QR Code"
                  className="w-48 h-48 rounded-lg"
                />
              </div>

              <p className="mt-3 text-lg font-black text-white font-heading">
                ₹{qrModalPayout.amount}
              </p>
              <p className="text-xs text-cyan-300 font-mono font-bold mt-0.5">
                {qrModalPayout.upiId}
              </p>
              <p className="mt-2 text-[11px] text-slate-400 max-w-xs leading-relaxed">
                Scan this QR code using Google Pay, PhonePe, Paytm, or BHIM app on your phone to transfer ₹{qrModalPayout.amount} directly to the student.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => copyUpi(qrModalPayout.upiId, qrModalPayout.id)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                {copiedId === qrModalPayout.id ? "✓ Copied!" : "📋 Copy UPI ID"}
              </button>
              <button
                onClick={async () => {
                  await markPayout(qrModalPayout.id, "paid");
                  setQrModalPayout(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/30 hover:brightness-110 cursor-pointer"
              >
                Mark Paid ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
