# Brainorax — College Students Assessment / Module 5

## Package contents
- `brainorax_college_module5.json` — structured questions, options, dimension tags and popup configuration.
- `brainorax_college_module5.csv` — spreadsheet-friendly question and option mapping.
- `README_brainorax_module5.txt` — implementation and scoring notes.

## Module details
- Module ID: COL_M5
- Title: Career Directions & Specialization Discovery
- Questions: 20; IDs COL_M5_Q01 through COL_M5_Q20
- Four options per question, A–D; single-select scenario format
- Language: Hinglish
- Status: user-approved draft

## Dimension mapping
- A — Technical, analytical and evidence-oriented interests
- B — Practical building, experimentation and execution
- C — People, communication and collaboration interests
- D — Career research, reflection and structured decision-making

## Integration instructions
1. Render question_text and options in A–D order.
2. Store selected option_id, question_id and assessment attempt ID.
3. Treat dimension_tags as provisional exploratory signals, not validated scores.
4. After Q20, show completion_popup for 5 seconds, then continue to Module 6.
5. Do not show internal mapping tags to students unless deliberately designed.

## Report guidance
Suggest 2–4 possible career directions for further exploration, with reasons tied to response patterns and concrete next experiments. Avoid definitive career assignments. Combine assessment patterns with student context, interests, education and opportunities.

## Scoring and validation
Numeric scores are null by design. This is a draft career exploration assessment, not a validated aptitude test. Pilot with diverse college students; evaluate clarity, fairness, reliability and usefulness before numeric scoring or high-stakes use.

## Completion popup
Title: Your Career, Your Direction!
Duration: 5 seconds
Trigger: after Module 5 question 20
Message: Aapne Module 5 complete kar liya! Aap apne interests, strengths aur possible career directions ko explore kar rahe hain. Yaad rakhiye, sahi direction experience, learning aur thoughtful decisions se clear hoti hai. Thoda break lijiye aur agle module ke liye fresh ho jaiye.
