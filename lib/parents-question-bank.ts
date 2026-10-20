import type { Question } from "./types";
import module1 from "../Parents/Module 1 Everyday Parenting Interaction & Emotional Connection/module1_questions.json";
import module2 from "../Parents/Module 2 Mobile, Social Media, Online Fame & Child Safety/module2_questions.json";
import module3 from "../Parents/Module 3 Academic Pressure, Motivation & Learning Support/module3_questions.json";
import module4 from "../Parents/Module 4 Child Confidence, Emotional Well-being & Peer Pressure/module4_questions.json";
import module5 from "../Parents/Module 5 Career Choices, Independence & Future Readiness/module5_questions.json";
import module6 from "../Parents/Module 6 Family Career Planning & Follow-Through/module6_questions.json";
import map1 from "../Parents/Module 1 Everyday Parenting Interaction & Emotional Connection/option_reflection_mapping.json";
import map2 from "../Parents/Module 2 Mobile, Social Media, Online Fame & Child Safety/option_reflection_mapping.json";
import map3 from "../Parents/Module 3 Academic Pressure, Motivation & Learning Support/option_reflection_mapping.json";
import map4 from "../Parents/Module 4 Child Confidence, Emotional Well-being & Peer Pressure/option_reflection_mapping.json";
import map5 from "../Parents/Module 5 Career Choices, Independence & Future Readiness/option_reflection_mapping.json";
import map6 from "../Parents/Module 6 Family Career Planning & Follow-Through/option_reflection_mapping.json";
import popup1 from "../Parents/Module 1 Everyday Parenting Interaction & Emotional Connection/popup_config.json";
import popup2 from "../Parents/Module 2 Mobile, Social Media, Online Fame & Child Safety/popup_config.json";
import popup3 from "../Parents/Module 3 Academic Pressure, Motivation & Learning Support/popup_config.json";
import popup4 from "../Parents/Module 4 Child Confidence, Emotional Well-being & Peer Pressure/popup_config.json";
import popup5 from "../Parents/Module 5 Career Choices, Independence & Future Readiness/popup_config.json";
import popup6 from "../Parents/Module 6 Family Career Planning & Follow-Through/popup_config.json";
import result1 from "../Parents/Module 1 Everyday Parenting Interaction & Emotional Connection/result_mapping.json";
import result2 from "../Parents/Module 2 Mobile, Social Media, Online Fame & Child Safety/result_mapping.json";
import result3 from "../Parents/Module 3 Academic Pressure, Motivation & Learning Support/result_mapping.json";
import result4 from "../Parents/Module 4 Child Confidence, Emotional Well-being & Peer Pressure/result_mapping.json";
import result5 from "../Parents/Module 5 Career Choices, Independence & Future Readiness/result_mapping.json";
import result6 from "../Parents/Module 6 Family Career Planning & Follow-Through/result_mapping.json";

const sources = [module1, module2, module3, module4, module5, module6];
const mappings = [map1, map2, map3, map4, map5, map6];
const popups = [popup1, popup2, popup3, popup4, popup5, popup6];
const results = [result1, result2, result3, result4, result5, result6];

export const PARENTS_MODULE_META = sources.map((source, index) => ({
  id: source.module.module_id,
  number: index + 1,
  title: source.module.module_title,
  completionTitle: popups[index].title,
  completionMessage: popups[index].message,
  durationSeconds: Math.round(popups[index].duration_ms / 1000),
  themes: results[index].themes,
}));

export const PARENTS_QUESTIONS: Question[] = sources.flatMap((source, moduleIndex) => {
  const optionMap = new Map(mappings[moduleIndex].mappings.map((mapping) => [`${mapping.question_id}:${mapping.option_id}`, mapping]));
  return source.questions.map((question) => ({
    id: question.question_id,
    track: "parents",
    questionText: question.prompt,
    questionTextHi: question.prompt,
    questionTextHinglish: question.prompt,
    category: "interest",
    categoryGroup: `Module ${moduleIndex + 1}: ${source.module.module_title}`,
    options: question.options.map((option) => {
      const mapped = optionMap.get(`${question.question_id}:${option.option_id}`);
      return {
        id: option.option_id,
        text: option.text,
        textHi: option.text,
        textHinglish: option.text,
        scores: {},
        mappedThemes: mapped ? [mapped.theme_id] : [],
        mappingType: "option_reflection_only" as const,
        reflectionPrompt: mapped?.reflection_prompt,
      };
    }),
  }));
});
