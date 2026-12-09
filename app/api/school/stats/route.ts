import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { withRouteTiming } from "@/lib/route-timing";

export const GET = withRouteTiming("school.stats", async () => {
  const user = await getSessionUser();
  if (!user || !["school", "teacher", "admin"].includes(user.role)) {
    return NextResponse.json({ error: "School login required" }, { status: 401 });
  }
  if ((user.role === "school" || user.role === "teacher") && !user.schoolId) {
    return NextResponse.json({ error: "School not linked" }, { status: 400 });
  }

  // Read only this institution's small roster and matching results. The old
  // withDb helper loaded every assessment and every other table on each visit.
  const schoolId = user.schoolId;
  const accessPromise = schoolId && user.role !== "admin" ? getSchoolWorkspaceAccess(schoolId) : null;
  const schoolQuery = schoolId
    ? supabase.from("schools").select("id,name,principal_name,institution_type,enabled_categories,seat_limit,status,demo_only,demo_expires_at,plan_code,plan_amount,payment_status,subscription_ends_at").eq("id", schoolId).maybeSingle()
    : supabase.from("schools").select("id,name,principal_name,institution_type,enabled_categories,seat_limit,status,demo_only,demo_expires_at,plan_code,plan_amount,payment_status,subscription_ends_at").limit(1).maybeSingle();
  const [{ data: school, error: schoolError }, { data: roster, error: rosterError }, access] = await Promise.all([
    schoolQuery,
    schoolId
      ? supabase.from("school_students").select("id,school_id,name,class_grade,phone,user_id,top_career,mindset_score,aptitude_score").eq("school_id", schoolId)
      : Promise.resolve({ data: [], error: null }),
    accessPromise,
  ]);

  if (schoolError || rosterError) return NextResponse.json({ error: "Could not load institution statistics." }, { status: 503 });
  if (!school) return NextResponse.json({ school: undefined, students: [], byClass: {}, clusters: {} });
  if (access && !access.allowed) {
    const message = access.error ? "Could not verify institution access."
      : access.demoExpired ? "The 2-day institution demo has expired. Activate a six-month plan to continue."
      : access.subscriptionExpired ? "The institution's six-month plan has expired. Renew the plan to continue."
      : access.expired ? "The institution's access period has ended. Activate a plan to continue."
      : "This institution workspace is deactivated.";
    return NextResponse.json({ error: message }, { status: access.error ? 503 : 403 });
  }

  const students = (roster || []).map((student) => ({
    id: student.id,
    schoolId: student.school_id,
    name: student.name,
    classGrade: student.class_grade,
    phone: student.phone || "",
    userId: student.user_id || undefined,
    topCareer: student.top_career || undefined,
    mindsetScore: student.mindset_score ?? undefined,
    aptitudeScore: student.aptitude_score ?? undefined,
  }));
  const studentIds = [...new Set(students.map((student) => student.userId).filter((id): id is string => Boolean(id)))];
  if (studentIds.length) {
    const { data: assessments, error } = await supabase.from("assessments")
      .select("user_id,track,report,completed_at,created_at")
      .neq("track", "parents")
      .neq("track", "jobseeker")
      .in("user_id", studentIds).eq("status", "completed").order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: "Could not load student assessment results." }, { status: 503 });
    const latestByStudent = new Map<string, (typeof assessments)[number]>();
    for (const assessment of assessments || []) if (!latestByStudent.has(assessment.user_id)) latestByStudent.set(assessment.user_id, assessment);
    for (const student of students) {
      const assessment = student.userId ? latestByStudent.get(student.userId) : undefined;
      if (!assessment) continue;
      const report = assessment.report && typeof assessment.report === "object" ? assessment.report as { topCareers?: Array<{ title?: string }>; mindsetScore?: number; aptitudeScore?: number } : null;
      student.topCareer = report?.topCareers?.[0]?.title || student.topCareer || "Assessment completed";
      student.mindsetScore = report?.mindsetScore ?? student.mindsetScore;
      student.aptitudeScore = report?.aptitudeScore ?? student.aptitudeScore;
    }
  }

  const byClass: Record<string, number> = {};
  const clusters: Record<string, number> = {};
  for (const student of students) {
    byClass[student.classGrade] = (byClass[student.classGrade] || 0) + 1;
    const cluster = student.topCareer || "Pending";
    clusters[cluster] = (clusters[cluster] || 0) + 1;
  }
  const safeSchool = {
    id: school.id,
    name: school.name,
    principalName: school.principal_name,
    institutionType: school.institution_type || "school",
    enabledCategories: school.enabled_categories || [],
    seatLimit: school.seat_limit ?? null,
    status: school.status || "active",
    demoOnly: Boolean(school.demo_only),
    demoExpiresAt: school.demo_expires_at || null,
    planCode: school.plan_code || null,
    planAmount: school.plan_amount ?? null,
    paymentStatus: school.payment_status || null,
    subscriptionEndsAt: school.subscription_ends_at || null,
  };
  return NextResponse.json({ school: safeSchool, students, byClass, clusters });
});
