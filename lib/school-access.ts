import { supabase } from "@/lib/supabase";
import type { User } from "@/lib/types";

const SCHOOL_RENEWAL_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

export function schoolPlanGraceEndsAt(subscriptionEndsAt: string | null | undefined) {
  if (!subscriptionEndsAt) return null;
  const end = Date.parse(subscriptionEndsAt);
  return Number.isFinite(end) ? end + SCHOOL_RENEWAL_GRACE_MS : null;
}

export async function getSchoolWorkspaceAccess(schoolId: string) {
  const { data: school, error } = await supabase
    .from("schools")
    .select("status,demo_only,demo_expires_at,payment_status,subscription_ends_at")
    .eq("id", schoolId)
    .maybeSingle();
  if (error || !school) return { allowed: false, error: true, expired: false };

  const demoExpired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  const planEnded = Boolean(!school.demo_only && ["paid", "pending", "complimentary"].includes(school.payment_status) && school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now());
  const graceEndsAt = schoolPlanGraceEndsAt(school.subscription_ends_at);
  const subscriptionExpired = Boolean(planEnded && graceEndsAt !== null && graceEndsAt <= Date.now());
  const inRenewalGrace = Boolean(planEnded && graceEndsAt !== null && graceEndsAt > Date.now());
  const expired = demoExpired || subscriptionExpired;
  if (expired && school.status === "active") {
    // Cron expires workspaces on schedule; these conditional updates are a safe
    // fallback for projects where the scheduler has not run yet.
    if (demoExpired) {
      await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
    } else {
      await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).in("payment_status", ["paid", "pending", "complimentary"]).lte("subscription_ends_at", new Date(Date.now() - SCHOOL_RENEWAL_GRACE_MS).toISOString()).eq("status", "active");
    }
  }
  return { allowed: school.status === "active" && !expired, error: false, expired, demoExpired, subscriptionExpired, planEnded, inRenewalGrace, graceEndsAt: graceEndsAt ? new Date(graceEndsAt).toISOString() : null };
}

export async function getInstitutionAssessmentAccess(user: User) {
  if (!user.schoolId || user.role !== "student") return { allowed: false, error: false, paymentRequired: false };
  const { data: enrollment, error: enrollmentError } = await supabase.from("school_student_enrollments").select("status").eq("school_id", user.schoolId).eq("student_user_id", user.id).maybeSingle();
  if (enrollmentError) return { allowed: false, error: true, paymentRequired: false };
  if (enrollment?.status === "pending") return { allowed: false, error: false, paymentRequired: false, pendingApproval: true, approvalRequired: true };
  const { data: school, error } = await supabase.from("schools").select("status,enabled_categories,demo_only,demo_expires_at,payment_status,subscription_ends_at").eq("id", user.schoolId).maybeSingle();
  if (error || !school) return { allowed: false, error: true, paymentRequired: false };
  const demoExpired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  const planEnded = Boolean(!school.demo_only && ["paid", "pending", "complimentary"].includes(school.payment_status) && school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now());
  const graceEndsAt = schoolPlanGraceEndsAt(school.subscription_ends_at);
  const subscriptionExpired = Boolean(planEnded && graceEndsAt !== null && graceEndsAt <= Date.now());
  const expired = demoExpired || subscriptionExpired;
  if (expired && school.status === "active") {
    if (demoExpired) {
      await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
    } else {
      await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).in("payment_status", ["paid", "pending", "complimentary"]).lte("subscription_ends_at", new Date(Date.now() - SCHOOL_RENEWAL_GRACE_MS).toISOString()).eq("status", "active");
    }
  }
  const enabledCategories = Array.isArray(school.enabled_categories) ? school.enabled_categories : [];
  const categoryAllowed = enabledCategories.includes(user.classGrade);
  const approvedBySchool = enrollment?.status === "approved";
  if (school.demo_only || approvedBySchool) return {
    allowed: school.status === "active" && !expired && categoryAllowed,
    error: false,
    demoOnly: Boolean(school.demo_only),
    expired,
    demoExpired,
    paymentRequired: false,
    categoryAllowed,
    approvalRequired: Boolean(enrollment),
  };
  const [{ data: billing, error: billingError }, initialPayment] = await Promise.all([
    supabase.from("school_billing_settings").select("student_access_mode").eq("school_id", user.schoolId).maybeSingle(),
    supabase.from("school_student_access_payments").select("id,expires_at").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").limit(10),
  ]);
  let payment = (initialPayment.data || []).find((row) => {
    if (!row.expires_at || Date.parse(row.expires_at) > Date.now()) return true;
    const planEnd = school.subscription_ends_at ? Date.parse(school.subscription_ends_at) : Number.NaN;
    return planEnded && Number.isFinite(planEnd) && Math.abs(Date.parse(row.expires_at) - planEnd) < 60_000 && graceEndsAt !== null && graceEndsAt > Date.now();
  }) || null;
  let paymentError = initialPayment.error;
  if (paymentError && /expires_at|42703|PGRST204/i.test(`${paymentError.code || ""} ${paymentError.message || ""}`)) {
    // Keep active schools working during rollout; the new expiry column becomes
    // authoritative as soon as the matching migration has been applied.
    const legacyPayment = await supabase.from("school_student_access_payments").select("id").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").limit(1).maybeSingle();
    payment = legacyPayment.data ? { ...legacyPayment.data, expires_at: null } : null;
    paymentError = legacyPayment.error;
  }
  if (billingError || paymentError) return { allowed: false, error: true, demoOnly: false, expired: subscriptionExpired, subscriptionExpired, paymentRequired: false };
  const paymentRequired = billing?.student_access_mode === "paid" && !payment;
  const allowed = school.status === "active" && !subscriptionExpired && categoryAllowed && !paymentRequired;
  return { allowed, error: false, demoOnly: false, expired: subscriptionExpired, subscriptionExpired, planEnded, inRenewalGrace: Boolean(planEnded && !subscriptionExpired), graceEndsAt: graceEndsAt ? new Date(graceEndsAt).toISOString() : null, freeMode: subscriptionExpired, paymentRequired, pendingApproval: false, approvalRequired: Boolean(enrollment) };
}

/** School-paid/demo learners receive the personalized guidebook with their
 * institution plan, even when the school separately charges for assessment
 * access. Guide entitlement is therefore workspace/category scoped rather than
 * tied to a student's assessment-fee payment row. */
export async function getInstitutionGuideAccess(user: User) {
  if (!user.schoolId || user.role !== "student") return { allowed: false, error: false };

  const { data: enrollment, error: enrollmentError } = await supabase.from("school_student_enrollments").select("status").eq("school_id", user.schoolId).eq("student_user_id", user.id).maybeSingle();
  if (enrollmentError) return { allowed: false, error: true };
  if (enrollment?.status === "pending") return { allowed: false, error: false, pendingApproval: true };

  const { data: school, error } = await supabase.from("schools")
    .select("status,enabled_categories,demo_only,demo_expires_at,payment_status,subscription_ends_at")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (error || !school) return { allowed: false, error: true };

  const demoExpired = Boolean(school.demo_only
    && (!school.demo_expires_at || Date.parse(school.demo_expires_at) <= Date.now()));
  const planEnded = Boolean(!school.demo_only
    && ["paid", "pending", "complimentary"].includes(school.payment_status || "")
    && school.subscription_ends_at
    && Date.parse(school.subscription_ends_at) <= Date.now());
  const graceEndsAt = schoolPlanGraceEndsAt(school.subscription_ends_at);
  const subscriptionExpired = Boolean(planEnded && graceEndsAt !== null && graceEndsAt <= Date.now());
  // Guidebook access follows the active institution workspace entitlement.
  // Older school plans can have payment_status="legacy"; those accounts are
  // still active and must not be sent to student sign-in or a personal checkout.
  const workspaceActive = school.status === "active" && !demoExpired && !subscriptionExpired;
  const categoryAllowed = Array.isArray(school.enabled_categories)
    && school.enabled_categories.includes(user.classGrade);

  if (enrollment?.status === "approved") {
    const { count, error: assessmentError } = await supabase.from("assessments").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "completed");
    if (assessmentError) return { allowed: false, error: true };
    return { allowed: categoryAllowed && workspaceActive && (count || 0) > 0, error: false, categoryAllowed, pendingAssessment: (count || 0) === 0 };
  }
  return { allowed: categoryAllowed && workspaceActive, error: false, categoryAllowed };
}
