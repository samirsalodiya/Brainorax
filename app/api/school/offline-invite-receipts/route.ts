import crypto, { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";
import { encryptSchoolInviteToken } from "@/lib/school-invite-token";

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
  const paymentMethod = String(body.paymentMethod || "cash");
  const paymentReference = String(body.paymentReference || "").trim().slice(0, 120);
  if (!inviteId || !studentName || paymentReference.length < 3 || !paymentMethods.has(paymentMethod) || body.confirmed !== true) return NextResponse.json({ error: "Enter the student's name, payment receipt reference, select the payment type and confirm the offline payment." }, { status: 400 });

  const [{ data: school, error: schoolError }, { data: invite, error: inviteError }, { data: settings, error: settingsError }] = await Promise.all([
    supabase.from("schools").select("id,name,demo_only,payment_status,subscription_ends_at").eq("id", principal.schoolId).maybeSingle(),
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
  const { data: issued, error: issueError } = await supabase.from("school_invite_activation_codes")
    .update({ code_hash: crypto.createHash("sha256").update(code).digest("hex"), code_encrypted: encrypted, receipt_issued_at: now, receipt_student_name: studentName, receipt_payment_method: paymentMethod, receipt_payment_reference: paymentReference })
    .eq("id", codeRow.id).eq("invite_id", invite.id).is("receipt_issued_at", null).is("redeemed_at", null)
    .select("id").maybeSingle();
  if (issueError || !issued) return NextResponse.json({ error: "That code was just issued. Refresh and create the next student's receipt." }, { status: 409 });

  return NextResponse.json({ ok: true, code, amountPaise: codeRow.amount_paise, schoolName: school.name, studentName, category: invite.default_category, paymentMethod, paymentReference, receiptNumber: receiptNumber(school.name, school.id, issued.id), confirmedAt: now });
}
