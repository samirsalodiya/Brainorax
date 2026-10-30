import { supabase } from "@/lib/supabase";
import type { User } from "@/lib/types";

export async function getInstitutionAssessmentAccess(user: User) {
  if (!user.schoolId || user.role !== "student") return { allowed: false, error: false };
  const { data: school, error } = await supabase.from("schools").select("status,enabled_categories").eq("id", user.schoolId).maybeSingle();
  if (error || !school) return { allowed: false, error: true };
  const enabledCategories = Array.isArray(school.enabled_categories) ? school.enabled_categories : [];
  return { allowed: school.status === "active" && enabledCategories.includes(user.classGrade), error: false };
}
