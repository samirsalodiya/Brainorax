# Brainorax School, College & University SaaS Product Spec

## Product direction

Extend Brainorax's existing career assessment and guidance product into a school-partner SaaS for schools, colleges, and universities. Keep institution access connected to the current student assessment, report, career guidebook, Habit Tracker, and Weekly Challenge. This is not a general school ERP.

## Owner-approved requirements

### Trial and conversion

1. School registration creates one principal account and a 48-hour workspace trial.
2. Trial capacity is one principal, up to **2 teachers**, and **3 students**. The principal does not consume either member limit.
3. Trial accounts do not upload or change an institution logo. Logo upload and school branding unlock when a Brainorax paid plan or complimentary institution pass activates the workspace.
4. Students use their existing school category invitation link and land in their normal dashboard. Each trial student gets **one full assessment**, not a 20-question preview.
5. Students can view their completed result and career guidebook. Principal and teachers can review individual student results and the full guidebook from the school workspace.
6. Trial result and guidebook pages include a Brainorax watermark. PDF download, print, export, and school collection of student payments are disabled for trial workspaces.
7. Keep the same institution, principal, teacher/student accounts, roster, and completed data when the principal upgrades. At 48 hours, freeze trial access until the school activates a plan.
8. Keep current Habit Tracker and Weekly Challenge access available during trial.

### School plans, branding, and learner fees

1. A paid institution plan lets the school set its logo and display it on teacher/student dashboards instead of Brainorax branding.
2. A Brainorax-issued complimentary institution pass activates the same branding and gateway configuration entitlements as a paid plan.
3. Institution subscription payment to Brainorax is separate from fees collected from students by the school.
4. The principal can provide students free access or configure online payment through the school's own gateway. Student access is controlled by the school.
5. Schools can also accept offline payments. The principal selects a student, records the payment method and receipt/reference, confirms receipt, and generates a one-time activation code from that student's school dashboard record.
6. Offline activation codes are school-only, tied to one student, and distinct from Brainorax admin free-access codes. Redeeming a code grants up to six months of student access, limited by the school plan expiry. Trial workspaces cannot issue student fee codes.

## Tenant access and privacy

- Principal controls school profile, institution type, logo, enabled categories, teacher/student invitations, student access policy, and progress.
- Principal and teachers may review reports only for students in their own school.
- Invitation links are role-specific, time-limited, revocable, and capacity-limited.
- Trial and subscription expiry are checked server-side; database triggers enforce member and assessment caps.
- Gateway secrets stay server-side and encrypted. Offline payment references are retained in the institution payment ledger; plaintext activation codes are shown only once and stored as hashes.

## Current implementation notes

- Existing foundation: institution registration and upgrades, principal/teacher/student roles, school invitation links, student roster, category assessments, paid/complimentary institution plans, logo storage, and optional Razorpay-backed student access.
- Current code change: replaces the old school-only 20-question preview with full assessment, one attempt per trial student, staff result and guidebook views, watermarking, print/download restriction, the 2+3 member caps, and school-principal-issued offline codes.
- Required database setup: run `supabase/migrations/202611070001_school_full_trial_and_offline_access.sql` once in Supabase before relying on its database-enforced caps and offline payment-code tables/RPC.
- Validation status: TypeScript and targeted ESLint pass. Local `next build` could not download existing Outfit and Plus Jakarta Sans fonts from Google Fonts in this environment; Vercel's build result is still required.

## Decisions and later release checks

- Confirm institution pricing, invoices/tax, renewal, grace period, and refund rules.
- Pilot each category and confirm result/guide content fits school, college, and university users.
- Verify expiry/recovery, tenant isolation, gateway configuration, offline receipt processing, accessibility, mobile screens, support, backups, and incident response before broad rollout.
