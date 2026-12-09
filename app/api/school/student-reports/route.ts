import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

export async function GET() {
  const staff = await getSessionUser();
  if (!staff || !["school", "teacher"].includes(staff.role) || !staff.schoolId) return NextResponse.json({ error: "Institution staff sign-in required." }, { status: 401 });
  const access = await getSchoolWorkspaceAccess(staff.schoolId);
  if (!access.allowed) return NextResponse.json({ error: access.expired ? "The school trial or plan has expired." : "This workspace is not active." }, { status: 403 });
  const [{ data: school }, { data: students, error: studentsError }] = await Promise.all([
    supabase.from("schools").select("demo_only").eq("id", staff.schoolId).maybeSingle(),
    supabase.from("users").select("id,name,class_grade").eq("school_id", staff.schoolId).eq("role", "student"),
  ]);
  if (studentsError) return NextResponse.json({ error: "Could not load student reports." }, { status: 503 });
  const studentIds = (students || []).map((student) => student.id);
  if (!studentIds.length) return NextResponse.json({ reports: [], trial: Boolean(school?.demo_only) });
  const { data: assessments, error: assessmentsError } = await supabase.from("assessments").select("id,user_id,track,status,report,created_at,completed_at").in("user_id", studentIds).neq("track", "parents").neq("track", "jobseeker").eq("status", "completed").order("completed_at", { ascending: false });
  if (assessmentsError) return NextResponse.json({ error: "Could not load student reports." }, { status: 503 });
  const roster = new Map((students || []).map((student) => [student.id, student]));
  const reports = (assessments || []).filter((item) => roster.has(item.user_id)).map((item) => ({
    id: item.id, studentId: item.user_id, studentName: roster.get(item.user_id)?.name || "Student",
    category: roster.get(item.user_id)?.class_grade || "", track: item.track, completedAt: item.completed_at || item.created_at,
    report: item.report,
  }));
  return NextResponse.json({ reports, trial: Boolean(school?.demo_only) });
}
