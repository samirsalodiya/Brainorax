import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { withRouteTiming } from "@/lib/route-timing";

type FeeEntry = { teacher_user_id: string; student_user_id: string; amount_paise: number; settlement_id: string | null; recorded_at: string };
type Settlement = { id: string; teacher_user_id: string; principal_user_id: string; amount_paise: number; paid_at: string };
type ApprovedEnrollment = { student_user_id: string; approved_by: string | null };

async function authorizedStaff() {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) {
    return { response: NextResponse.json({ error: "School staff login required." }, { status: 401 }), user: null };
  }
  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return { response: NextResponse.json({ error: "This school workspace is inactive or expired." }, { status: access.error ? 503 : 403 }), user: null };
  return { response: null, user };
}

export const GET = withRouteTiming("school.teacher_fees", async () => {
  const { response, user } = await authorizedStaff();
  if (response) return response;
  if (!user?.schoolId) return NextResponse.json({ error: "School workspace is not linked to this account." }, { status: 400 });
  const [{ data: teachers, error: teacherError }, { data: billing, error: billingError }] = await Promise.all([
    supabase.from("users").select("id,name").eq("school_id", user.schoolId).eq("role", "teacher").order("name"),
    supabase.from("school_billing_settings").select("student_access_mode,student_fee_paise").eq("school_id", user.schoolId).maybeSingle(),
  ]);
  if (billingError) return NextResponse.json({ error: "Could not load school student fee settings." }, { status: 503 });
  if (teacherError) return NextResponse.json({ error: "Could not load school teachers." }, { status: 503 });
  const visibleTeachers = user.role === "school" ? teachers || [] : (teachers || []).filter((teacher) => teacher.id === user.id);
  const ids = visibleTeachers.map((teacher) => teacher.id);
  const base = { studentAccessMode: billing?.student_access_mode === "paid" ? "paid" : "free", studentFeePaise: Number(billing?.student_fee_paise || 0) };
  if (!ids.length) {
    if (user.role !== "school") return NextResponse.json({ ...base, directSchoolAmountPaise: 0, directSchoolStudents: 0, teachers: [], settlements: [] });
    const { data: directPayments, error } = await supabase.from("school_student_access_payments").select("amount_paise").eq("school_id", user.schoolId).eq("status", "paid").eq("payment_reference", "principal-collected");
    if (error) return NextResponse.json({ error: "Could not load principal-collected fees." }, { status: 503 });
    return NextResponse.json({ ...base, directSchoolAmountPaise: (directPayments || []).reduce((sum, row) => sum + Number(row.amount_paise), 0), directSchoolStudents: (directPayments || []).length, teachers: [], settlements: [] });
  }
  const [{ data: entries, error: entryError }, { data: settlements, error: settlementError }, { data: students, error: studentError }, { data: approvals, error: approvalError }, { data: directPayments, error: directPaymentError }] = await Promise.all([
    supabase.from("school_teacher_fee_entries").select("teacher_user_id,student_user_id,amount_paise,settlement_id,recorded_at").eq("school_id", user.schoolId).in("teacher_user_id", ids),
    supabase.from("school_teacher_fee_settlements").select("id,teacher_user_id,principal_user_id,amount_paise,paid_at").eq("school_id", user.schoolId).in("teacher_user_id", ids).order("paid_at", { ascending: false }),
    supabase.from("users").select("id,name").eq("school_id", user.schoolId).eq("role", "school"),
    supabase.from("school_student_enrollments").select("student_user_id,approved_by").eq("school_id", user.schoolId).eq("status", "approved").in("approved_by", ids),
    user.role === "school"
      ? supabase.from("school_student_access_payments").select("student_user_id,amount_paise").eq("school_id", user.schoolId).eq("status", "paid").eq("payment_reference", "principal-collected")
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (entryError || settlementError || studentError || approvalError || directPaymentError) return NextResponse.json({ error: "Teacher fee settlement setup is incomplete. Apply migration 202612280001_school_teacher_fee_remittance.sql." }, { status: 503 });
  const rows = (entries || []) as FeeEntry[];
  const settlementRows = (settlements || []) as Settlement[];
  const approvedRows = (approvals || []) as ApprovedEnrollment[];
  const directRows = directPayments || [];
  const principalName = new Map((students || []).map((row) => [row.id, row.name]));
  const balances = visibleTeachers.map((teacher) => {
    const ownEntries = rows.filter((entry) => entry.teacher_user_id === teacher.id);
    const ownApprovals = approvedRows.filter((row) => row.approved_by === teacher.id);
    const entryStudentIds = new Set(ownEntries.map((entry) => entry.student_user_id));
    const missingApprovalEntries = ownApprovals.filter((row) => !entryStudentIds.has(row.student_user_id)).length;
    const unsettledEntries = ownEntries.filter((entry) => !entry.settlement_id);
    const paidEntries = ownEntries.filter((entry) => Boolean(entry.settlement_id));
    return {
      teacherId: teacher.id,
      teacherName: teacher.name,
      approvedStudents: ownApprovals.length,
      pendingAmountPaise: unsettledEntries.reduce((sum, entry) => sum + Number(entry.amount_paise), 0) + missingApprovalEntries * base.studentFeePaise,
      paidAmountPaise: paidEntries.reduce((sum, entry) => sum + Number(entry.amount_paise), 0),
      pendingStudents: unsettledEntries.length + missingApprovalEntries,
      paidStudents: paidEntries.length,
    };
  });
  return NextResponse.json({
    ...base,
    directSchoolAmountPaise: user.role === "school" ? directRows.reduce((sum, row) => sum + Number(row.amount_paise), 0) : 0,
    directSchoolStudents: user.role === "school" ? directRows.length : 0,
    teachers: balances,
    settlements: settlementRows.map((item) => ({ id: item.id, teacherId: item.teacher_user_id, principalName: principalName.get(item.principal_user_id) || "Principal", amountPaise: Number(item.amount_paise), paidAt: item.paid_at })),
  });
});

export async function POST(request: Request) {
  const { response, user } = await authorizedStaff();
  if (response) return response;
  if (!user?.schoolId) return NextResponse.json({ error: "School workspace is not linked to this account." }, { status: 400 });
  if (user.role !== "school") return NextResponse.json({ error: "Only the principal can mark a teacher payment as settled." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const teacherId = typeof body.teacherId === "string" ? body.teacherId : "";
  if (!teacherId) return NextResponse.json({ error: "Choose a teacher." }, { status: 400 });
  const [{ data: approvals, error: approvalError }, { data: existingEntries, error: entriesError }, { data: billing, error: billingError }] = await Promise.all([
    supabase.from("school_student_enrollments").select("student_user_id").eq("school_id", user.schoolId).eq("approved_by", teacherId).eq("status", "approved"),
    supabase.from("school_teacher_fee_entries").select("student_user_id").eq("school_id", user.schoolId).eq("teacher_user_id", teacherId),
    supabase.from("school_billing_settings").select("student_access_mode,student_fee_paise").eq("school_id", user.schoolId).maybeSingle(),
  ]);
  if (approvalError || entriesError || billingError) return NextResponse.json({ error: "Could not verify this teacher's approved students and fee balance." }, { status: 503 });
  const feePaise = Number(billing?.student_fee_paise || 0);
  const recordedStudentIds = new Set((existingEntries || []).map((entry) => entry.student_user_id));
  const missingFeeRows = billing?.student_access_mode === "paid" && feePaise > 0
    ? (approvals || []).filter((approval) => !recordedStudentIds.has(approval.student_user_id)).map((approval) => ({ school_id: user.schoolId!, teacher_user_id: teacherId, student_user_id: approval.student_user_id, amount_paise: feePaise }))
    : [];
  if (missingFeeRows.length) {
    const { error: backfillError } = await supabase.from("school_teacher_fee_entries").upsert(missingFeeRows, { onConflict: "school_id,student_user_id", ignoreDuplicates: true });
    if (backfillError) return NextResponse.json({ error: "Could not reconcile approved students with this teacher's deposit balance." }, { status: 503 });
  }
  const { data, error } = await supabase.rpc("settle_school_teacher_fees", { p_school_id: user.schoolId, p_teacher_user_id: teacherId, p_principal_user_id: user.id });
  if (error) {
    const message = String(error.message || "").toLowerCase();
    if (message.includes("no_unsettled_fees")) return NextResponse.json({ error: "There are no unpaid recorded fees for this teacher." }, { status: 409 });
    if (["PGRST202", "42883", "42P01", "42703"].includes(error.code || "")) return NextResponse.json({ error: "Apply Supabase migration 202612280001_school_teacher_fee_remittance.sql before using teacher fee settlement." }, { status: 503 });
    return NextResponse.json({ error: "Could not settle this teacher's recorded fees." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, settlement: data });
}
