import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

type FeeEntry = { teacher_user_id: string; student_user_id: string; amount_paise: number; settlement_id: string | null; recorded_at: string };
type Settlement = { id: string; teacher_user_id: string; principal_user_id: string; amount_paise: number; paid_at: string };

async function authorizedStaff() {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) {
    return { response: NextResponse.json({ error: "School staff login required." }, { status: 401 }), user: null };
  }
  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return { response: NextResponse.json({ error: "This school workspace is inactive or expired." }, { status: access.error ? 503 : 403 }), user: null };
  return { response: null, user };
}

export async function GET() {
  const { response, user } = await authorizedStaff();
  if (response) return response;
  if (!user?.schoolId) return NextResponse.json({ error: "School workspace is not linked to this account." }, { status: 400 });
  const { data: teachers, error: teacherError } = await supabase.from("users").select("id,name").eq("school_id", user.schoolId).eq("role", "teacher").order("name");
  if (teacherError) return NextResponse.json({ error: "Could not load school teachers." }, { status: 503 });
  const visibleTeachers = user.role === "school" ? teachers || [] : (teachers || []).filter((teacher) => teacher.id === user.id);
  const ids = visibleTeachers.map((teacher) => teacher.id);
  if (!ids.length) return NextResponse.json({ teachers: [], settlements: [] });
  const [{ data: entries, error: entryError }, { data: settlements, error: settlementError }, { data: students, error: studentError }] = await Promise.all([
    supabase.from("school_teacher_fee_entries").select("teacher_user_id,student_user_id,amount_paise,settlement_id,recorded_at").eq("school_id", user.schoolId).in("teacher_user_id", ids),
    supabase.from("school_teacher_fee_settlements").select("id,teacher_user_id,principal_user_id,amount_paise,paid_at").eq("school_id", user.schoolId).in("teacher_user_id", ids).order("paid_at", { ascending: false }),
    supabase.from("users").select("id,name").eq("school_id", user.schoolId).eq("role", "school"),
  ]);
  if (entryError || settlementError || studentError) return NextResponse.json({ error: "Teacher fee settlement setup is incomplete. Apply migration 202612030001_school_teacher_assignments_and_fee_settlements.sql." }, { status: 503 });
  const rows = (entries || []) as FeeEntry[];
  const settlementRows = (settlements || []) as Settlement[];
  const principalName = new Map((students || []).map((row) => [row.id, row.name]));
  const balances = visibleTeachers.map((teacher) => {
    const ownEntries = rows.filter((entry) => entry.teacher_user_id === teacher.id);
    return {
      teacherId: teacher.id,
      teacherName: teacher.name,
      pendingAmountPaise: ownEntries.filter((entry) => !entry.settlement_id).reduce((sum, entry) => sum + Number(entry.amount_paise), 0),
      paidAmountPaise: ownEntries.filter((entry) => entry.settlement_id).reduce((sum, entry) => sum + Number(entry.amount_paise), 0),
      pendingStudents: ownEntries.filter((entry) => !entry.settlement_id).length,
      paidStudents: ownEntries.filter((entry) => Boolean(entry.settlement_id)).length,
    };
  });
  return NextResponse.json({
    teachers: balances,
    settlements: settlementRows.map((item) => ({ id: item.id, teacherId: item.teacher_user_id, principalName: principalName.get(item.principal_user_id) || "Principal", amountPaise: Number(item.amount_paise), paidAt: item.paid_at })),
  });
}

export async function POST(request: Request) {
  const { response, user } = await authorizedStaff();
  if (response) return response;
  if (!user?.schoolId) return NextResponse.json({ error: "School workspace is not linked to this account." }, { status: 400 });
  if (user.role !== "school") return NextResponse.json({ error: "Only the principal can mark a teacher payment as settled." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const teacherId = typeof body.teacherId === "string" ? body.teacherId : "";
  if (!teacherId) return NextResponse.json({ error: "Choose a teacher." }, { status: 400 });
  const { data, error } = await supabase.rpc("settle_school_teacher_fees", { p_school_id: user.schoolId, p_teacher_user_id: teacherId, p_principal_user_id: user.id });
  if (error) {
    const message = String(error.message || "").toLowerCase();
    if (message.includes("no_unsettled_fees")) return NextResponse.json({ error: "There are no unpaid recorded fees for this teacher." }, { status: 409 });
    if (["PGRST202", "42883", "42P01", "42703"].includes(error.code || "")) return NextResponse.json({ error: "Apply Supabase migration 202612030001_school_teacher_assignments_and_fee_settlements.sql before using fee settlement." }, { status: 503 });
    return NextResponse.json({ error: "Could not settle this teacher's recorded fees." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, settlement: data });
}
