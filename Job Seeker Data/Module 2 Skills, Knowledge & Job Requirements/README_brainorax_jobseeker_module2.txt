# Brainorax — Job Seekers, Module 2
## Skills & Strengths Snapshot

Status: draft_v1 (approved question set, A-E format).
Question set: 20 single-choice questions, 5 options each (A to E).
Language: Hinglish.
Category: Job Seekers.
Module ID: job_seekers_module_2.
Comes after Module 1 (Career Direction & Job Preferences) and its profile form.

## Files
- `brainorax_jobseeker_module2.json`: main file for software integration. Questions, options, tags, popup.
- `brainorax_jobseeker_module2.csv`: spreadsheet-friendly questions, options and tags (tags separated by `|`).
- `popup_config.json`: standalone completion popup settings.
- `Job_Seeker_Module_2_completion_popup.txt`: popup message text only.
- `README_brainorax_jobseeker_module2.txt`: this file.

## Start screen (show before Q1)
"Koi sahi ya galat jawab nahi hai. Jo sach lage wahi chuno; "practice chahiye" bhi ek theek jawab hai."

## Completion popup
- Trigger: `module_completed`
- Title: `Aap Strong Ho!`
- Duration: 10 seconds
- Auto-dismiss: true
- Dismissible: true (manual close always available)
- Message: `Module 2 complete! Aapki skills aur strengths ka snapshot ban gaya hai. Ek chhota break lijiye, agla module job search ki taiyari par hai.`

## Suggested UI behavior
1. Show the start-screen line, then questions one at a time or in small pages.
2. Keep option IDs A-E stable for answer storage.
3. Store selected option ID, question ID, candidate ID and timestamp.
4. After Q20, show the completion popup, then route to the next module.
5. Allow save and resume.

## Data mapping
- `questions[].id`: stable question identifier (JS2_Q01 to JS2_Q20).
- `questions[].dimension`: topic group for the question.
- `questions[].options[].tags`: internal tags in `prefix:value` form (not shown to the user). Prefixes: skill, style, tool, tool_learning, comfort, proof, learning_recent, habit, selfview, constraint, support.
- `support:*` tags pick report and guide content (for example `support:spreadsheet_basics`). They are not scores.

## How to use the answers
- Q16, Q17 and Q18 give `proof:*` tags. Turn these into resume points and interview examples in the report.
- Q4 to Q6 and Q9 show digital and numeracy comfort. Use them to pick the right level of guide content.
- Q10 and Q11: an option such as "haath ka kaam abhi seekha nahi" must not push the person away from hands-on roles. Show the training route instead.
- Q20 options C and D (`selfview:underrates_self`, `selfview:low_confidence`): use an extra encouraging tone in the result.

## Scoring and safety notes
- These are self-reported answers. Do not present them as a tested skill level, certificate or score. Write "aapne bataya ki...".
- Tags are provisional. Do not infer employability or job success from them.
- Do not promise a job, and do not imply the assessment supplies verified live vacancies.
- Show only encouraging, practical content for `support:confidence_building`. Do not diagnose anything.
- Treat all answers as personal data under the DPDP Act: purpose, consent and retention must be in the privacy policy.
