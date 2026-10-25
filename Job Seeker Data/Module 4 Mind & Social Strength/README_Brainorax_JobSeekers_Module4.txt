BRAINORAX — JOB SEEKERS
MODULE 4: MIND & SOCIAL STRENGTH
Tagline: Mushkil mein khud ko sambhalna
Package version: revised-review-v1

FILES
- brainorax_jobseekers_module4_mind_social_strength.xlsx: Questions, Popup, Support Notes, Option Mapping and Option-level Result sheets.
- brainorax_jobseekers_module4_mind_social_strength.json: full assessment data.
- brainorax_jobseekers_module4_mind_social_strength.csv: flat question-option export.
- popup_config.json: standalone popup configuration.
- support_path_notes.json: tags, result guardrails and support pathway.
- README_Brainorax_JobSeekers_Module4.txt: this guide.

STRUCTURE
20 questions, five options (A–E), single-select reflective format. Stable IDs JSM4Q01–JSM4Q20. No answer key and no total score. Tags are provisional content mappings, not validated psychological scales.

POPUP
Trigger: successful completion of Module 4. Title: Aapne Apne Liye Ek Kadam Liya! Duration: 10 seconds, manually dismissible. Next action: Continue to Module 5.
Message: Aapne Module 4 complete kar liya! Apne reactions, support aur personal strengths par gaur karna aage badhne ka ek kadam hai. Har cheez ek din mein solve karna zaroori nahi. Ek chhota break lijiye—agla module aapko practical next steps ki taraf le jayega.

SAFETY & PRIVACY
- Reflective self-awareness only; not a clinical or diagnostic test.
- Do not assign clinical labels or infer mental-health conditions.
- Never use answers for hiring, screening, employability ranking or candidate rejection.
- Explain privacy/retention before collection and protect responses.
- Offer trusted-person or qualified-professional support without pressure.
- Verify helpline information against an official source immediately before release.
- Have a qualified psychologist/counsellor review wording and support pathways before launch.
- Test imports and popup in staging. This package includes no live job listings or clinical validation.


## Consent, Skip and Answer Mapping (updated)
- Show the Module 4 consent screen before the first question. Record the consent version and timestamp. If the user declines, do not start the module.
- All 20 questions are optional. Provide the separate “Is sawal ko skip karna chahta/chahti hoon” action on every question and store an explicit SKIP state. A skipped answer contributes no response mapping.
- Each A-E option has a stable response ID, its question dimension, and the original answer as the report label. No numeric score or clinical interpretation is assigned.
- Complete the module when every question is answered or explicitly skipped.


## Result Mapping v2
- Each answer option now has its own response theme code, stable response ID, exact selected-response evidence, and a guidebook resource reference.
- The report must quote or faithfully summarize only the selected response and call it a current self-report. The theme code is a navigation aid, not a score or proven trait.
- No total score, diagnosis, employability ranking, job match, or hiring recommendation is generated from these responses.
- CSV contains one row per option; the workbook includes an Option-level Result sheet.
