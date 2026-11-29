import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { hashSecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);
const receiptNumber = (school: string, schoolId: string, id: string) => `${school.normalize("NFKD").replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase() || "SCHOOL"}-${createHash("sha256").update(schoolId).digest("hex").slice(0, 6).toUpperCase()}-TRAN-${id.replace(/-/g, "").toUpperCase()}`;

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
  const { data, error } = await supabase.rpc("create_school_offline_student", {
    p_school_id: principal.schoolId,
    p_created_by: principal.id,
    p_user: { id: userId, name, phone, role: "student", class_grade: category, school_id: principal.schoolId, login_password_hash: password.hash, login_password_salt: password.salt },
    p_code_hash: codeHash,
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
    receiptId: data.receipt_id, receiptNumber: receiptNumber(school.name, school.id, data.receipt_id),
    confirmedAt: data.created_at || createdAt, expiresAt: data.expires_at,
  }, { status: 201 });
}
