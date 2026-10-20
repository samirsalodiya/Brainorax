import source from "../Working Professionals/working_professionals_assessment_v1.json";
import type { Question, Track } from "./types";

type SourceOption = {
  id: string;
  code: string;
  text: string;
  mappedThemes?: string[];
  responsePatternIds?: string[];
  dimensionLabel?: string | null;
};

type SourceQuestion = {
  id: string;
  order: number;
  prompt: string;
  themes?: string[];
  options: SourceOption[];
};

type SourceModule = {
  id: string;
  order: number;
  title: string;
  popup?: { title?: string; message?: string; durationSeconds?: number };
  questions: SourceQuestion[];
};

const modules = (source as unknown as { modules: SourceModule[] }).modules;
export const WORKING_PROFESSIONAL_THEME_LABELS = (source as unknown as { responsePatternLabels: Record<string, string> }).responsePatternLabels;

function keyPart(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export const WORKING_PROFESSIONAL_QUESTIONS: Question[] = modules.flatMap((module) =>
  module.questions.map((question) => ({
    id: question.id,
    track: "workingprofessional" as Track,
    questionText: question.prompt,
    questionTextHi: question.prompt,
    questionTextHinglish: question.prompt,
    category: "interest" as const,
    categoryGroup: `Module ${module.order}: ${module.title}`,
    options: question.options.map((option) => {
      const scores: Record<string, number> = {};
      for (const tag of option.responsePatternIds || []) {
        scores[`wp_m${module.order}_${keyPart(tag)}`] = 1;
      }
      if (option.dimensionLabel) {
        scores[`wp_m${module.order}_dimension_${keyPart(option.dimensionLabel)}`] = 1;
      }
      return {
        id: option.id,
        text: option.text,
        textHi: option.text,
        textHinglish: option.text,
        scores,
      };
    }),
  })),
);

export const WORKING_PROFESSIONAL_MODULE_META = modules.map((module) => ({
  id: module.id,
  number: module.order,
  title: module.title,
  completionTitle: module.popup?.title || `${module.title} complete`,
  completionMessage: module.popup?.message || "Take a short pause, then continue when you feel ready.",
  // Reserve the requested ten-second sponsored pause after every 20 answers.
  durationSeconds: 10,
}));
