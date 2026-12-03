import crypto, { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);
const digest = (value: string) => crypto.createHash("sha256").update(value.trim().toUpperCase()).digest("hex");

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const code = String(body.demoPass || "").trim();
  const name = String(body.institutionName || "").trim().slice(0, 140);
  const contactName = String(body.contactName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const institutionType = String(body.institutionType || "");
  const selected = Array.isArray(body.categories) ? [...new Set(body.categories.map(String).filter((item: string) => categories.has(item)))] : [];
  if (!/^BD-[A-F0-9]{12}$/.test(code) || !name || !contactName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || password.length < 8 || password.length > 128 || !["school", "college", "university", "institute"].includes(institutionType) || selected.length === 0) {
    return NextResponse.json({ error: "Enter the demo pass and complete all required institution details, categories and password." }, { status: 400 });
  }
  const principalSecret = hashSecret(password);
  const schoolSecret = hashSecret(password);
  const baseSlug = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const tenantSlug = `${baseSlug}-${randomBytes(3).toString("hex")}`;
  const schoolId = randomUUID();
  const principalId = randomUUID();
  const { data, error } = await supabase.rpc("redeem_school_demo_pass", {
    p_code_hash: digest(code),
    p_school: { id: schoolId, name, principal_name: contactName, phone, email, institution_type: institutionType, password_hash: schoolSecret.hash, password_salt: schoolSecret.salt },
    p_principal: { id: principalId, name: contactName, phone, password_hash: principalSecret.hash, password_salt: principalSecret.salt },
    p_categories: selected,
    p_tenant_slug: tenantSlug,
  });
  if (error) {
    const message = `${error.message} ${error.details || ""}`;
    if (message.includes("DEMO_PASS_INVALID")) return NextResponse.json({ error: "This demo pass is invalid, expired or already used. Ask Brainorax for another pass." }, { status: 410 });
    if (message.includes("DEMO_ACCOUNT_EXISTS")) return NextResponse.json({ error: "This institution email or principal phone is already registered. Sign in or use different details." }, { status: 409 });
    if (message.includes("DEMO_CATEGORY_INVALID")) return NextResponse.json({ error: "Choose at least one valid assessment category." }, { status: 400 });
    console.error("School demo pass redemption failed:", error.message);
    return NextResponse.json({ error: "School demo setup is incomplete. Apply the Supabase school demo and two-day demo migrations, then retry." }, { status: 503 });
  }
  await setSession(String(data?.principal_user_id || principalId));
  return NextResponse.json({ ok: true, redirect: "/school/dashboard", demoExpiresAt: data?.demo_expires_at }, { status: 201 });
}
