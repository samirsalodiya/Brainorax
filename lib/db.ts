/**
 * lib/db.ts — Supabase-backed database layer
 * Permanent PostgreSQL storage — replaces old JSON-file system.
 */

import { supabase } from "./supabase";
import type {
  Assessment,
  Database,
  FraudFlag,
  FreeCode,
  Payment,
  Payout,
  Referral,
  Review,
  School,
  SchoolStudent,
  OtpRecord,
  User,
} from "./types";
import { ALL_QUESTIONS } from "./questions";
import crypto from "crypto";

// ── Helpers ───────────────────────────────────────────────────────────────────

export function id() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "id_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36);
}

export function iso() {
  // Store as IST (UTC+5:30) so Supabase shows Indian time
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(now.getTime() + istOffset).toISOString().replace('Z', '+05:30');
}

// ── Row mappers (snake_case DB ↔ camelCase app) ───────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

function toUser(r: Row): User {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    whatsapp: r.whatsapp ?? undefined,
    classGrade: r.class_grade,
    email: r.email ?? undefined,
    marketingConsent: Boolean(r.marketing_consent),
    marketingConsentAt: r.marketing_consent_at ?? undefined,
    marketingConsentVersion: r.marketing_consent_version ?? undefined,
    partnerSharingConsent: Boolean(r.partner_sharing_consent),
    partnerSharingConsentAt: r.partner_sharing_consent_at ?? undefined,
    partnerSharingConsentVersion: r.partner_sharing_consent_version ?? undefined,
    dataUseConsent: Boolean(r.data_use_consent),
    dataUseConsentAt: r.data_use_consent_at ?? undefined,
    dataUseConsentVersion: r.data_use_consent_version ?? undefined,
    schoolName: r.school_name ?? undefined,
    city: r.city ?? undefined,
    role: r.role,
    pin: r.pin ?? undefined,
    pinHash: r.pin_hash ?? undefined,
    pinSalt: r.pin_salt ?? undefined,
    loginPasswordHash: r.login_password_hash ?? undefined,
    loginPasswordSalt: r.login_password_salt ?? undefined,
    referralCode: r.referral_code ?? "",
    referredByCode: r.referred_by_code ?? undefined,
    walletBalance: Number(r.wallet_balance ?? 0),
    referralCount: Number(r.referral_count ?? 0),
    pendingReferrals: Number(r.pending_referrals ?? 0),
    deviceId: r.device_id ?? undefined,
    ip: r.ip ?? undefined,
    schoolId: r.school_id ?? undefined,
    createdAt: r.created_at,
  };
}

function fromUser(u: Partial<User>): Row {
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    whatsapp: u.whatsapp ?? null,
    class_grade: u.classGrade,
    email: u.email ?? null,
    marketing_consent: Boolean(u.marketingConsent),
    marketing_consent_at: u.marketingConsentAt ?? null,
    marketing_consent_version: u.marketingConsentVersion ?? null,
    partner_sharing_consent: Boolean(u.partnerSharingConsent),
    partner_sharing_consent_at: u.partnerSharingConsentAt ?? null,
    partner_sharing_consent_version: u.partnerSharingConsentVersion ?? null,
    data_use_consent: Boolean(u.dataUseConsent),
    data_use_consent_at: u.dataUseConsentAt ?? null,
    data_use_consent_version: u.dataUseConsentVersion ?? null,
    school_name: u.schoolName ?? null,
    city: u.city ?? null,
    role: u.role,
    pin: u.pin ?? null,
    pin_hash: u.pinHash ?? null,
    pin_salt: u.pinSalt ?? null,
    ...(u.loginPasswordHash ? { login_password_hash: u.loginPasswordHash } : {}),
    ...(u.loginPasswordSalt ? { login_password_salt: u.loginPasswordSalt } : {}),
    referral_code: u.referralCode,
    referred_by_code: u.referredByCode ?? null,
    wallet_balance: u.walletBalance ?? 0,
    referral_count: u.referralCount ?? 0,
    pending_referrals: u.pendingReferrals ?? 0,
    device_id: u.deviceId ?? null,
    ip: u.ip ?? null,
    school_id: u.schoolId ?? null,
    created_at: u.createdAt ?? iso(),
  };
}

function toAssessment(r: Row): Assessment {
  return {
    id: r.id,
    userId: r.user_id,
    track: r.track ?? "junior",
    status: r.status ?? "in_progress",
    questionIds: r.question_ids ?? [],
    answers: r.answers ?? {},
    scoresJson: r.scores_json ?? {},
    currentIndex: r.current_index ?? 0,
    paymentId: r.payment_id ?? undefined,
    guideUnlocked: Boolean(r.guide_unlocked),
    report: r.report ?? undefined,
    createdAt: r.created_at,
    completedAt: r.completed_at ?? undefined,
  };
}

function fromAssessment(a: Partial<Assessment>): Row {
  return {
    id: a.id,
    user_id: a.userId,
    track: a.track ?? "junior",
    status: a.status ?? "in_progress",
    question_ids: a.questionIds ?? [],
    answers: a.answers ?? {},
    scores_json: a.scoresJson ?? {},
    current_index: a.currentIndex ?? 0,
    payment_id: a.paymentId ?? null,
    guide_unlocked: a.guideUnlocked ?? false,
    report: a.report ?? null,
    created_at: a.createdAt ?? iso(),
    completed_at: a.completedAt ?? null,
  };
}

function toPayment(r: Row): Payment {
  return {
    id: r.id,
    userId: r.user_id,
    assessmentId: r.assessment_id,
    amount: Number(r.amount),
    status: r.status,
    kind: r.kind ?? "assessment",
    razorpayId: r.razorpay_id ?? undefined,
    upiId: r.upi_id ?? undefined,
    consumed: Boolean(r.consumed),
    createdAt: r.created_at,
  };
}

function fromPayment(p: Partial<Payment>): Row {
  return {
    id: p.id,
    user_id: p.userId,
    assessment_id: p.assessmentId ?? null,
    amount: p.amount,
    status: p.status,
    kind: p.kind ?? "assessment",
    razorpay_id: p.razorpayId ?? null,
    upi_id: p.upiId ?? null,
    consumed: p.consumed ?? false,
    created_at: p.createdAt ?? iso(),
  };
}

function toReferral(r: Row): Referral {
  return {
    id: r.id,
    referrerUserId: r.referrer_user_id,
    referredUserId: r.referred_user_id,
    status: r.status,
    amount: Number(r.amount ?? 19),
    source: r.source ?? "legacy",
    createdAt: r.created_at,
    paidAt: r.paid_at ?? undefined,
  };
}

function fromReferral(r: Partial<Referral>): Row {
  return {
    id: r.id,
    referrer_user_id: r.referrerUserId,
    referred_user_id: r.referredUserId,
    status: r.status,
    amount: r.amount ?? 19,
    source: r.source ?? "legacy",
    created_at: r.createdAt ?? iso(),
    paid_at: r.paidAt ?? null,
  };
}

function toPayout(r: Row): Payout {
  return {
    id: r.id,
    userId: r.user_id,
    amount: Number(r.amount),
    upiId: r.upi_id,
    status: r.status,
    requestAt: r.request_at ?? r.created_at ?? iso(),
    payBeforeAt: r.pay_before_at ?? r.created_at ?? iso(),
  };
}

function fromPayout(p: Partial<Payout>): Row {
  return {
    id: p.id,
    user_id: p.userId,
    amount: p.amount,
    upi_id: p.upiId,
    status: p.status,
    request_at: p.requestAt ?? iso(),
    pay_before_at: p.payBeforeAt ?? iso(),
    created_at: iso(),
  };
}

function toSchool(r: Row): School {
  return {
    id: r.id,
    partnerId: r.partner_id ?? undefined,
    name: r.name,
    principalName: r.principal_name ?? "",
    phone: r.phone,
    email: r.email ?? "",
    password: r.password,
    passwordHash: r.password_hash ?? undefined,
    passwordSalt: r.password_salt ?? undefined,
    institutionType: r.institution_type ?? "school",
    enabledCategories: r.enabled_categories ?? ["Class 9–10", "Class 11–12"],
    seatLimit: r.seat_limit ?? undefined,
    status: r.status ?? "active",
    tenantSlug: r.tenant_slug ?? undefined,
    planCode: r.plan_code ?? "legacy",
    planAmount: r.plan_amount ?? undefined,
    paymentStatus: r.payment_status ?? "legacy",
    paymentReference: r.payment_reference ?? undefined,
    paymentLinkId: r.payment_link_id ?? undefined,
    paymentLinkUrl: r.payment_link_url ?? undefined,
    paymentOrderId: r.payment_order_id ?? undefined,
    subscriptionStartedAt: r.subscription_started_at ?? undefined,
    subscriptionEndsAt: r.subscription_ends_at ?? undefined,
    demoOnly: r.demo_only === undefined ? undefined : Boolean(r.demo_only),
    demoExpiresAt: r.demo_expires_at ?? undefined,
    createdAt: r.created_at,
  };
}

function fromSchool(s: Partial<School>): Row {
  return {
    id: s.id,
    partner_id: s.partnerId ?? null,
    name: s.name,
    principal_name: s.principalName ?? null,
    phone: s.phone,
    email: s.email ?? null,
    password: s.password,
    password_hash: s.passwordHash ?? null,
    password_salt: s.passwordSalt ?? null,
    institution_type: s.institutionType ?? "school",
    enabled_categories: s.enabledCategories ?? ["Class 9–10", "Class 11–12"],
    seat_limit: s.seatLimit ?? null,
    status: s.status ?? "active",
    tenant_slug: s.tenantSlug ?? null,
    plan_code: s.planCode ?? "legacy",
    plan_amount: s.planAmount ?? null,
    payment_status: s.paymentStatus ?? "legacy",
    payment_reference: s.paymentReference ?? null,
    payment_link_id: s.paymentLinkId ?? null,
    payment_link_url: s.paymentLinkUrl ?? null,
    ...(s.paymentOrderId ? { payment_order_id: s.paymentOrderId } : {}),
    subscription_started_at: s.subscriptionStartedAt ?? null,
    subscription_ends_at: s.subscriptionEndsAt ?? null,
    ...(s.demoOnly !== undefined ? { demo_only: s.demoOnly } : {}),
    ...(s.demoExpiresAt !== undefined ? { demo_expires_at: s.demoExpiresAt } : {}),
    created_at: s.createdAt ?? iso(),
  };
}

function toSchoolStudent(r: Row): SchoolStudent {
  return {
    id: r.id,
    schoolId: r.school_id,
    name: r.name,
    classGrade: r.class_grade,
    phone: r.phone ?? "",
    userId: r.user_id ?? undefined,
    topCareer: r.top_career ?? undefined,
    mindsetScore: r.mindset_score ?? undefined,
    aptitudeScore: r.aptitude_score ?? undefined,
  };
}

function fromSchoolStudent(s: Partial<SchoolStudent>): Row {
  return {
    id: s.id,
    school_id: s.schoolId,
    name: s.name,
    class_grade: s.classGrade,
    phone: s.phone ?? null,
    user_id: s.userId ?? null,
    top_career: s.topCareer ?? null,
    mindset_score: s.mindsetScore ?? null,
    aptitude_score: s.aptitudeScore ?? null,
  };
}

function toOtp(r: Row): OtpRecord {
  return {
    phone: r.phone,
    code: r.otp ?? r.code,
    expiresAt: typeof r.expires_at === "number"
      ? r.expires_at
      : new Date(r.expires_at).getTime(),
  };
}

function fromOtp(o: OtpRecord): Row {
  return {
    id: id(),
    phone: o.phone,
    otp: o.code,
    expires_at: new Date(o.expiresAt).toISOString(),
    used: false,
    created_at: iso(),
  };
}

function toFraudFlag(r: Row): FraudFlag {
  return {
    id: r.id,
    type: r.type,
    userId: r.user_id ?? "",
    relatedUserId: r.related_user_id ?? undefined,
    detail: r.detail ?? "",
    createdAt: r.created_at,
  };
}

function fromFraudFlag(f: Partial<FraudFlag>): Row {
  return {
    id: f.id,
    type: f.type,
    user_id: f.userId ?? null,
    related_user_id: f.relatedUserId ?? null,
    detail: f.detail ?? null,
    created_at: f.createdAt ?? iso(),
  };
}

function toReview(r: Row): Review {
  return {
    id: r.id,
    name: r.name ?? "",
    city: r.city ?? "",
    role: r.role ?? "",
    product: r.product === "assessment" || r.product === "pdf_guide" ? r.product : undefined,
    rating: Number(r.rating ?? 5),
    comment: r.comment ?? r.text ?? "",
    consentToPublish: Boolean(r.consent_to_publish),
    consentAt: r.consent_at ?? undefined,
    status: r.status ?? (r.approved ? "approved" : "pending"),
    createdAt: r.created_at,
  };
}

function fromReview(r: Partial<Review>): Row {
  return {
    id: r.id,
    name: r.name ?? null,
    city: r.city ?? null,
    role: r.role ?? null,
    product: r.product ?? null,
    rating: r.rating ?? 5,
    comment: r.comment ?? null,
    consent_to_publish: r.consentToPublish ?? false,
    consent_at: r.consentAt ?? null,
    status: r.status ?? "pending",
    created_at: r.createdAt ?? iso(),
  };
}

function toFreeCode(r: Row): FreeCode {
  return {
    id: r.id,
    code: r.code,
    kind: r.kind ?? "assessment",
    label: r.label ?? "",
    usedBy: r.used_by ?? undefined,
    usedAt: r.used_at ?? undefined,
    createdAt: r.created_at,
    expiresAt: r.expires_at ?? undefined,
    codeType: r.code_type === "discount" ? "discount" : "free",
    discountPercent: r.discount_percent === 40 || r.discount_percent === 50 ? r.discount_percent : undefined,
    isActive: r.is_active !== false,
  };
}

function fromFreeCode(f: Partial<FreeCode>): Row {
  return {
    id: f.id,
    code: f.code,
    kind: f.kind ?? "assessment",
    label: f.label ?? null,
    used_by: f.usedBy ?? null,
    used_at: f.usedAt ?? null,
    created_at: f.createdAt ?? iso(),
    expires_at: f.expiresAt ?? null,
    code_type: f.codeType ?? "free",
    discount_percent: f.discountPercent ?? null,
    is_active: f.isActive ?? true,
  };
}

// ── withDb — core function used by all API routes ─────────────────────────────

export function withDb<T>(fn: (db: Database) => Promise<T> | T): Promise<T> {
  return _withDb(fn);
}

async function _withDb<T>(fn: (db: Database) => Promise<T> | T): Promise<T> {
  // Load all tables from Supabase in parallel
  const [
    usersRes, assessmentsRes, paymentsRes, referralsRes,
    payoutsRes, schoolsRes, schoolStudentsRes, otpsRes,
    fraudFlagsRes, reviewsRes, freeCodesRes,
  ] = await Promise.all([
    supabase.from("users").select("*"),
    supabase.from("assessments").select("*"),
    supabase.from("payments").select("*"),
    supabase.from("referrals").select("*"),
    supabase.from("payouts").select("*"),
    supabase.from("schools").select("*"),
    supabase.from("school_students").select("*"),
    supabase.from("otps").select("*"),
    supabase.from("fraud_flags").select("*"),
    supabase.from("reviews").select("*"),
    supabase.from("free_codes").select("*"),
  ]);

  const readError = [
    usersRes, assessmentsRes, paymentsRes, referralsRes, payoutsRes, schoolsRes,
    schoolStudentsRes, otpsRes, fraudFlagsRes, reviewsRes, freeCodesRes,
  ].find((result) => result.error)?.error;
  if (readError) {
    throw new Error(`Database read failed: ${readError.message}`);
  }

  const db: Database = {
    users: (usersRes.data ?? []).map(toUser),
    assessments: (assessmentsRes.data ?? []).map(toAssessment),
    payments: (paymentsRes.data ?? []).map(toPayment),
    referrals: (referralsRes.data ?? []).map(toReferral),
    payouts: (payoutsRes.data ?? []).map(toPayout),
    schools: (schoolsRes.data ?? []).map(toSchool),
    schoolStudents: (schoolStudentsRes.data ?? []).map(toSchoolStudent),
    otps: (otpsRes.data ?? []).map(toOtp),
    fraudFlags: (fraudFlagsRes.data ?? []).map(toFraudFlag),
    reviews: (reviewsRes.data ?? []).map(toReview),
    freeCodes: (freeCodesRes.data ?? []).map(toFreeCode),
    questions: ALL_QUESTIONS,
  };

  // Snapshot before mutations
  const before = JSON.parse(JSON.stringify(db)) as Database;

  // Run the business-logic callback
  const result = await fn(db);

  // Flush changed/new rows back to Supabase
  await flushChanges(before, db);

  return result;
}

// ── Flush — detect new/changed rows and upsert ────────────────────────────────

async function upsertDiff<T extends object & { id?: string }>(
  table: string,
  before: T[],
  after: T[],
  toRow: (item: T) => Row,
  keyFn: (item: T) => string = (item) => (item as { id: string }).id
) {
  const beforeMap = new Map(before.map((x) => [keyFn(x), JSON.stringify(x)]));
  const afterIds = new Set(after.map(keyFn));

  const toUpsert = after.filter((x) => {
    const k = keyFn(x);
    return !beforeMap.has(k) || beforeMap.get(k) !== JSON.stringify(x);
  });

  if (toUpsert.length > 0) {
    const { error } = await supabase.from(table).upsert(toUpsert.map(toRow));
    if (error) {
      throw new Error(`Database write failed for ${table}: ${error.message}`);
    }
  }

  // Delete rows removed from the array (e.g. consumed OTPs)
  const removedIds = [...beforeMap.keys()].filter((k) => !afterIds.has(k));
  if (removedIds.length > 0) {
    // Only delete for tables where deletion makes sense (otps)
    if (table === "otps") {
      await supabase.from(table).delete().in("phone", removedIds);
    }
  }
}

async function flushChanges(before: Database, after: Database) {
  await Promise.all([
    upsertDiff("users", before.users, after.users, fromUser),
    upsertDiff("assessments", before.assessments, after.assessments, fromAssessment),
    upsertDiff("payments", before.payments, after.payments, fromPayment),
    upsertDiff("referrals", before.referrals, after.referrals, fromReferral),
    upsertDiff("payouts", before.payouts, after.payouts, fromPayout),
    upsertDiff("schools", before.schools, after.schools, fromSchool),
    upsertDiff("school_students", before.schoolStudents, after.schoolStudents, fromSchoolStudent),
    upsertDiff(
      "otps",
      before.otps,
      after.otps,
      fromOtp,
      (o: OtpRecord) => o.phone
    ),
    upsertDiff("fraud_flags", before.fraudFlags, after.fraudFlags, fromFraudFlag),
    upsertDiff("reviews", before.reviews, after.reviews, fromReview),
    upsertDiff("free_codes", before.freeCodes, after.freeCodes, fromFreeCode),
  ]);
}

export type { Assessment, User, Referral, Payment, Payout, School, SchoolStudent, FraudFlag };
