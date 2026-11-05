# Brainorax School & College SaaS Roadmap

## Product direction
Extend Brainorax's existing career-assessment and guidance product into an institution SaaS workspace for schools, colleges, and universities. Keep assessment, learner reports, and career guidance connected. This roadmap does not include general school ERP modules such as attendance, timetables, or assignments.

The detailed owner requirements and current implementation audit are in [SCHOOL_SAAS_PRODUCT_SPEC.md](./SCHOOL_SAAS_PRODUCT_SPEC.md).

## Current progress
- **Scope:** Captured from the owner's requirements on 2026-11-05; detailed gap analysis is documented in the product spec.
- **Recommended active step:** Run an end-to-end trial smoke check against the deployed app (teacher/student invites, 20 answers, staff result view, print behavior, and existing student links). The owner has applied migration `202611050008_school_trial_results_and_separate_demo_seats.sql`; the Supabase SQL Editor screenshot shows `Success. No rows returned`.
- **Existing foundation:** Institution registration, principal/teacher/student accounts, assessment tracks, learner roster/progress, 48-hour trial, existing school invitation links, and automatic Brainorax Razorpay billing/activation.
- **Completed in this update:** Three separate teacher and student trial seats; saved unscored 20-question response summaries; trial result views hidden from print and download; trial logo changes disabled; Habit Tracker and Weekly Challenge linked from the student preview. Migration success was confirmed by the owner on 2026-11-05; runtime behavior still needs an end-to-end smoke check.
- **Remaining delivery steps:** Four work areas remain: (1) public School Partner entry and tenant/branding audit, (2) 48-hour expiry and principal conversion flow, (3) school-controlled learner free/paid access, and (4) pilot and release. Product/pricing choices in Phase 1 must be settled before dependent billing work.
- **Remaining product decisions:** Confirm Brainorax institution-plan term/pricing and choose the provider/rules for optional school-to-learner payments. The institution's main tenant route is still separate future work; this update preserves the current invite-link flow.

## Phase 1: Product contract and access rules
- Confirm the product requirements in the product spec.
- Trial result defined as completion status and selected answers; retakes replace the current saved response summary.
- Confirm institution subscription duration, pricing, renewal/grace period, and billing requirements.
- Select the first provider for optional school-to-learner payments and decide whether Brainorax charges a platform fee.
- Define administrator, teacher, and student permissions and preserve tenant-level data isolation.

## Phase 2: Institution entry and white-label workspace
- Add a School Partner link in the public Brainorax header.
- Continue using the existing Brainorax-domain school invitation/join links.
- Keep trial logo customization disabled; preserve existing logo/branding during the trial.
- Keep Brainorax assessment and career-guidance features connected to institution accounts and categories.

## Phase 3: Trial and learner results — implementation and migration complete; smoke check next
- Provide 48 hours of trial access from workspace creation.
- Enforce up to three teacher accounts and three student accounts; count pending invitation reservations atomically. **Application update complete; Supabase migration applied successfully (owner screenshot).**
- Let each trial student complete the 20-question preview and save an unscored response summary.
- Show saved responses to institution staff; hide trial results from print and provide no download/export control.
- Keep Habit Tracker and Weekly Challenge available to trial students.
- Preserve accounts and data at expiry while blocking teacher/student access and new invitations.

### Immediate verification checklist
- Create/use a trial institution and confirm the invite flow allows no more than 3 teachers and 3 students, including pending invites.
- Submit all 20 student preview answers; confirm a refresh retains the response and authorized school staff can review it.
- Confirm trial result content is omitted from print and there is no download/export control.
- Open Habit Tracker and Weekly Challenge as a trial learner and confirm existing access remains available.

## Phase 4: Institution subscription conversion
- Show plan and Brainorax payment options to the principal after trial expiry.
- Verify payment with the provider, then automatically activate the same workspace and plan without routine manual approval.
- Keep teacher/student expired-access screens focused on contacting their school; do not show them Brainorax subscription checkout.
- Reconcile failed, pending, duplicate, refunded, and renewed payments with an auditable event trail.

## Phase 5: School-controlled learner access and payments
- Let each institution grant learner access for free or enable school-collected payment.
- Integrate the selected school payment provider with secure server-side credentials or connected accounts and signed webhooks.
- Grant the existing Brainorax assessment entitlement after verified payment or an institution-approved free grant.
- Keep school-to-learner transactions separate from the institution's Brainorax subscription.

## Phase 6: Pilot and release
- Pilot tenant routing, branding, invitations, seat limits, trial results, expiry/recovery, and billing with a small group of institutions.
- Verify tenant isolation, privacy, retention/deletion, support, incident response, invoices/tax, accessibility, and mobile experience.
- Expand institution onboarding after pilot issues are resolved.

## Product principles
- Institution data is isolated by tenant and protected by server-side authorization.
- Trial and payment rules are enforced on the server and database, not only hidden in the interface.
- The institution's name and logo lead the teacher and student experience.
- Schools control whether students receive free access or pay the school through its own provider.
- Do not expose payment secrets in client code or mix institution subscriptions with learner payments.
