import { supabase } from "@/lib/supabase";
import type { User } from "@/lib/types";

export async function getSchoolWorkspaceAccess(schoolId: string) {
  const { data: school, error } = await supabase
    .from("schools")
    .select("status,demo_only,demo_expires_at,payment_status,subscription_ends_at")
    .eq("id", schoolId)
    .maybeSingle();
  if (error || !school) return { allowed: false, error: true, expired: false };

  const demoExpired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  const subscriptionExpired = Boolean(!school.demo_only && ["paid", "pending", "complimentary"].includes(school.payment_status) && school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now());
  const expired = demoExpired || subscriptionExpired;
  if (expired && school.status === "active") {
    // Cron expires workspaces on schedule; these conditional updates are a safe
    // fallback for projects where the scheduler has not run yet.
    if (demoExpired) {
      await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
    } else {
      await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).in("payment_status", ["paid", "pending", "complimentary"]).lte("subscription_ends_at", new Date().toISOString()).eq("status", "active");
    }
  }
  return { allowed: school.status === "active" && !expired, error: false, expired, demoExpired, subscriptionExpired };
}

export async function getInstitutionAssessmentAccess(user: User) {
  if (!user.schoolId || user.role !== "student") return { allowed: false, error: false, paymentRequired: false };
  const { data: school, error } = await supabase.from("schools").select("status,enabled_categories,demo_only,demo_expires_at,payment_status,subscription_ends_at").eq("id", user.schoolId).maybeSingle();
  if (error || !school) return { allowed: false, error: true, paymentRequired: false };
  const demoExpired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  const subscriptionExpired = Boolean(!school.demo_only && ["paid", "pending", "complimentary"].includes(school.payment_status) && school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now());
  const expired = demoExpired || subscriptionExpired;
  if (expired && school.status === "active") {
    if (demoExpired) {
      await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
    } else {
      await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).in("payment_status", ["paid", "pending", "complimentary"]).lte("subscription_ends_at", new Date().toISOString()).eq("status", "active");
    }
  }
  const enabledCategories = Array.isArray(school.enabled_categories) ? school.enabled_categories : [];
  const categoryAllowed = enabledCategories.includes(user.classGrade);
  if (school.demo_only) return { allowed: school.status === "active" && !demoExpired && categoryAllowed, error: false, demoOnly: true, expired, demoExpired, paymentRequired: false, categoryAllowed };
  const [{ data: billing, error: billingError }, initialPayment] = await Promise.all([
    supabase.from("school_billing_settings").select("student_access_mode").eq("school_id", user.schoolId).maybeSingle(),
    supabase.from("school_student_access_payments").select("id").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`).limit(1).maybeSingle(),
  ]);
  let payment = initialPayment.data;
  let paymentError = initialPayment.error;
  if (paymentError && /expires_at|42703|PGRST204/i.test(`${paymentError.code || ""} ${paymentError.message || ""}`)) {
    // Keep active schools working during rollout; the new expiry column becomes
    // authoritative as soon as the matching migration has been applied.
    const legacyPayment = await supabase.from("school_student_access_payments").select("id").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").limit(1).maybeSingle();
    payment = legacyPayment.data;
    paymentError = legacyPayment.error;
  }
  if (billingError || paymentError) return { allowed: false, error: true, demoOnly: false, expired: subscriptionExpired, subscriptionExpired, paymentRequired: false };
  const paymentRequired = billing?.student_access_mode === "paid" && !payment;
  return { allowed: school.status === "active" && !subscriptionExpired && categoryAllowed && !paymentRequired, error: false, demoOnly: false, expired: subscriptionExpired, subscriptionExpired, paymentRequired };
}
