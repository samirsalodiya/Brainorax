import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

function isAdmin(user: Awaited<ReturnType<typeof getSessionUser>>) {
  return Boolean(user && user.role === "admin");
}

export async function GET() {
  const user = await getSessionUser();
  if (!isAdmin(user)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const { data, error } = await supabase
    .from("partner_complimentary_passes")
    .select("id,partner_id,is_active,expires_at,created_at,redeemed_at,redeemed_by")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: "Could not load partner passes. Apply the partner pass migration first." }, { status: 503 });
  return NextResponse.json({ passes: (data || []).map((pass) => ({ ...pass, expired: new Date(pass.expires_at).getTime() <= Date.now() })) });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!isAdmin(user)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const partnerId = String(body.partnerId || "");
  if (!crypto.randomUUID || !/^[0-9a-f-]{36}$/i.test(partnerId)) {
    return NextResponse.json({ error: "Choose a valid partner account." }, { status: 400 });
  }
  const { data: partner, error: partnerError } = await supabase.from("partners").select("id").eq("id", partnerId).maybeSingle();
  if (partnerError || !partner) return NextResponse.json({ error: "Partner account not found." }, { status: 404 });

  const rawCode = `BP-${crypto.randomBytes(12).toString("hex").toUpperCase()}`;
  const codeHash = crypto.createHash("sha256").update(rawCode).digest("hex");
  const requestedExpiry = typeof body.expiresAt === "string" && body.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  if (!Number.isFinite(requestedExpiry.getTime()) || requestedExpiry.getTime() <= Date.now()) {
    return NextResponse.json({ error: "Pass expiry must be a future date." }, { status: 400 });
  }

  const { error } = await supabase.from("partner_complimentary_passes").insert({
    partner_id: partnerId,
    code_hash: codeHash,
    expires_at: requestedExpiry.toISOString(),
    created_by: user!.id,
  });
  if (error) return NextResponse.json({ error: "Could not create the partner pass. Apply the partner pass migration first." }, { status: 503 });
  return NextResponse.json({ ok: true, code: rawCode, expiresAt: requestedExpiry.toISOString() });
}

export async function PATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!isAdmin(user)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || body.isActive !== false) {
    return NextResponse.json({ error: "A valid pass ID is required." }, { status: 400 });
  }
  const { data, error } = await supabase.from("partner_complimentary_passes")
    .update({ is_active: false }).eq("id", id).is("redeemed_at", null).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not revoke this pass." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "Unused pass not found; a redeemed pass cannot be revoked." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
