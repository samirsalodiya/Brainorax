# Working Professionals assessment data spec v1

Canonical normalized source: working_professionals_assessment_v1.json. It combines the six source modules without editing their originals.

## Common format
- Questions use stable id, integer order, prompt, responseType, and contextual themes.
- Options use stable id in the form <question-id>_<A-E>, code, preserved sourceId when supplied, text, mappedThemes, responsePatternIds, mappingBasis, and optional dimensionLabel.
- Store the selected option ID against the question ID. Do not use display text as an answer key.
- Popup settings share title, message, durationSeconds, dismissible, autoDismiss, primaryAction, and secondaryAction fields.

## Mapping and interpretation
- All 600 answer options now have specific descriptive mappings. Previously generic question-context-only entries were individually mapped to what that answer describes.
- mappingBasis is source_exploratory_dimension for supplied Modules 4–5 dimensions, answer_text_theme for wording-based mappings, and curated_answer_theme for the previously incomplete options.
- These labels describe response themes. They are not points, validated psychometric dimensions, diagnoses, or employment recommendations.
- Module 6 guidebook answers are preferences only. A survey response never establishes a purchase; verified payment does.
- Source wording is preserved. Review language harmonisation separately before localization.
