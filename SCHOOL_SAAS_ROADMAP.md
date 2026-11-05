# Brainorax Institution SaaS Roadmap

This is the living delivery checklist for the Brainorax school, college, and university workspace. Update its status after each step; keep GitHub push/deployment for the user's requested release point.

## Product scope agreed with the owner

- **Audience:** Schools, colleges, and universities using Brainorax's career-guidance product.
- **Learner tracks:** Class 9–10, Class 11–12, and After Graduate.
- **Roles:** Institution principal, teachers, and students. The principal manages the institution; teachers can invite students; each account has its own credentials.
- **Core value:** Institution-branded career assessment, results, guidebooks, and learner progress. Weekly Challenge and Habit Tracker can be institution offerings, with access configurable by institution/plan.
- **Demo:** Two days (48 hours). A school may also buy a plan immediately; it must not have to wait for the demo to end.
- **After demo:** Pause demo access but retain its workspace and data. The principal must still be able to sign in and purchase a plan.
- **Plan cadence:** The listed plan prices cover six calendar months. Renewals are due every six months. Preserve existing payment metadata IDs; change only term calculation and user-facing cadence.
- **Paid activation:** A verified successful payment activates the selected plan and seats automatically, without routine Brainorax admin approval.
- **Branding:** Show the institution's name and logo to its principal, teachers, and students, and on institution-linked results/PDF guidebooks. Institution address/contact appear where configured. Branding is tenant-specific and isolated.
- **Institution codes:** Brainorax-admin-issued 100% complimentary and 50% discount codes may apply to institution plans. They are separate from learner referral rewards. Code use, eligibility, expiry, and activation must be auditable.
- **Payment safety:** Razorpay checkout/payment link plus server-side confirmation is the preferred automatic path. A static uploaded QR cannot confirm payment automatically; QR/manual payments must remain pending until verified through a trusted provider or a deliberate verification process.
- **Not in the initial scope:** General school-management functions such as attendance, timetables, fee collection, and assignments, unless the owner adds them later.

## Step 1 — Scope and current-workflow audit

**Status: Complete (repository audit; production Supabase/Vercel state not independently queried).**

### Confirmed in the repository

- Institution registration supports school, college, and university types, categories, six-month plans, and Razorpay checkout. Standard plan values currently live in `lib/b2b-plans.ts`: 100 seats ₹3,999/6 months, 300 seats ₹7,999/6 months, 500 seats ₹13,999/6 months; 1,000+ is a custom six-month quote.
- Successful checkout has a server endpoint that verifies the Razorpay signature and captured payment, then activates the institution and creates/signs in the principal.
- A two-day demo-pass redemption database function exists. Demo passes are issued by an administrator; it is not currently an open self-serve trial on ordinary registration. Demo capacity is five teacher/student accounts.
- Expired demos are paused by a database cron job, with app-side access checks as a fallback.
- Institution invite links support role/category/seat limits, persistence/recovery, and revocation. Recent code requires the `202611040003_school_invite_recovery_and_seat_limits.sql` migration for the latest invite changes.
- Institution branding fields and logo upload/invitation branding exist in the codebase. Full tenant branding across all result/PDF surfaces still needs verification.

### Gaps and mismatches found at the Step 1 audit

- The registration page then told users the demo lasted **3 days**, while the latest demo migration set it to **2 days**.
- Registration then asked for a plan and payment first; the free demo path required a one-time pass. Step 2 below records the local implementation that resolves this mismatch.
- The school payment verification endpoint is reached from the browser checkout callback. The repository search found no school-payment webhook handler. If the browser closes or callback/activation fails after capture, automatic recovery is not complete.
- The admin school API still contains admin-generated payment-link and manual payment-activation paths. These do not match the target of routine automatic activation without admin approval.
- An expired demo was paused and normal school login was denied. Step 2 below adds a principal-only sign-in and upgrade path for the existing workspace.
- Production migration state and live payment/webhook settings cannot be confirmed from repository contents alone; must be checked during staging/launch verification.

### Step 1 exit decision

The first release is an **institution-branded career-guidance SaaS**, not a full school ERP. Build the principal/teacher/student workspace around the three learner tracks, invitations, assessment/results/guidebooks, and optional habit/challenge programs. Support both a short demo and immediate plan purchase. Step 2's local implementation now provides this demo and same-workspace upgrade path; apply and validate its migration before production use.

## Step 2 — Two-day demo and upgrade lifecycle

**Status: Implemented locally; Supabase migration applied by owner; staging validation remains.**

- [x] Offer a self-serve 48-hour demo after institution details; retain admin-issued passes as an optional alternative.
- [x] Set the self-serve database creation function to exactly 48 hours and keep the five teacher/student demo-seat cap.
- [x] Let the principal buy a six-month plan during the demo or sign back in after expiry to upgrade without creating a second institution.
- [x] Preserve the same institution row, principal identity, logo, invitations, and roster when upgrading; payment verification activates that existing workspace.
- [x] Route expired demo principals to a billing-only upgrade page; assessment and invitation APIs continue to enforce paused/expired access.
- [x] Align registration, login, dashboard, and learner preview copy to 48 hours and explain that payment reactivates the same workspace.
- [x] Apply `supabase/migrations/202611050001_school_self_serve_two_day_demo.sql` in Supabase (owner confirmed success on 2026-11-05).
- [ ] Validate the 48-hour expiry, login, payment-before-expiry, payment-after-expiry, and retained-workspace paths in staging.

The self-serve demo migration creates a service-role-only RPC and writes the school and principal rows transactionally. The owner confirmed it ran successfully. Staging checks remain before production use.

## Step 3 — Reliable automatic institution billing

**Status: In progress locally; six-month term, webhook, payment recovery, and subscription expiry/renewal paths implemented. Provider setup/staging validation remain.**

- [x] Define subscription validity as six calendar months after confirmed payment (month-end dates clamp safely); pause paid workspaces after expiry and allow the principal to renew the same workspace.
- [x] Document the custom-plan quote process and customer-facing renewal notice timing.
- [x] Create Razorpay order server-side and bind it to the institution, selected plan, exact amount, and currency.
- [x] Add a signed Razorpay webhook endpoint with event-id idempotency; fetch and verify the provider order/payment before activation.
- [x] On verified success, conditionally mark payment paid, set the existing plan term, and activate/resume the same workspace; browser verification reuses the same activation path.
- [x] Add a principal-authenticated payment-status refresh that fetches the saved Razorpay order and captured payment before using the shared activation path.
- [x] Let an expired workspace principal sign in, renew through the same workspace checkout, and restore the same roster/branding after verified payment.
- [x] Add a five-minute database expiry job plus app-side access fallback for expired subscription terms.
- [ ] Validate duplicate, delayed, failed, cancelled, and out-of-order notifications safely in staging; define recovery for captured orders that no longer match the school's selected plan.
- [ ] Remove routine admin approval from the normal paid flow; keep a clearly audited admin exception path for complimentary grants/refunds/support.
- [ ] Decide whether institutions can connect their own Razorpay account. Static QR uploads alone cannot support automatic confirmation.
- [ ] Add institution-only 100% and 50% codes with expiry, use limits, plan eligibility, no unintended stacking, and audit records.

### Step 3 implementation notes

- Webhook endpoint: `POST /api/webhooks/razorpay/school`.
- Configure the Razorpay webhook in the Razorpay account that creates the school orders. Subscribe to `payment.captured` and set its webhook secret as Vercel's `RAZORPAY_SCHOOL_WEBHOOK_SECRET` (keep it separate from `RAZORPAY_KEY_SECRET`).
- The owner confirmed `supabase/migrations/202611050002_school_payment_webhook_audit.sql` ran successfully. It creates a service-role-only event log; no client access is granted.
- The principal's upgrade screen now has “I've paid · Check status”; it checks the institution's saved order directly with Razorpay and activates only after a captured payment is found.
- New paid access ends six calendar months after confirmed capture. Existing paid workspaces keep their already-recorded expiry timestamps; the change does not shorten current subscriptions. Expired paid workspaces pause, but principals can still sign in and renew; the renewal checkout updates the existing workspace after verified payment. The existing five-minute expiry job compares `subscription_ends_at`, so no additional SQL migration is needed for the six-month duration. Owner confirmed the expiry-job migration ran successfully.
- Principals now see an in-dashboard renewal reminder during the final 14 days, with the exact current expiry date. Renewal checkout remains available after expiry only: this avoids replacing a still-active subscription with a pending order and accidentally interrupting access. This reminder is in-app only; email/WhatsApp renewal notices are not configured.
- Custom capacity is requested from the institution registration flow (1,000+ seats). The admin reviews the request, enters the agreed six-month quote, prepares the workspace in a paused state, then contacts the institution manually with payment instructions. The workspace activates only after payment is verified. No automated quote email or custom Razorpay checkout exists yet.
- The route verifies the raw-body HMAC, fetches the order and payment from Razorpay, checks INR amount and institution/order/plan metadata, then uses the same conditional activation helper as the checkout callback. Repeated event delivery is safe for the same payment.
- This is not deployed or provider-configured yet. Staging must verify the webhook secret, a real test capture, duplicate delivery, webhook retry after database failure, and the browser callback race. Payment reconciliation, cancellation/refund policy, custom quotes, institution plan discounts, and staging validation remain open.

## Step 4 — Roles, invitations, and seat enforcement

**Status: Partially implemented; verify end to end.**

- [ ] Principal can create/revoke teacher and student links and see uses remaining.
- [ ] Teacher can create student links only; all links obey institution categories and plan/demo seat limits.
- [ ] Invitation registration creates the account and institution roster entry once, with a clear error for duplicate phones/accounts.
- [ ] Add teacher/student sign-in and password recovery that preserve institution context.
- [ ] Confirm concurrent registrations cannot exceed plan seats.

## Step 5 — Tenant branding and learner experience

**Status: Partially implemented; surface audit required.**

- [ ] Store/validate institution name, tenant slug, WebP logo, address, and contact data.
- [ ] Show the institution identity in principal, teacher, student, assessment, result, and downloadable PDF views.
- [ ] Define whether “Powered by Brainorax” is visible by default and whether white-label removal is plan-controlled.
- [ ] Test tenant isolation for data, uploads, invitation links, and branded exports.
- [ ] Configure institution availability of the Weekly Challenge and Habit Tracker.

## Step 6 — Admin, support, and operations

**Status: Partially implemented; verify.**

- [ ] Show institutions, demo expiry, plan/seats, payment state, webhook events, discount grants, and support actions in admin.
- [ ] Record audit history for plan/payment/access changes and complimentary codes.
- [ ] Add alerts/retry/reconciliation for webhook failures without double activation.
- [ ] Provide institution onboarding, payment receipts, renewal/expiry messaging, and support instructions.

## Step 7 — Pilot and release checks

**Status: Not started.**

- [ ] Verify migrations against a staging Supabase project and document safe apply order.
- [ ] Test 48-hour expiry, immediate payment, payment after expiry, webhook duplicates, failed/cancelled payment, seat exhaustion, and code redemption.
- [ ] Check principal/teacher/student flows on mobile and desktop, including branding and result/PDF output.
- [ ] Confirm production environment variables, Razorpay webhook configuration, Vercel deployment, rollback, and support ownership.
- [ ] Release in small commits; update this checklist and report each commit/deployment result.

## Progress log

| Step | Status | Notes |
|---|---|---|
| 1. Scope and current-workflow audit | Complete | Product scope agreed from owner instructions; repository gaps recorded above. |
| 2. Two-day demo and upgrade lifecycle | Implemented locally; migration applied, staging pending | Owner confirmed the self-serve demo migration succeeded. Validate 48-hour expiry, upgrade, and retained workspace behavior in staging. |
| 3. Reliable automatic institution billing | Six-month term, 14-day in-app renewal reminder, and custom quote operations documented locally; prior migrations applied by owner; staging/provider validation pending | New renewals are six calendar months. Principals see the exact expiry date and a reminder during the final 14 days; they can renew the same workspace after expiry. Custom 1,000+ requests are reviewed and quoted manually by the admin, then activated after verified payment. Existing expiry timestamps are preserved. No additional SQL is required for these UI/term updates. Webhook configuration and staging validation remain. |
