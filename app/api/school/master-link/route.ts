import crypto, { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { encryptSchoolInviteToken, decryptSchoolInviteToken } from "@/lib/school-invite-token";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";

const hash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export async function GET(request: NextRequest) {
  const token = String(request.nextUrl.searchParams.get("token") || "").trim();
  if (token) {
    const domain = await getSchoolCustomDomainContext(request);
    if (domain.error) return NextResponse.json({ error: "Could not verify this school domain." }, { status: 503 });
    const { data: link, error } = await supabase.from("school_master_links").select("school_id,access_mode,expires_at,revoked_at").eq("token_hash", hash(token)).maybeSingle();
    if (error) return NextResponse.json({ error: "School master-link setup is incomplete. Apply migration 202612090001_school_master_registration_link.sql." }, { status: 503 });
    if (!link || link.revoked_at || new Date(link.expires_at).getTime() <= Date.now()) return NextResponse.json({ error: "This school link has expired or was disabled." }, { status: 410 });
    if (domain.school && (domain.school.id !== link.school_id || !domain.school.domain_verified)) return NextResponse.json({ error: "This link does not belong to this school domain." }, { status: 404 });
    const [{ data: school }, { data: assignments }] = await Promise.all([
      supabase.from("schools").select("id,name,tenant_slug,enabled_categories,demo_only,demo_expires_at,seat_limit,status,payment_status,subscription_ends_at,logo_url").eq("id", link.school_id).maybeSingle(),
      supabase.from("school_teacher_assignments").select("category,class_sections").eq("school_id", link.school_id),
    ]);
    if (!school || school.status !== "active" || (school.demo_only && (!school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()))) return NextResponse.json({ error: "This institution workspace is inactive." }, { status: 410 });
    if (link.access_mode !== (school.demo_only ? "demo" : "paid")) return NextResponse.json({ error: "This demo or subscription link is no longer current. Ask the school principal for its active link." }, { status: 410 });
    const graceEnd = schoolPlanGraceEndsAt(school.subscription_ends_at);
    const paidBranding = !school.demo_only && ["paid", "complimentary"].includes(school.payment_status || "")
      && (!school.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now()));
    const classOptions = (category:string) => {
      const grades = category === "Class 9–10" ? ["9","10"] : category === "Class 11–12" ? ["11","12"] : ["After Graduate"];
      return grades.flatMap((grade) => Array.from({length:7},(_,i) => grade === "After Graduate" ? `${grade} ${String.fromCharCode(65+i)}` : `${grade}${String.fromCharCode(65+i)}`));
    };
    const sectionsByCategory: Record<string,string[]> = {};
    const teacherSectionsByCategory = Object.fromEntries((school.enabled_categories || []).map((category:string) => {
      const categoryAssignments = (assignments || []).filter((assignment) => assignment.category === category);
      const isWildcardAssigned = categoryAssignments.some((assignment) => !assignment.class_sections?.length);
      const assigned = new Set(categoryAssignments.flatMap((assignment) => assignment.class_sections || []).map((item) => item.toLocaleLowerCase()));
      const choices = classOptions(category);
      sectionsByCategory[category] = choices.filter((item) => isWildcardAssigned || assigned.has(item.toLocaleLowerCase()));
      return [category,isWildcardAssigned ? [] : choices.filter((item) => !assigned.has(item.toLocaleLowerCase()))];
    }));
    const [{ count: studentCount }, { data: studentInvites }] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }).eq("school_id", link.school_id).eq("role", "student"),
      supabase.from("school_invites").select("max_uses,used_count").eq("school_id", link.school_id).eq("role", "student").is("revoked_at", null).gt("expires_at", new Date().toISOString()),
    ]);
    const reserved = (studentInvites || []).reduce((sum,invite) => sum + Math.max(0,Number(invite.max_uses)-Number(invite.used_count)),0);
    return NextResponse.json({ school: { name: paidBranding ? school.name : "Brainorax", slug: school.tenant_slug, demoOnly: Boolean(school.demo_only), logoUrl: paidBranding ? school.logo_url || null : null }, categories: school.enabled_categories || [], sectionsByCategory, teacherSectionsByCategory, studentsRemaining: Math.max(0, (school.demo_only ? 3 : Number(school.seat_limit || 0)) - (studentCount || 0) - reserved) });
  }
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "School staff sign-in required." }, { status: 401 });
  const domain = await getSchoolCustomDomainContext(request);
  if (domain.error) return NextResponse.json({ error: "Could not verify this school domain." }, { status: 503 });
  if (domain.school && (!domain.school.domain_verified || domain.school.id !== user.schoolId)) return NextResponse.json({ error: "School staff access is not valid on this domain." }, { status: 403 });
  const { data: schoolMode } = await supabase.from("schools").select("name,demo_only,payment_status,subscription_ends_at,logo_url,tenant_slug").eq("id", user.schoolId).maybeSingle();
  const graceEnd = schoolPlanGraceEndsAt(schoolMode?.subscription_ends_at);
  const paidBranding = !schoolMode?.demo_only && ["paid", "complimentary"].includes(schoolMode?.payment_status || "")
    && (!schoolMode?.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now()));
  const branding = { logoUrl: paidBranding ? schoolMode?.logo_url || null : null, demoOnly: Boolean(schoolMode?.demo_only) };
  const { data: record, error } = await supabase.from("school_master_links").select("token_encrypted,expires_at,revoked_at").eq("school_id", user.schoolId).eq("access_mode", schoolMode?.demo_only ? "demo" : "paid").is("revoked_at", null).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (error) return NextResponse.json({ error: "Master-link migration missing. Apply migration 202612090001_school_master_registration_link.sql." }, { status: 503 });
  if (!record) return NextResponse.json({ link: null, ...branding });
  const linkToken = decryptSchoolInviteToken(record.token_encrypted);
  if (!linkToken) return NextResponse.json({ error: "This secure link cannot be recovered; contact support." }, { status: 503 });
  const inheritance = await getPartnerSchoolInheritance(user.schoolId);
  let customDomain = inheritance?.customDomain || null;
  let verified = Boolean(inheritance?.domainVerified && customDomain);
  if (!inheritance) {
    const { data: school } = await supabase.from("schools").select("custom_domain,domain_verified,tenant_slug").eq("id", user.schoolId).maybeSingle();
    customDomain = school?.custom_domain || null;
    verified = Boolean(school?.domain_verified && customDomain);
  }
  let origin = request.nextUrl.origin;
  if (customDomain && verified) {
    try { await fetch(`https://${customDomain}/`, { method:"HEAD", redirect:"manual", cache:"no-store", signal:AbortSignal.timeout(4000) }); origin = `https://${customDomain}`; }
    catch { /* Keep the previous Brainorax host usable until the custom hostname serves HTTPS. */ }
  }
  const url = new URL("/school/access", origin);
  url.searchParams.set("token", linkToken);
  if (schoolMode?.tenant_slug) url.searchParams.set("school", schoolMode.tenant_slug);
  return NextResponse.json({ link: url.toString(), expiresAt: record.expires_at, usesCustomDomain: origin !== request.nextUrl.origin, ...branding });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "School staff sign-in required." }, { status: user ? 403 : 401 });
  const domain = await getSchoolCustomDomainContext(request);
  if (domain.error) return NextResponse.json({ error: "Could not verify this school domain." }, { status: 503 });
  if (domain.school && (!domain.school.domain_verified || domain.school.id !== user.schoolId)) return NextResponse.json({ error: "School staff access is not valid on this domain." }, { status: 403 });
  const token = randomBytes(32).toString("base64url");
  let encrypted: string;
  try { encrypted = encryptSchoolInviteToken(token); }
  catch { return NextResponse.json({ error: "Secure link encryption is not configured." }, { status: 503 }); }
  const { data: id, error } = await supabase.rpc("create_school_master_link", { p_school_id:user.schoolId, p_created_by:user.id, p_token_hash:hash(token), p_token_encrypted:encrypted });
  if (error || !id) return NextResponse.json({ error: "Could not create the shared school link. Apply migration 202612090001_school_master_registration_link.sql and retry." }, { status: 503 });
  return GET(request);
}
