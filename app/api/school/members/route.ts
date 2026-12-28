import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { withRouteTiming } from "@/lib/route-timing";

export const GET = withRouteTiming("school.members", async () => {
  const user = await getSessionUser();
  if (!user || !["school", "teacher", "admin"].includes(user.role)) return NextResponse.json({ error: "School staff login required" }, { status: 401 });
  if (user.role !== "admin" && !user.schoolId) return NextResponse.json({ error: "Institution is not linked to this account." }, { status: 400 });
  const schoolId = user.schoolId;
  if (!schoolId) return NextResponse.json({ error: "Admin must select an institution to view its members." }, { status: 400 });
  if (user.role !== "admin") {
    const access = await getSchoolWorkspaceAccess(schoolId);
    if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate a six-month plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  }
  const [{ data: allMembers, error: membersError }, { data: roster, error: rosterError }, { data: enrollments, error: enrollmentError }, { data: billing, error: billingError }] = await Promise.all([
    supabase.from("users").select("id,name,phone,class_grade,role,created_at").eq("school_id", schoolId).in("role", ["student", "teacher"]).order("created_at", { ascending: false }),
    supabase.from("school_students").select("user_id,top_career,mindset_score,aptitude_score").eq("school_id", schoolId),
    supabase.from("school_student_enrollments").select("student_user_id,status,approved_at,approved_by,assigned_teacher_id,class_section").eq("school_id", schoolId),
    supabase.from("school_billing_settings").select("student_fee_paise").eq("school_id", schoolId).maybeSingle(),
  ]);
  const error = membersError || rosterError || enrollmentError || billingError;
  if (error) return NextResponse.json({ error: "Could not load institution members." }, { status: 503 });
  const members = user.role === "teacher"
    ? (allMembers || []).filter((member) => member.role === "student" && (enrollments || []).some((enrollment) => enrollment.student_user_id === member.id && enrollment.assigned_teacher_id === user.id))
    : allMembers || [];
  const teacherNames = new Map((allMembers || []).filter((member) => member.role === "teacher").map((member) => [member.id, member.name]));
  const reports = new Map((roster || []).filter((row) => row.user_id).map((row) => [row.user_id, row]));
  const accessByStudent = new Map((enrollments || []).map((row) => [row.student_user_id, row]));
  const studentIds = (members || []).filter((member) => member.role === "student").map((member) => member.id);
  const completedByStudent = new Map<string, { top_career: string | null; completed_at: string | null }>();
  if (studentIds.length) {
    const { data: completedAssessments, error: assessmentsError } = await supabase.from("assessments")
      .select("user_id,report,completed_at,created_at")
      .in("user_id", studentIds)
      .neq("track", "parents")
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
  const visibleStudentIdSet = new Set(studentIds);
  const offlinePaidStudents = new Set((paidPayments || []).filter((payment) => payment.payment_source === "offline" && visibleStudentIdSet.has(payment.student_user_id)).map((payment) => payment.student_user_id));
  const onlinePaidStudents = new Set((paidPayments || []).filter((payment) => payment.payment_source === "razorpay" && visibleStudentIdSet.has(payment.student_user_id)).map((payment) => payment.student_user_id));
  const studentCount = studentIds.length;
  const pendingApprovalCount = (enrollments || []).filter((row) => row.status === "pending" && visibleStudentIdSet.has(row.student_user_id)).length;
  const approvedStudentCount = Math.max(0, studentCount - pendingApprovalCount);
  const studentFeePaise = Number(billing?.student_fee_paise || 0);
  const summary = {
    studentCount,
    approvedStudentCount,
    pendingApprovalCount,
    approvedStudentFeesPaise: approvedStudentCount * studentFeePaise,
    offlinePaidCount: offlinePaidStudents.size,
    onlinePaidCount: onlinePaidStudents.size,
    assessmentCompletedCount: completedByStudent.size,
    assessmentPendingCount: Math.max(0, studentCount - completedByStudent.size),
  };
  return NextResponse.json({ summary, studentFeePaise, members: (members || []).map((member) => ({
    id: member.id,
    name: member.name,
    phone: member.phone,
    category: member.class_grade,
    classSection: accessByStudent.get(member.id)?.class_section || null,
    assignedTeacherName: accessByStudent.get(member.id)?.assigned_teacher_id ? teacherNames.get(accessByStudent.get(member.id)?.assigned_teacher_id || "") || null : null,
    approvedByTeacherName: accessByStudent.get(member.id)?.approved_by ? teacherNames.get(accessByStudent.get(member.id)?.approved_by || "") || "School principal" : null,
    role: member.role,
    createdAt: member.created_at,
    assessment: completedByStudent.get(member.id) || (reports.has(member.id) ? reports.get(member.id) : null),
    approvalStatus: member.role === "student" ? accessByStudent.get(member.id)?.status || "approved" : null,
  })) });
});

export async function POST(request: Request) {
  const staff = await getSessionUser();
  if (!staff || !["school", "teacher"].includes(staff.role) || !staff.schoolId) return NextResponse.json({ error: "School staff login required" }, { status: 401 });
  const workspaceAccess = await getSchoolWorkspaceAccess(staff.schoolId);
  if (!workspaceAccess.allowed) return NextResponse.json({ error: workspaceAccess.error ? "Could not verify institution access." : "This institution workspace is inactive or expired." }, { status: workspaceAccess.error ? 503 : 403 });
  const body = await request.json().catch(() => ({}));
  if (body.action !== "allow" || typeof body.studentId !== "string") return NextResponse.json({ error: "Choose a pending student to allow." }, { status: 400 });
  const { data: student, error } = await supabase.from("users").select("id,role,school_id").eq("id", body.studentId).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not verify this student." }, { status: 503 });
  if (!student || student.role !== "student" || student.school_id !== staff.schoolId) return NextResponse.json({ error: "This student is not in your school roster." }, { status: 404 });
  const { data: enrollment, error: enrollmentError } = await supabase.from("school_student_enrollments")
    .select("status,assigned_teacher_id")
    .eq("school_id", staff.schoolId)
    .eq("student_user_id", student.id)
    .maybeSingle();
  if (enrollmentError) return NextResponse.json({ error: "Could not load this student's school approval." }, { status: 503 });
  if (!enrollment) return NextResponse.json({ error: "This student does not have a school enrollment to approve." }, { status: 404 });
  if (staff.role === "teacher" && enrollment.assigned_teacher_id !== staff.id) return NextResponse.json({ error: "This student is not assigned to your teacher account." }, { status: 403 });
  if (enrollment.status !== "approved") {
    const { data: updated, error: approvalError } = await supabase.from("school_student_enrollments")
      .update({ status: "approved", approved_by: staff.id, approved_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("school_id", staff.schoolId)
      .eq("student_user_id", student.id)
      .eq("status", "pending")
      .select("status")
      .maybeSingle();
    if (approvalError) return NextResponse.json({ error: "Could not activate this student's assessment access." }, { status: 503 });
    if (!updated) {
      const { data: latest, error: latestError } = await supabase.from("school_student_enrollments")
        .select("status")
        .eq("school_id", staff.schoolId)
        .eq("student_user_id", student.id)
        .maybeSingle();
      if (latestError) return NextResponse.json({ error: "Could not verify the student's approval status." }, { status: 503 });
      if (latest?.status !== "approved") return NextResponse.json({ error: "The student was not activated. Refresh the roster and try again." }, { status: 409 });
    }
  }
  return NextResponse.json({ ok: true, accessActive: true });
}
