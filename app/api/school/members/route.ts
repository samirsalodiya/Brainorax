import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !["school", "teacher", "admin"].includes(user.role)) return NextResponse.json({ error: "School staff login required" }, { status: 401 });
  if (user.role !== "admin" && !user.schoolId) return NextResponse.json({ error: "Institution is not linked to this account." }, { status: 400 });
  const schoolId = user.schoolId;
  if (!schoolId) return NextResponse.json({ error: "Admin must select an institution to view its members." }, { status: 400 });
  if (user.role !== "admin") {
    const access = await getSchoolWorkspaceAccess(schoolId);
    if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate a six-month plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  }
  const [{ data: members, error: membersError }, { data: roster, error: rosterError }] = await Promise.all([
    supabase.from("users").select("id,name,phone,class_grade,role,created_at").eq("school_id", schoolId).in("role", ["student", "teacher"]).order("created_at", { ascending: false }),
    supabase.from("school_students").select("user_id,top_career,mindset_score,aptitude_score").eq("school_id", schoolId),
  ]);
  const error = membersError || rosterError;
  if (error) return NextResponse.json({ error: "Could not load institution members." }, { status: 503 });
  const reports = new Map((roster || []).filter((row) => row.user_id).map((row) => [row.user_id, row]));
  const studentIds = (members || []).filter((member) => member.role === "student").map((member) => member.id);
  const completedByStudent = new Map<string, { top_career: string | null; completed_at: string | null }>();
  if (studentIds.length) {
    const { data: completedAssessments, error: assessmentsError } = await supabase.from("assessments")
      .select("user_id,report,completed_at,created_at")
      .in("user_id", studentIds)
      .eq("status", "completed")
      .order("created_at", { ascending: false });
    if (assessmentsError) return NextResponse.json({ error: "Could not load institution assessment progress." }, { status: 503 });
    for (const assessment of completedAssessments || []) {
      if (completedByStudent.has(assessment.user_id)) continue;
      const report = assessment.report && typeof assessment.report === "object" ? assessment.report as { topCareers?: Array<{ title?: string }> } : null;
      const savedRoster = reports.get(assessment.user_id);
      completedByStudent.set(assessment.user_id, {
        top_career: report?.topCareers?.find((career) => typeof career.title === "string")?.title || savedRoster?.top_career || null,
        completed_at: assessment.completed_at || assessment.created_at || null,
      });
    }
  }
  const { data: paidPayments, error: paymentsError } = await supabase.from("school_student_access_payments")
    .select("student_user_id,payment_source")
    .eq("school_id", schoolId)
    .eq("status", "paid");
  if (paymentsError) return NextResponse.json({ error: "Could not load institution payment totals." }, { status: 503 });
  const offlinePaidStudents = new Set((paidPayments || []).filter((payment) => payment.payment_source === "offline").map((payment) => payment.student_user_id));
  const onlinePaidStudents = new Set((paidPayments || []).filter((payment) => payment.payment_source === "razorpay").map((payment) => payment.student_user_id));
  const studentCount = studentIds.length;
  const summary = {
    studentCount,
    offlinePaidCount: offlinePaidStudents.size,
    onlinePaidCount: onlinePaidStudents.size,
    assessmentCompletedCount: completedByStudent.size,
    assessmentPendingCount: Math.max(0, studentCount - completedByStudent.size),
  };
  return NextResponse.json({ summary, members: (members || []).map((member) => ({
    id: member.id,
    name: member.name,
    phone: member.phone,
    category: member.class_grade,
    role: member.role,
    createdAt: member.created_at,
    assessment: completedByStudent.get(member.id) || (reports.has(member.id) ? reports.get(member.id) : null),
  })) });
}

export async function POST() {
  const staff = await getSessionUser();
  if (!staff || !["school", "teacher"].includes(staff.role)) return NextResponse.json({ error: "School staff login required" }, { status: 401 });
  return NextResponse.json({ error: "Direct account creation has been replaced by secure, password-setting invitation links. Use the Invitations section in your school dashboard." }, { status: 410 });
}
