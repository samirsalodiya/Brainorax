import { NextRequest, NextResponse } from "next/server";
import { getPartnerSession } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";

// DNS-over-HTTPS check using Cloudflare's free public resolver (no API key needed)
async function checkCname(domain: string): Promise<string | null> {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=CNAME`;
    const res = await fetch(url, {
      headers: { Accept: "application/dns-json" },
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    const data: { Answer?: { data: string }[] } = await res.json();
    const cname = data.Answer?.[0]?.data?.replace(/\.$/, "") || null;
    return cname;
  } catch {
    return null;
  }
}

// GET /api/partner/custom-domain — return current domain + status
export async function GET() {
  const partner = await getPartnerSession();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("partners")
    .select("custom_domain,domain_verified,domain_verified_at")
    .eq("id", partner.id)
    .maybeSingle();

  return NextResponse.json({
    domain: data?.custom_domain || null,
    verified: data?.domain_verified || false,
    verifiedAt: data?.domain_verified_at || null,
  });
}

// POST /api/partner/custom-domain — save or verify domain
export async function POST(request: NextRequest) {
  const partner = await getPartnerSession();
  if (!partner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Demo partners cannot use custom domains
  if (partner.planCode === "demo") {
    return NextResponse.json(
      { error: "Custom domains are available on paid plans only. Please upgrade your plan." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const action: "save" | "verify" | "remove" = body.action || "save";

  if (action === "remove") {
    await supabase
      .from("partners")
      .update({ custom_domain: null, domain_verified: false, domain_verified_at: null })
      .eq("id", partner.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "verify") {
    // Look up current domain
    const { data } = await supabase
      .from("partners")
      .select("custom_domain")
      .eq("id", partner.id)
      .maybeSingle();

    if (!data?.custom_domain) {
      return NextResponse.json({ error: "No domain saved yet. Please save your domain first." }, { status: 400 });
    }

    // Expected CNAME target (the Cloudflare Worker URL)
    const expectedCname = process.env.PARTNER_PROXY_WORKER_HOST || "brainorax-proxy.samirsalodiya.workers.dev";
    const actualCname = await checkCname(data.custom_domain);

    if (!actualCname) {
      return NextResponse.json({
        verified: false,
        message: "Could not resolve DNS for your domain. CNAME may not have propagated yet (can take up to 24 hours).",
      });
    }

    const matches = actualCname.toLowerCase().includes(expectedCname.toLowerCase()) ||
                    expectedCname.toLowerCase().includes(actualCname.toLowerCase());

    if (matches) {
      await supabase
        .from("partners")
        .update({ domain_verified: true, domain_verified_at: new Date().toISOString() })
        .eq("id", partner.id);
      return NextResponse.json({ verified: true, message: "✅ Domain verified! Your custom domain is now active." });
    } else {
      return NextResponse.json({
        verified: false,
        actualCname,
        expectedCname,
        message: `CNAME points to "${actualCname}" but should point to "${expectedCname}". Please update your DNS.`,
      });
    }
  }

  // action === "save"
  const rawDomain = (body.domain || "").toLowerCase().trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
  if (!rawDomain) return NextResponse.json({ error: "Domain is required." }, { status: 400 });

  // Basic domain validation
  const domainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
  if (!domainRegex.test(rawDomain)) {
    return NextResponse.json({ error: "Invalid domain format. Use format: app.yourdomain.com" }, { status: 400 });
  }

  // Check domain not already in use by another partner
  const { data: existing } = await supabase
    .from("partners")
    .select("id")
    .eq("custom_domain", rawDomain)
    .neq("id", partner.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "This domain is already in use by another partner." }, { status: 409 });
  }

  await supabase
    .from("partners")
    .update({ custom_domain: rawDomain, domain_verified: false, domain_verified_at: null })
    .eq("id", partner.id);

  return NextResponse.json({ ok: true, domain: rawDomain });
}
