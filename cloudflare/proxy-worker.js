/**
 * Brainorax Partner Custom Domain Proxy Worker
 * Deploy this ONCE on Cloudflare (free tier) as: brainorax-proxy.YOURACCOUNT.workers.dev
 *
 * Partner DNS setup:
 *   CNAME  app  →  brainorax-proxy.YOURACCOUNT.workers.dev
 *
 * This worker proxies all requests to brainorax.com while passing the
 * original custom domain in the X-Partner-Domain header so Next.js
 * middleware can identify which partner's branding to load.
 *
 * Cloudflare free plan limits: 100,000 requests/day — plenty for starting out.
 * Upgrade to Workers Paid ($5/month) for unlimited requests when needed.
 */

const BRAINORAX_ORIGIN = "https://www.brainorax.com"; // Your production URL

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const customDomain = request.headers.get("host") || "";

    // Don't proxy if already on brainorax.com (safety check)
    if (customDomain.includes("brainorax.com") || customDomain.includes("workers.dev")) {
      return new Response("Not found", { status: 404 });
    }

    // Build the proxied URL pointing to our Vercel app
    const targetUrl = new URL(url.pathname + url.search, BRAINORAX_ORIGIN);

    // Clone headers and add our custom domain header
    const headers = new Headers(request.headers);
    headers.set("X-Partner-Domain", customDomain);
    headers.set("X-Forwarded-Host", customDomain);
    // Remove host header so Vercel accepts the request as brainorax.com
    headers.delete("host");

    const proxyRequest = new Request(targetUrl.toString(), {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? null : request.body,
      redirect: "manual",
    });

    try {
      const response = await fetch(proxyRequest);

      // Handle redirects: rewrite Location header to use custom domain
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (location) {
          const redirectUrl = new URL(location, BRAINORAX_ORIGIN);
          redirectUrl.host = customDomain;
          redirectUrl.protocol = url.protocol;
          const newHeaders = new Headers(response.headers);
          newHeaders.set("location", redirectUrl.toString());
          return new Response(response.body, {
            status: response.status,
            headers: newHeaders,
          });
        }
      }

      // Clone response with security headers
      const newHeaders = new Headers(response.headers);
      newHeaders.set("X-Powered-By", "Partner Platform"); // hide Brainorax
      newHeaders.delete("server");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (err) {
      return new Response("Service temporarily unavailable. Please try again.", {
        status: 503,
        headers: { "Content-Type": "text/plain" },
      });
    }
  },
};
