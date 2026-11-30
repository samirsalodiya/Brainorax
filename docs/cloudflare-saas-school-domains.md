# School custom-domain automation

School custom-domain provisioning uses Cloudflare for SaaS. The school dashboard saves the domain, creates or reuses its Cloudflare Custom Hostname through the API, and refreshes the DNS, hostname, and certificate states while the settings page is open.

## Cloudflare prerequisites

Configure the SaaS zone in Cloudflare before enabling the app flow:

1. Enable Cloudflare for SaaS on the Brainorax zone.
2. Set an active fallback origin and route custom-hostname requests to the Brainorax proxy Worker.
3. Set up the SaaS CNAME target in that zone and confirm it routes through the fallback origin.
4. Create a scoped API token for that zone with **SSL and Certificates: Read and Edit** permissions. Do not use a Global API Key.

Add these server-side environment variables in the hosting deployment (and local `.env.local` only for development):

| Variable | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Scoped API token; keep it server-side and secret. |
| `CLOUDFLARE_SAAS_ZONE_ID` | Zone ID for the Brainorax SaaS zone, such as `brainorax.com`. |
| `CLOUDFLARE_SAAS_CNAME_TARGET` | The configured SaaS CNAME target shown in Cloudflare. Use the hostname only, without a scheme or path. |

The app creates Cloudflare custom hostnames using HTTP validation, which requires the customer CNAME to point to the configured SaaS target. The UI displays this target for the school's DNS record. It does not fall back to the old `workers.dev` target when SaaS configuration is absent.

## Deployment order

Set the three server-side environment variables above and deploy. No database migration is required. Existing saved school domains are provisioned on the next visit to School profile & payments; new domains are provisioned when saved. Cloudflare is the source of truth for hostname and certificate state, so the app reads the latest status directly instead of storing a duplicate.

The school settings page polls Cloudflare and DNS while the page is open. A hostname is marked ready only when the CNAME matches the configured SaaS target, Cloudflare reports the hostname and SSL certificate as active, and an HTTPS request succeeds. Invitation links continue using the Brainorax host until then.
