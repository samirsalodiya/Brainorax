import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 100);
  const company = String(body.company || "").trim().slice(0, 140);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const city = String(body.city || "").trim().slice(0, 80);
  const state = String(body.state || "").trim().slice(0, 80);
  const pan = String(body.pan || "").trim().toUpperCase().slice(0, 10);
  const gst = String(body.gst || "").trim().toUpperCase().slice(0, 15);
  const expectedSchools = Number(body.expectedSchools) || null;

  if (!name || !company || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: "Please fill in all required fields (name, company, email, 10-digit phone, password of at least 8 characters)." }, { status: 400 });
  }

  const { data: existing } = await supabase.from("partners").select("id").ilike("email", email).limit(1);
  if (existing && existing.length > 0) {
    return NextResponse.json({ error: "A partner account already exists with this email. Please log in." }, { status: 409 });
  }

  const { hash, salt } = hashSecret(password);
  const { error } = await supabase.from("partners").insert({
    id: randomUUID(),
    name,
    company,
    email,
    phone,
    city: city || null,
    state: state || null,
    pan: pan || null,
    gst: gst || null,
    expected_schools: expectedSchools,
    password_hash: hash,
    password_salt: salt,
    status: "active",
    plan_code: "demo",
    seats_total: 0,
    max_schools: 0,
  });

  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "A partner account already exists with this email." }, { status: 409 });
    console.error("Partner registration error:", error.message);
    return NextResponse.json({ error: "Registration failed. Please retry." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, message: "Application received. We will review and activate your partner account within 24 hours." }, { status: 201 });
}
