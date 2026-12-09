import crypto, { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";

const tokenHash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function POST(request: NextRequest) {
  const domain = await getSchoolCustomDomainContext(request);
  if (domain.error) return NextResponse.json({ error: "Could not verify this school domain." }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const token = String(body.token || "").trim();
  const role = String(body.role || "");
  const category = String(body.category || "");
  const classSection = String(body.classSection || "").trim();
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const schoolSlug = String(body.schoolSlug || "").trim().toLowerCase();
  if (!token || token.length > 100 || !["student","teacher"].includes(role) || !name || !/^\d{10}$/.test(phone)) return NextResponse.json({ error: "Enter role, full name, and a valid 10-digit mobile number." }, { status: 400 });
  if (!/^\d{8}$/.test(password)) return NextResponse.json({ error: "Create an exactly 8-digit numeric password." }, { status: 400 });
  if (!categories.has(category) || !classSection || !/^[\p{L}\p{N} -]{1,40}$/u.test(classSection)) return NextResponse.json({ error: "Choose an enabled category and class/section." }, { status: 400 });
  if (role === "student" && body.dataUseConsent !== true) return NextResponse.json({ error: "Please confirm the student data-use notice before joining." }, { status: 400 });
  const [{ data: link, error: linkError }, { data: existing, error: phoneError }] = await Promise.all([
    supabase.from("school_master_links").select("school_id,expires_at,revoked_at").eq("token_hash", tokenHash(token)).maybeSingle(),
    supabase.from("users").select("id").eq("phone", phone).maybeSingle(),
  ]);
  if (linkError) return NextResponse.json({ error: "School master-link setup is incomplete. Apply migration 202612090001_school_master_registration_link.sql." }, { status: 503 });
  if (!link || link.revoked_at || new Date(link.expires_at).getTime() <= Date.now()) return NextResponse.json({ error: "This registration link expired or was disabled." }, { status: 410 });
  if (phoneError) return NextResponse.json({ error: "Could not check this mobile number." }, { status: 503 });
  if (existing) return NextResponse.json({ error: "This mobile number already has an account. Sign in instead." }, { status: 409 });
  const [{ data: school }, domainContext] = await Promise.all([
    supabase.from("schools").select("id,name,tenant_slug,enabled_categories,status").eq("id", link.school_id).maybeSingle(),
    Promise.resolve(domain),
  ]);
  if (!school || school.status !== "active" || (domainContext.school && domainContext.school.id !== school.id) || (schoolSlug && schoolSlug !== String(school.tenant_slug || "").toLowerCase()) || !(school.enabled_categories || []).includes(category)) return NextResponse.json({ error: "This registration link no longer matches an active school or category." }, { status: 410 });
  const secret = hashSecret(password);
  const createdAt = new Date().toISOString();
  const userRow = {
    id: randomUUID(), name, phone, whatsapp:phone, class_grade:category, email:null, marketing_consent:false,
    partner_sharing_consent:false, data_use_consent:role === "student", data_use_consent_at:role === "student" ? createdAt : null,
    data_use_consent_version:role === "student" ? "school-enrollment-master-v1" : null, school_name:school.name,
    role, referral_code:null, referred_by_code:null, wallet_balance:0, referral_count:0, pending_referrals:0,
    pin:null, pin_hash:null, pin_salt:null, login_password_hash:secret.hash, login_password_salt:secret.salt,
    school_id:school.id, created_at:createdAt, school_payment_method:role === "student" ? "offline" : "free",
  };
  const { error } = await supabase.rpc("register_school_master_link_member", {
    p_token_hash:tokenHash(token), p_requested_slug:schoolSlug || null, p_user:userRow, p_role:role, p_category:category, p_class_section:classSection,
  });
  if (error) {
    const message = String(error.message || "").toLowerCase();
    if (message.includes("phone_already_registered")) return NextResponse.json({ error: "This mobile number already has an account. Sign in instead." }, { status:409 });
    if (message.includes("school_seats_full")) return NextResponse.json({ error: "All student seats in this plan are now used. Ask the school to upgrade its plan." }, { status:409 });
    if (message.includes("demo_role_seats_full")) return NextResponse.json({ error: `The demo ${role} account limit has been reached.` }, { status:409 });
    if (message.includes("class_teacher_unavailable")) return NextResponse.json({ error: "No teacher is assigned to this class yet. Contact the school." }, { status:409 });
    if (message.includes("class_section_already_assigned")) return NextResponse.json({ error: "A teacher already manages this class/section. Contact the school." }, { status:409 });
    if (message.includes("school_inactive")) return NextResponse.json({ error: "This school workspace is inactive or its subscription has ended." }, { status:410 });
    console.error("School master registration failed:", { code:error.code, message:error.message });
    return NextResponse.json({ error: "Could not complete registration. Please retry or contact your school." }, { status:400 });
  }
  await setSession(userRow.id);
  return NextResponse.json({ ok:true, role, redirect:role === "student" ? "/dashboard" : "/school/dashboard" }, { status:201 });
}
