# Brainorax — College Students Assessment / Module 4

## Package contents
- `brainorax_college_module4.json` — structured assessment data for software integration.
- `brainorax_college_module4.csv` — spreadsheet-friendly question and option data.
- `README_brainorax_module4.txt` — integration and scoring notes.

## Module details
- Module ID: COL_M4
- Title: Skill-Gap Analysis & Learning Roadmap
- Questions: 20; IDs COL_M4_Q01 through COL_M4_Q20
- Four options per question (A–D); single-select scenario format
- Language: Hinglish
- Status: user-approved draft

## Dimension mapping
- A — Skill awareness, learning resources and evidence of capability
- B — Practical problem-solving, practice and goal execution
- C — Communication, feedback and help-seeking
- D — Self-management, reflection, consistency and learning strategy
- E — Responsible AI use, privacy and ethical digital practice

## Integration instructions
1. Render `question_text` and four options in A–D order.
2. Save the selected `option_id`, `question_id`, and assessment attempt ID.
3. Use `dimension_tags` as provisional descriptive signals for the report; do not show internal tags to students unless deliberately designed.
4. Show the completion popup after question 20. The JSON popup duration is 5 seconds.
5. Keep assessment completion independent of which option is selected.

## Scoring and safety
Numeric scores are null by design. Dimension mapping is provisional and not psychometrically validated. Some options may be reasonable depending on context. Do not assign moral labels, diagnoses, fixed ability judgements, or high-stakes outcomes based on this draft. Pilot test with representative students and evaluate clarity, fairness, reliability and validity before assigning numeric weights or cut-offs.

## Completion popup
Title: Great Work!
Duration: 5 seconds
Trigger: after Module 4 question 20
Message: Aapne Module 4 complete kar liya! Ab aap apni skills aur learning gaps ko pehchanne aur unhe improve karne ki direction mein aage badh rahe hain. Thoda break lijiye, paani pi lijiye aur agle module ke liye fresh ho jaiye.

## Suggested implementation flow
Load the JSON, record the chosen option IDs, use answer patterns to produce supportive and specific learning recommendations, show the completion popup after Q20, then continue to Module 5.
