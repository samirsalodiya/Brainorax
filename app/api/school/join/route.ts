import crypto, { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";
import { withRouteTiming } from "@/lib/route-timing";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);
const tokenHash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export const GET = withRouteTiming("school.join.validate", async (request: NextRequest, timer) => {
  const domainContext = await timer.measure("custom_domain", () => getSchoolCustomDomainContext(request));
  if (domainContext.error) return NextResponse.json({ error: "Could not verify this school domain. Please retry." }, { status: 503 });
  if (domainContext.school && !domainContext.school.domain_verified) {
    return NextResponse.json({ error: "This school portal is not active yet." }, { status: 403 });
  }

  const token = String(request.nextUrl.searchParams.get("token") || "").trim();
  const requestedSlug = String(request.nextUrl.searchParams.get("school") || "").trim().toLowerCase();
  if (!token || token.length > 100) return NextResponse.json({ error: "Invitation link is invalid." }, { status: 400 });
  const { data: invite, error } = await timer.measure("invite_lookup", () => supabase.from("school_invites").select("id,school_id,role,default_category,payment_method,approval_required,school_wide,assigned_sections,max_uses,used_count,expires_at,revoked_at").eq("token_hash", tokenHash(token)).maybeSingle());
  if (error) return NextResponse.json({ error: "Could not validate this invitation link." }, { status: 503 });
  if (!invite || invite.revoked_at || new Date(invite.expires_at).getTime() <= Date.now() || invite.used_count >= invite.max_uses) return NextResponse.json({ error: "This invitation link has expired or reached its registration limit." }, { status: 410 });
  if (invite.role === "student" && invite.payment_method !== "offline" && invite.payment_method !== "free") return NextResponse.json({ error: "Student links currently support offline school payment only." }, { status: 410 });
  const { data: school, error: schoolError } = await timer.measure("school_lookup", () => supabase.from("schools")
    .select("id,name,tenant_slug,status,enabled_categories,demo_only,demo_expires_at,payment_status,subscription_ends_at")
    .eq("id", invite.school_id).maybeSingle());
  if (schoolError) return NextResponse.json({ error: "Could not verify this institution workspace. Please retry shortly." }, { status: 503 });
  if (domainContext.school && school?.id !== domainContext.school.id) {
    return NextResponse.json({ error: "This invitation is not for this school portal." }, { status: 404 });
  }
  if (!school || school.status !== "active" || (school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()))) return NextResponse.json({ error: "This institution workspace is not active." }, { status: 410 });
  if (requestedSlug && requestedSlug !== String(school.tenant_slug || "").toLowerCase()) return NextResponse.json({ error: "This school invitation link does not match the institution." }, { status: 404 });
  const categoriesForInvite: string[] = invite.school_wide ? school.enabled_categories || [] : [invite.default_category];
  let sectionsByCategory: Record<string, string[]> = {};
  if (invite.role === "student") {
    const { data: assignments, error: assignmentError } = await timer.measure("teacher_sections_lookup", () => supabase
      .from("school_teacher_assignments")
      .select("category,class_sections")
      .eq("school_id", invite.school_id)
      .in("category", categoriesForInvite));
    if (assignmentError) return NextResponse.json({ error: "Could not load this school's assigned class sections. Please retry or contact the school." }, { status: 503 });
    sectionsByCategory = Object.fromEntries(categoriesForInvite.map((item) => [item, []]));
    for (const assignment of assignments || []) {
      const current = sectionsByCategory[assignment.category] || [];
      const seen = new Set(current.map((section) => section.toLocaleLowerCase()));
      for (const rawSection of assignment.class_sections || []) {
        const section = String(rawSection).trim();
        if (!section || seen.has(section.toLocaleLowerCase())) continue;
        seen.add(section.toLocaleLowerCase());
        current.push(section);
      }
      sectionsByCategory[assignment.category] = current;
    }
  }
  // Branding is optional and may not exist on older school schemas. Keep it
  // independent from the required workspace lookup so a missing logo column
  // never makes a valid student/teacher invitation appear inactive.
  const { data: branding } = await timer.measure("branding_lookup", () => supabase.from("schools").select("logo_url").eq("id", invite.school_id).maybeSingle());
  const graceEnd = schoolPlanGraceEndsAt(school.subscription_ends_at);
  const paidBranding = school.status === "active" && !school.demo_only
    && ["paid", "complimentary"].includes(school.payment_status || "")
    && (!school.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now()));
  return NextResponse.json({
    invite: { role: invite.role, category: invite.school_wide ? null : invite.default_category, categories: categoriesForInvite, sectionsByCategory, schoolWide: Boolean(invite.school_wide), assignedSections: invite.assigned_sections || [], paymentMethod: invite.payment_method || "free", approvalRequired: Boolean(invite.approval_required) },
    school: {
      name: paidBranding ? school.name : "Brainorax",
      logoUrl: paidBranding ? branding?.logo_url || null : "/brainorax-network-icon.webp",
    },
  });
});

export const POST = withRouteTiming("school.join.register", async (request: NextRequest, timer) => {
  const domainContext = await timer.measure("custom_domain", () => getSchoolCustomDomainContext(request));
  if (domainContext.error) return NextResponse.json({ error: "Could not verify this school domain. Please retry." }, { status: 503 });
  if (domainContext.school && !domainContext.school.domain_verified) {
    return NextResponse.json({ error: "This school portal is not active yet." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const token = String(body.token || "").trim();
  const requestedSlug = String(body.schoolSlug || "").trim().toLowerCase();
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const activationCode = String(body.activationCode || "").trim().toUpperCase();
  const requestedCategory = String(body.category || "");
  const classSection = String(body.classSection || "").trim().slice(0, 40);
  if (!token || token.length > 100 || !name || phone.length !== 10) return NextResponse.json({ error: "Enter your name and a valid 10-digit mobile number." }, { status: 400 });
  const { data: invite, error: inviteError } = await timer.measure("invite_lookup", () => supabase.from("school_invites").select("id,school_id,role,default_category,payment_method,approval_required,school_wide,assigned_sections,max_uses,used_count,expires_at,revoked_at").eq("token_hash", tokenHash(token)).maybeSingle());
  if (inviteError || !invite) return NextResponse.json({ error: "This invitation link is invalid." }, { status: 404 });
  if (invite.revoked_at || new Date(invite.expires_at).getTime() <= Date.now() || invite.used_count >= invite.max_uses) return NextResponse.json({ error: "This invitation link has expired or is full." }, { status: 410 });
  if (invite.role === "student" && invite.payment_method !== "offline" && invite.payment_method !== "free") return NextResponse.json({ error: "Student links currently support offline school payment only." }, { status: 410 });
  const { data: school, error: schoolError } = await timer.measure("school_lookup", () => supabase.from("schools").select("id,name,tenant_slug,enabled_categories,status,seat_limit,demo_only,demo_expires_at").eq("id", invite.school_id).maybeSingle());
  const category = invite.role === "student" && invite.school_wide ? requestedCategory : invite.default_category;
  if (schoolError || !school || school.status !== "active" || (school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now())) || !categories.has(category) || !(school.enabled_categories || []).includes(category)) return NextResponse.json({ error: "Choose an enabled category for this school invitation." }, { status: 410 });
  if (domainContext.school && school.id !== domainContext.school.id) {
    return NextResponse.json({ error: "This invitation is not for this school portal." }, { status: 404 });
  }
  if (requestedSlug && requestedSlug !== String(school.tenant_slug || "").toLowerCase()) return NextResponse.json({ error: "This school invitation link does not match the institution." }, { status: 404 });
  const role = invite.role as "teacher" | "student";
  if (role === "student" && (!classSection || !/^[\p{L}\p{N} -]{1,40}$/u.test(classSection))) return NextResponse.json({ error: "Enter your class or section, for example 9A or 11B." }, { status: 400 });
  if (role === "student" && invite.approval_required) {
    const { data: assignments, error: assignmentError } = await timer.measure("teacher_sections_validate", () => supabase
      .from("school_teacher_assignments")
      .select("class_sections")
      .eq("school_id", invite.school_id)
      .eq("category", category));
    if (assignmentError) return NextResponse.json({ error: "Could not verify the school's class sections. Please retry." }, { status: 503 });
    const allowedSections = (assignments || []).flatMap((assignment) => (assignment.class_sections || []) as string[]);
    if (!allowedSections.some((section) => section.trim().toLocaleLowerCase() === classSection.toLocaleLowerCase())) {
      return NextResponse.json({ error: "Choose a class or section assigned by your school for this category." }, { status: 400 });
    }
    if (body.dataUseConsent !== true) return NextResponse.json({ error: "Please confirm the student data-use notice before joining." }, { status: 400 });
    const { data: existingPhone, error: phoneError } = await timer.measure("phone_lookup", () => supabase.from("users").select("id").eq("phone", phone).maybeSingle());
    if (phoneError) return NextResponse.json({ error: "Could not check this mobile number. Please retry." }, { status: 503 });
    if (existingPhone) return NextResponse.json({ error: "This mobile number already has a Brainorax account. Contact your teacher for account recovery." }, { status: 409 });
    const userId = randomUUID();
    if (!/^\d{6}$/.test(password)) return NextResponse.json({ error: "Create a six-digit numeric password." }, { status: 400 });
    const studentSecret = hashSecret(password);
    const createdAt = new Date().toISOString();
    const userRow = {
      id: userId, name, phone, whatsapp: phone, class_grade: category, email: null,
      marketing_consent: false, partner_sharing_consent: false, data_use_consent: true,
      data_use_consent_at: createdAt, data_use_consent_version: "school-enrollment-v2", school_name: school.name,
      role: "student", referral_code: null, referred_by_code: null, wallet_balance: 0, referral_count: 0,
      pending_referrals: 0, pin: null, pin_hash: null, pin_salt: null,
      login_password_hash: studentSecret.hash, login_password_salt: studentSecret.salt,
      school_id: invite.school_id, school_payment_method: "offline", created_at: createdAt,
    };
    const { error: registrationError } = await timer.measure("registration_transaction", () => supabase.rpc("register_school_pending_student", {
      p_token_hash: tokenHash(token), p_requested_slug: requestedSlug || null, p_user: userRow, p_category: category, p_class_section: classSection,
    }));
    if (registrationError) {
      const code = registrationError.code || "SCHOOL_ENROLLMENT_FAILED";
      const lower = String(registrationError.message || "").toLowerCase();
      if (lower.includes("phone_already_registered")) return NextResponse.json({ error: "This mobile number already has a Brainorax account. Contact your teacher." }, { status: 409 });
      if (lower.includes("invite_expired_or_full") || lower.includes("school_seats_full") || lower.includes("demo_role_seats_full")) return NextResponse.json({ error: "This school registration link is full or expired. Ask your teacher for help." }, { status: 409 });
      const schemaError = ["PGRST202", "PGRST204", "PGRST205", "42P01", "42703", "42883"].includes(code);
      return NextResponse.json({ error: schemaError ? "School approval and teacher assignment setup is incomplete. The administrator must apply migration 202612030001_school_teacher_assignments_and_fee_settlements.sql." : lower.includes("class_section_required") ? "Enter your class or section, for example 9A or 11B." : "Could not complete your registration. Please try again or contact your teacher.", code }, { status: schemaError ? 503 : 400 });
    }
    await setSession(userId);
    return NextResponse.json({ ok: true, role: "student", pendingApproval: true, redirect: "/dashboard" }, { status: 201 });
  }
  if (password.length < 8 || password.length > 128) return NextResponse.json({ error: "Enter a password of at least 8 characters." }, { status: 400 });
  const paymentMethod = role === "student" ? (invite.payment_method || "free") as "free" | "razorpay" | "offline" : "free";
  if (role === "student" && paymentMethod === "offline" && !/^SCH-[A-F0-9]{12}$/.test(activationCode)) return NextResponse.json({ error: "Enter the 12-character one-time activation code printed on your school payment receipt." }, { status: 400 });
  if (paymentMethod !== "offline" && activationCode) return NextResponse.json({ error: "This invitation does not use an offline receipt code." }, { status: 400 });
  if (role === "student" && body.dataUseConsent !== true) return NextResponse.json({ error: "Please confirm the student data-use notice before joining." }, { status: 400 });
  const { data: existingPhone, error: phoneError } = await timer.measure("phone_lookup", () => supabase.from("users").select("id").eq("phone", phone).maybeSingle());
  if (phoneError) return NextResponse.json({ error: "Could not check this mobile number. Please retry." }, { status: 503 });
  if (existingPhone) return NextResponse.json({ error: "This mobile number already has a Brainorax account. Sign in or ask the institution administrator for help." }, { status: 409 });

  const userId = randomUUID();
  const secret = hashSecret(password);
  const createdAt = new Date().toISOString();
  const userRow = {
    id: userId, name, phone, whatsapp: phone, class_grade: category, email: null,
    marketing_consent: false, partner_sharing_consent: false, data_use_consent: role === "student",
    data_use_consent_at: role === "student" ? createdAt : null, data_use_consent_version: role === "student" ? "school-enrollment-v1" : null,
    // Institution members do not receive a personal referral code. Store NULL
    // (rather than a repeated empty string) to remain compatible with legacy
    // full-column UNIQUE constraints on users.referral_code.
    school_name: school.name, role, referral_code: null, referred_by_code: null,
    wallet_balance: 0, referral_count: 0, pending_referrals: 0, pin: null, pin_hash: null, pin_salt: null,
    login_password_hash: secret.hash, login_password_salt: secret.salt, school_id: invite.school_id, school_payment_method: paymentMethod, created_at: createdAt,
  };
  // One database transaction validates the invite and seat, inserts the user
  // and (for students) roster row, and consumes the invite use. This avoids
  // partial accounts and stranded seats if any insert fails or requests race.
  const { error: enrollmentError } = await timer.measure("registration_transaction", () => supabase.rpc("register_school_invite_member", {
    p_token_hash: tokenHash(token),
    p_requested_slug: requestedSlug || null,
    p_user: userRow,
    p_activation_code_hash: activationCode ? tokenHash(activationCode) : null,
  }));
  if (enrollmentError) {
    const message = String(enrollmentError.message || "");
    const normalized = message.toLowerCase();
    const code = enrollmentError.code || "SCHOOL_ENROLLMENT_FAILED";
    if (normalized.includes("phone_already_registered") || (code === "23505" && normalized.includes("phone"))) {
      return NextResponse.json({ error: "This mobile number is already linked to a Brainorax account. Try signing in with that number, or contact the institution administrator if you think this is a mistake." }, { status: 409 });
    }
    if (normalized.includes("invite_expired_or_full") || normalized.includes("demo_seats_full") || normalized.includes("demo_role_seats_full") || normalized.includes("school_seats_full")) {
      return NextResponse.json({ error: "This invitation is full or expired, or the institution has no seats left. Ask the institution administrator for a new link." }, { status: 409 });
    }
    if (normalized.includes("school_inactive")) {
      return NextResponse.json({ error: "This institution workspace is inactive or its access period has ended." }, { status: 403 });
    }
    if (normalized.includes("invite_school_mismatch") || normalized.includes("invite_category_disabled")) {
      return NextResponse.json({ error: "This invitation no longer matches the institution or enabled category." }, { status: 410 });
    }
    if (normalized.includes("offline_code_required")) return NextResponse.json({ error: "Enter the one-time activation code printed on the receipt issued by your school." }, { status: 400 });
    if (normalized.includes("offline_code_invalid")) return NextResponse.json({ error: "This receipt code is invalid, expired, or already used. Check the receipt or ask your school for a new code." }, { status: 409 });
    console.error("Atomic school invitation enrollment failed:", { code, message: enrollmentError.message, details: enrollmentError.details, hint: enrollmentError.hint });
    const schemaError = ["PGRST202", "PGRST204", "PGRST205", "42P01", "42703", "42883"].includes(code);
    const baseMessage = schemaError
      ? "School enrollment setup is incomplete in Supabase. Ask the administrator to apply migration 202611270001_school_invite_payment_modes.sql, then reopen this invite."
      : "Could not complete your school registration. No account or invitation slot was consumed; please retry or contact the institution administrator.";
    return NextResponse.json({ error: `${baseMessage} Reference: ${code}.`, code }, { status: schemaError ? 503 : 400 });
  }
  await setSession(userId);
  const redirect = role === "student"
    ? "/dashboard"
    : "/school/dashboard";
  return NextResponse.json({ ok: true, role, redirect }, { status: 201 });
});
