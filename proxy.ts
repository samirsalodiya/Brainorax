import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!;

const studentPages = new Set([
  "/school/access",
  "/school/member-login",
  "/school/member-register",
  "/school/join",
  "/dashboard",
  "/assessment",
  // The dashboard assessment CTA uses this redirect route before opening
  // the student question page. Keep it inside the authenticated school portal.
  "/assessment/select",
  "/report",
  "/guide",
  "/ai-career-guidebook",
  "/pay",
]);

const studentApis = new Set([
  "/api/school/join",
  "/api/school/domain-register",
  "/api/school/master-link",
  "/api/school/master-register",
  "/api/school/member-login",
  "/api/auth/logout",
  "/api/auth/verify",
  "/api/me",
  "/api/assessment/start",
  "/api/assessment/answer",
  "/api/assessment/current",
  "/api/assessment/jobseeker-consent",
  "/api/account/institution",
  "/api/account/support-notifications",
  "/api/account/tools",
  "/api/account/roadmap-pdfs",
  "/api/account/monthly-personal-reports",
  "/api/account/guide-worksheets",
  "/api/report-pdf",
  "/api/translate",
  "/api/pdf",
  "/api/pay",
  "/api/pay/order",
  "/api/pay/verify",
  "/api/pay/coupon",
  "/api/pay/freecode",
  "/api/school/student-access",
  "/api/school/student-access/order",
  "/api/school/student-access/verify",
  "/api/school/offline-payment-codes",
]);

// School staff can use the school workspace from its verified custom domain.
// Each endpoint still performs its own staff/principal authorization; this
// set only lets the custom-domain proxy pass requests for that workspace UI.
const schoolStaffApis = new Set([
  "/api/school/billing-settings",
  "/api/school/invites",
  "/api/school/members",
  "/api/school/stats",
  "/api/school/student-reports",
  "/api/school/teacher-fees",
]);

const schoolStaffPages = new Set(["/school/dashboard"]);

function isStaticAsset(pathname: string) {
  if (pathname.startsWith("/api/")) return false;
  return pathname.startsWith("/_next/")
    || pathname === "/favicon.ico"
    || pathname === "/manifest.webmanifest"
    || pathname === "/ai-career-guidebook-60.html"
    || pathname === "/ai-career-guidebook-content-60-v2.html"
    || pathname === "/ai-career-guidebook-content-60-v3.html"
    || pathname === "/ai-career-guidebook-content-60-v4.html"
    || pathname === "/ai-career-guidebook-content-60-v5.html"
    || pathname === "/ai-career-guidebook-content-60-v6.html"
    // These public HTML documents are embedded in authenticated student
    // pages. The report iframe receives account-specific data from its
    // authenticated parent via postMessage; the documents themselves are
    // static and contain no student data.
    || ((pathname.startsWith("/reports/") || pathname.startsWith("/roadmaps/")) && /\.html$/i.test(pathname))
    || /\.(?:css|js|mjs|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|otf|json|webmanifest|txt)$/i.test(pathname);
}

function isStudentApi(pathname: string) {
  return studentApis.has(pathname)
    || pathname.startsWith("/api/assessment/")
    || pathname.startsWith("/api/pay/");
}

function portalLoginUrl(request: NextRequest, tenantSlug: string | null) {
  const loginUrl = new URL("/school/member-login", request.url);
  if (tenantSlug) loginUrl.searchParams.set("school", tenantSlug);
  return loginUrl;
}

function portalRegisterUrl(request: NextRequest, tenantSlug: string | null) {
  const registerUrl = new URL("/school/member-register", request.url);
  if (tenantSlug) registerUrl.searchParams.set("school", tenantSlug);
  return registerUrl;
}

function schoolJoinPath(pathname: string, tenantSlug: string | null) {
  if (pathname === "/school/join") return true;
  return Boolean(tenantSlug && pathname === `/school/${encodeURIComponent(tenantSlug)}/join`);
}

function portalResponseHeaders(customDomain: string, school: { id: string; name?: string | null; logo_url?: string | null }) {
  const response = NextResponse.next();
  response.headers.set("x-school-domain", customDomain);
  response.headers.set("x-school-id", school.id);
  response.headers.set("x-custom-domain", customDomain);
  if (school.name) response.headers.set("x-brand-name", school.name);
  if (school.logo_url) response.headers.set("x-brand-logo", school.logo_url);
  return response;
}

export async function proxy(request: NextRequest) {
  // Keep the legacy public URL from opening a standalone guidebook outside
  // the student's workspace. The authenticated workspace embeds this asset
  // with embed=1 and drives its pathway selector from the learning menu.
  if (["/ai-career-guidebook-60.html", "/ai-career-guidebook-content-60-v2.html", "/ai-career-guidebook-content-60-v3.html", "/ai-career-guidebook-content-60-v4.html", "/ai-career-guidebook-content-60-v5.html", "/ai-career-guidebook-content-60-v6.html"].includes(request.nextUrl.pathname)
    && request.nextUrl.searchParams.get("embed") !== "1") {
    const workspaceUrl = request.nextUrl.clone();
    workspaceUrl.pathname = "/ai-career-guidebook";
    workspaceUrl.searchParams.delete("embed");
    return NextResponse.redirect(workspaceUrl);
  }

  const customDomain = (request.headers.get("x-custom-domain") || request.headers.get("x-partner-domain") || "")
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");

  if (!customDomain) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (isStaticAsset(pathname)) {
    const response = NextResponse.next();
    response.headers.set("x-custom-domain", customDomain);
    return response;
  }

  try {
    const sb = createClient(supabaseUrl, supabaseKey);

    // Partner custom domains keep their existing partner portal behavior.
    const { data: partner } = await sb
      .from("partners")
      .select("id,brand_name,logo_url,domain_verified")
      .eq("custom_domain", customDomain)
      .maybeSingle();

    if (partner && partner.domain_verified) {
      const response = NextResponse.next();
      response.headers.set("x-partner-domain", customDomain);
      response.headers.set("x-partner-id", partner.id);
      response.headers.set("x-custom-domain", customDomain);
      if (partner.brand_name) response.headers.set("x-brand-name", partner.brand_name);
      if (partner.logo_url) response.headers.set("x-brand-logo", partner.logo_url);
      return response;
    }

    const { data: school } = await sb
      .from("schools")
      .select("id,name,logo_url,domain_verified,tenant_slug")
      .eq("custom_domain", customDomain)
      .maybeSingle();

    if (!school || !school.domain_verified) {
      return new NextResponse("This custom school portal is not active.", { status: 404 });
    }

    const tenantSlug = school.tenant_slug ? String(school.tenant_slug).toLowerCase() : null;

    // The school domain root opens student self-registration.
    if (pathname === "/") {
      return NextResponse.redirect(portalRegisterUrl(request, tenantSlug));
    }

    if (pathname.startsWith("/api/")) {
      if (!isStudentApi(pathname) && !schoolStaffApis.has(pathname)) {
        return NextResponse.json({ error: "This endpoint is not available on the student portal." }, { status: 404 });
      }
    } else {
      const allowedPage = studentPages.has(pathname)
        || schoolStaffPages.has(pathname)
        || schoolJoinPath(pathname, tenantSlug)
        || Boolean(tenantSlug && /^\/monthly-report\/[^/]+$/.test(pathname));

      if (!allowedPage) {
        return NextResponse.redirect(portalLoginUrl(request, tenantSlug));
      }

      // Always bind the login page to the school that owns this domain.
      if (pathname === "/school/member-login") {
        const requestedSlug = request.nextUrl.searchParams.get("school")?.trim().toLowerCase() || "";
        if (requestedSlug !== (tenantSlug || "")) {
          const loginUrl = portalLoginUrl(request, tenantSlug);
          return NextResponse.redirect(loginUrl);
        }
      }
      if (pathname === "/school/member-register") {
        const requestedSlug = request.nextUrl.searchParams.get("school")?.trim().toLowerCase() || "";
        if (requestedSlug !== (tenantSlug || "")) {
          return NextResponse.redirect(portalRegisterUrl(request, tenantSlug));
        }
      }
    }

    // All non-public portal pages require a session for this exact school.
    const openPortalRoutes = new Set([
      "/school/access",
      "/school/member-login",
      "/school/member-register",
      "/school/join",
      "/api/school/join",
      "/api/school/domain-register",
      "/api/school/master-link",
      "/api/school/master-register",
      "/api/school/member-login",
      "/api/me",
      "/api/auth/logout",
    ]);
    const isJoinPage = schoolJoinPath(pathname, tenantSlug);
    if (!openPortalRoutes.has(pathname) && !isJoinPage) {
      const sessionId = request.cookies.get("aptora_session")?.value;
      if (!sessionId) {
        if (pathname.startsWith("/api/")) {
          return NextResponse.json({ error: "Student sign-in required." }, { status: 401 });
        }
        return NextResponse.redirect(portalLoginUrl(request, tenantSlug));
      }

      const { data: member, error: memberError } = await sb
        .from("users")
        .select("role,school_id")
        .eq("id", sessionId)
        .maybeSingle();

      if (memberError) {
        return new NextResponse("Could not verify this student session. Retry shortly.", { status: 503 });
      }
      const staffRequest = schoolStaffPages.has(pathname) || schoolStaffApis.has(pathname);
      const validMember = staffRequest
        ? ["school", "teacher"].includes(member?.role || "")
        : member?.role === "student";
      if (!validMember || member?.school_id !== school.id) {
        if (pathname.startsWith("/api/")) {
          return NextResponse.json({ error: staffRequest ? "School staff for this institution are required." : "A student account for this school is required." }, { status: 403 });
        }
        return NextResponse.redirect(portalLoginUrl(request, tenantSlug));
      }
    }

    return portalResponseHeaders(customDomain, school);
  } catch {
    // Fail closed for custom domains so a lookup outage never exposes the public site.
    return new NextResponse("School portal is temporarily unavailable. Please retry shortly.", { status: 503 });
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
