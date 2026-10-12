import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (user.role !== "school" && user.role !== "admin")) {
    return NextResponse.json({ error: "School login required" }, { status: 401 });
  }
  if (user.role === "school" && !user.schoolId) {
    return NextResponse.json({ error: "School not linked" }, { status: 400 });
  }
  const data = await withDb((db) => {
    const schoolId = user.schoolId || db.schools[0]?.id;
    const school = db.schools.find((s) => s.id === schoolId);
    const students = db.schoolStudents.filter((s) => s.schoolId === schoolId);
    const byClass: Record<string, number> = {};
    const clusters: Record<string, number> = {};
    for (const s of students) {
      byClass[s.classGrade] = (byClass[s.classGrade] || 0) + 1;
      const c = s.topCareer || "Pending";
      clusters[c] = (clusters[c] || 0) + 1;
    }
    return { school, students, byClass, clusters };
  });
  return NextResponse.json(data);
}
