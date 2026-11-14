import { NextRequest, NextResponse } from "next/server";
import { verifySecret } from "@/lib/secret-hash";
import { setPartnerSession } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });

  const { data: partner, error } = await supabase
    .from("partners")
    .select("id,status,password_hash,password_salt,plan_code,demo_expires_at")
    .ilike("email", email)
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Login failed. Please retry." }, { status: 503 });

  if (!partner || !verifySecret(password, partner.password_hash, partner.password_salt)) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }

  if (partner.status === "blocked") {
    return NextResponse.json({ error: "Your partner account has been suspended. Please contact Brainorax support." }, { status: 403 });
  }

  await setPartnerSession(partner.id);
  return NextResponse.json({ ok: true, redirect: "/partner/dashboard" });
}
