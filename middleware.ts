import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js Middleware — Partner Custom Domain Detection
 *
 * When a request arrives via a partner's custom domain (through our
 * Cloudflare Worker proxy), it carries an X-Partner-Domain header.
 * We pass this downstream so API routes and RSCs can look up the partner.
 *
 * The actual partner lookup (DB query) happens in the API routes —
 * middleware only propagates the header to keep things fast.
 */
export function middleware(request: NextRequest) {
  // X-Partner-Domain is set by our Cloudflare Worker proxy
  const partnerDomain =
    request.headers.get("x-partner-domain") ||
    request.headers.get("x-forwarded-host");

  const host = request.headers.get("host") || "";
  const isCustomDomain =
    partnerDomain &&
    !partnerDomain.includes("brainorax.com") &&
    !partnerDomain.includes("localhost") &&
    !partnerDomain.includes("vercel.app");

  if (!isCustomDomain) {
    return NextResponse.next();
  }

  // Propagate the custom domain so all downstream handlers can use it
  const response = NextResponse.next({
    request: {
      headers: new Headers({
        ...Object.fromEntries(request.headers.entries()),
        "x-partner-domain": partnerDomain!,
      }),
    },
  });

  return response;
}

export const config = {
  // Run on all routes except static files and Next internals
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|eot)).*)",
  ],
};
