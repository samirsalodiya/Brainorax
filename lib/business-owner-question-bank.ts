import source from "../Business Owners/business_owners_assessment_v1.json";
import type { Question, Track } from "./types";

type BusinessOwnerOption = { id: string; code: string; text: string; mappedThemes: string[]; mappingType: "question_context_only" };
type BusinessOwnerQuestion = { id: string; order: number; prompt: string; mappedThemes: string[]; options: BusinessOwnerOption[] };
type BusinessOwnerModule = {
  id: string; order: number; title: string;
  popup: { id: string; title: string; message: string; durationSeconds: number };
  themes: Array<{ id: string; title: string; reflectionPrompt: string; questionIds: string[] }>;
  questions: BusinessOwnerQuestion[];
};

const modules = (source as unknown as { modules: BusinessOwnerModule[] }).modules;

export const BUSINESS_OWNER_MODULE_META = modules.map((module) => ({
  id: module.id,
  number: module.order,
  title: module.title,
  completionTitle: module.popup.title,
  completionMessage: module.popup.message,
  durationSeconds: 10,
}));

export const BUSINESS_OWNER_QUESTIONS: Question[] = modules.flatMap((module) =>
  module.questions.map((question) => ({
    id: question.id,
    track: "businessowner" as Track,
    questionText: question.prompt,
    questionTextHi: question.prompt,
    questionTextHinglish: question.prompt,
    category: "interest" as const,
    categoryGroup: `Module ${module.order}: ${module.title}`,
    options: question.options.map((option) => ({
      id: option.id,
      text: option.text,
      textHi: option.text,
      textHinglish: option.text,
      scores: {},
      mappedThemes: option.mappedThemes,
      mappingType: "question_context_only" as const,
    })),
  })),
);

export { modules as BUSINESS_OWNER_MODULES };
