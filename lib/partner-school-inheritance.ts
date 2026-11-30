import { supabase } from "@/lib/supabase";

/**
 * A partner-managed school always uses its partner's white-label settings.
 * School credentials are deliberately not used as a fallback: otherwise a
 * principal could silently switch a reseller's student collections away from
 * the partner account.
 */
export type PartnerSchoolInheritance = {
  partnerId: string;
  brandName: string | null;
  customDomain: string | null;
  domainVerified: boolean;
  gatewayKeyId: string | null;
  gatewaySecretEncrypted: string | null;
};

export async function getPartnerSchoolInheritance(schoolId: string): Promise<PartnerSchoolInheritance | null> {
  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("partner_id")
    .eq("id", schoolId)
    .maybeSingle();

  if (schoolError || !school?.partner_id) return null;

  const { data: partner, error: partnerError } = await supabase
    .from("partners")
    .select("id,company,brand_name,custom_domain,domain_verified,gateway_key_id,gateway_secret_encrypted")
    .eq("id", school.partner_id)
    .maybeSingle();

  if (partnerError || !partner) return null;

  return {
    partnerId: partner.id,
    brandName: partner.brand_name || partner.company || null,
    customDomain: partner.custom_domain || null,
    domainVerified: Boolean(partner.domain_verified),
    gatewayKeyId: partner.gateway_key_id || null,
    gatewaySecretEncrypted: partner.gateway_secret_encrypted || null,
  };
}
