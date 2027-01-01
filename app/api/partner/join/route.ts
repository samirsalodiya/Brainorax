import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createPartnerDemoSchool, parsePartnerSchoolInput } from "@/lib/partner-school-create";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

async function loadInvite(token: string, requireAvailableSlot = true) {
  const { data: invite } = await supabase
    .from("partner_school_invites")
    .select("id,partner_id,max_uses,used_count,expires_at,revoked_at")
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (!invite || invite.revoked_at || (requireAvailableSlot && (new Date(invite.expires_at).getTime() <= Date.now() || invite.used_count >= invite.max_uses))) return null;
  const { data: partner } = await supabase
    .from("partners")
    .select("id,company,brand_name,logo_url,plan_code,status")
    .eq("id", invite.partner_id)
    .maybeSingle();
  if (!partner || partner.status === "blocked") return null;
  return { invite, partner };
}

// GET /api/partner/join?token= — validate link and return partner branding
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  if (!token) return NextResponse.json({ error: "Invite link is missing." }, { status: 400 });
  // Keep a valid invite URL useful for sign-in after its registration slots
  // have been used or the registration window has closed.
  const found = await loadInvite(token, false);
  if (!found) return NextResponse.json({ error: "This invite link is invalid, expired, or fully used. Please contact your administrator." }, { status: 404 });
  const isDemo = found.partner.plan_code === "demo";
  return NextResponse.json({
    partner: {
      // Demo partners never show their own branding.
      name: isDemo ? "Brainorax" : found.partner.brand_name || found.partner.company,
      logoUrl: isDemo ? null : found.partner.logo_url,
    },
    demoHours: 48,
    canRegister: new Date(found.invite.expires_at).getTime() > Date.now() && found.invite.used_count < found.invite.max_uses,
  });
}

// POST /api/partner/join — register institution via partner invite
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.token || "");
  if (!token) return NextResponse.json({ error: "Invite link is missing." }, { status: 400 });

  const input = parsePartnerSchoolInput(body);
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });

  const found = await loadInvite(token);
  if (!found) return NextResponse.json({ error: "This invite link is invalid, expired, or fully used. Please contact your administrator." }, { status: 404 });

  const tokenHash = hashToken(token);
  const { error: consumeErr } = await supabase.rpc("partner_consume_school_invite", { p_token_hash: tokenHash });
  if (consumeErr) return NextResponse.json({ error: "This invite link is no longer available. Please contact your administrator." }, { status: 409 });

  const result = await createPartnerDemoSchool({ id: found.partner.id, planCode: found.partner.plan_code }, input);
  if (!result.ok) {
    await supabase.rpc("partner_release_school_invite", { p_token_hash: tokenHash });
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await setSession(result.principalId);
  return NextResponse.json({ ok: true, redirect: "/school/dashboard", demoExpiresAt: result.expiresAt }, { status: 201 });
}
