/**
 * Brainorax Proxy Worker v2
 * Handles both PARTNER custom domains and SCHOOL custom domains.
 *
 * Partner domain → passes X-Partner-Domain header
 * School domain  → passes X-School-Domain header
 *
 * Both are detected by looking up the incoming Host in Supabase.
 * For speed / free tier: we pass the host and let Next.js middleware resolve it.
 */

// Vercel canonicalizes the apex host to www. Start from the canonical origin
// directly so POST/PUT requests are not redirected back to the school domain.
const BRAINORAX_ORIGIN = "https://www.brainorax.com";
const BRAINORAX_HOSTS = new Set(["brainorax.com", "www.brainorax.com"]);
const MAX_CANONICAL_REDIRECTS = 4;

function withCustomDomain(request, targetUrl, incomingHost, customDomain) {
  const headers = new Headers(request.headers);
  headers.set("X-Custom-Domain", customDomain);
  headers.set("X-Forwarded-Host", incomingHost);
  headers.set("X-Forwarded-Proto", new URL(request.url).protocol.slice(0, -1));
  headers.delete("host");

  return new Request(targetUrl.toString(), {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? null : request.body,
    redirect: "manual",
  });
}

function responseWithHeaders(response, headers) {
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const worker = {
  async fetch(request) {
    const url = new URL(request.url);
    const incomingHost = request.headers.get("host") || "";

    // Block direct workers.dev access
    if (
      incomingHost.includes("brainorax.com") ||
      incomingHost.includes("workers.dev") ||
      incomingHost.includes("vercel.app")
    ) {
      return new Response("Not found", { status: 404 });
    }

    let targetUrl = new URL(url.pathname + url.search, BRAINORAX_ORIGIN);

    try {
      // Apex/www canonicalization must happen upstream. Rewriting a redirect
      // from brainorax.com back to the custom host causes an endless browser loop.
      const visitedCanonicalUrls = new Set([targetUrl.href]);
      for (let redirects = 0; ; redirects += 1) {
        const response = await fetch(withCustomDomain(request, targetUrl, incomingHost, incomingHost));

        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get("location");
          if (location) {
            const redirectUrl = new URL(location, targetUrl);
            const isBrainoraxHost = BRAINORAX_HOSTS.has(redirectUrl.hostname.toLowerCase());
            const isHostOnlyCanonicalRedirect =
              isBrainoraxHost &&
              redirectUrl.protocol === "https:" &&
              redirectUrl.hostname !== targetUrl.hostname &&
              redirectUrl.pathname === targetUrl.pathname &&
              redirectUrl.search === targetUrl.search;

            if (isHostOnlyCanonicalRedirect && ["GET", "HEAD"].includes(request.method)) {
              if (redirects >= MAX_CANONICAL_REDIRECTS || visitedCanonicalUrls.has(redirectUrl.href)) {
                return new Response("Brainorax origin canonical redirects are looping. Contact support.", { status: 502 });
              }
              await response.body?.cancel();
              visitedCanonicalUrls.add(redirectUrl.href);
              targetUrl = redirectUrl;
              continue;
            }

            // Keep same-site application navigation on the school domain.
            // Third-party redirects (for example OAuth providers) pass through unchanged.
            if (isBrainoraxHost) {
              redirectUrl.host = incomingHost;
              redirectUrl.protocol = url.protocol;
              const newHeaders = new Headers(response.headers);
              newHeaders.set("location", redirectUrl.toString());
              return responseWithHeaders(response, newHeaders);
            }
          }
        }

        const newHeaders = new Headers(response.headers);
        newHeaders.set("X-Powered-By", "Partner Platform");
        newHeaders.delete("server");

        return responseWithHeaders(response, newHeaders);
      }
    } catch {
      return new Response("Service temporarily unavailable.", { status: 503 });
    }
  },
};

export default worker;
