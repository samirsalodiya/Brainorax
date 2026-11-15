import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!;

export async function middleware(request: NextRequest) {
  // Pick up the custom domain forwarded by the Cloudflare Worker
  const customDomain =
    request.headers.get("x-custom-domain") ||
    request.headers.get("x-partner-domain") ||  // legacy header
    null;

  if (!customDomain) return NextResponse.next();

  // Skip for API routes, static files, and Next.js internals
  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    const res = NextResponse.next();
    res.headers.set("x-custom-domain", customDomain);
    return res;
  }

  // Lazy Supabase lookup to identify domain type (partner or school)
  try {
    const sb = createClient(supabaseUrl, supabaseKey);

    // 1. Check partners table
    const { data: partner } = await sb
      .from("partners")
      .select("id,brand_name,logo_url,domain_verified")
      .eq("custom_domain", customDomain)
      .maybeSingle();

    if (partner && partner.domain_verified) {
      const res = NextResponse.next();
      res.headers.set("x-partner-domain", customDomain);
      res.headers.set("x-partner-id", partner.id);
      res.headers.set("x-custom-domain", customDomain);
      if (partner.brand_name) res.headers.set("x-brand-name", partner.brand_name);
      if (partner.logo_url) res.headers.set("x-brand-logo", partner.logo_url);
      return res;
    }

    // 2. Check schools table
    const { data: school } = await sb
      .from("schools")
      .select("id,name,logo_url,domain_verified")
      .eq("custom_domain", customDomain)
      .maybeSingle();

    if (school && school.domain_verified) {
      const res = NextResponse.next();
      res.headers.set("x-school-domain", customDomain);
      res.headers.set("x-school-id", school.id);
      res.headers.set("x-custom-domain", customDomain);
      if (school.name) res.headers.set("x-brand-name", school.name);
      if (school.logo_url) res.headers.set("x-brand-logo", school.logo_url);
      return res;
    }
  } catch {
    // On error, pass through without breaking
  }

  // Domain found but not yet verified — just pass the raw domain
  const res = NextResponse.next();
  res.headers.set("x-custom-domain", customDomain);
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
