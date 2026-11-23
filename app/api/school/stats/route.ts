import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (user.role !== "school" && user.role !== "teacher" && user.role !== "admin")) {
    return NextResponse.json({ error: "School login required" }, { status: 401 });
  }
  if ((user.role === "school" || user.role === "teacher") && !user.schoolId) {
    return NextResponse.json({ error: "School not linked" }, { status: 400 });
  }
  if ((user.role === "school" || user.role === "teacher") && user.schoolId) {
    const access = await getSchoolWorkspaceAccess(user.schoolId);
    if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.demoExpired ? "The 2-day institution demo has expired. Activate a six-month plan to continue." : access.subscriptionExpired ? "The institution's six-month plan has expired. Renew the plan to continue." : access.expired ? "The institution's access period has ended. Activate a plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  }
  const data = await withDb((db) => {
    const schoolId = user.schoolId || db.schools[0]?.id;
    const school = db.schools.find((s) => s.id === schoolId);
    const completedByUser = new Map<string, (typeof db.assessments)[number]>();
    for (const assessment of db.assessments
      .filter((item) => item.status === "completed")
      .sort((a, b) => Date.parse(b.completedAt || b.createdAt) - Date.parse(a.completedAt || a.createdAt))) {
      if (!completedByUser.has(assessment.userId)) completedByUser.set(assessment.userId, assessment);
    }
    const students = db.schoolStudents.filter((s) => s.schoolId === schoolId).map((student) => {
      const assessment = student.userId ? completedByUser.get(student.userId) : undefined;
      const report = assessment?.report;
      return assessment ? {
        ...student,
        topCareer: report?.topCareers?.[0]?.title || "Assessment completed",
        mindsetScore: report?.mindsetScore ?? student.mindsetScore,
        aptitudeScore: report?.aptitudeScore ?? student.aptitudeScore,
      } : student;
    });
    const byClass: Record<string, number> = {};
    const clusters: Record<string, number> = {};
    for (const s of students) {
      byClass[s.classGrade] = (byClass[s.classGrade] || 0) + 1;
      const c = s.topCareer || "Pending";
      clusters[c] = (clusters[c] || 0) + 1;
    }
    const safeSchool = school ? {
      id: school.id,
      name: school.name,
      principalName: school.principalName,
      institutionType: school.institutionType || "school",
      enabledCategories: school.enabledCategories || [],
      seatLimit: school.seatLimit ?? null,
      status: school.status || "active",
      demoOnly: Boolean(school.demoOnly),
      demoExpiresAt: school.demoExpiresAt || null,
      planCode: school.planCode || null,
      planAmount: school.planAmount ?? null,
      paymentStatus: school.paymentStatus || null,
      subscriptionEndsAt: school.subscriptionEndsAt || null,
    } : undefined;
    return { school: safeSchool, students, byClass, clusters };
  });
  return NextResponse.json(data);
}
