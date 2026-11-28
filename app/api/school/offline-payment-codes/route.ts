import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";

function makeReceiptNumber(schoolName: string, schoolId: string, paymentId: string) {
  const namePrefix = schoolName.normalize("NFKD").replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase() || "SCHOOL";
  const schoolCode = createHash("sha256").update(schoolId).digest("hex").slice(0, 6).toUpperCase();
  const paymentCode = paymentId.replace(/-/g, "").toUpperCase();
  return `${namePrefix}-${schoolCode}-TRAN-${paymentCode}`;
}

export async function POST(request: NextRequest) {
  const principal = await getSessionUser();
  if (!principal || principal.role !== "school" || !principal.schoolId) return NextResponse.json({ error: "Only the school principal can issue offline access codes." }, { status: 403 });
  const workspace = await getSchoolWorkspaceAccess(principal.schoolId);
  if (!workspace.allowed) return NextResponse.json({ error: "The active school plan is required." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const studentId = String(body.studentId || "").trim();
  const reference = String(body.paymentReference || "").trim().slice(0, 120);
  const method = String(body.paymentMethod || "");
  if (body.confirmed !== true || !studentId || reference.length < 3 || !["cash", "bank_transfer", "upi", "cheque", "other"].includes(method)) return NextResponse.json({ error: "Select the student, payment method, enter its receipt/reference, and confirm the payment was received." }, { status: 400 });
  const [{ data: school }, { data: student }, { data: settings }] = await Promise.all([
    supabase.from("schools").select("id,name,demo_only,payment_status,subscription_ends_at").eq("id", principal.schoolId).maybeSingle(),
    supabase.from("users").select("id").eq("id", studentId).eq("school_id", principal.schoolId).eq("role", "student").maybeSingle(),
    supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise").eq("school_id", principal.schoolId).maybeSingle(),
  ]);
  const graceEnd = schoolPlanGraceEndsAt(school?.subscription_ends_at);
  if (!school || school.demo_only || !["paid", "complimentary"].includes(school.payment_status) || (school.subscription_ends_at && (!graceEnd || graceEnd <= Date.now()))) return NextResponse.json({ error: "Offline student payments are available only with an active six-month school plan." }, { status: 403 });
  if (!student) return NextResponse.json({ error: "That student is not in this school workspace." }, { status: 404 });
  if (!settings || settings.student_access_mode !== "paid" || !["offline", "both"].includes(settings.student_payment_method)) return NextResponse.json({ error: "Enable offline payments in Student access settings first." }, { status: 409 });
  const { data: active, error: activeError } = await supabase.from("school_student_access_payments").select("id").eq("school_id", principal.schoolId).eq("student_user_id", studentId).eq("status", "paid").or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`).limit(1).maybeSingle();
  if (activeError) return NextResponse.json({ error: "Could not check the student's current access." }, { status: 503 });
  if (active) return NextResponse.json({ error: "This student already has active school access." }, { status: 409 });
  const code = `SCH-${randomBytes(6).toString("hex").toUpperCase()}`;
  const codeHash = createHash("sha256").update(code).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
  const { data: issued, error } = await supabase.from("school_student_offline_access_codes").insert({ school_id: principal.schoolId, student_user_id: studentId, code_hash: codeHash, amount_paise: settings.student_fee_paise, payment_method: method, payment_reference: reference, created_by: principal.id, code_expires_at: expiresAt }).select("id,created_at").single();
  if (error || !issued || !school) {
    if (error?.code === "23505") return NextResponse.json({ error: "This payment reference is already recorded for this student. Check the real UPI / UTR / receipt reference." }, { status: 409 });
    return NextResponse.json({ error: "Could not save this confirmed offline payment. Please retry." }, { status: 503 });
  }
  const receiptNumber = makeReceiptNumber(school.name, school.id, issued.id);
  return NextResponse.json({ code, expiresAt, amountPaise: settings.student_fee_paise, receiptId: issued.id, receiptNumber, confirmedAt: issued.created_at });
}

export async function GET(request: NextRequest) {
  const principal = await getSessionUser();
  if (!principal || principal.role !== "school" || !principal.schoolId) return NextResponse.json({ error: "Only the school principal can view offline payment receipts." }, { status: 403 });
  const schoolId = principal.schoolId;
  const workspace = await getSchoolWorkspaceAccess(schoolId);
  if (!workspace.allowed) return NextResponse.json({ error: "The active school plan is required." }, { status: 403 });
  const params = request.nextUrl.searchParams;
  const search = (params.get("search") || "").trim().replace(/[%_]/g, "").slice(0, 80);
  const pageSize = 50;
  const page = Math.max(0, Math.min(10000, Number.parseInt(params.get("page") || "0", 10) || 0));
  const [{ data: school, error: schoolError }, { count: totalReceipts, error: totalError }] = await Promise.all([
    supabase.from("schools").select("id,name,demo_only,payment_status,subscription_ends_at").eq("id", schoolId).maybeSingle(),
    supabase.from("school_student_offline_access_codes").select("id", { count: "exact", head: true }).eq("school_id", schoolId),
  ]);
  if (schoolError || totalError) return NextResponse.json({ error: "Could not load offline payment receipts. Check that the offline access migration is applied." }, { status: 503 });
  const graceEnd = schoolPlanGraceEndsAt(school?.subscription_ends_at);
  if (!school || school.demo_only || !["paid", "complimentary"].includes(school.payment_status || "") || (school.subscription_ends_at && (!graceEnd || graceEnd <= Date.now()))) return NextResponse.json({ error: "Receipts are available only for an active paid institution plan." }, { status: 403 });
  let matchingStudents: Array<{ id: string; name: string; class_grade: string | null }> | null = null;
  if (search) {
    const { data, error } = await supabase.from("users").select("id,name,class_grade").eq("school_id", schoolId).eq("role", "student").ilike("name", `%${search}%`).limit(500);
    if (error) return NextResponse.json({ error: "Could not search students for these receipts." }, { status: 503 });
    matchingStudents = data || [];
    if (!matchingStudents.length) return NextResponse.json({ schoolName: school.name, totalReceipts: totalReceipts || 0, matchCount: 0, page, pageSize, receipts: [] });
  }

  let codesQuery = supabase.from("school_student_offline_access_codes").select("id,student_user_id,amount_paise,payment_method,payment_reference,created_at", { count: "exact" }).eq("school_id", schoolId).order("created_at", { ascending: false }).range(page * pageSize, page * pageSize + pageSize - 1);
  if (matchingStudents) codesQuery = codesQuery.in("student_user_id", matchingStudents.map((student) => student.id));
  const { data: codes, count: matchCount, error: codesError } = await codesQuery;
  if (codesError) return NextResponse.json({ error: "Could not load offline payment receipts. Check that the offline access migration is applied." }, { status: 503 });
  const studentIds = [...new Set((codes || []).map((item) => item.student_user_id))];
  const { data: users, error: usersError } = matchingStudents
    ? { data: matchingStudents, error: null }
    : studentIds.length
      ? await supabase.from("users").select("id,name,class_grade").eq("school_id", schoolId).eq("role", "student").in("id", studentIds)
      : { data: [], error: null };
  if (usersError) return NextResponse.json({ error: "Could not load the students for these receipts." }, { status: 503 });
  const studentsById = new Map((users || []).map((student) => [student.id, student]));
  return NextResponse.json({
    schoolName: school.name,
    totalReceipts: totalReceipts || 0,
    matchCount: matchCount || 0,
    page,
    pageSize,
    receipts: (codes || []).flatMap((item) => {
      const student = studentsById.get(item.student_user_id);
      return student ? [{ id: item.id, receiptNumber: makeReceiptNumber(school.name, schoolId, item.id), studentName: student.name, category: student.class_grade || "Student", amountPaise: item.amount_paise, paymentMethod: item.payment_method, paymentReference: item.payment_reference, confirmedAt: item.created_at }] : [];
    }),
  });
}

export async function PUT(request: NextRequest) {
  const student = await getSessionUser();
  if (!student || student.role !== "student" || !student.schoolId) return NextResponse.json({ error: "School student sign-in required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const code = String(body.code || "").trim().toUpperCase();
  if (!/^SCH-[A-F0-9]{12}$/.test(code)) return NextResponse.json({ error: "Enter the offline activation code from your school." }, { status: 400 });
  const codeHash = createHash("sha256").update(code).digest("hex");
  const { data, error } = await supabase.rpc("redeem_school_student_offline_code", { p_school_id: student.schoolId, p_student_user_id: student.id, p_code_hash: codeHash });
  if (error?.message.includes("CODE_INVALID_OR_USED")) {
    const inviteCode = await supabase.rpc("redeem_school_invite_activation_code", { p_school_id: student.schoolId, p_student_user_id: student.id, p_code_hash: codeHash });
    if (inviteCode.error) return NextResponse.json({ error: inviteCode.error.message.includes("CODE_INVALID_OR_USED") ? "This code is invalid, expired, already used, or was issued to another student." : "Your school plan or student account could not be verified for this code." }, { status: 409 });
    return NextResponse.json({ ok: true, expiresAt: inviteCode.data });
  }
  if (error) return NextResponse.json({ error: "Your school plan or student account could not be verified for this code." }, { status: 409 });
  return NextResponse.json({ ok: true, expiresAt: data });
}
