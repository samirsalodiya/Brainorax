# Brainorax — College Students Assessment / Module 6

## Package contents
- `brainorax_college_module6.json` — structured questions, options, mappings, popup and post-assessment flow.
- `brainorax_college_module6.csv` — spreadsheet-friendly question and option mapping.
- `README_brainorax_module6.txt` — integration and scoring guidance.

## Module details
- Module ID: COL_M6
- Title: Career Action Planning & Professional Readiness
- Questions: 20; IDs COL_M6_Q01 through COL_M6_Q20
- Four options per question (A–D); single-select scenario format
- Language: Hinglish
- Status: user-approved draft

## Dimension mapping
- A — Career evidence, resume, portfolio and role fit
- B — Practical action, projects and execution
- C — Professional communication, networking and feedback
- D — Planning, reflection, prioritization and career decision-making
- E — Honesty and responsible professional judgement

## Integration instructions
1. Render question_text and options in A–D order.
2. Save selected option_id, question_id and assessment attempt ID.
3. Treat dimension_tags as provisional descriptive signals, not validated numeric scores.
4. After Q20, show the completion popup for 5 seconds, then generate/display the assessment summary and personalized career report.
5. Offer any optional Career Guide Book separately from question responses; do not trigger purchase prompts from a selected answer.
6. Never require a book download or purchase to finish the assessment or access the student's report.

## Scoring and validation
Numeric scores are null by design. This is a draft guidance assessment, not a validated psychological or aptitude test. Do not assign moral labels, diagnoses or high-stakes outcomes from this draft. Pilot with diverse college students; evaluate clarity, fairness, reliability and validity before introducing numeric scores or cut-offs.

## Completion popup
Title: Your Next Chapter Starts Now!
Duration: 5 seconds
Trigger: after Module 6 question 20
Message: Aapne saare 6 assessment modules complete kar liye! Ab aapke paas apne interests, skills aur career goals par reflect karne ka ek starting point hai. Apni report ko review kijiye, ek practical next step choose kijiye aur apni progress ko dheere-dheere build kijiye. Aapke career ka agla step aapke haath mein hai.
