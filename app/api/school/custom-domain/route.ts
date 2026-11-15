import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

const PROXY_WORKER_HOST =
  process.env.PARTNER_PROXY_WORKER_HOST ||
  "brainorax-proxy.samirsalodiya.workers.dev";

// Lightweight CNAME check via Cloudflare DoH (free, no API key)
async function checkCname(domain: string): Promise<string | null> {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=CNAME`;
    const res = await fetch(url, { headers: { Accept: "application/dns-json" } });
    if (!res.ok) return null;
    const data = await res.json();
    const answer = data?.Answer?.find((a: { type: number }) => a.type === 5);
    return answer?.data?.replace(/\.$/, "") ?? null;
  } catch {
    return null;
  }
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
    if (!domain || !/^[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]{0,61}[a-z0-9])?)+$/.test(domain)) {
      return NextResponse.json({ error: "Enter a valid domain like students.yourschool.com" }, { status: 400 });
    }
    if (domain.includes("brainorax") || domain.includes("workers.dev")) {
      return NextResponse.json({ error: "Cannot use Brainorax or Workers domains." }, { status: 400 });
    }
    // Check uniqueness across both schools and partners
    const { data: existing } = await supabase.from("schools").select("id").eq("custom_domain", domain).maybeSingle();
    if (existing && existing.id !== user.schoolId) {
      return NextResponse.json({ error: "This domain is already in use by another school." }, { status: 409 });
    }
    const { error } = await supabase.from("schools").update({
      custom_domain: domain,
      domain_verified: false,
      domain_verified_at: null,
    }).eq("id", user.schoolId);
    if (error) return NextResponse.json({ error: "Could not save domain." }, { status: 503 });
    return NextResponse.json({ ok: true, domain });
  }

  // ── VERIFY ────────────────────────────────────────────────────────
  if (action === "verify") {
    const domainToCheck = school.custom_domain;
    if (!domainToCheck) return NextResponse.json({ error: "No domain saved yet." }, { status: 400 });

    const actualCname = await checkCname(domainToCheck);
    if (!actualCname) {
      return NextResponse.json({
        verified: false,
        message: `❌ CNAME record not found yet for ${domainToCheck}. Add the CNAME record and try again after 15–60 minutes.`,
      });
    }
    if (!actualCname.includes(PROXY_WORKER_HOST.replace("https://", "").split("/")[0])) {
      return NextResponse.json({
        verified: false,
        message: `❌ CNAME points to "${actualCname}" but should point to "${PROXY_WORKER_HOST}". Update your DNS record.`,
      });
    }
    await supabase.from("schools").update({
      domain_verified: true,
      domain_verified_at: new Date().toISOString(),
    }).eq("id", user.schoolId);
    return NextResponse.json({ verified: true, message: `✅ Domain ${domainToCheck} is verified and active!` });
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
