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

## Owner's six launch checkpoints

This quick view maps the six items the owner is tracking to the detailed delivery steps below. “Implemented” means the repository contains the flow; it does not mean the live production configuration has been independently exercised.

| # | Checkpoint | Current status |
|---|---|---|
| 1 | Principal registration and sign-in | Implemented locally for demo and paid-plan onboarding; staging sign-in/upgrade checks remain. |
| 2 | Principal-created teacher/student invites, account creation, and school-scoped access | Implemented locally; invite enrollment migration 007 was owner-confirmed applied. Dedicated teacher/student sign-in is now added locally. Staging and concurrent seat-limit checks remain. |
| 3 | 48-hour demo expiry and paid activation | Implemented locally; demo migration 001 was owner-confirmed applied. Expiry and same-workspace upgrade need staging validation. |
| 4 | Razorpay capture, webhook, and recovery | Server verification, signed webhook, and principal status recovery are implemented locally. Provider configuration and end-to-end staging checks remain. |
| 5 | Institution branding in learner dashboard, result, and guidebook PDF | Wired locally; verify real logo, PDF capture, and storage CORS in staging. |
| 6 | Cross-institution data isolation | Code paths scope membership/invites to the school; cross-tenant staging checks remain. |

**Current next action:** run the 48-hour demo/upgrade lifecycle on staging (checkpoint 3), then verify payment/webhook recovery (checkpoint 4). No production payment or tenant data was changed during this local review.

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
- [x] Implement institution-only 50% coupons for fixed six-month plans: admin issue/disable, optional expiry, redemption limits, plan eligibility, no stacking, hashed codes, atomic reservation, and payment/webhook validation.
- [x] Apply `supabase/migrations/202611050004_school_plan_coupons.sql` in Supabase; owner confirmed success on 2026-11-05. Staging checkout validation remains open.
- [x] Implement institution-only 100% complimentary grants as a separate audited activation flow; they are not treated as a 50% payment coupon.
- [x] Apply `supabase/migrations/202611050005_school_plan_comp_passes.sql` in Supabase (owner confirmed success on 2026-11-05).
- [ ] Validate one valid redemption, invalid/expired/disabled codes, redemption limits, and six-month expiry in staging.

### Step 3 implementation notes

- Webhook endpoint: `POST /api/webhooks/razorpay/school`.
- Configure the Razorpay webhook in the Razorpay account that creates the school orders. Subscribe to `payment.captured` and set its webhook secret as Vercel's `RAZORPAY_SCHOOL_WEBHOOK_SECRET` (keep it separate from `RAZORPAY_KEY_SECRET`).
- The owner confirmed `supabase/migrations/202611050002_school_payment_webhook_audit.sql` ran successfully. It creates a service-role-only event log; no client access is granted.
- The principal's upgrade screen now has “I've paid · Check status”; it checks the institution's saved order directly with Razorpay and activates only after a captured payment is found.
- New paid access ends six calendar months after confirmed capture. Existing paid workspaces keep their already-recorded expiry timestamps; the change does not shorten current subscriptions. Expired paid workspaces pause, but principals can still sign in and renew; the renewal checkout updates the existing workspace after verified payment. The existing five-minute expiry job compares `subscription_ends_at`, so no additional SQL migration is needed for the six-month duration. Owner confirmed the expiry-job migration ran successfully.
- Principals now see an in-dashboard renewal reminder during the final 14 days, with the exact current expiry date. Renewal checkout remains available after expiry only: this avoids replacing a still-active subscription with a pending order and accidentally interrupting access. This reminder is in-app only; email/WhatsApp renewal notices are not configured.
- Custom capacity is requested from the institution registration flow (1,000+ seats). The admin reviews the request, enters the agreed six-month quote, prepares the workspace in a paused state, then contacts the institution manually with payment instructions. The workspace activates only after payment is verified. No automated quote email or custom Razorpay checkout exists yet.
- The route verifies the raw-body HMAC, fetches the order and payment from Razorpay, checks INR amount and institution/order/plan metadata, then uses the same conditional activation helper as the checkout callback. Repeated event delivery is safe for the same payment.
- The local 50% institution-coupon flow is implemented in `app/admin/schools`, `/api/admin/school-coupons`, `/api/school/coupon`, and the school registration/upgrade checkout. Coupon secrets are stored as SHA-256 hashes; the database reservation RPC locks coupon capacity, while browser verification, webhook, and payment-status recovery validate the discounted INR amount and finalize redemption idempotently. Only the three fixed-capacity six-month plans are eligible; custom quotes remain excluded.
- The owner confirmed `202611050004_school_plan_coupons.sql` ran successfully on 2026-11-05. Coupon checkout staging validation is still pending.
- A separate complimentary-pass flow is implemented locally: admins can issue a limited, optionally expiring pass for fixed plans; pass secrets are stored as hashes; redemption atomically creates the institution/principal, grants six months as `complimentary`, and records an audit redemption. The registration plan dialog has a separate complimentary-pass field; it does not mix with the 50% coupon.
- The owner confirmed `202611050005_school_plan_comp_passes.sql` ran successfully on 2026-11-05. The separate complimentary-pass flow is database-ready; staging redemption checks remain before production use.
- This is not deployed or provider-configured yet. Staging must verify the webhook secret, a real test capture, duplicate delivery, webhook retry after database failure, and the browser callback race. Payment reconciliation, cancellation/refund policy, custom quotes, institution plan discounts, and staging validation remain open.

## Step 4 — Roles, invitations, and seat enforcement

**Status: Invitation flows implemented locally; migration 007 applied per owner confirmation; staging verification remains.**

- [x] Principal can create/revoke teacher and student links and see uses remaining.
- [x] Teacher can create student links only; links obey institution categories and plan/demo seat limits.
- [x] Invitation registration now creates the account, student roster row, and consumes the invite use in one transaction; duplicate phones return a clear conflict.
- [x] Apply `supabase/migrations/202611050007_atomic_school_invite_enrollment.sql`. Owner confirmed success on 2026-11-05.
- [x] Add a dedicated teacher/student phone-and-password sign-in; validate school membership and workspace status, then send teachers to the school workspace and students to the correct demo preview or assessment.
- [x] Link the invitation registration page to member sign-in and the principal login page to both the institution registration flow and member sign-in.
- [ ] Add password recovery that preserves institution context.
- [ ] Verify concurrent registrations cannot exceed plan seats in staging; the transaction locks the school and invite rows before seat checks.

## Step 5 — Tenant branding and learner experience

**Status: Branding is wired through learner navigation, assessment shell, results, and guidebooks locally. PDF capture now waits for embedded images; real-logo/CORS and tenant-isolation checks remain for staging.**

- [x] Store institution name, tenant slug, and validated WebP logo; principal contact data is stored. Address storage is not confirmed and remains open.
- [x] Show institution identity in principal/teacher/student navigation and invite onboarding; show the institution name in learner result and guidebook locally.
- [x] Show institution logo/name/contact in learner result and guidebook cover/pages; result and guidebook downloads capture these views locally.
- [x] Add a bounded wait for images in report and guidebook PDF capture so tenant logos are not captured before loading completes.
- [x] Keep school-linked learner assessment within the authenticated learner shell; principal/staff accounts are routed to their school workspace rather than the public registration flow.
- [ ] Verify Supabase Storage CORS and both PDF exports with a real tenant logo in staging; local code cannot prove the deployed bucket/browser configuration.
- [ ] Define whether “Powered by Brainorax” is visible by default and whether white-label removal is plan-controlled.
- [ ] Test tenant isolation for data, uploads, invitation links, and branded exports.
- [x] Make Weekly Challenge available to all visitors and save results only for signed-in learner accounts; school-linked learners use their normal learner login.
- [x] Keep Habit Tracker check-ins per learner account and enable the supported school learner tracks by default; school and teacher accounts cannot save learner check-ins.
- [ ] Add per-institution controls or custom challenge/habit content only if the school pilot requires them; current school offering uses the shared platform content and has no institution-specific toggle.
- [ ] Complete staging tenant-isolation checks. Local code review found school members and invites filtered by the authenticated `schoolId`, invite redemption uses a token-hash RPC, and logo writes use the authenticated school ID. Public logo reads are intentional; cross-tenant and branded-export behavior still need staging verification.

## Step 6 — Admin, support, and operations

**Status: Local implementation and migration 006 applied; staging validation remains.**

- [x] Show institutions, demo expiry, plan/seats, payment state, and support/application controls in the existing admin workspace.
- [x] Add an Operations & Billing Log view for Razorpay webhook events, 50% coupon reservations/redemptions, 100% complimentary grants, and the latest privileged admin actions.
- [x] Record admin history for institution access changes, manual exception activation, payment-link creation, application decisions, and coupon/complimentary-pass issue/disable actions.
- [x] Apply `supabase/migrations/202611050006_school_admin_audit_log.sql` so the new privileged-action history can be written and read. Owner confirmed success on 2026-11-05.
- [ ] Validate permission boundaries and operational history in staging; existing webhook failures are visible, but retry/reconciliation is performed through Razorpay delivery retry or the principal's secure payment-status refresh.
- [ ] Provide institution onboarding, payment receipts, renewal/expiry messaging, and support instructions; in-app expiry reminder exists, but automated email/WhatsApp messaging is not configured.

## Step 7 — Pilot and release checks

**Status: Production deployment is live; end-to-end staging/production smoke checks remain.**

- [ ] Verify migrations against a staging Supabase project and document safe apply order.
- [ ] Test 48-hour expiry, immediate payment, payment after expiry, webhook duplicates, failed/cancelled payment, seat exhaustion, and code redemption.
- [ ] Check principal/teacher/student flows on mobile and desktop, including branding and result/PDF output.
- [ ] Confirm production environment variables, Razorpay webhook configuration, Vercel deployment, rollback, and support ownership.
- [ ] Release in small commits; update this checklist and report each commit/deployment result.
- [x] Deploy the combined implementation to Vercel production. Commit `6032edd` is Ready and aliased to `https://www.brainorax.com`.

## Progress log

| Step | Status | Notes |
|---|---|---|
| 1. Scope and current-workflow audit | Complete | Product scope agreed from owner instructions; repository gaps recorded above. |
| 2. Two-day demo and upgrade lifecycle | Implemented locally; migration applied, staging pending | Owner confirmed the self-serve demo migration succeeded. Validate 48-hour expiry, upgrade, and retained workspace behavior in staging. |
| 3. Reliable automatic institution billing | Core flows implemented locally; migrations 002, 004, and 005 confirmed applied; provider/staging validation remains | New renewals are six calendar months. Principals see the exact expiry date and a reminder during the final 14 days; custom 1,000+ requests are reviewed and quoted manually. Discount coupons and complimentary passes are separate and audited. |
| 4. Roles, invitations, and seat enforcement | Transactional enrollment and school-member sign-in added locally; migration 007 applied, staging validation pending | Principal registration/login already use the self-serve school flow. Teachers and students now have a dedicated phone/password sign-in that validates their school and routes them to the teacher workspace, 48-hour student preview, or paid assessment. Invite-page sign-in link is present. Password recovery and concurrency/staging checks remain. |
| 5. Tenant branding and learner experience | Branding and shared learner activities deployed; staging isolation and real-logo verification pending | Institution endpoint returns logo, name, phone and email to linked users; report and guidebook render them. PDF export now waits for images before capture. Weekly Challenge is open to visitors; saved results and Habit Tracker entries are learner-account scoped. Weekly result submission is restricted to student-role accounts. Local review found school member/invite queries and logo writes scoped by school ID; public logo reads are intentional. Schools use shared challenge/habit content without institution-level controls. Real-logo PDF/CORS and full tenant-isolation checks remain. |
| 6. Admin, support, and operations | Admin controls and migration 006 deployed; staging validation remains | Owner confirmed migration 006 success on 2026-11-05. Review webhook deliveries, coupon uses, complimentary grants, and privileged admin actions in `/admin/schools` → Operations & billing log. |
