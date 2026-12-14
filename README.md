# Brainorax

Brainorax is a Next.js application for career discovery and guidance. The web app uses the Next.js App Router, React, and TypeScript. API routes handle account, assessment, school, partner, and payment workflows. Supabase stores application data; Razorpay handles payment flows; an optional Cloudflare Worker routes partner and school domains.

## Run locally

### Requirements

- Node.js LTS
- The project dependencies (`npm.cmd install` from PowerShell)
- Supabase project URL and server-side service key for database-backed features

Copy `.env.example` to `.env.local`, then replace the placeholders with credentials from your own development services. Keep `.env.local` private; it is ignored by Git. Never add a service key or payment secret to a `NEXT_PUBLIC_` variable.

Start the development server from PowerShell:

```powershell
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). The homepage can render without Supabase credentials, but login, saved assessments, and other database features need the Supabase values configured.

## Environment variables

| Variable | Needed for | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase connection | No |
| `SUPABASE_SERVICE_KEY` | Server-side database access | **Yes** |
| `RAZORPAY_KEY_ID` | Payment checkout | Treat as private configuration |
| `RAZORPAY_KEY_SECRET` | Payment order verification | **Yes** |
| `RAZORPAY_SCHOOL_WEBHOOK_SECRET` | School payment webhooks | **Yes** |
| `SCHOOL_GATEWAY_ENCRYPTION_KEY` | Encrypting school payment secrets | **Yes** |
| `CLOUDFLARE_API_TOKEN` | School custom-domain setup | **Yes** |
| `CLOUDFLARE_SAAS_ZONE_ID` | Cloudflare for SaaS | No |
| `CLOUDFLARE_SAAS_CNAME_TARGET` | Cloudflare for SaaS | No |
| `NEXT_PUBLIC_PROXY_WORKER_HOST` | Browser-side proxy host | No |
| `PARTNER_PROXY_WORKER_HOST` | Server-side partner proxy host | No |

Payment and Cloudflare variables are only needed for those integrations. See [SCHOOL_BILLING_SETUP.md](./SCHOOL_BILLING_SETUP.md) and [the Cloudflare setup guide](./docs/cloudflare-saas-school-domains.md) for service configuration.

## Useful checks

```powershell
npm.cmd run lint
./node_modules/.bin/tsc.CMD --noEmit
npm.cmd run build
```

The production build needs valid Supabase configuration because API routes are collected during the build. This repo does not currently define a separate `test` script; review the individual files in `scripts/` before running a data-changing script.

## Main folders

- `app/` — pages, layouts, and API routes
- `components/` — shared user interface components
- `lib/` — server and client helpers, report calculations, and data access
- `public/` — static assets and the standalone report renderer
- `scripts/` — assessment data tools and manual validation scripts
- `supabase/migrations/` — database schema changes
- `cloudflare/` — optional custom-domain proxy Worker
