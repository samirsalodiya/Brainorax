# Brainorax — Job Seekers, Module 1 (v2)
## Career Direction & Job Preferences

Status: draft_v2 (A-E format).
Question set: 20 single-choice questions, 5 options each (A to E).
Language: Hinglish.
Category: Job Seekers.
Module ID: job_seekers_module_1.

## Files
- `brainorax_jobseeker_module1.json`: main file for software integration. Questions, options, tags, popup, and the profile form.
- `brainorax_jobseeker_module1.csv`: spreadsheet-friendly questions, options and tags (tags separated by `|`).
- `popup_config.json`: standalone completion popup settings.
- `Job_Seeker_Module_1_completion_popup.txt`: popup message text only.
- `README_brainorax_jobseeker_module1.txt`: this file.

## Start screen (show before Q1)
"Koi sahi ya galat jawab nahi hai. Ye aapki pasand samajhne ke liye hai."

## Completion popup
- Trigger: `module_completed`
- Title: `Great Start!`
- Duration: 10 seconds
- Auto-dismiss: true
- Dismissible: true (manual close always available)
- Message: `Module 1 complete! Aapki job preferences ka profile ban gaya hai. Thoda break lijiye, phir agle module mein aapki skills explore karenge.`

## Profile form (inside the JSON, key `profile_form`)
Five fact questions (situation, education, experience, expected salary, job timeline) are NOT part of the 20 questions. Ask them once after signup, before Module 1.
- PF_Q04 (expected salary) is optional. Explain why it is asked and take consent in the privacy policy.
- These facts are used to filter and personalise the report and guide.

## Suggested UI behavior
1. Show the start-screen line, then questions one at a time or in small pages.
2. Keep option IDs A-E stable for answer storage.
3. Store selected option ID, question ID, candidate ID and timestamp.
4. After Q20, show the completion popup, then route to the module summary or next module.
5. Allow save and resume.

## Data mapping
- `questions[].id`: stable question identifier.
- `questions[].dimension`: profile dimension for grouping.
- `questions[].options[].option_id`: stable A-E key.
- `questions[].options[].tags`: internal tags in `prefix:value` form (not shown to the user). Prefixes: interest, strength, value, work_style, env, job_family, security, employment, relocation, constraint, priority, learning, approach, source, search, time, barrier, language, pace, team_role, goal, support, tip.
- Some tags are `support:*`. These pick report and guide content (for example `support:resume`). They are not scores.

## Scoring and safety notes
- There are no right or wrong answers and no numeric scores in this module.
- Tags are provisional. Do not infer employability or job success from them.
- Do not promise a job, and do not imply the assessment supplies verified live vacancies. Real listings need a separate, verified source.
- Q14 option E (rejection fatigue): show encouraging, practical content only. Do not diagnose. If you add a helpline link, verify the number and wording from the official source before publishing.
- Q11 options C and D carry `tip:verify_offers`. Show a short note about verifying job offers and never paying to get a job.
- Treat all answers as personal data under the DPDP Act: purpose, consent and retention must be in the privacy policy.
