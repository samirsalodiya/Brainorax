# Brainorax Business Owners — Module 6

**Module:** Personal Growth, Action Planning & Guided Progress
**Question count:** 20 (BO6_Q01–BO6_Q20)
**Options:** A–E per question

## Files
- `module6_questions.json`: question bank for integration
- `module6_questions.csv`: flat import format
- `module6_software_ready.xlsx`: Questions, Popup Config, Answer Mapping, Result Mapping
- `popup_config.json`: completion popup and CTA action IDs
- `answer_mapping.json`: selected-option storage/validation rules
- `result_mapping.json`: descriptive reflection themes
- `QA_CHECKLIST.txt`: consistency checks

## Popup
- ID: `BO6_COMPLETION`
- Title: Aapne Apni Growth Journey Par Reflect Kiya!
- Duration: 10000 ms; auto-dismiss and dismissible enabled
- Primary CTA: `view_growth_resources`
- Secondary CTA: `review_answers`

## Integration notes
1. Preserve question and option IDs exactly.
2. Store selected option IDs A–E against the matching question ID.
3. Wire `view_growth_resources` to the actual resource/guidebook screen in the application.
4. Wire `review_answers` to the answer review screen.
5. A resource preference is not purchase intent or proof of purchase. Confirm orders only via verified payment/order records.
6. Reflection themes are descriptive, not clinical diagnoses or validated psychometric scores.
