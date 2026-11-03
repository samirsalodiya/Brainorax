import { supabase } from "@/lib/supabase";
import type { User } from "@/lib/types";

export async function getSchoolWorkspaceAccess(schoolId: string) {
  const { data: school, error } = await supabase
    .from("schools")
    .select("status,demo_only,demo_expires_at")
    .eq("id", schoolId)
    .maybeSingle();
  if (error || !school) return { allowed: false, error: true, expired: false };

  const expired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  if (expired && school.status === "active") {
    // Cron expires trials on schedule; this conditional update is a safe fallback
    // for projects where pg_cron has not been enabled yet.
    await supabase.from("schools").update({ status: "paused" }).eq("id", schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
  }
  return { allowed: school.status === "active" && !expired, error: false, expired };
}

export async function getInstitutionAssessmentAccess(user: User) {
  if (!user.schoolId || user.role !== "student") return { allowed: false, error: false };
  const { data: school, error } = await supabase.from("schools").select("status,enabled_categories,demo_only,demo_expires_at").eq("id", user.schoolId).maybeSingle();
  if (error || !school) return { allowed: false, error: true };
  const expired = Boolean(school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  if (expired && school.status === "active") {
    await supabase.from("schools").update({ status: "paused" }).eq("id", user.schoolId).eq("demo_only", true).lte("demo_expires_at", new Date().toISOString()).eq("status", "active");
  }
  if (school.demo_only) return { allowed: false, error: false, demoOnly: true, expired };
  const enabledCategories = Array.isArray(school.enabled_categories) ? school.enabled_categories : [];
  return { allowed: school.status === "active" && enabledCategories.includes(user.classGrade), error: false, demoOnly: false, expired: false };
}
