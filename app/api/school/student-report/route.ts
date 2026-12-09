import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";

export async function GET(request: NextRequest) {
  const staff = await getSessionUser();
  const studentId = request.nextUrl.searchParams.get("studentId") || "";
  if (!staff || !["school", "teacher"].includes(staff.role) || !staff.schoolId || !studentId) return NextResponse.json({ error: "Institution staff sign-in required." }, { status: 401 });
  const access = await getSchoolWorkspaceAccess(staff.schoolId);
  if (!access.allowed) return NextResponse.json({ error: "Your school trial or plan has ended." }, { status: 403 });
  const [{ data: student }, { data: school }] = await Promise.all([
    supabase.from("users").select("id,name,class_grade,school_id,role").eq("id", studentId).eq("school_id", staff.schoolId).eq("role", "student").maybeSingle(),
    supabase.from("schools").select("name,demo_only,status,payment_status,subscription_ends_at,logo_url").eq("id", staff.schoolId).maybeSingle(),
  ]);
  if (!student) return NextResponse.json({ error: "Student not found in this school." }, { status: 404 });
  const { data: assessment, error } = await supabase.from("assessments").select("id,track,status,report,created_at,completed_at").eq("user_id", student.id).neq("track", "parents").neq("track", "jobseeker").eq("status", "completed").order("completed_at", { ascending: false }).limit(1).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load the completed result." }, { status: 503 });
  if (!assessment?.report) return NextResponse.json({ error: "This student has not completed an assessment yet." }, { status: 404 });
  const graceEnd = schoolPlanGraceEndsAt(school?.subscription_ends_at);
  const paidBranding = Boolean(school && school.status === "active" && !school.demo_only
    && ["paid", "complimentary"].includes(school.payment_status || "")
    && (!school.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now())));
  return NextResponse.json({
    student: { id: student.id, name: student.name, classGrade: student.class_grade },
    schoolName: paidBranding ? school?.name || "School" : "Brainorax",
    assessment: { ...assessment, guideUnlocked: true, paymentId: "institution" },
    staffName: staff.name, staffRole: staff.role,
  });
}
