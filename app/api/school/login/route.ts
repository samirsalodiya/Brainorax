import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { id } from "@/lib/db";
import { setSession } from "@/lib/session";
import { hashSecret, verifySecret } from "@/lib/secret-hash";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";
import crypto from "node:crypto";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const partnerInviteToken = String(body.partnerInviteToken || "").trim();
  if (!email || !password) return NextResponse.json({ error: "Enter your school email and password." }, { status: 400 });

  // The previous login path loaded and diffed every table in the database up
  // to three times. Fetch just the matching school and its principal account.
  const { data: row, error: schoolError } = await supabase.from("schools")
    .select("id,name,principal_name,phone,email,password,password_hash,password_salt,status,demo_only,demo_expires_at,payment_status,subscription_ends_at,partner_id")
    .ilike("email", email).limit(1).maybeSingle();
  if (schoolError) return NextResponse.json({ error: "Could not verify school credentials. Please try again." }, { status: 503 });

  const matchesPassword = Boolean(row && (
    row.password === password || verifySecret(password, row.password_hash, row.password_salt)
  ));
  const planEnded = Boolean(row && ["paid", "pending", "complimentary"].includes(row.payment_status || "")
    && row.subscription_ends_at && Date.parse(row.subscription_ends_at) <= Date.now());
  const canLogin = Boolean(row && matchesPassword && (
    row.demo_only || planEnded || (row.status || "active") === "active"
  ));
  if (!canLogin || !row) return NextResponse.json({ error: "Invalid school credentials" }, { status: 401 });

  if (partnerInviteToken) {
    const tokenHash = crypto.createHash("sha256").update(partnerInviteToken).digest("hex");
    const { data: invite, error: inviteError } = await supabase.from("partner_school_invites")
      .select("partner_id,revoked_at").eq("token_hash", tokenHash).maybeSingle();
    if (inviteError) return NextResponse.json({ error: "Could not verify this partner link. Please try again." }, { status: 503 });
    if (!invite || invite.revoked_at || !row.partner_id || row.partner_id !== invite.partner_id) {
      return NextResponse.json({ error: "These school credentials do not belong to the institution invited by this partner link." }, { status: 403 });
    }
  }

  if (row.password) {
    const migrated = hashSecret(password);
    const { error } = await supabase.from("schools").update({ password: "", password_hash: migrated.hash, password_salt: migrated.salt }).eq("id", row.id);
    if (error) return NextResponse.json({ error: "Could not secure the school password. Please retry." }, { status: 503 });
  }

  const { data: foundPrincipal, error: principalError } = await supabase.from("users").select("id")
    .eq("role", "school").eq("school_id", row.id).limit(1).maybeSingle();
  if (principalError) return NextResponse.json({ error: "Could not open the school account. Please try again." }, { status: 503 });
  let principal = foundPrincipal;
  if (!principal) {
    const { data: created, error } = await supabase.from("users").insert({
      id: id(), name: row.principal_name || row.name, phone: row.phone, class_grade: "-",
      email: row.email, role: "school", referral_code: "", wallet_balance: 0,
      referral_count: 0, pending_referrals: 0, school_id: row.id,
    }).select("id").single();
    if (error || !created) return NextResponse.json({ error: "Could not open the school account. Please try again." }, { status: 503 });
    principal = created;
  }

  await setSession(principal.id);
  const demoExpired = Boolean(row.demo_only && ((row.status || "active") !== "active" || !row.demo_expires_at || Date.parse(row.demo_expires_at) <= Date.now()));
  const graceEndsAt = schoolPlanGraceEndsAt(row.subscription_ends_at);
  const subscriptionExpired = Boolean(["paid", "pending", "complimentary"].includes(row.payment_status || "")
    && row.subscription_ends_at && graceEndsAt !== null && graceEndsAt <= Date.now());
  return NextResponse.json({
    ok: true,
    redirect: demoExpired || subscriptionExpired ? "/school/upgrade" : "/school/dashboard",
    school: { id: row.id, name: row.name, principalName: row.principal_name },
  });
}
