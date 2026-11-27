import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";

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
    supabase.from("schools").select("demo_only,payment_status,subscription_ends_at").eq("id", principal.schoolId).maybeSingle(),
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
  const { data: issued, error } = await supabase.rpc("issue_school_student_offline_access_code", {
    p_school_id: principal.schoolId,
    p_student_user_id: studentId,
    p_code_hash: codeHash,
    p_amount_paise: settings.student_fee_paise,
    p_payment_method: method,
    p_payment_reference: reference,
    p_created_by: principal.id,
    p_code_expires_at: expiresAt,
  }).single();
  if (error) {
    const detail = String(error.message || "").toLowerCase();
    if (detail.includes("payment_reference_already_used") || (error.code === "23505" && detail.includes("payment_reference"))) return NextResponse.json({ error: "This payment reference is already recorded for this student. Check the UPI transaction or receipt number." }, { status: 409 });
    if (detail.includes("student_access_already_active")) return NextResponse.json({ error: "This student already has active school access." }, { status: 409 });
    if (detail.includes("student_mismatch")) return NextResponse.json({ error: "That student is not in this school workspace." }, { status: 404 });
    const schemaError = ["PGRST202", "PGRST203", "42883", "42P01", "42703"].includes(error.code || "");
    return NextResponse.json({ error: schemaError ? "Apply migration 202611270001_school_student_receipt_numbers.sql in Supabase, then retry." : "Could not save this confirmed offline payment. Check the reference and retry." }, { status: schemaError ? 503 : 409 });
  }
  const receipt = Array.isArray(issued) ? issued[0] : issued;
  if (!receipt?.receipt_id || !receipt?.receipt_number) return NextResponse.json({ error: "Could not create a receipt number. Please retry." }, { status: 503 });
  return NextResponse.json({ code, expiresAt, amountPaise: settings.student_fee_paise, receiptNumber: receipt.receipt_number });
}

export async function GET() {
  const principal = await getSessionUser();
  if (!principal || principal.role !== "school" || !principal.schoolId) return NextResponse.json({ error: "Only the school principal can view offline payment receipts." }, { status: 403 });
  const workspace = await getSchoolWorkspaceAccess(principal.schoolId);
  if (!workspace.allowed) return NextResponse.json({ error: "The active school plan is required." }, { status: 403 });
  const [{ data: school, error: schoolError }, { data: codes, error: codesError }] = await Promise.all([
    supabase.from("schools").select("name,demo_only,payment_status,subscription_ends_at").eq("id", principal.schoolId).maybeSingle(),
    supabase.from("school_student_offline_access_codes").select("id,receipt_number,student_user_id,amount_paise,payment_method,payment_reference,created_at").eq("school_id", principal.schoolId).order("created_at", { ascending: false }).limit(100),
  ]);
  if (schoolError || codesError) return NextResponse.json({ error: "Could not load offline payment receipts. Check that the offline access migration is applied." }, { status: 503 });
  const graceEnd = schoolPlanGraceEndsAt(school?.subscription_ends_at);
  if (!school || school.demo_only || !["paid", "complimentary"].includes(school.payment_status || "") || (school.subscription_ends_at && (!graceEnd || graceEnd <= Date.now()))) return NextResponse.json({ error: "Receipts are available only for an active paid institution plan." }, { status: 403 });
  const studentIds = [...new Set((codes || []).map((item) => item.student_user_id))];
  const { data: users, error: usersError } = studentIds.length
    ? await supabase.from("users").select("id,name,class_grade").eq("school_id", principal.schoolId).eq("role", "student").in("id", studentIds)
    : { data: [], error: null };
  if (usersError) return NextResponse.json({ error: "Could not load the students for these receipts." }, { status: 503 });
  const studentsById = new Map((users || []).map((student) => [student.id, student]));
  return NextResponse.json({
    schoolName: school.name,
    receipts: (codes || []).flatMap((item) => {
      const student = studentsById.get(item.student_user_id);
      return student ? [{ id: item.id, receiptNumber: item.receipt_number, studentName: student.name, category: student.class_grade || "Student", amountPaise: item.amount_paise, paymentMethod: item.payment_method, paymentReference: item.payment_reference, confirmedAt: item.created_at }] : [];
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
  if (error) return NextResponse.json({ error: error.message.includes("CODE_INVALID_OR_USED") ? "This code is invalid, expired, or already used." : "Your school plan or student account could not be verified for this code." }, { status: 409 });
  return NextResponse.json({ ok: true, expiresAt: data });
}
