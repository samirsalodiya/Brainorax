import crypto, { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requirePartner, isPartnerPlanActive } from "@/lib/partner-session";
import { DEMO_PARTNER_MAX_SCHOOLS } from "@/lib/partner-school-create";
import { decryptSchoolInviteToken, encryptSchoolInviteToken } from "@/lib/school-invite-token";
import { supabase } from "@/lib/supabase";
import { isCommissionPartnerPlan } from "@/lib/partner-plans";
import { ensurePartnerRegistrationInvite, getPartnerRegistrationOrigin } from "@/lib/partner-registration-invite";

const INVITE_DAYS = 30;

async function slotInfo(partner: { id: string; planCode: string; maxSchools: number }) {
  const isDemo = partner.planCode === "demo";
  const isCommission = isCommissionPartnerPlan(partner.planCode);
  const unlimited = isCommission || partner.planCode === "license_2m";
  const [{ count: active }, { count: total }] = await Promise.all([
    supabase.from("schools").select("id", { count: "exact", head: true }).eq("partner_id", partner.id).eq("demo_only", false),
    supabase.from("schools").select("id", { count: "exact", head: true }).eq("partner_id", partner.id),
  ]);
  const maxSchools = unlimited ? 2_147_483_647 : isDemo ? DEMO_PARTNER_MAX_SCHOOLS : partner.maxSchools;
  const used = isDemo ? total || 0 : active || 0;
  return { isDemo, isCommission, unlimited, maxSchools, activeSchools: active || 0, remaining: Math.max(0, maxSchools - used) };
}

export async function GET(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  // Keep one reusable registration link available for an active two-month license.
  // Its URL is rebuilt from the verified custom domain on every dashboard refresh.
  if (partner.planCode === "license_2m" && isPartnerPlanActive(partner)) {
    try { await ensurePartnerRegistrationInvite(partner.id, request.nextUrl.origin); }
    catch (error) { console.error("Partner registration link refresh failed:", error); }
  }

  const [{ data, error }, slots] = await Promise.all([
    supabase.from("partner_school_invites").select("id,max_uses,used_count,expires_at,revoked_at,created_at,token_encrypted").eq("partner_id", partner.id).order("created_at", { ascending: false }),
    slotInfo(partner),
  ]);
  if (error) return NextResponse.json({ error: "Could not load invite links." }, { status: 503 });

  const inviteOrigin = await getPartnerRegistrationOrigin(partner.id, request.nextUrl.origin);

  const invites = (data || []).map(({ token_encrypted, ...inv }) => {
    const token = decryptSchoolInviteToken(token_encrypted);
    return { ...inv, expired: new Date(inv.expires_at).getTime() <= Date.now(), inviteUrl: token ? `${inviteOrigin}/partner/join?token=${encodeURIComponent(token)}` : null };
  });
  return NextResponse.json({ invites, slots });
}

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  if (!isPartnerPlanActive(partner) && partner.planCode !== "demo") {
    return NextResponse.json({ error: "Your partner plan has expired. Please renew to invite schools." }, { status: 403 });
  }

  const slots = await slotInfo(partner);
  if (slots.remaining <= 0) {
    return NextResponse.json({ error: slots.isDemo ? "Demo partners can invite only 1 school. Purchase a plan to invite more." : "All school slots in your plan are used. Upgrade your plan to invite more schools." }, { status: 409 });
  }

  const body = await request.json().catch(() => ({}));
  const requested = Math.floor(Number(body.maxUses) || (slots.isCommission ? 2_147_483_647 : slots.remaining));
  const maxUses = Math.min(Math.max(1, requested), slots.remaining);

  const token = randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase.from("partner_school_invites").insert({
    partner_id: partner.id,
    token_hash: tokenHash,
    token_encrypted: encryptSchoolInviteToken(token),
    max_uses: maxUses,
    expires_at: expiresAt,
  });
  if (error) {
    console.error("Partner invite create failed:", error.message);
    return NextResponse.json({ error: "Could not create invite link. Please retry." }, { status: 503 });
  }
  const inviteOrigin = await getPartnerRegistrationOrigin(partner.id, request.nextUrl.origin);
  return NextResponse.json({ ok: true, inviteUrl: `${inviteOrigin}/partner/join?token=${encodeURIComponent(token)}`, maxUses, expiresAt }, { status: 201 });
}
