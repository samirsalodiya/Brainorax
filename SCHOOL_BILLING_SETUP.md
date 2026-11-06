# School branding and student billing setup

## Supabase

Run `supabase/migrations/202611060002_school_student_billing_and_branding.sql` in the Supabase SQL Editor for the production project before enabling school student fees. This migration creates per-school free/paid access settings and a payment ledger. Row-level security is enabled; application access uses the server-side service role only.

## Razorpay secret encryption

Set `SCHOOL_GATEWAY_ENCRYPTION_KEY` in local `.env.local` and in the Vercel project for Production, Preview, and Development. Generate one strong key with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep the same value across deployments and backups. Do not commit it or paste it into chat. Rotating it without re-encrypting saved school secrets will make those credentials unreadable.

Schools then add their Razorpay Key ID and Key Secret in School Dashboard → Student access & school payment gateway. The secret is encrypted with AES-256-GCM before it is stored. Use Razorpay test credentials for a test payment before switching to live keys.

## Access behavior

- A school 48-hour trial continues to use Brainorax branding and the existing trial limits.
- An active paid school plan or SCHFREE complimentary pass can upload its WebP logo. Linked school teachers and students see that logo in the app shell.
- School administrators can let students use institution assessments for free or require a one-time school fee. In paid mode students sign in, pay through the school's Razorpay account, and then get institution assessment access. The school-plan subscription remains separate.
- School gateway fees and captured student payments are recorded separately from Brainorax learner purchases.
