import crypto, { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";
import { encryptSchoolInviteToken } from "@/lib/school-invite-token";
import { hashSecret } from "@/lib/secret-hash";

const paymentMethods = new Set(["cash", "bank_transfer", "upi", "cheque", "other"]);

function receiptNumber(schoolName: string, schoolId: string, receiptId: string) {
  const name = schoolName.normalize("NFKD").replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase() || "SCHOOL";
  const schoolCode = crypto.createHash("sha256").update(schoolId).digest("hex").slice(0, 6).toUpperCase();
  return `${name}-${schoolCode}-TRAN-${receiptId.replace(/-/g, "").toUpperCase()}`;
}

export async function POST(request: NextRequest) {
  const principal = await getSessionUser();
  if (!principal || principal.role !== "school" || !principal.schoolId) return NextResponse.json({ error: "Only the school principal can issue offline student receipts." }, { status: 403 });
  const access = await getSchoolWorkspaceAccess(principal.schoolId);
  if (!access.allowed) return NextResponse.json({ error: "An active school plan is required to issue receipts." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const inviteId = String(body.inviteId || "").trim();
  const studentName = String(body.studentName || "").trim().slice(0, 100);
  const studentPhone = String(body.studentPhone || "").replace(/\D/g, "");
  const paymentMethod = String(body.paymentMethod || "cash");
  const paymentReference = String(body.paymentReference || "").trim().slice(0, 120);
  if (!inviteId || !studentName || studentPhone.length !== 10 || paymentReference.length < 3 || !paymentMethods.has(paymentMethod) || body.confirmed !== true) return NextResponse.json({ error: "Enter the student's name, 10-digit mobile number, payment receipt reference, select the payment type and confirm the offline payment." }, { status: 400 });

  const [{ data: school, error: schoolError }, { data: invite, error: inviteError }, { data: settings, error: settingsError }] = await Promise.all([
    supabase.from("schools").select("id,name,tenant_slug,demo_only,payment_status,subscription_ends_at").eq("id", principal.schoolId).maybeSingle(),
    supabase.from("school_invites").select("id,school_id,role,default_category,payment_method,expires_at,revoked_at").eq("id", inviteId).eq("school_id", principal.schoolId).maybeSingle(),
    supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise").eq("school_id", principal.schoolId).maybeSingle(),
  ]);
  if (schoolError || inviteError || settingsError) return NextResponse.json({ error: "Could not load the school receipt settings. Apply the latest invitation receipt migrations and retry." }, { status: 503 });
  const graceEnd = schoolPlanGraceEndsAt(school?.subscription_ends_at);
  if (!school || school.demo_only || !["paid", "complimentary"].includes(school.payment_status || "") || (school.subscription_ends_at && (!graceEnd || graceEnd <= Date.now()))) return NextResponse.json({ error: "Offline receipts require an active paid or complimentary school plan." }, { status: 403 });
  if (!invite || invite.role !== "student" || invite.payment_method !== "offline" || invite.revoked_at || new Date(invite.expires_at).getTime() <= Date.now()) return NextResponse.json({ error: "Choose an active offline student invitation." }, { status: 409 });
  if (!settings || settings.student_access_mode !== "paid" || !["offline", "both"].includes(settings.student_payment_method || "") || Number(settings.student_fee_paise) <= 0) return NextResponse.json({ error: "Enable a paid student fee and offline payments in School profile & payments." }, { status: 409 });

  const { data: availableCodes, error: codeQueryError } = await supabase.from("school_invite_activation_codes")
    .select("id,amount_paise")
    .eq("invite_id", invite.id).eq("school_id", principal.schoolId)
    .is("receipt_issued_at", null).is("redeemed_at", null).gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: true }).limit(1);
  if (codeQueryError) return NextResponse.json({ error: "Could not load offline invitation codes. Apply migration 202611270002_school_invite_receipts.sql and retry." }, { status: 503 });
  const codeRow = availableCodes?.[0];
  if (!codeRow) return NextResponse.json({ error: "No unused offline receipt codes remain for this invitation. Create a new offline student link." }, { status: 409 });

  const code = `SCH-${randomBytes(6).toString("hex").toUpperCase()}`;
  let encrypted: string;
  try { encrypted = encryptSchoolInviteToken(code); }
  catch { return NextResponse.json({ error: "Receipt code encryption is not configured." }, { status: 503 }); }
  const now = new Date().toISOString();
  const secret = hashSecret(code);
  const studentId = randomUUID();
  const { data: issueResult, error: issueError } = await supabase.rpc("create_school_offline_student_from_receipt", {
    p_school_id: principal.schoolId,
    p_invite_id: invite.id,
    p_code_id: codeRow.id,
    p_code_hash: crypto.createHash("sha256").update(code).digest("hex"),
    p_code_encrypted: encrypted,
    p_receipt_student_name: studentName,
    p_receipt_payment_method: paymentMethod,
    p_receipt_payment_reference: paymentReference,
    p_user: { id: studentId, name: studentName, phone: studentPhone, class_grade: invite.default_category, login_password_hash: secret.hash, login_password_salt: secret.salt },
  });
  if (issueError || !issueResult?.receipt_id) {
    const detail = String(issueError?.message || "").toLowerCase();
    if (detail.includes("phone_already_registered")) return NextResponse.json({ error: "This mobile number already has an account. Use another number or ask the school admin for help." }, { status: 409 });
    if (detail.includes("seats_full") || detail.includes("invite_full")) return NextResponse.json({ error: "This invitation has no remaining student seats. Create a new offline category link." }, { status: 409 });
    if (detail.includes("receipt_code_unavailable")) return NextResponse.json({ error: "That receipt code was just used. Refresh and try again." }, { status: 409 });
    console.error("Offline school student account creation failed:", { code: issueError?.code, message: issueError?.message });
    return NextResponse.json({ error: "Could not create the student account and receipt. Check the latest Supabase migration, then retry." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, code, amountPaise: codeRow.amount_paise, schoolName: school.name, studentName, studentPhone, category: invite.default_category, paymentMethod, paymentReference, receiptNumber: receiptNumber(school.name, school.id, issueResult.receipt_id), confirmedAt: issueResult.confirmed_at || now, loginUrl: `${request.nextUrl.origin}/school/member-login?school=${encodeURIComponent(String(school.tenant_slug || ""))}` });
}
