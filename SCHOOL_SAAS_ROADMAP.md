# Brainorax School, College & University SaaS Roadmap

## Product direction

Extend Brainorax's existing career assessment and guidance product into a tenant-based institution SaaS for schools, colleges, and universities. Keep the current assessment, reports, and career guidebooks connected; this is not a general school ERP.

## Agreed trial contract

- One principal account, up to **2 teachers**, and up to **3 students** for **48 hours**.
- The principal trial does not upload or change the school's logo. Logo branding becomes available after a paid plan or a Brainorax complimentary plan pass activates the workspace.
- Each student can complete **one full category assessment**. Students can view the result and career guidebook; principal and teachers can review each student's result and tailored guidebook in the school workspace.
- Trial reports and guidebooks carry a Brainorax watermark. Trial PDF download, print, export, and student payment collection are disabled.
- Existing school, principal, teacher, student accounts, and completed assessment data remain attached to the same workspace after an upgrade. At 48 hours, trial access freezes until the principal activates a plan.
- Keep existing Habit Tracker and Weekly Challenge access available during the trial.

## Learner payment rules

- Student access is controlled by the institution and remains separate from the Brainorax institution subscription.
- A paid or complimentary institution plan can choose free student access, online school-gateway payment, offline payment, or both online and offline.
- **Offline:** principal opens Students in the school dashboard, selects a student, records the payment method and receipt/reference, confirms receipt, then issues a one-time code. The code is bound to that student, expires after seven days, and grants up to six months of access, never beyond the school's own plan expiry.
- A redeemed offline code is not a Brainorax admin free-access code. Trial accounts cannot issue or redeem student fee codes.

## Current progress

- **Implemented in code:** full 48-hour trial access, 2 teacher/3 student invitation caps, one assessment per trial student, staff result and guidebook views, watermark and trial print/download restrictions, trial logo lock, and principal-managed offline student access codes.
- **Guidebook planning:** result PDFs show category-specific charts; learners can track their 30-day actions, compare two options, and prepare a teacher/parent conversation. Worksheet entries sync privately to the learner account; school staff do not receive those notes.
- **New database migration:** `supabase/migrations/202611080001_guidebook_worksheet_cloud_sync.sql` must be applied once in Supabase before cross-device worksheet sync is active. Until then, the browser keeps a local copy.
- **Database migration:** `supabase/migrations/202611070001_school_full_trial_and_offline_access.sql` must be run once in the Brainorax Supabase SQL Editor before the new database-backed caps and offline-code flow are fully active.
- **Validation:** TypeScript and changed-file ESLint checks pass. The local production build could not fetch the existing Google Fonts because this environment could not reach `fonts.googleapis.com`; Vercel build status is the deployment check.
- **Release:** GitHub push triggers the connected Vercel production deployment. Verify that Vercel reports Ready and run an end-to-end test of registration, invites, one full assessment, staff result/guidebook, expiry, and offline code redemption.

## Remaining work

1. Apply the new Supabase migration and verify it reports success.
2. Confirm the Vercel production deployment becomes Ready.
3. Run a controlled school-trial pilot: invite 2 teachers and 3 students, verify a 4th invite is rejected, complete one full assessment, and confirm a second attempt is blocked.
4. Confirm trial staff can view result and guidebook, trial print/download controls stay disabled, and the same roster remains after upgrade.
5. On a paid or complimentary school workspace, test offline receipt recording, single-use student-bound code redemption, and six-month access expiry.
6. Continue the broader pilot for tenant isolation, privacy, support, backups, and mobile accessibility.

## Product principles

- Keep each institution's data isolated and enforce permissions on the server and database.
- Keep school subscription payment separate from student access/payment.
- Do not expose gateway secrets in browser code.
- Use school branding only when the workspace has an eligible paid or complimentary plan.
- Preserve current Brainorax learner features unless an agreed institution rule changes them.
