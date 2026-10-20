import module1 from "../Graduates — Degree-to-Career Discovery/Module 1 Interests, Strengths & Transferable Skills/brainorax_college_module1.json";
import module2 from "../Graduates — Degree-to-Career Discovery/Module 2 Academic Knowledge to Practical Skills/brainorax_college_module2.json";
import module3 from "../Graduates — Degree-to-Career Discovery/Module 3 Internship, Project & Professional Readiness/brainorax_college_module3.json";
import module4 from "../Graduates — Degree-to-Career Discovery/Module 4 Skill-Gap Analysis & Learning Roadmap/brainorax_college_module4.json";
import module5 from "../Graduates — Degree-to-Career Discovery/Module 5 Career Directions & Specialization Discovery/brainorax_college_module5.json";
import module6 from "../Graduates — Degree-to-Career Discovery/Module 6 Career Action Planning & Professional Readiness/brainorax_college_module6.json";
import type { Question } from "./types";

const modules = [module1, module2, module3, module4, module5, module6] as const;
const moduleColors = ["#7C3AED", "#2563EB", "#0891B2", "#DB2777", "#059669", "#D97706"];

function getQuestionText(question: Record<string, any>) {
  return String(question.prompt || question.question_text || "");
}

function getOptionId(option: Record<string, any>) {
  return String(option.id || option.option_id || "");
}

function getQuestionOptions(question: Record<string, any>, moduleId: string) {
  return (question.options || []).map((option: Record<string, any>) => {
    const scores: Record<string, number> = {};
    const tags: string[] = option.dimension_tags || [];
    for (const tag of tags) scores[`grad_${moduleId}_${tag}`] = 1;

    const mapping = option.mapping || {};
    const signal = mapping.signal || mapping.interest_or_signal;
    if (signal) scores[`grad_signal_${String(signal)}`] = 1;

    return {
      id: getOptionId(option),
      text: String(option.text || ""),
      textHi: String(option.text || ""),
      scores,
    };
  });
}

export const GRADUATE_QUESTIONS: Question[] = modules.flatMap((module, moduleIndex) => {
  const source = module as Record<string, any>;
  const questions: Record<string, any>[] = source.questions || [];
  const moduleId = String(source.module_id || `COL_M${moduleIndex + 1}`);
  const moduleTitle = String(source.module_title || `Module ${moduleIndex + 1}`);

  return questions.map((question) => {
    const moduleNumber = Number(source.module_number || moduleIndex + 1);
    const questionNumber = Number(question.number || question.question_number || 0);
    const id = String(question.id || `${moduleId}_Q${String(questionNumber).padStart(2, "0")}`);
    const prompt = getQuestionText(question);
    return {
      id,
      track: "graduate",
      questionText: prompt,
      questionTextHi: prompt,
      category: "interest",
      categoryGroup: `Module ${moduleNumber}: ${moduleTitle}`,
      options: getQuestionOptions(question, moduleId),
    };
  });
});

export const GRADUATE_MODULE_META = modules.map((module, index) => {
  const source = module as Record<string, any>;
  const dimensions = source.dimensions || {};
  return {
    id: String(source.module_id || `COL_M${index + 1}`),
    number: Number(source.module_number || index + 1),
    title: String(source.module_title || `Module ${index + 1}`),
    color: moduleColors[index],
    completionTitle: String((source.completion?.popup || source.completion_popup || {}).title || `Module ${index + 1} complete`),
    completionMessage: String((source.completion?.popup || source.completion_popup || {}).message || "Take a short pause, then continue when you feel ready."),
    dimensionLabels: Object.fromEntries(Object.entries(dimensions).map(([key, value]) => [
      key,
      typeof value === "string" ? value : String((value as Record<string, any>)?.name || key),
    ])) as Record<string, string>,
  };
});
