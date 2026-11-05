import { supabase } from "@/lib/supabase";

export async function recordSchoolAdminAction(input: {
  actorUserId?: string | null;
  actorEmail?: string | null;
  action: string;
  schoolId?: string | null;
  schoolName?: string | null;
  details?: Record<string, unknown>;
}) {
  const { error } = await supabase.from("school_admin_audit_logs").insert({
    actor_user_id: input.actorUserId || null,
    actor_email: input.actorEmail || null,
    action: input.action,
    school_id: input.schoolId || null,
    school_name: input.schoolName || null,
    details: input.details || {},
  });
  if (error) console.error("Could not record institution admin audit action:", error.message);
}
