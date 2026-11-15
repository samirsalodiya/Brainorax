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

const BRAINORAX_ORIGIN = "https://brainorax.com";

export default {
  async fetch(request, env, ctx) {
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

    const targetUrl = new URL(url.pathname + url.search, BRAINORAX_ORIGIN);

    // Forward request with custom domain headers so Next.js middleware can resolve it
    const headers = new Headers(request.headers);
    headers.set("X-Custom-Domain", incomingHost);   // Generic — Next.js checks both tables
    headers.set("X-Forwarded-Host", incomingHost);
    headers.delete("host");

    const proxyRequest = new Request(targetUrl.toString(), {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? null : request.body,
      redirect: "manual",
    });

    try {
      const response = await fetch(proxyRequest);

      // Handle redirects: rewrite Location to stay on custom domain
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (location) {
          const redirectUrl = new URL(location, BRAINORAX_ORIGIN);
          redirectUrl.host = incomingHost;
          redirectUrl.protocol = url.protocol;
          const newHeaders = new Headers(response.headers);
          newHeaders.set("location", redirectUrl.toString());
          return new Response(response.body, {
            status: response.status,
            headers: newHeaders,
          });
        }
      }

      const newHeaders = new Headers(response.headers);
      newHeaders.set("X-Powered-By", "Partner Platform");
      newHeaders.delete("server");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (err) {
      return new Response("Service temporarily unavailable.", { status: 503 });
    }
  },
};
