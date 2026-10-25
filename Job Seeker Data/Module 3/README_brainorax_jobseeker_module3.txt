# Brainorax — Job Seekers, Module 3
## Job Search Readiness

Status: draft_v1 (approved question set, A-E format).
Question set: 20 single-choice questions, 5 options each (A to E).
Language: Hinglish.
Category: Job Seekers.
Module ID: job_seekers_module_3.
Comes after Module 2 (Skills & Strengths Snapshot).

## Files
- `brainorax_jobseeker_module3.json`: main file for software integration. Questions, options, tags, readiness area map, popup.
- `brainorax_jobseeker_module3.csv`: spreadsheet-friendly questions, options and tags (tags separated by `|`).
- `popup_config.json`: standalone completion popup settings.
- `Job_Seeker_Module_3_completion_popup.txt`: popup message text only.
- `README_brainorax_jobseeker_module3.txt`: this file.

## Start screen (show before Q1)
"Koi sahi ya galat jawab nahi hai. Jo sach lage wahi chuno; "abhi nahi aata" bhi ek theek jawab hai."

## Completion popup
- Trigger: `module_completed`
- Title: `Bahut Badhiya!`
- Duration: 10 seconds
- Auto-dismiss: true
- Dismissible: true (manual close always available)
- Message: `Module 3 complete! Aapki job-search taiyari ka picture ban gaya hai. Jo abhi kamzor hai, wo practice se sudhar sakta hai. Ek chhota break lijiye, agle module mein kaam ke basics dekhenge.`

## Suggested UI behavior
1. Show the start-screen line, then questions one at a time or in small pages.
2. Keep option IDs A-E stable for answer storage.
3. Store selected option ID, question ID, candidate ID and timestamp.
4. After Q20, show the completion popup, then route to the next module.
5. Allow save and resume.

## Data mapping
- `questions[].id`: stable question identifier (JS3_Q01 to JS3_Q20).
- `questions[].dimension`: topic of the question.
- `questions[].readiness_area`: which part of the readiness view the question feeds. Map (also in the JSON as `readiness_area_map`):
- `resume` -> Resume bar
- `interview` -> Interview bar
- `apply_and_tracking` -> Consistency bar
- `followup_and_resilience` -> Consistency bar
- `routine` -> Consistency bar
- `search` -> Search section
- `networking` -> Networking section
- `safety` -> Safety note
- `questions[].options[].tags`: internal tags in `prefix:value` form (not shown to the user). Prefixes: level, resume, contact, profile, search, ad, apply, track, research, network, interview, followup, resilience, safety, routine, support, tip.
- Every option has exactly one `level:*` tag (strong, building or starting).
- `support:*` tags pick report and guide content (for example `support:application_tracker`). They are not scores.

## How to show the result
- Show each area as a label: Strong habit / Building / Starting. Do not show marks, percentages or a total score.
- Suggested rule: for each area, show the label that appears most often in that area's answers; if it is split, show Building. Pilot-test before relying on it.
- Always show 3 next steps from the `support:*` tags, in plain language, for this week.
- Tone: "yahan se shuru karo", never "aap kamzor ho".

## Scoring and safety notes
- These are self-reported habits, not a tested ability. Do not present them as a certificate or an employability score.
- `level:*` is a provisional label. Do not infer job success from it. Pilot-test with real users before relying on it.
- Do not promise a job, and do not imply the assessment supplies verified live vacancies.
- Q4, Q5: if the person has no email or profile, show a simple 10-minute setup step, never shame.
- Q18 option E (needs support): show encouraging, practical content only. Do not diagnose. If you add a helpline link, verify the number and wording from the official source before publishing.
- Q19 (fee for a job): whatever the answer, show this tip in the result: "Asli job ke liye paise nahi dene hote. Offer ko company ki official website par verify karo." A fuller scam-safety section comes in a later module.
- Q6 option C carries `tip:verify_offers`: show a short note about verifying forwarded jobs.
- Treat all answers as personal data under the DPDP Act: purpose, consent and retention must be in the privacy policy.
