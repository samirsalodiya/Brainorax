import crypto, { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);
const tokenHash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export async function GET(request: NextRequest) {
  const token = String(request.nextUrl.searchParams.get("token") || "").trim();
  const requestedSlug = String(request.nextUrl.searchParams.get("school") || "").trim().toLowerCase();
  if (!token || token.length > 100) return NextResponse.json({ error: "Invitation link is invalid." }, { status: 400 });
  const { data: invite, error } = await supabase.from("school_invites").select("id,school_id,role,default_category,max_uses,used_count,expires_at,revoked_at").eq("token_hash", tokenHash(token)).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not validate this invitation link." }, { status: 503 });
  if (!invite || invite.revoked_at || new Date(invite.expires_at).getTime() <= Date.now() || invite.used_count >= invite.max_uses) return NextResponse.json({ error: "This invitation link has expired or reached its registration limit." }, { status: 410 });
  const { data: school, error: schoolError } = await supabase.from("schools").select("name,tenant_slug,logo_url,status,enabled_categories,demo_only,demo_expires_at").eq("id", invite.school_id).maybeSingle();
  if (schoolError || !school || school.status !== "active" || (school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()))) return NextResponse.json({ error: "This institution workspace is not active." }, { status: 410 });
  if (requestedSlug && requestedSlug !== String(school.tenant_slug || "").toLowerCase()) return NextResponse.json({ error: "This school invitation link does not match the institution." }, { status: 404 });
  return NextResponse.json({ invite: { role: invite.role, category: invite.default_category }, school: { name: school.name, logoUrl: school.logo_url || null } });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.token || "").trim();
  const requestedSlug = String(body.schoolSlug || "").trim().toLowerCase();
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  if (!token || token.length > 100 || !name || phone.length !== 10 || password.length < 8 || password.length > 128) return NextResponse.json({ error: "Enter your name, 10-digit mobile number and a password of at least 8 characters." }, { status: 400 });
  const { data: invite, error: inviteError } = await supabase.from("school_invites").select("id,school_id,role,default_category,max_uses,used_count,expires_at,revoked_at").eq("token_hash", tokenHash(token)).maybeSingle();
  if (inviteError || !invite) return NextResponse.json({ error: "This invitation link is invalid." }, { status: 404 });
  if (invite.revoked_at || new Date(invite.expires_at).getTime() <= Date.now() || invite.used_count >= invite.max_uses) return NextResponse.json({ error: "This invitation link has expired or is full." }, { status: 410 });
  const { data: school, error: schoolError } = await supabase.from("schools").select("name,tenant_slug,enabled_categories,status,seat_limit,demo_only,demo_expires_at").eq("id", invite.school_id).maybeSingle();
  if (schoolError || !school || school.status !== "active" || (school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now())) || !categories.has(invite.default_category) || !(school.enabled_categories || []).includes(invite.default_category)) return NextResponse.json({ error: "This institution invitation is no longer available." }, { status: 410 });
  if (requestedSlug && requestedSlug !== String(school.tenant_slug || "").toLowerCase()) return NextResponse.json({ error: "This school invitation link does not match the institution." }, { status: 404 });
  const role = invite.role as "teacher" | "student";
  if (role === "student" && body.dataUseConsent !== true) return NextResponse.json({ error: "Please confirm the student data-use notice before joining." }, { status: 400 });
  const { data: existingPhone, error: phoneError } = await supabase.from("users").select("id").eq("phone", phone).maybeSingle();
  if (phoneError) return NextResponse.json({ error: "Could not check this mobile number. Please retry." }, { status: 503 });
  if (existingPhone) return NextResponse.json({ error: "This mobile number already has a Brainorax account. Sign in or ask the institution administrator for help." }, { status: 409 });

  const { data: reserved, error: reserveError } = await supabase.rpc("reserve_school_invite", { p_invite_id: invite.id, p_expected_used: invite.used_count });
  if (reserveError || reserved !== true) return NextResponse.json({ error: "This invitation was just used, the demo is full, or the workspace has expired. Ask the institution administrator for help." }, { status: 409 });

  const userId = randomUUID();
  const secret = hashSecret(password);
  const createdAt = new Date().toISOString();
  const userRow = {
    id: userId, name, phone, whatsapp: phone, class_grade: invite.default_category, email: null,
    marketing_consent: false, partner_sharing_consent: false, data_use_consent: role === "student",
    data_use_consent_at: role === "student" ? createdAt : null, data_use_consent_version: role === "student" ? "school-enrollment-v1" : null,
    // Institution members do not receive a personal referral code. Store NULL
    // (rather than a repeated empty string) to remain compatible with legacy
    // full-column UNIQUE constraints on users.referral_code.
    school_name: school.name, role, referral_code: null, referred_by_code: null,
    wallet_balance: 0, referral_count: 0, pending_referrals: 0, pin: null, pin_hash: null, pin_salt: null,
    login_password_hash: secret.hash, login_password_salt: secret.salt, school_id: invite.school_id, created_at: createdAt,
  };
  const { error: insertError } = await supabase.from("users").insert(userRow);
  if (insertError) {
    await supabase.from("school_invites").update({ used_count: invite.used_count }).eq("id", invite.id).eq("used_count", invite.used_count + 1);
    const constraint = `${insertError.message} ${insertError.details || ""} ${insertError.hint || ""}`.toLowerCase();
    if (insertError.code === "23505" && (constraint.includes("phone") || constraint.includes("users_phone"))) {
      return NextResponse.json({ error: "This mobile number is already linked to a Brainorax account. Try signing in with that number, or contact the institution administrator if you think this is a mistake." }, { status: 409 });
    }
    console.error("School invite user insert failed:", { code: insertError.code, message: insertError.message, details: insertError.details, hint: insertError.hint });
    const schemaError = insertError.code === "PGRST204" || insertError.code === "42703" || insertError.code === "42P01";
    const baseMessage = schemaError
      ? "School account setup is incomplete in Supabase. Ask the administrator to apply the latest school enrollment migration, then reopen this invite."
      : "Could not create your account because the database rejected an account field. Share this reference code with the school administrator so they can identify the exact constraint.";
    const code = insertError.code || "SCHOOL_ACCOUNT_INSERT_FAILED";
    return NextResponse.json({ error: `${baseMessage} Reference: ${code}.`, code }, { status: 503 });
  }
  if (role === "student") {
    const { error: rosterError } = await supabase.from("school_students").insert({ id: randomUUID(), school_id: invite.school_id, name, class_grade: invite.default_category, phone, user_id: userId });
    if (rosterError) {
      await supabase.from("users").delete().eq("id", userId);
      await supabase.from("school_invites").update({ used_count: invite.used_count }).eq("id", invite.id).eq("used_count", invite.used_count + 1);
      console.error("School student roster insert failed:", rosterError.message);
      return NextResponse.json({ error: "Your account could not be linked to the school roster. Please ask the administrator to retry." }, { status: 503 });
    }
  }
  await setSession(userId);
  return NextResponse.json({ ok: true, role, redirect: role === "student" ? (school.demo_only ? "/school/demo-preview" : "/assessment") : "/school/dashboard" }, { status: 201 });
}
