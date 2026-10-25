# Brainorax Business Owners — Module 4

**Module:** Business Identity, Conflict & Difficult Relationships  
**Question IDs:** BO4_Q01–BO4_Q20  
**Language:** Hinglish (Roman script)

## Package files
- `module4_questions.json`: structured question bank (20 questions, A–E).
- `module4_questions.csv`: one row per question with five option columns.
- `module4_software_ready.xlsx`: Questions, Popup Config, Result Mapping, Answer Mapping sheets.
- `popup_config.json`: completion popup copy, timing and CTA actions.
- `answer_mapping.json`: answer storage and validation contract.
- `result_mapping.json`: seven descriptive reflection themes.
- `QA_CHECKLIST.txt`: integrity and consistency checks.

## Integration contract
Store the selected option ID (`A`–`E`) at `assessment.answers[question_id]`. Validate question and option IDs against the supplied question bank. Popup primary action is `continue_to_module_5`; secondary action is `review_answers`. The application must implement the route/action for Module 5.

## Interpretation guardrails
These questions support self-reflection. The theme mapping is descriptive, not a validated psychometric scoring model. Do not use it to diagnose, label, or declare a person good/bad. No numerical score is defined by this package.

