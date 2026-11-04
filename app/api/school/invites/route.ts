import crypto, { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function GET() {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "Institution staff login required." }, { status: 401 });
  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate an annual plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  const { data, error } = await supabase.from("school_invites").select("id,role,default_category,max_uses,used_count,expires_at,revoked_at,created_at").eq("school_id", user.schoolId).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load invitation links. Apply the school self-service migration and retry." }, { status: 503 });
  return NextResponse.json({ invites: data || [] });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "Institution staff login required." }, { status: 401 });
  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return NextResponse.json({ error: access.error ? "Could not verify institution access." : access.expired ? "The 2-day institution demo has expired. Activate an annual plan to continue." : "This institution workspace is deactivated." }, { status: access.error ? 503 : 403 });
  const body = await request.json().catch(() => ({}));
  const role = String(body.role || "student");
  const category = String(body.category || "");
  const maxUses = Number(body.maxUses || 1);
  if (!categories.has(category) || !["teacher", "student"].includes(role) || !Number.isInteger(maxUses) || maxUses < 1 || maxUses > 10000) return NextResponse.json({ error: "Choose an account type, enabled category and valid link limit." }, { status: 400 });
  if (user.role === "teacher" && role !== "student") return NextResponse.json({ error: "Teachers can create student invitation links only." }, { status: 403 });
  if (role === "teacher" && maxUses !== 1) return NextResponse.json({ error: "Teacher invitation links are single-use." }, { status: 400 });

  const { data: school, error: schoolError } = await supabase.from("schools").select("name,tenant_slug,enabled_categories,status,seat_limit,demo_only,demo_expires_at").eq("id", user.schoolId).maybeSingle();
  if (schoolError || !school) return NextResponse.json({ error: "Could not verify the institution." }, { status: 503 });
  if (school.status !== "active") return NextResponse.json({ error: "This institution workspace is not active." }, { status: 403 });
  if (!(school.enabled_categories || []).includes(category)) return NextResponse.json({ error: "This category is not enabled for your institution." }, { status: 403 });
  if (!school.demo_only && role === "student") {
    const [{ count, error: rosterError }, { data: outstandingInvites, error: inviteError }] = await Promise.all([
      supabase.from("school_students").select("id", { count: "exact", head: true }).eq("school_id", user.schoolId),
      supabase.from("school_invites").select("max_uses,used_count").eq("school_id", user.schoolId).eq("role", "student").is("revoked_at", null).gt("expires_at", new Date().toISOString()),
    ]);
    if (rosterError || inviteError) return NextResponse.json({ error: "Could not check institution seat availability." }, { status: 503 });
    const outstanding = (outstandingInvites || []).reduce((sum, invite) => sum + Math.max(0, Number(invite.max_uses) - Number(invite.used_count)), 0);
    const available = Math.max(0, Number(school.seat_limit || 0) - (count || 0) - outstanding);
    if (maxUses > available) return NextResponse.json({ error: available ? `Only ${available} student invitation seat(s) are available.` : "No student seats remain in this plan." }, { status: 409 });
  }
  const token = randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  let created;
  let error;
  if (school.demo_only) {
    const result = await supabase.rpc("create_school_demo_invite", { p_school_id: user.schoolId, p_created_by: user.id, p_role: role, p_category: category, p_token_hash: tokenHash, p_max_uses: maxUses, p_expires_at: expiresAt });
    error = result.error;
    if (!error && result.data) {
      const fetched = await supabase.from("school_invites").select("id,role,default_category,max_uses,used_count,expires_at,created_at").eq("id", result.data).single();
      created = fetched.data;
      error = fetched.error;
    }
  } else {
    const result = await supabase.from("school_invites").insert({
      school_id: user.schoolId, created_by: user.id, role, default_category: category,
      token_hash: tokenHash, max_uses: maxUses, expires_at: expiresAt,
    }).select("id,role,default_category,max_uses,used_count,expires_at,created_at").single();
    created = result.data;
    error = result.error;
  }
  if (error || !created) return NextResponse.json({ error: "Could not create invitation link. Check the school self-service migration." }, { status: 503 });
  const origin = request.nextUrl.origin;
  const joinPath = school.tenant_slug
    ? `/school/${encodeURIComponent(school.tenant_slug)}/join`
    : "/school/join";
  return NextResponse.json({ ok: true, invite: created, inviteUrl: `${origin}${joinPath}?token=${encodeURIComponent(token)}`, schoolName: school.name }, { status: 201 });
}
