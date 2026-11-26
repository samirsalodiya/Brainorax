import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { encryptSchoolInviteToken } from "@/lib/school-invite-token";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

async function getPortalSchool(request: Request) {
  const domainContext = await getSchoolCustomDomainContext(request);
  if (domainContext.error) return { response: NextResponse.json({ error: "Could not verify this school domain. Please retry." }, { status: 503 }), school: null };
  if (!domainContext.school) return { response: NextResponse.json({ error: "This registration page is available only on an active school domain." }, { status: 404 }), school: null };
  if (!domainContext.school.domain_verified) return { response: NextResponse.json({ error: "This school domain is not active yet." }, { status: 403 }), school: null };

  const { data: school, error } = await supabase.from("schools")
    .select("id,name,tenant_slug,custom_domain,domain_verified,enabled_categories,seat_limit,status,demo_only,payment_status,subscription_ends_at")
    .eq("id", domainContext.school.id)
    .maybeSingle();
  if (error) return { response: NextResponse.json({ error: "Could not load this school plan. Please retry." }, { status: 503 }), school: null };
  if (!school || school.custom_domain !== domainContext.customDomain || !school.domain_verified) {
    return { response: NextResponse.json({ error: "This school registration portal is not active." }, { status: 403 }), school: null };
  }
  if (school.demo_only || !["paid", "complimentary"].includes(school.payment_status || "")) {
    return { response: NextResponse.json({ error: "Student self-registration is available after the school activates a plan." }, { status: 403 }), school: null };
  }
  const access = await getSchoolWorkspaceAccess(school.id);
  if (access.error) return { response: NextResponse.json({ error: "Could not verify this school plan. Please retry." }, { status: 503 }), school: null };
  if (!access.allowed) return { response: NextResponse.json({ error: "This school plan is inactive. Contact the school administrator." }, { status: 403 }), school: null };

  const graceEnd = schoolPlanGraceEndsAt(school.subscription_ends_at);
  if (school.subscription_ends_at && (!graceEnd || graceEnd <= Date.now())) {
    return { response: NextResponse.json({ error: "This school plan has expired. Contact the school administrator." }, { status: 403 }), school: null };
  }
  return { response: null, school };
}

export async function GET(request: NextRequest) {
  const { response, school } = await getPortalSchool(request);
  if (response || !school) return response;
  const enabledCategories = (school.enabled_categories || []).filter((category: string) => categories.has(category));
  const [{ count: students, error: studentError }, { data: invites, error: inviteError }] = await Promise.all([
    supabase.from("users").select("id", { count: "exact", head: true }).eq("school_id", school.id).eq("role", "student"),
    supabase.from("school_invites").select("max_uses,used_count").eq("school_id", school.id).eq("role", "student").is("revoked_at", null).gt("expires_at", new Date().toISOString()),
  ]);
  if (studentError || inviteError) return NextResponse.json({ error: "Could not check the remaining student seats. Please retry." }, { status: 503 });
  const reserved = (invites || []).reduce((total, invite) => total + Math.max(0, Number(invite.max_uses) - Number(invite.used_count)), 0);
  const seatLimit = Number(school.seat_limit || 0);
  const remainingSeats = Math.max(0, seatLimit - (students || 0) - reserved);
  if (!enabledCategories.length) return NextResponse.json({ error: "This school plan has no active student categories." }, { status: 409 });
  return NextResponse.json({
    school: { name: school.name, tenantSlug: school.tenant_slug },
    categories: enabledCategories,
    seatLimit,
    remainingSeats,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const category = String(body.category || "").trim();
  if (!name || phone.length !== 10 || password.length < 8 || password.length > 128 || !categories.has(category) || body.dataUseConsent !== true) {
    return NextResponse.json({ error: "Enter your name, 10-digit mobile number, an enabled category and a password of at least 8 characters, then accept the data-use notice." }, { status: 400 });
  }

  const { response, school } = await getPortalSchool(request);
  if (response || !school) return response;
  if (!(school.enabled_categories || []).includes(category)) {
    return NextResponse.json({ error: "This category is not included in the school plan." }, { status: 400 });
  }

  const { data: existingPhone, error: phoneError } = await supabase.from("users").select("id").eq("phone", phone).neq("role", "school").maybeSingle();
  if (phoneError) return NextResponse.json({ error: "Could not check this mobile number. Please retry." }, { status: 503 });
  if (existingPhone) return NextResponse.json({ error: "This mobile number already has an account. Sign in or contact your school administrator." }, { status: 409 });

  const { data: principal, error: principalError } = await supabase.from("users").select("id").eq("school_id", school.id).eq("role", "school").limit(1).maybeSingle();
  if (principalError || !principal) return NextResponse.json({ error: "The school administrator account could not be verified. Contact your school." }, { status: 503 });

  const invitationToken = randomBytes(32).toString("base64url");
  const invitationHash = createHash("sha256").update(invitationToken).digest("hex");
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  let encryptedToken: string;
  try {
    encryptedToken = encryptSchoolInviteToken(invitationToken);
  } catch {
    return NextResponse.json({ error: "Student registration is not configured on the server." }, { status: 503 });
  }

  const { data: inviteId, error: createInviteError } = await supabase.rpc("create_school_paid_invite", {
    p_school_id: school.id,
    p_created_by: principal.id,
    p_role: "student",
    p_category: category,
    p_token_hash: invitationHash,
    p_token_encrypted: encryptedToken,
    p_max_uses: 1,
    p_expires_at: expiresAt,
  });
  if (createInviteError || !inviteId) {
    const message = String(createInviteError?.message || "").toLowerCase();
    if (message.includes("school_seats_full")) return NextResponse.json({ error: "All student seats in this school plan are full, including seats reserved by pending invitations." }, { status: 409 });
    if (message.includes("category_disabled")) return NextResponse.json({ error: "This category is not included in the school plan." }, { status: 400 });
    if (message.includes("not_active")) return NextResponse.json({ error: "This school plan is not active." }, { status: 403 });
    console.error("Custom-domain student invite reservation failed:", createInviteError?.code, createInviteError?.message);
    return NextResponse.json({ error: "Could not reserve a student seat. Please retry or contact the school." }, { status: 503 });
  }

  const secret = hashSecret(password);
  const createdAt = new Date().toISOString();
  const userId = randomUUID();
  const userRow = {
    id: userId,
    name,
    phone,
    whatsapp: phone,
    class_grade: category,
    email: null,
    marketing_consent: false,
    partner_sharing_consent: false,
    data_use_consent: true,
    data_use_consent_at: createdAt,
    data_use_consent_version: "school-enrollment-v1",
    school_name: school.name,
    role: "student",
    referral_code: null,
    referred_by_code: null,
    wallet_balance: 0,
    referral_count: 0,
    pending_referrals: 0,
    pin: null,
    pin_hash: null,
    pin_salt: null,
    login_password_hash: secret.hash,
    login_password_salt: secret.salt,
    school_id: school.id,
    created_at: createdAt,
  };
  const { error: enrollmentError } = await supabase.rpc("register_school_invite_member", {
    p_token_hash: invitationHash,
    p_requested_slug: school.tenant_slug || null,
    p_user: userRow,
  });
  if (enrollmentError) {
    await supabase.from("school_invites").update({ revoked_at: new Date().toISOString() }).eq("id", inviteId).eq("school_id", school.id).is("revoked_at", null);
    const message = String(enrollmentError.message || "").toLowerCase();
    if (message.includes("phone_already_registered")) return NextResponse.json({ error: "This mobile number already has an account. Sign in or contact your school administrator." }, { status: 409 });
    if (message.includes("school_seats_full") || message.includes("invite_expired_or_full")) return NextResponse.json({ error: "All student seats in this school plan are full." }, { status: 409 });
    if (message.includes("school_inactive")) return NextResponse.json({ error: "This school plan is no longer active." }, { status: 403 });
    console.error("Custom-domain student enrollment failed:", enrollmentError.code, enrollmentError.message);
    return NextResponse.json({ error: "Could not complete registration. No student account was created; please retry." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, message: "Registration complete. Sign in with your mobile number and password." }, { status: 201 });
}
