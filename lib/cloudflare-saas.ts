const API_BASE = "https://api.cloudflare.com/client/v4";

export type CloudflareCustomHostname = {
  id: string;
  hostname: string;
  status?: string;
  ssl?: { status?: string; validation_errors?: { message?: string }[] };
  ownership_verification?: { name?: string; type?: string; value?: string };
  ownership_verification_http?: { http_url?: string; http_body?: string };
  verification_errors?: string[];
};

type CloudflareEnvelope<T> = { success?: boolean; errors?: { message?: string }[]; result?: T };

export function getCloudflareSaasConfig() {
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const zoneId = process.env.CLOUDFLARE_SAAS_ZONE_ID?.trim();
  const cnameTarget = process.env.CLOUDFLARE_SAAS_CNAME_TARGET?.trim()
    .replace(/^https?:\/\//i, "")
    .split("/")[0]
    .replace(/\.$/, "")
    .toLowerCase();
  return token && zoneId && cnameTarget ? { token, zoneId, cnameTarget } : null;
}

async function cloudflareRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const config = getCloudflareSaasConfig();
  if (!config) throw new Error("Cloudflare custom-domain automation is not configured.");
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    cache: "no-store",
    signal: init?.signal || AbortSignal.timeout(12000),
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const payload = await response.json().catch(() => null) as CloudflareEnvelope<T> | null;
  if (!response.ok || !payload?.success || payload.result === undefined) {
    const message = payload?.errors?.map((error) => error.message).filter(Boolean).join("; ");
    throw new Error(message || `Cloudflare API request failed (${response.status}).`);
  }
  return payload.result;
}

export async function findCloudflareCustomHostname(hostname: string): Promise<CloudflareCustomHostname | null> {
  const config = getCloudflareSaasConfig();
  if (!config) throw new Error("Cloudflare custom-domain automation is not configured.");
  const params = new URLSearchParams({ hostname, per_page: "5" });
  const existing = await cloudflareRequest<CloudflareCustomHostname[]>(
    `/zones/${encodeURIComponent(config.zoneId)}/custom_hostnames?${params}`,
  );
  return existing.find((item) => item.hostname?.toLowerCase() === hostname.toLowerCase()) || null;
}

export async function ensureCloudflareCustomHostname(hostname: string): Promise<CloudflareCustomHostname> {
  const config = getCloudflareSaasConfig();
  if (!config) throw new Error("Cloudflare custom-domain automation is not configured.");
  const match = await findCloudflareCustomHostname(hostname);
  if (match) return match;

  return cloudflareRequest<CloudflareCustomHostname>(
    `/zones/${encodeURIComponent(config.zoneId)}/custom_hostnames`,
    {
      method: "POST",
      body: JSON.stringify({
        hostname,
        ssl: {
          method: "http",
          type: "dv",
          bundle_method: "ubiquitous",
          settings: { min_tls_version: "1.2" },
        },
      }),
    },
  );
}

export async function getCloudflareCustomHostname(id: string): Promise<CloudflareCustomHostname> {
  const config = getCloudflareSaasConfig();
  if (!config) throw new Error("Cloudflare custom-domain automation is not configured.");
  return cloudflareRequest<CloudflareCustomHostname>(
    `/zones/${encodeURIComponent(config.zoneId)}/custom_hostnames/${encodeURIComponent(id)}`,
  );
}

export async function deleteCloudflareCustomHostname(id: string): Promise<void> {
  const config = getCloudflareSaasConfig();
  if (!config) return;
  await cloudflareRequest<unknown>(
    `/zones/${encodeURIComponent(config.zoneId)}/custom_hostnames/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}
