import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

const PROXY_WORKER_HOST =
  process.env.PARTNER_PROXY_WORKER_HOST ||
  "brainorax-proxy.samirsalodiya.workers.dev";

async function checkHttps(domain: string): Promise<boolean> {
  try {
    await fetch(`https://${domain}/`, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return true;
  } catch {
    return false;
  }
}

// Query two public DNS-over-HTTPS resolvers so a stale or lagging resolver
// does not incorrectly keep a correctly configured custom hostname pending.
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

function getRegisteredBaseDomain(domain: string) {
  const labels = domain.split(".");
  const commonMultiPartSuffixes = new Set(["co.in", "com.in", "org.in", "net.in", "co.uk", "org.uk", "com.au", "net.au", "co.nz", "com.sg"]);
  const suffixLength = labels.length >= 3 && commonMultiPartSuffixes.has(labels.slice(-2).join(".")) ? 2 : 1;
  return labels.slice(-(suffixLength + 1)).join(".");
}

function isApexDomain(domain: string) {
  return domain === getRegisteredBaseDomain(domain);
}

// GET /api/school/custom-domain — return current domain + status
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

  const { data } = await supabase
    .from("schools")
    .select("custom_domain,domain_verified,domain_verified_at")
    .eq("id", user.schoolId)
    .maybeSingle();

  return NextResponse.json({
    domain: data?.custom_domain ?? null,
    verified: data?.domain_verified ?? false,
    verifiedAt: data?.domain_verified_at ?? null,
    httpsReady: data?.custom_domain && data?.domain_verified ? await checkHttps(data.custom_domain) : false,
  });
}

// POST /api/school/custom-domain — save / verify / remove
export async function POST(request: NextRequest) {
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

  // Check school has paid plan (not demo)
  const { data: school } = await supabase
    .from("schools")
    .select("demo_only,payment_status,plan_code,custom_domain")
    .eq("id", user.schoolId)
    .maybeSingle();

  if (!school) return NextResponse.json({ error: "School not found." }, { status: 404 });

  const isDemo = school.demo_only || !["paid", "complimentary"].includes(school.payment_status || "");
  if (isDemo) {
    return NextResponse.json({ error: "Custom domain is available only for paid school plans." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const { action, domain } = body as { action: "save" | "verify" | "remove"; domain?: string };

  // ── SAVE ──────────────────────────────────────────────────────────
  if (action === "save") {
    const normalizedDomain = (domain || "").trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/\.$/, "");
    if (!normalizedDomain || !/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?)+$/.test(normalizedDomain)) {
      return NextResponse.json({ error: "Enter a valid domain like students.yourschool.com" }, { status: 400 });
    }
    if (normalizedDomain.includes("brainorax") || normalizedDomain.includes("workers.dev")) {
      return NextResponse.json({ error: "Cannot use Brainorax or Workers domains." }, { status: 400 });
    }
    // Check uniqueness across both schools and partners
    const { data: existing } = await supabase.from("schools").select("id").eq("custom_domain", normalizedDomain).maybeSingle();
    if (existing && existing.id !== user.schoolId) {
      return NextResponse.json({ error: "This domain is already in use by another school." }, { status: 409 });
    }
    const { error } = await supabase.from("schools").update({
      custom_domain: normalizedDomain,
      domain_verified: false,
      domain_verified_at: null,
    }).eq("id", user.schoolId);
    if (error) return NextResponse.json({ error: "Could not save domain." }, { status: 503 });
    return NextResponse.json({ ok: true, domain: normalizedDomain });
  }

  // ── VERIFY ────────────────────────────────────────────────────────
  if (action === "verify") {
    const domainToCheck = school.custom_domain;
    if (!domainToCheck) return NextResponse.json({ error: "No domain saved yet." }, { status: 400 });

    const actualCname = await checkCname(domainToCheck);
    if (!actualCname) {
      const apex = isApexDomain(domainToCheck);
      const recommendedHost = `students.${getRegisteredBaseDomain(domainToCheck)}`;
      return NextResponse.json({
        verified: false,
        message: apex
          ? `❌ No CNAME is visible for ${domainToCheck}. A standard CNAME at @ can conflict with root A/AAAA records. Use the unused subdomain ${recommendedHost} and set the CNAME host/name to students; this keeps existing www records unchanged.`
          : `❌ No CNAME is visible yet for ${domainToCheck}. Set the DNS record host/name to the subdomain shown above, point it to ${PROXY_WORKER_HOST}, then try verification again after DNS updates propagate.`,
      });
    }
    const expectedTarget = PROXY_WORKER_HOST.replace(/^https?:\/\//, "").split("/")[0].replace(/\.$/, "").toLowerCase();
    if (actualCname !== expectedTarget) {
      const recommendedHost = `students.${getRegisteredBaseDomain(domainToCheck)}`;
      return NextResponse.json({
        verified: false,
        actualCname,
        message: `❌ ${domainToCheck} currently points to ${actualCname}, not ${expectedTarget}. If this host is already used by your website, keep it unchanged and use the free subdomain ${recommendedHost} with CNAME name students instead.`,
      });
    }
    await supabase.from("schools").update({
      domain_verified: true,
      domain_verified_at: new Date().toISOString(),
    }).eq("id", user.schoolId);
    const httpsReady = await checkHttps(domainToCheck);
    return NextResponse.json({
      verified: true,
      httpsReady,
      message: httpsReady
        ? `✅ DNS and HTTPS are ready for ${domainToCheck}. New invitation links can use this domain.`
        : `✅ DNS is verified for ${domainToCheck}, but HTTPS is not ready yet. DNS verification does not provision a browser certificate. Configure this hostname as a Cloudflare for SaaS custom hostname (or provision TLS and route it to the proxy), then verify again. Invitation links will keep using the secure Brainorax address until HTTPS works.`,
    });
  }

  // ── REMOVE ────────────────────────────────────────────────────────
  if (action === "remove") {
    await supabase.from("schools").update({
      custom_domain: null,
      domain_verified: false,
      domain_verified_at: null,
    }).eq("id", user.schoolId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
