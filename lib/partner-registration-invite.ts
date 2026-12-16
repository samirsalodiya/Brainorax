import { createHash, randomBytes } from "node:crypto";
import { decryptSchoolInviteToken, encryptSchoolInviteToken } from "@/lib/school-invite-token";
import { supabase } from "@/lib/supabase";

const MAX_LINK_USES = 2_147_483_647;
const LICENSE_LINK_DAYS = 60;

export async function getPartnerRegistrationOrigin(partnerId: string, fallbackOrigin: string) {
  const { data } = await supabase
    .from("partners")
    .select("custom_domain,domain_verified")
    .eq("id", partnerId)
    .maybeSingle();

  if (data?.domain_verified && data.custom_domain) return `https://${data.custom_domain}`;
  return fallbackOrigin;
}

export async function ensurePartnerRegistrationInvite(partnerId: string, fallbackOrigin: string) {
  const now = new Date();
  const { data: existing, error: existingError } = await supabase
    .from("partner_school_invites")
    .select("max_uses,used_count,expires_at,token_encrypted")
    .eq("partner_id", partnerId)
    .is("revoked_at", null)
    .gt("expires_at", now.toISOString())
    .order("created_at", { ascending: false })
    .limit(20);
  if (existingError) throw new Error("Could not check existing school invitation links.");

  const activeLink = (existing || []).find((invite) => invite.max_uses === MAX_LINK_USES && invite.used_count < invite.max_uses && decryptSchoolInviteToken(invite.token_encrypted));
  const origin = await getPartnerRegistrationOrigin(partnerId, fallbackOrigin);
  if (activeLink) {
    const token = decryptSchoolInviteToken(activeLink.token_encrypted);
    if (token) return `${origin}/partner/join?token=${encodeURIComponent(token)}`;
  }

  const token = randomBytes(32).toString("base64url");
  const hash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(now.getTime() + LICENSE_LINK_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { error } = await supabase.from("partner_school_invites").insert({
    partner_id: partnerId,
    token_hash: hash,
    token_encrypted: encryptSchoolInviteToken(token),
    max_uses: MAX_LINK_USES,
    expires_at: expiresAt,
  });
  if (error) throw new Error("Could not create the school invitation link.");
  return `${origin}/partner/join?token=${encodeURIComponent(token)}`;
}
