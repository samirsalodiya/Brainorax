import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";
import {
  CloudflareSaasError,
  deleteCloudflareCustomHostname,
  ensureCloudflareCustomHostname,
  findCloudflareCustomHostname,
  getCloudflareCustomHostname,
  getCloudflareSaasConfigIssue,
  getCloudflareSaasConfig,
  type CloudflareCustomHostname,
} from "@/lib/cloudflare-saas";

const DOMAIN_PATTERN = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const CLOUDFLARE_CONFIG_ERROR = "Automatic domain setup is not configured yet. Contact Brainorax support to finish Cloudflare setup.";

function cloudflareConfigurationMessage() {
  return getCloudflareSaasConfigIssue() || CLOUDFLARE_CONFIG_ERROR;
}

async function checkCname(domain: string): Promise<string | null> {
  const resolvers = [
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=CNAME`,
    `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=CNAME`,
  ];
  const results = await Promise.allSettled(resolvers.map(async (url) => {
    const response = await fetch(url, {
      headers: { Accept: "application/dns-json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const answer = data?.Answer?.find((record: { type: number }) => record.type === 5);
    return typeof answer?.data === "string" ? answer.data.replace(/\.$/, "").toLowerCase() : null;
  }));
  return results.map((result) => result.status === "fulfilled" ? result.value : null).find(Boolean) || null;
}

async function checkHttps(domain: string): Promise<boolean> {
  try {
    await fetch(`https://${domain}/`, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return true;
  } catch {
    return false;
  }
}

async function readHostname(domain: string): Promise<CloudflareCustomHostname> {
  const hostname = await ensureCloudflareCustomHostname(domain);
  return hostname.id ? getCloudflareCustomHostname(hostname.id) : hostname;
}

async function syncSchoolDomain(schoolId: string, domain: string, previousVerified = false, previousVerifiedAt: string | null = null) {
  const config = getCloudflareSaasConfig();
  if (!config) {
    return { configured: false as const, cnameTarget: null, dnsVerified: false, httpsReady: false, hostnameStatus: null, sslStatus: null, verifiedAt: null };
  }

  const hostname = await readHostname(domain);
  const actualCname = await checkCname(domain);
  const dnsVerified = actualCname === config.cnameTarget;
  const hostnameStatus = hostname.status || "pending";
  const sslStatus = hostname.ssl?.status || "initializing";
  const httpsReady = dnsVerified && hostnameStatus === "active" && sslStatus === "active" && await checkHttps(domain);
  const wasReady = httpsReady;
  const checkedAt = new Date().toISOString();
  const verifiedAt = wasReady ? (previousVerified && previousVerifiedAt ? previousVerifiedAt : checkedAt) : null;

  await supabase.from("schools").update({
    domain_verified: wasReady,
    domain_verified_at: verifiedAt,
  }).eq("id", schoolId);

  return {
    configured: true as const,
    cnameTarget: config.cnameTarget,
    dnsVerified,
    actualCname,
    httpsReady,
    verifiedAt,
    hostnameStatus,
    sslStatus,
    verificationErrors: hostname.verification_errors || [],
    certificateErrors: hostname.ssl?.validation_errors?.map((error) => error.message).filter(Boolean) || [],
  };
}

function readinessMessage(domain: string, status: Awaited<ReturnType<typeof syncSchoolDomain>>) {
  if (!status.configured) return cloudflareConfigurationMessage();
  if (!status.dnsVerified) {
    return status.actualCname
      ? `CNAME currently points to ${status.actualCname}. Update it to ${status.cnameTarget}, then status will refresh automatically.`
      : `Add the CNAME record for ${domain} pointing to ${status.cnameTarget}. DNS and certificate status will refresh automatically.`;
  }
  if (!status.httpsReady) {
    return `CNAME is connected. Cloudflare hostname: ${status.hostnameStatus}; certificate: ${status.sslStatus}. Setup will refresh automatically while Cloudflare provisions HTTPS.`;
  }
  return `DNS and HTTPS are active for ${domain}. New invitation links can use this domain.`;
}

// GET /api/school/custom-domain — provision missing hostnames and refresh DNS/TLS status.
export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.schoolId || (user.role !== "school" && user.role !== "teacher")) {
    return NextResponse.json({ error: "School login required" }, { status: 401 });
  }
  if (user.role !== "school") {
    return NextResponse.json({ error: "Only the school admin can manage custom domain." }, { status: 403 });
  }

  const inheritance = await getPartnerSchoolInheritance(user.schoolId);
  if (inheritance) {
    return NextResponse.json({
      domain: inheritance.customDomain,
      verified: inheritance.domainVerified,
      verifiedAt: null,
      managedByPartner: true,
      partnerBrandName: inheritance.brandName,
    });
  }

  const { data, error } = await supabase
    .from("schools")
    .select("custom_domain,domain_verified,domain_verified_at")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load custom-domain status. Apply the school domain migration and try again." }, { status: 503 });

  const domain = data?.custom_domain || null;
  if (!domain) return NextResponse.json({ domain: null, verified: false, httpsReady: false, configured: Boolean(getCloudflareSaasConfig()) });
  try {
    const status = await syncSchoolDomain(user.schoolId, domain, Boolean(data?.domain_verified), data?.domain_verified_at || null);
    return NextResponse.json({
      domain,
      verified: status.httpsReady,
      verifiedAt: status.verifiedAt,
      httpsReady: status.httpsReady,
      configured: status.configured,
      cnameTarget: status.cnameTarget,
      dnsVerified: status.dnsVerified,
      hostnameStatus: status.hostnameStatus,
      sslStatus: status.sslStatus,
      message: readinessMessage(domain, status),
    });
  } catch (error) {
    return NextResponse.json({
      domain,
      verified: false,
      httpsReady: false,
      configured: true,
      cnameTarget: getCloudflareSaasConfig()?.cnameTarget || null,
      hostnameStatus: null,
      sslStatus: null,
      message: error instanceof Error ? error.message : "Could not refresh Cloudflare hostname status.",
    });
  }
}

// POST /api/school/custom-domain — save, provision, refresh, or remove a hostname.
export async function POST(request: NextRequest) {
  try {
  const user = await getSessionUser();
  if (!user || !user.schoolId || user.role !== "school") {
    return NextResponse.json({ error: "School admin login required" }, { status: 401 });
  }

  const inheritance = await getPartnerSchoolInheritance(user.schoolId);
  if (inheritance) {
    return NextResponse.json({
      error: `${inheritance.brandName || "Your partner"} manages this school domain. The school automatically uses the partner domain and cannot replace it.`,
    }, { status: 403 });
  }

  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("demo_only,payment_status,plan_code,custom_domain,domain_verified,domain_verified_at")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (schoolError) return NextResponse.json({ error: "Apply the school custom-domain migration before continuing." }, { status: 503 });
  if (!school) return NextResponse.json({ error: "School not found." }, { status: 404 });

  const isDemo = school.demo_only || !["paid", "complimentary"].includes(school.payment_status || "");
  if (isDemo) return NextResponse.json({ error: "Custom domain is available only for paid school plans." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const { action, domain } = body as { action: "save" | "verify" | "remove"; domain?: string };

  if (action === "save") {
    const normalizedDomain = (domain || "").trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/\.$/, "");
    if (!normalizedDomain || !DOMAIN_PATTERN.test(normalizedDomain)) {
      return NextResponse.json({ error: "Enter a valid app subdomain like app.yourschool.com" }, { status: 400 });
    }
    if (normalizedDomain.includes("brainorax") || normalizedDomain.includes("workers.dev")) {
      return NextResponse.json({ error: "Cannot use Brainorax or Workers domains." }, { status: 400 });
    }
    const labels = normalizedDomain.split(".");
    if (labels.length < 3) return NextResponse.json({ error: "Use a dedicated subdomain such as app.yourschool.com; root domains are not supported." }, { status: 400 });
    const config = getCloudflareSaasConfig();
    if (!config) return NextResponse.json({ error: cloudflareConfigurationMessage() }, { status: 503 });

    const [{ data: existingSchool }, { data: existingPartner }] = await Promise.all([
      supabase.from("schools").select("id").eq("custom_domain", normalizedDomain).maybeSingle(),
      supabase.from("partners").select("id").eq("custom_domain", normalizedDomain).maybeSingle(),
    ]);
    if ((existingSchool && existingSchool.id !== user.schoolId) || existingPartner) {
      return NextResponse.json({ error: "This domain is already in use by another workspace." }, { status: 409 });
    }

    let hostname: CloudflareCustomHostname;
    try {
      hostname = await ensureCloudflareCustomHostname(normalizedDomain);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Cloudflare could not create this hostname.";
      console.error("[school-custom-domain] Cloudflare hostname provisioning failed", {
        hostname: normalizedDomain,
        status: error instanceof CloudflareSaasError ? error.status : null,
        codes: error instanceof CloudflareSaasError ? error.codes : [],
        message,
      });
      // Vercel treats application-level 502 responses as gateway failures and
      // may replace the JSON body with its HTML error page. 424 preserves the
      // actionable JSON response while still describing an upstream failure.
      return NextResponse.json({ error: message }, { status: 424 });
    }
    const { error } = await supabase.from("schools").update({
      custom_domain: normalizedDomain,
      domain_verified: false,
      domain_verified_at: null,
    }).eq("id", user.schoolId);
    if (error) return NextResponse.json({ error: "Cloudflare created the hostname, but the school record could not be updated. Contact support." }, { status: 503 });

    return NextResponse.json({
      ok: true,
      domain: normalizedDomain,
      configured: true,
      hostnameStatus: hostname.status || "pending",
      sslStatus: hostname.ssl?.status || "initializing",
      cnameTarget: config.cnameTarget,
      dnsVerified: false,
      httpsReady: false,
      message: `Cloudflare setup started for ${normalizedDomain}. Add the CNAME to ${config.cnameTarget}; DNS and HTTPS status will refresh automatically.`,
    });
  }

  if (action === "verify") {
    const domainToCheck = school.custom_domain;
    if (!domainToCheck) return NextResponse.json({ error: "No domain saved yet." }, { status: 400 });
    if (!getCloudflareSaasConfig()) return NextResponse.json({ error: cloudflareConfigurationMessage() }, { status: 503 });
    try {
      const status = await syncSchoolDomain(user.schoolId, domainToCheck, Boolean(school.domain_verified), school.domain_verified_at || null);
      return NextResponse.json({
        verified: status.httpsReady,
        ...status,
        message: readinessMessage(domainToCheck, status),
      });
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Could not refresh Cloudflare status." }, { status: 424 });
    }
  }

  if (action === "remove") {
    const existingHostname = school.custom_domain ? await findCloudflareCustomHostname(school.custom_domain).catch(() => null) : null;
    if (existingHostname?.id) {
      try {
        await deleteCloudflareCustomHostname(existingHostname.id);
      } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Could not remove the Cloudflare hostname." }, { status: 424 });
      }
    }
    const { error } = await supabase.from("schools").update({
      custom_domain: null,
      domain_verified: false,
      domain_verified_at: null,
    }).eq("id", user.schoolId);
    if (error) return NextResponse.json({ error: "Could not remove the custom domain." }, { status: 503 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error.";
    console.error("[school-custom-domain] Unhandled POST failure:", message);
    return NextResponse.json(
      { error: `Custom domain setup failed: ${message}` },
      { status: 500 },
    );
  }
}
