import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requirePartner, isPartnerPlanActive } from "@/lib/partner-session";
import { hashSecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";

// GET  /api/partner/schools — list partner's schools
export async function GET() {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const { data: schools, error } = await supabase
    .from("schools")
    .select("id,name,email,phone,principal_name,status,demo_only,demo_expires_at,partner_student_seats,subscription_ends_at,seat_limit,logo_url,plan_code,enabled_categories,institution_type,created_at")
    .eq("partner_id", partner.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load schools." }, { status: 503 });
  return NextResponse.json({ schools: schools || [] });
}

// POST /api/partner/schools — create a 48-hour demo school under partner
export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  if (!isPartnerPlanActive(partner) && partner.planCode !== "demo") {
    return NextResponse.json({ error: "Your partner plan has expired. Please renew to create new schools." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 140);
  const principalName = String(body.principalName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const institutionType = String(body.institutionType || "school");
  const categories: string[] = Array.isArray(body.categories) ? body.categories : ["Class 9–10", "Class 11–12", "After Graduate"];

  if (!name || !principalName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || password.length < 8) {
    return NextResponse.json({ error: "Please fill in all required school details (name, principal, email, 10-digit phone, password ≥ 8 chars)." }, { status: 400 });
  }
  if (!["school", "college", "university"].includes(institutionType)) {
    return NextResponse.json({ error: "Invalid institution type." }, { status: 400 });
  }

  const { data: existing } = await supabase.from("schools").select("id").ilike("email", email).limit(1);
  if (existing && existing.length > 0) {
    return NextResponse.json({ error: "A school workspace already uses this email." }, { status: 409 });
  }

  const { hash: schHash, salt: schSalt } = hashSecret(password);
  const { hash: priHash, salt: priSalt } = hashSecret(password);
  const slugBase = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const schoolId = randomUUID();
  const principalId = randomUUID();
  const tenantSlug = `${slugBase}-${randomBytes(3).toString("hex")}`;
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

  const { error: schoolErr } = await supabase.from("schools").insert({
    id: schoolId,
    name,
    principal_name: principalName,
    phone,
    email,
    password_hash: schHash,
    password_salt: schSalt,
    institution_type: institutionType,
    enabled_categories: categories,
    seat_limit: 25, // 5 student demo seats + 20 teacher
    status: "active",
    tenant_slug: tenantSlug,
    plan_code: "partner_demo",
    plan_amount: 0,
    payment_status: "legacy",
    subscription_started_at: new Date().toISOString(),
    subscription_ends_at: expiresAt,
    demo_only: true,
    demo_expires_at: expiresAt,
    partner_id: partner.id,
    partner_student_seats: null,
  });
  if (schoolErr) {
    if (schoolErr.code === "23505") return NextResponse.json({ error: "A school with this email already exists." }, { status: 409 });
    console.error("Partner school creation failed:", schoolErr.message);
    return NextResponse.json({ error: "School creation failed. Please retry." }, { status: 503 });
  }

  await supabase.from("users").insert({
    id: principalId,
    name: principalName,
    phone,
    whatsapp: phone,
    class_grade: "-",
    email,
    marketing_consent: false,
    partner_sharing_consent: false,
    data_use_consent: false,
    school_name: name,
    role: "school",
    referral_code: null,
    referred_by_code: null,
    wallet_balance: 0,
    referral_count: 0,
    pending_referrals: 0,
    login_password_hash: priHash,
    login_password_salt: priSalt,
    school_id: schoolId,
  });

  return NextResponse.json({ ok: true, schoolId, demoExpiresAt: expiresAt }, { status: 201 });
}
