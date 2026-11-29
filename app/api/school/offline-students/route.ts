import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { hashSecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { decryptSchoolInviteToken, encryptSchoolInviteToken } from "@/lib/school-invite-token";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);
const receiptNumber = (serial: number) => String(serial);

export async function GET(request: NextRequest) {
  const principal = await getSessionUser();
  if (!principal || principal.role !== "school" || !principal.schoolId) return NextResponse.json({ error: "Principal sign-in required." }, { status: 403 });
  const access = await getSchoolWorkspaceAccess(principal.schoolId);
  if (!access.allowed) return NextResponse.json({ error: "An active school plan is required." }, { status: 403 });

  const receiptId = request.nextUrl.searchParams.get("receiptId");
  if (receiptId) {
    const { data: receipt, error } = await supabase.from("school_student_offline_access_codes")
      .select("id,student_user_id,receipt_serial,amount_paise,payment_method,payment_reference,created_at,login_code_encrypted")
      .eq("id", receiptId).eq("school_id", principal.schoolId).maybeSingle();
    if (error) return NextResponse.json({ error: "Could not load this receipt. Apply migration 202611290002_school_offline_receipt_history.sql." }, { status: 503 });
    if (!receipt) return NextResponse.json({ error: "Receipt not found." }, { status: 404 });
    const { data: student } = await supabase.from("users").select("name,phone,class_grade")
      .eq("id", receipt.student_user_id).eq("school_id", principal.schoolId).eq("role", "student").maybeSingle();
    const { data: school } = await supabase.from("schools").select("name").eq("id", principal.schoolId).maybeSingle();
    const code = decryptSchoolInviteToken(receipt.login_code_encrypted);
    if (!student || !school || !code) return NextResponse.json({ error: "The saved login code cannot be recovered. Contact support." }, { status: 409 });
    return NextResponse.json({ code, schoolName: school.name, studentName: student.name, phone: student.phone,
      category: student.class_grade || "Student", paymentMethod: receipt.payment_method, paymentReference: receipt.payment_reference,
      amountPaise: receipt.amount_paise, receiptNumber: receiptNumber(receipt.receipt_serial), confirmedAt: receipt.created_at });
  }

  const { data: receipts, count: totalReceipts, error } = await supabase.from("school_student_offline_access_codes")
    .select("id,student_user_id,receipt_serial,login_code_encrypted,amount_paise,payment_method,payment_reference,created_at", { count: "exact" })
    .eq("school_id", principal.schoolId).not("receipt_serial", "is", null)
    .order("receipt_serial", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "Could not load saved receipts. Apply migration 202611290002_school_offline_receipt_history.sql." }, { status: 503 });
  const ids = [...new Set((receipts || []).map((item) => item.student_user_id))];
  const { data: students, error: studentsError } = ids.length
    ? await supabase.from("users").select("id,name,phone,class_grade").eq("school_id", principal.schoolId).eq("role", "student").in("id", ids)
    : { data: [], error: null };
  if (studentsError) return NextResponse.json({ error: "Could not load students for saved receipts." }, { status: 503 });
  const byId = new Map((students || []).map((student) => [student.id, student]));
  return NextResponse.json({ receipts: (receipts || []).flatMap((item) => {
    const student = byId.get(item.student_user_id);
    return student ? [{ id: item.id, receiptNumber: receiptNumber(item.receipt_serial), studentName: student.name,
      phone: student.phone, category: student.class_grade || "Student", amountPaise: item.amount_paise,
      paymentMethod: item.payment_method, paymentReference: item.payment_reference, confirmedAt: item.created_at,
      canDownload: Boolean(item.login_code_encrypted) }] : [];
  }) , totalReceipts: totalReceipts || 0 });
}

export async function POST(request: NextRequest) {
  const principal = await getSessionUser();
  if (!principal || principal.role !== "school" || !principal.schoolId) return NextResponse.json({ error: "Principal sign-in required." }, { status: 403 });
  const access = await getSchoolWorkspaceAccess(principal.schoolId);
  if (!access.allowed) return NextResponse.json({ error: "An active school plan is required." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const category = String(body.category || "");
  const paymentMethod = String(body.paymentMethod || "");
  const paymentReference = String(body.paymentReference || "").trim().slice(0, 120);
  if (!name || phone.length !== 10 || !categories.has(category) || !["cash", "bank_transfer", "upi", "cheque", "other"].includes(paymentMethod) || paymentReference.length < 3 || body.confirmed !== true) {
    return NextResponse.json({ error: "Enter the student name, 10-digit mobile number, class, offline payment details, and confirm payment received." }, { status: 400 });
  }
  const [{ data: school, error: schoolError }, { data: settings, error: settingsError }] = await Promise.all([
    supabase.from("schools").select("id,name,enabled_categories,seat_limit").eq("id", principal.schoolId).maybeSingle(),
    supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise").eq("school_id", principal.schoolId).maybeSingle(),
  ]);
  if (schoolError || settingsError) return NextResponse.json({ error: "Could not load school payment settings." }, { status: 503 });
  if (!school || !(school.enabled_categories || []).includes(category)) return NextResponse.json({ error: "This category is not enabled for the school." }, { status: 400 });
  if (!settings || settings.student_access_mode !== "paid" || settings.student_payment_method !== "offline" || settings.student_fee_paise < 1) return NextResponse.json({ error: "Set the student fee in School profile & payments first." }, { status: 409 });

  const code = `SCH-${randomBytes(6).toString("hex").toUpperCase()}`;
  const password = hashSecret(code);
  const userId = randomUUID();
  const createdAt = new Date().toISOString();
  const codeHash = createHash("sha256").update(code).digest("hex");
  let encryptedCode: string;
  try { encryptedCode = encryptSchoolInviteToken(code); }
  catch { return NextResponse.json({ error: "Secure receipt storage is not configured. Contact support." }, { status: 503 }); }
  const { data, error } = await supabase.rpc("create_school_offline_student", {
    p_school_id: principal.schoolId,
    p_created_by: principal.id,
    p_user: { id: userId, name, phone, role: "student", class_grade: category, school_id: principal.schoolId, login_password_hash: password.hash, login_password_salt: password.salt },
    p_code_hash: codeHash,
    p_code_encrypted: encryptedCode,
    p_payment_method: paymentMethod,
    p_payment_reference: paymentReference,
  });
  if (error || !data) {
    const detail = String(error?.message || "").toLowerCase();
    if (detail.includes("phone_already_registered") || error?.code === "23505") return NextResponse.json({ error: "This mobile number already has an account. Contact the principal to resolve the duplicate." }, { status: 409 });
    if (detail.includes("seats_full")) return NextResponse.json({ error: "No student seats remain in this school plan." }, { status: 409 });
    if (detail.includes("billing_not_configured")) return NextResponse.json({ error: "Set a paid student fee with offline payment in School profile & payments first." }, { status: 409 });
    console.error("School offline student creation failed:", { code: error?.code, message: error?.message });
    return NextResponse.json({ error: "Could not create the student account and receipt. Apply migration 202611290001_school_offline_student_accounts.sql in Supabase, then retry." }, { status: 503 });
  }
  return NextResponse.json({
    ok: true, code, schoolName: school.name, studentName: name, phone, category,
    paymentMethod, paymentReference, amountPaise: data.amount_paise,
    receiptId: data.receipt_id, receiptNumber: receiptNumber(data.receipt_serial),
    confirmedAt: data.created_at || createdAt, expiresAt: data.expires_at,
  }, { status: 201 });
}
