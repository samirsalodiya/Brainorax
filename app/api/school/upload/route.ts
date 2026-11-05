import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id } from "@/lib/db";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "school" && user.role !== "teacher") || !user.schoolId) {
    return NextResponse.json({ error: "School login required" }, { status: 401 });
  }
  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate a six-month plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  const body = await req.json();
  const rows = Array.isArray(body.rows) ? body.rows : [];
  const added = await withDb((db) => {
    const created = [];
    for (const row of rows) {
      const name = String(row.name || "").trim();
      const classGrade = String(row.classGrade || row.class || "").trim();
      const phone = String(row.phone || "").replace(/\D/g, "");
      if (!name || !phone) continue;
      const stu = {
        id: id(),
        schoolId: user.schoolId as string,
        name,
        classGrade: classGrade || "10",
        phone,
      };
      db.schoolStudents.push(stu);
      created.push(stu);
    }
    return created;
  });
  return NextResponse.json({ ok: true, count: added.length, students: added });
}
