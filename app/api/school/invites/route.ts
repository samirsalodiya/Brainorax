import crypto, { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { decryptSchoolInviteToken, encryptSchoolInviteToken } from "@/lib/school-invite-token";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

type InviteDomainStatus = {
  domain: string | null;
  dnsVerified: boolean;
  httpsReady: boolean;
  usingCustomDomain: boolean;
  studentOnlyDomain: boolean;
};

async function inviteOrigin(request: NextRequest, schoolId: string, verifyLiveHttps = false) {
  const inheritance = await getPartnerSchoolInheritance(schoolId);
  let domain = inheritance?.customDomain || null;
  let dnsVerified = Boolean(inheritance?.domainVerified && domain);

  if (!inheritance) {
    const { data: school } = await supabase
      .from("schools")
      .select("custom_domain,domain_verified")
      .eq("id", schoolId)
      .maybeSingle();
    domain = school?.custom_domain || null;
    dnsVerified = Boolean(school?.domain_verified && domain);
  }

  let httpsReady = dnsVerified;
  if (dnsVerified && domain && verifyLiveHttps) {
    try {
      // DNS verification alone does not guarantee that a certificate has been
      // provisioned for this host. Only issue a custom-host invite after TLS works.
      await fetch(`https://${domain}/`, {
        method: "HEAD",
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      httpsReady = true;
    } catch {
      httpsReady = false;
    }
  }

  const usingCustomDomain = Boolean(domain && dnsVerified && httpsReady);
  const studentOnlyDomain = Boolean(usingCustomDomain && !inheritance);
  const status: InviteDomainStatus = { domain, dnsVerified, httpsReady, usingCustomDomain, studentOnlyDomain };
  return {
    origin: usingCustomDomain ? `https://${domain}` : request.nextUrl.origin,
    status,
    studentOnlyDomain,
  };
}

function migrationError(error: { code?: string; message?: string } | null, demoOnly = false) {
  const code = error?.code || "INVITE_SETUP_FAILED";
  const message = String(error?.message || "").toLowerCase();
  if (["42P01", "PGRST205", "PGRST204", "42703"].includes(code)) {
    return { error: "School invitation setup is incomplete. Apply the latest school invitation migration in Supabase, including 202612020001_school_student_approval_flow.sql, then retry.", code };
  }
  if (["PGRST202", "42883"].includes(code)) {
    return { error: `The ${demoOnly ? "demo " : "school "}invitation function is missing. Apply migration 202611050008_school_trial_results_and_separate_demo_seats.sql in Supabase, then retry.`, code };
  }
  if (message.includes("school_seats_full") || message.includes("demo_seats_full") || message.includes("demo_role_seats_full")) {
    return { error: "The requested link limit exceeds the remaining student seats or demo accounts. Reduce the link limit and retry.", code: "SEATS_FULL" };
  }
  return { error: "Could not create the invitation link. Ask the administrator to apply the latest school invitation migration.", code };
}

function inviteUrl(origin: string, joinPath: string, token: string, role: string, schoolSlug: string | null | undefined) {
  const encodedToken = encodeURIComponent(token);
  if (role === "student") {
    const registrationUrl = new URL("/school/member-register", origin);
    if (schoolSlug) registrationUrl.searchParams.set("school", schoolSlug);
    registrationUrl.searchParams.set("token", token);
    return registrationUrl.toString();
  }
  return `${origin}${joinPath}?token=${encodedToken}`;
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "Institution staff login required." }, { status: 401 });
  const access = await getSchoolWorkspaceAccess(user.schoolId);
    if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate a six-month plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  const [{ data, error }, { data: school }, { count: studentCount, error: studentCountError }] = await Promise.all([
    supabase.from("school_invites").select("id,created_by,role,default_category,payment_method,approval_required,school_wide,assigned_sections,max_uses,used_count,expires_at,revoked_at,created_at,token_encrypted").eq("school_id", user.schoolId).order("created_at", { ascending: false }),
    supabase.from("schools").select("name,tenant_slug,seat_limit,demo_only").eq("id", user.schoolId).maybeSingle(),
    supabase.from("users").select("id", { count: "exact", head: true }).eq("school_id", user.schoolId).eq("role", "student"),
  ]);
  if (error || studentCountError) return NextResponse.json(migrationError(error || studentCountError), { status: 503 });
  const creatorIds = [...new Set((data || []).map((invite) => invite.created_by).filter((id): id is string => Boolean(id)))];
  const { data: creators } = creatorIds.length
    ? await supabase.from("users").select("id,name").in("id", creatorIds)
    : { data: [] };
  const creatorNames = new Map((creators || []).map((creator) => [creator.id, creator.name]));
  const [{ origin, status: domainStatus, studentOnlyDomain }, inheritance] = await Promise.all([inviteOrigin(request, user.schoolId), getPartnerSchoolInheritance(user.schoolId)]);
  const joinPath = school?.tenant_slug ? `/school/${encodeURIComponent(school.tenant_slug)}/join` : "/school/join";
  const invites = (data || []).map(({ token_encrypted, created_by, ...invite }) => {
    const token = decryptSchoolInviteToken(token_encrypted);
    const targetOrigin = studentOnlyDomain && invite.role !== "student" ? request.nextUrl.origin : origin;
    return { ...invite, createdByName: created_by ? creatorNames.get(created_by) || "Former staff account" : "School staff", inviteUrl: token ? inviteUrl(targetOrigin, joinPath, token, invite.role, school?.tenant_slug) : null, partnerDomain: inheritance?.domainVerified ? inheritance.customDomain : null };
  });
  const now = Date.now();
  const reservedStudentSeats = (data || []).filter((invite) => invite.role === "student" && !invite.revoked_at && new Date(invite.expires_at).getTime() > now)
    .reduce((sum, invite) => sum + Math.max(0, Number(invite.max_uses) - Number(invite.used_count)), 0);
  const studentSeatLimit = school?.demo_only ? 3 : Number(school?.seat_limit || 0);
  const studentSeatsRemaining = Math.max(0, studentSeatLimit - (studentCount || 0) - reservedStudentSeats);
  return NextResponse.json({ invites, domainStatus, studentSeatLimit, studentCount: studentCount || 0, reservedStudentSeats, studentSeatsRemaining });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "Institution staff login required." }, { status: 401 });
  const access = await getSchoolWorkspaceAccess(user.schoolId);
    if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate a six-month plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  const body = await request.json().catch(() => ({}));
  const role = String(body.role || "student");
  const schoolWide = role === "student" && body.schoolWide === true && user.role === "school";
  const category = String(body.category || "");
  const maxUses = Number(body.maxUses || 1);
  const rawSections: string[] = role === "teacher" && Array.isArray(body.classSections) ? (body.classSections as unknown[]).map((section) => String(section).trim()) : [];
  const sections: string[] = [...new Set<string>(rawSections)].slice(0, 40);
  if (rawSections.length > 40 || sections.some((section) => !/^[\p{L}\p{N} -]{1,24}$/u.test(section))) return NextResponse.json({ error: "Enter up to 40 valid class/section names, for example 9A, 9B." }, { status: 400 });
  if ((!schoolWide && !categories.has(category)) || !["teacher", "student"].includes(role) || !Number.isInteger(maxUses) || maxUses < 1 || maxUses > 10000) return NextResponse.json({ error: "Choose an account type, enabled category and valid link limit." }, { status: 400 });
  if (user.role === "teacher" && role !== "student") return NextResponse.json({ error: "Teachers can create student invitation links only." }, { status: 403 });
  if (role === "teacher" && maxUses !== 1) return NextResponse.json({ error: "Teacher invitation links are single-use." }, { status: 400 });

  const { data: school, error: schoolError } = await supabase.from("schools").select("name,tenant_slug,enabled_categories,status,seat_limit,demo_only,demo_expires_at").eq("id", user.schoolId).maybeSingle();
  if (schoolError || !school) return NextResponse.json({ error: "Could not verify the institution." }, { status: 503 });
  if (school.status !== "active") return NextResponse.json({ error: "This institution workspace is not active." }, { status: 403 });
  const inviteCategory = schoolWide ? String((school.enabled_categories || [])[0] || "") : category;
  if (!categories.has(inviteCategory) || !(school.enabled_categories || []).includes(inviteCategory)) return NextResponse.json({ error: "This category is not enabled for your institution." }, { status: 403 });
  if (role === "teacher") {
    const [{ data: assignments, error: assignmentError }, { data: pendingTeacherInvites, error: pendingError }] = await Promise.all([
      supabase.from("school_teacher_assignments").select("class_sections").eq("school_id", user.schoolId).eq("category", inviteCategory),
      supabase.from("school_invites").select("assigned_sections").eq("school_id", user.schoolId).eq("role", "teacher").eq("default_category", inviteCategory).is("revoked_at", null).gt("expires_at", new Date().toISOString()),
    ]);
    if (assignmentError || pendingError) return NextResponse.json({ error: "Teacher assignment setup is incomplete. Apply the school teacher-fee migration, then retry." }, { status: 503 });
    const assignedSections: string[][] = [
      ...(assignments || []).map((row) => (row.class_sections || []) as string[]),
      ...(pendingTeacherInvites || []).map((row) => (row.assigned_sections || []) as string[]),
    ];
    const overlaps = assignedSections.some((existing) => {
      return !existing.length || !sections.length || existing.some((section) => sections.some((candidate: string) => candidate.toLocaleLowerCase() === section.toLocaleLowerCase()));
    });
    if (overlaps) return NextResponse.json({ error: "A teacher is already assigned to this category/section. Choose only sections that do not overlap." }, { status: 409 });
  }
  if (user.role === "teacher" && role === "student") {
    const { data: assignment, error: assignmentError } = await supabase.from("school_teacher_assignments").select("class_sections").eq("school_id", user.schoolId).eq("teacher_user_id", user.id).eq("category", inviteCategory).maybeSingle();
    if (assignmentError || !assignment) return NextResponse.json({ error: "You can invite students only for your assigned category." }, { status: assignmentError ? 503 : 403 });
  }
  const approvalRequired = role === "student";
  if (school.demo_only) {
    const [{ count: teacherCount, error: teacherError }, { count: studentCount, error: studentError }, { data: outstandingInvites, error: inviteError }] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }).eq("school_id", user.schoolId).eq("role", "teacher"),
      supabase.from("users").select("id", { count: "exact", head: true }).eq("school_id", user.schoolId).eq("role", "student"),
      supabase.from("school_invites").select("role,max_uses,used_count").eq("school_id", user.schoolId).is("revoked_at", null).gt("expires_at", new Date().toISOString()),
    ]);
    if (teacherError || studentError || inviteError) return NextResponse.json({ error: "Could not check the demo account limits. Apply the latest school trial migration and retry." }, { status: 503 });
    const memberCount = role === "teacher" ? teacherCount || 0 : studentCount || 0;
    const reserved = (outstandingInvites || []).filter((invite) => invite.role === role)
      .reduce((sum, invite) => sum + Math.max(0, Number(invite.max_uses) - Number(invite.used_count)), 0);
    const roleLimit = role === "teacher" ? 2 : 3;
    const available = Math.max(0, roleLimit - memberCount - reserved);
    if (maxUses > available) return NextResponse.json({ error: available ? `Only ${available} ${role} trial slot(s) remain. Reduce the link limit or use/revoke an older invitation.` : `All ${roleLimit} ${role} trial slots are used or reserved. Revoke an unused invitation or activate a plan.` }, { status: 409 });
  } else if (role === "student") {
    const [{ count, error: rosterError }, { data: outstandingInvites, error: inviteError }] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }).eq("school_id", user.schoolId).eq("role", "student"),
      supabase.from("school_invites").select("max_uses,used_count").eq("school_id", user.schoolId).eq("role", "student").is("revoked_at", null).gt("expires_at", new Date().toISOString()),
    ]);
    if (rosterError || inviteError) return NextResponse.json({ error: "Could not check institution seat availability." }, { status: 503 });
    const outstanding = (outstandingInvites || []).reduce((sum, invite) => sum + Math.max(0, Number(invite.max_uses) - Number(invite.used_count)), 0);
    const available = Math.max(0, Number(school.seat_limit || 0) - (count || 0) - outstanding);
    if (maxUses > available) return NextResponse.json({ error: available ? `Only ${available} student invitation seat(s) are available.` : "No student seats remain in this plan." }, { status: 409 });
  }
  const token = randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  let tokenEncrypted: string;
  try { tokenEncrypted = encryptSchoolInviteToken(token); }
  catch { return NextResponse.json({ error: "Invitation security is not configured on the server." }, { status: 503 }); }
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  let created;
  let error;
  if (approvalRequired) {
    const result = schoolWide
      ? await supabase.rpc("create_school_wide_approval_invite", { p_school_id: user.schoolId, p_created_by: user.id, p_token_hash: tokenHash, p_token_encrypted: tokenEncrypted, p_max_uses: maxUses, p_expires_at: expiresAt })
      : await supabase.rpc("create_school_approval_invite", { p_school_id: user.schoolId, p_created_by: user.id, p_category: inviteCategory, p_token_hash: tokenHash, p_token_encrypted: tokenEncrypted, p_max_uses: maxUses, p_expires_at: expiresAt });
    error = result.error;
    if (!error && result.data) {
      const fetched = await supabase.from("school_invites").select("id,created_by,role,default_category,payment_method,approval_required,school_wide,assigned_sections,max_uses,used_count,expires_at,created_at,token_encrypted").eq("id", result.data).single();
      created = fetched.data;
      error = fetched.error;
    }
  } else if (school.demo_only) {
    const result = await supabase.rpc("create_school_demo_invite", { p_school_id: user.schoolId, p_created_by: user.id, p_role: role, p_category: category, p_token_hash: tokenHash, p_token_encrypted: tokenEncrypted, p_max_uses: maxUses, p_expires_at: expiresAt });
    error = result.error;
    if (!error && result.data) {
      const fetched = await supabase.from("school_invites").select("id,created_by,role,default_category,payment_method,approval_required,school_wide,assigned_sections,max_uses,used_count,expires_at,created_at,token_encrypted").eq("id", result.data).single();
      created = fetched.data;
      error = fetched.error;
    }
  } else {
    const result = await supabase.rpc("create_school_paid_invite", { p_school_id: user.schoolId, p_created_by: user.id, p_role: role, p_category: category, p_token_hash: tokenHash, p_token_encrypted: tokenEncrypted, p_max_uses: maxUses, p_expires_at: expiresAt });
    error = result.error;
    if (!error && result.data) {
      const fetched = await supabase.from("school_invites").select("id,created_by,role,default_category,payment_method,approval_required,school_wide,assigned_sections,max_uses,used_count,expires_at,created_at,token_encrypted").eq("id", result.data).single();
      created = fetched.data;
      error = fetched.error;
    }
  }
  if (error || !created) {
    console.error("School invite creation failed:", { code: error?.code, message: error?.message });
    if (approvalRequired && ["PGRST202", "42883"].includes(error?.code || "")) return NextResponse.json({ error: "The school approval invitation function is missing. Apply migration 202612020001_school_student_approval_flow.sql in Supabase, then retry.", code: error?.code }, { status: 503 });
    return NextResponse.json(migrationError(error, Boolean(school.demo_only)), { status: String(error?.message || "").toLowerCase().includes("seats_full") ? 409 : 503 });
  }
  if (role === "teacher" && sections.length) {
    const { error: sectionError } = await supabase.from("school_invites").update({ assigned_sections: sections }).eq("id", created.id).eq("school_id", user.schoolId);
    if (sectionError) {
      await supabase.from("school_invites").update({ revoked_at: new Date().toISOString() }).eq("id", created.id);
      return NextResponse.json({ error: "Could not save the teacher's assigned sections. The unused invite was revoked; please retry." }, { status: 503 });
    }
    created.assigned_sections = sections;
  }
  const { origin, status: domainStatus, studentOnlyDomain } = await inviteOrigin(request, user.schoolId, true);
  const joinPath = school.tenant_slug
    ? `/school/${encodeURIComponent(school.tenant_slug)}/join`
    : "/school/join";
  const safeInvite = { ...created };
  delete safeInvite.token_encrypted;
  delete safeInvite.created_by;
  const targetOrigin = studentOnlyDomain && role !== "student" ? request.nextUrl.origin : origin;
  return NextResponse.json({ ok: true, invite: { ...safeInvite, createdByName: user.name }, inviteUrl: inviteUrl(targetOrigin, joinPath, token, role, school.tenant_slug), schoolName: school.name, domainStatus }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Only the institution principal can revoke invitation links." }, { status: 403 });
  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return NextResponse.json({ error: access.expired ? "The 2-day institution demo has expired." : "This institution workspace is deactivated." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const inviteId = String(body.inviteId || "").trim();
  if (!inviteId) return NextResponse.json({ error: "Choose an invitation link to revoke." }, { status: 400 });
  const { data, error } = await supabase.from("school_invites").update({ revoked_at: new Date().toISOString() }).eq("id", inviteId).eq("school_id", user.schoolId).is("revoked_at", null).select("id").maybeSingle();
  if (error) return NextResponse.json(migrationError(error), { status: 503 });
  if (!data) return NextResponse.json({ error: "This invitation is already used, expired or unavailable." }, { status: 409 });
  return NextResponse.json({ ok: true });
}
