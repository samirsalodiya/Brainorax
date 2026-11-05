import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.institutionName || "").trim().slice(0, 140);
  const contactName = String(body.contactName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const institutionType = String(body.institutionType || "");
  const selected = Array.isArray(body.categories) ? [...new Set(body.categories.map(String).filter((item: string) => categories.has(item)))] : [];
  if (!name || !contactName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || password.length < 8 || password.length > 128 || !["school", "college", "university"].includes(institutionType) || selected.length === 0) {
    return NextResponse.json({ error: "Complete the institution details, choose at least one assessment track, and set a password of 8 or more characters." }, { status: 400 });
  }

  const schoolSecret = hashSecret(password);
  const principalSecret = hashSecret(password);
  const slugBase = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const schoolId = randomUUID();
  const principalId = randomUUID();
  const tenantSlug = `${slugBase}-${randomBytes(3).toString("hex")}`;
  const { data, error } = await supabase.rpc("create_school_self_serve_demo", {
    p_school: { id: schoolId, name, principal_name: contactName, phone, email, institution_type: institutionType, password_hash: schoolSecret.hash, password_salt: schoolSecret.salt },
    p_principal: { id: principalId, name: contactName, phone, password_hash: principalSecret.hash, password_salt: principalSecret.salt },
    p_categories: selected,
    p_tenant_slug: tenantSlug,
  });
  if (error) {
    const message = `${error.message} ${error.details || ""}`;
    if (message.includes("SCHOOL_DEMO_ACCOUNT_EXISTS") || error.code === "23505") return NextResponse.json({ error: "An institution or Brainorax account already uses this email or phone. Sign in or use different contact details." }, { status: 409 });
    if (message.includes("SCHOOL_DEMO_DETAILS_INVALID")) return NextResponse.json({ error: "Choose a valid institution type and assessment track." }, { status: 400 });
    console.error("School self-serve demo registration failed:", error.message);
    return NextResponse.json({ error: "The school demo setup is not ready. Apply migration 202611050001_school_self_serve_two_day_demo.sql in Supabase, then retry." }, { status: 503 });
  }
  await setSession(String(data?.principal_user_id || principalId));
  return NextResponse.json({ ok: true, redirect: "/school/dashboard", demoExpiresAt: data?.demo_expires_at }, { status: 201 });
}
