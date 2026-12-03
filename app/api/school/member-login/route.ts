import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSchoolWorkspaceAccess, schoolPlanGraceEndsAt } from "@/lib/school-access";
import { setSession } from "@/lib/session";
import { verifySecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";

export async function POST(request: NextRequest) {
  const domainContext = await getSchoolCustomDomainContext(request);
  if (domainContext.error) return NextResponse.json({ error: "Could not verify this school domain. Please retry." }, { status: 503 });
  if (domainContext.school && !domainContext.school.domain_verified) {
    return NextResponse.json({ error: "This school portal is not active yet." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const offlineCode = String(body.offlineCode || "").trim().toUpperCase();
  const requestedSlug = String(body.schoolSlug || "").trim().toLowerCase();
  if (phone.length !== 10 || password.length < 6 || password.length > 128) {
    return NextResponse.json({ error: "Enter your 10-digit mobile number and school password." }, { status: 400 });
  }
  const clientIp = (request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown").split(",")[0].trim().slice(0, 80);
  const loginRateKey = createHash("sha256").update(`${phone}:${clientIp}`).digest("hex");
  const { data: loginAllowed, error: rateLimitError } = await supabase.rpc("school_login_attempt", { p_key_hash: loginRateKey, p_action: "check" });
  if (rateLimitError) return NextResponse.json({ error: "School sign-in security setup is unavailable. Apply migration 202612020001_school_student_approval_flow.sql." }, { status: 503 });
  if (loginAllowed === false) return NextResponse.json({ error: "Too many unsuccessful sign-in attempts. Please wait 15 minutes, then try again." }, { status: 429 });
  if (offlineCode && !/^SCH-[A-F0-9]{12}$/.test(offlineCode)) return NextResponse.json({ error: "Enter the complete one-time code from your school payment receipt, or leave the code field blank." }, { status: 400 });

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id,role,school_id,login_password_hash,login_password_salt,class_grade")
    .eq("phone", phone)
    .maybeSingle();
  if (userError) return NextResponse.json({ error: "Could not check your school account. Please try again." }, { status: 503 });
  if (domainContext.school && (!user || !["student", "teacher"].includes(user.role) || user.school_id !== domainContext.school.id)) {
    return NextResponse.json({ error: "This school portal only accepts student or teacher accounts from this institution." }, { status: 403 });
  }
  if (!user || !["teacher", "student"].includes(user.role) || !user.school_id || !verifySecret(password, user.login_password_hash, user.login_password_salt)) {
    await supabase.rpc("school_login_attempt", { p_key_hash: loginRateKey, p_action: "failure" });
    return NextResponse.json({ error: "Mobile number or password is incorrect, or this account is not linked to a school." }, { status: 401 });
  }
  await supabase.rpc("school_login_attempt", { p_key_hash: loginRateKey, p_action: "success" });

  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("id,name,tenant_slug,demo_only,enabled_categories,payment_status,subscription_ends_at")
    .eq("id", user.school_id)
    .maybeSingle();
  if (schoolError) return NextResponse.json({ error: "Could not verify your institution. Please try again." }, { status: 503 });
  if (domainContext.school && school?.id !== domainContext.school.id) {
    return NextResponse.json({ error: "This account does not belong to the school on this portal." }, { status: 403 });
  }
  if (!school || (requestedSlug && requestedSlug !== String(school.tenant_slug || "").toLowerCase())) {
    return NextResponse.json({ error: "This account does not belong to the institution on this sign-in link." }, { status: 403 });
  }

  const access = await getSchoolWorkspaceAccess(user.school_id);
  const expiredStudentFreeAccess = user.role === "student" && Boolean(access.subscriptionExpired && !access.demoExpired);
  if (!access.allowed && !expiredStudentFreeAccess) {
    const message = access.error
      ? "Could not verify institution access. Please retry."
      : access.expired
        ? "This institution access period has ended. Ask the principal to renew the workspace."
        : "This institution workspace is currently inactive. Please contact the principal.";
    return NextResponse.json({ error: message }, { status: access.error ? 503 : 403 });
  }

  if (user.role === "student" && !(school.enabled_categories || []).includes(user.class_grade)) {
    return NextResponse.json({ error: "Your assessment category is not enabled for this institution. Please contact the principal." }, { status: 403 });
  }

  if (offlineCode) {
    if (user.role !== "student") return NextResponse.json({ error: "Offline student access codes can only be used by student accounts." }, { status: 403 });
    const codeHash = createHash("sha256").update(offlineCode).digest("hex");
    const { error: redeemError } = await supabase.rpc("redeem_school_student_offline_code", { p_school_id: user.school_id, p_student_user_id: user.id, p_code_hash: codeHash });
    if (redeemError) {
      const detail = String(redeemError.message || "").toLowerCase();
      const message = detail.includes("code_invalid_or_used")
        ? "This one-time code is invalid, expired, already used, or belongs to another student. Check it with your principal."
        : detail.includes("student_access_already_active")
          ? "School access is already active for this account. Remove the optional code and sign in."
          : "Could not activate this code. Confirm it with your principal, or sign in without the optional code.";
      return NextResponse.json({ error: message }, { status: 409 });
    }
  }

  await setSession(user.id);
  const redirect = user.role === "teacher" ? "/school/dashboard" : "/dashboard";
  const graceEndsAt = schoolPlanGraceEndsAt(school.subscription_ends_at);
  const paidAccess = !school.demo_only && ["paid", "complimentary"].includes(school.payment_status)
    && (!school.subscription_ends_at || (graceEndsAt !== null && graceEndsAt > Date.now()));
  const { data: branding } = paidAccess
    ? await supabase.from("schools").select("logo_url").eq("id", school.id).maybeSingle()
    : { data: null };
  return NextResponse.json({
    ok: true,
    role: user.role,
    redirect,
    school: {
      name: paidAccess ? school.name : "Brainorax",
      logoUrl: paidAccess ? branding?.logo_url || null : "/brainorax-network-icon.webp",
    },
  });
}
