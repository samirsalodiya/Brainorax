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
  const subscriptionExpired = Boolean(!school.demo_only && ["paid", "pending"].includes(school.payment_status) && school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now());
  const expired = demoExpired || subscriptionExpired;
  if (expired && school.status === "active") {
    // Cron expires workspaces on schedule; these conditional updates are a safe
    // fallback for projects where the scheduler has not run yet.
    if (demoExpired) {
      await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
    } else {
      await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).in("payment_status", ["paid", "pending"]).lte("subscription_ends_at", new Date().toISOString()).eq("status", "active");
    }
  }
  return { allowed: school.status === "active" && !expired, error: false, expired, demoExpired, subscriptionExpired };
}

export async function getInstitutionAssessmentAccess(user: User) {
  if (!user.schoolId || user.role !== "student") return { allowed: false, error: false };
  const { data: school, error } = await supabase.from("schools").select("status,enabled_categories,demo_only,demo_expires_at,payment_status,subscription_ends_at").eq("id", user.schoolId).maybeSingle();
  if (error || !school) return { allowed: false, error: true };
  const demoExpired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  const subscriptionExpired = Boolean(!school.demo_only && ["paid", "pending"].includes(school.payment_status) && school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now());
  const expired = demoExpired || subscriptionExpired;
  if (expired && school.status === "active") {
    if (demoExpired) {
      await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
    } else {
      await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).in("payment_status", ["paid", "pending"]).lte("subscription_ends_at", new Date().toISOString()).eq("status", "active");
    }
  }
  if (school.demo_only) return { allowed: false, error: false, demoOnly: true, expired, demoExpired };
  const enabledCategories = Array.isArray(school.enabled_categories) ? school.enabled_categories : [];
  return { allowed: school.status === "active" && !subscriptionExpired && enabledCategories.includes(user.classGrade), error: false, demoOnly: false, expired: subscriptionExpired, subscriptionExpired };
}
