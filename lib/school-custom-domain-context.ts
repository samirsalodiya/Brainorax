import { supabase } from "@/lib/supabase";

type SchoolDomain = {
  id: string;
  tenant_slug: string | null;
  custom_domain: string | null;
  domain_verified: boolean;
};

export async function getSchoolCustomDomainContext(request: Request) {
  const forwardedDomain = request.headers.get("x-custom-domain")?.trim().toLowerCase() || "";
  const customDomain = forwardedDomain.replace(/:\d+$/, "").replace(/\.$/, "");
  if (!customDomain) return { customDomain: null, school: null, error: null };
  if (!/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(customDomain)) {
    return { customDomain, school: null, error: null };
  }

  const { data, error } = await supabase
    .from("schools")
    .select("id,tenant_slug,custom_domain,domain_verified")
    .eq("custom_domain", customDomain)
    .maybeSingle();

  return {
    customDomain,
    school: (data as SchoolDomain | null) || null,
    error,
  };
}
