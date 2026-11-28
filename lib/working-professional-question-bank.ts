import source from "../Working Professionals/working_professionals_assessment_v1.json";
import localizedQuestionCopy from "./working-professional-question-copy.json";
import type { Question, Track } from "./types";

type LocalizedQuestionCopy = {
  id: string;
  optionIds: string[];
  group: { en: string; hi: string; hinglish: string };
  en: string[];
  hi: string[];
  hinglish: string[];
};

const localizedCopyById = new Map(
  (localizedQuestionCopy as LocalizedQuestionCopy[]).map((question) => [question.id, question]),
);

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

function simplifyWorkingProfessionalHinglish(text: string) {
  const replacements: Array<[RegExp, string]> = [
    [/difficult problem solve ho jaati hai/gi, "mushkil baat sulajh jaati hai"],
    [/real help/gi, "sach mein madad"],
    [/meaningful/gi, "maqsad wala"],
    [/current work/gi, "abhi ke kaam"],
    [/responsibilities/gi, "zimmedariyan"],
    [/responsibility/gi, "zimmedari"],
    [/opportunities/gi, "mauke"],
    [/opportunity/gi, "mauka"],
    [/environment/gi, "mahaul"],
    [/communication/gi, "baat-cheet"],
    [/salary/gi, "tankhwa"],
    [/recognition/gi, "pehchaan"],
    [/appreciation/gi, "tareef"],
    [/available time/gi, "khali waqt"],
    [/curious aur interested/gi, "naya jaan-ne ko utsuk"],
    [/routine/gi, "roz ka tareeka"],
    [/achieve karna/gi, "poora karna"],
    [/focused/gi, "dhyaan se"],
    [/motivated/gi, "mann laga kar"],
    [/capable mehsoos/gi, "kaam kar paane layak mehsoos"],
    [/missing lagta/gi, "kami lagti"],
    [/challenges/gi, "mushkil kaam"],
    [/challenge/gi, "mushkil kaam"],
    [/skills/gi, "hunar"],
    [/skill/gi, "hunar"],
    [/deeper purpose/gi, "kaam ka gehra maqsad"],
    [/personal priorities/gi, "apni zarooratein"],
    [/exactly/gi, "saaf-saaf"],
    [/difficult task/gi, "mushkil kaam"],
    [/logical steps/gi, "soch-samajhkar uthaye kadam"],
    [/practical solution/gi, "kaam ka hal"],
    [/experienced person/gi, "anubhav wale vyakti"],
    [/perspective/gi, "raay"],
    [/parts mein divide/gi, "hisson mein baant"],
    [/approaches/gi, "tareeke"],
    [/colleagues/gi, "saathi"],
    [/colleague/gi, "saathi"],
    [/solution/gi, "hal"],
    [/concept/gi, "baat"],
    [/process/gi, "kaam ka tareeka"],
    [/organise/gi, "sahi tarah sajana"],
    [/organize/gi, "sahi tarah sajana"],
    [/priorities clear/gi, "zaroori kaam tay"],
    [/coordination/gi, "taal-mel"],
    [/practical experience/gi, "kaam ka anubhav"],
    [/honest feedback/gi, "sachche sujhav"],
    [/feedback/gi, "sujhav"],
    [/useful points/gi, "kaam ki baatein"],
    [/improvement/gi, "behtari"],
    [/context/gi, "kis baat par"],
    [/examples/gi, "misaalein"],
    [/relevant/gi, "kaam ka"],
    [/apply/gi, "apnana"],
    [/professional strength/gi, "kaam ka mazboot hunar"],
    [/develop/gi, "behtar banana"],
    [/real projects/gi, "asli kaam"],
    [/practice/gi, "abhyas"],
    [/reliable resource/gi, "bharosemand jaankari"],
    [/guidance/gi, "salah"],
    [/track/gi, "dekhte rehna"],
    [/goal/gi, "lakshya"],
    [/long-term/gi, "aage chal kar"],
    [/financial stability/gi, "paise ki suraksha"],
    [/earning/gi, "kamai"],
    [/contribution/gi, "yogdaan"],
    [/career growth/gi, "kaam mein tarakki"],
    [/work environment/gi, "kaam ka mahaul"],
    [/work timings/gi, "kaam ka samay"],
    [/work-life balance/gi, "kaam aur apni zindagi ka santulan"],
    [/personal balance/gi, "apni zindagi ka santulan"],
    [/opportunities/gi, "mauke"],
    [/priority/gi, "zaroorat"],
    [/benefits/gi, "fayde"],
    [/compare/gi, "tulana karna"],
    [/current responsibilities/gi, "abhi ki zimmedariyan"],
    [/financial needs/gi, "paise ki zarooratein"],
    [/stable/gi, "surakshit"],
    [/stability/gi, "suraksha"],
    [/growth/gi, "tarakki"],
    [/manager/gi, "prabandhak"],
    [/performance/gi, "kaam"],
    [/improvement/gi, "behtari"],
    [/career/gi, "kaam ka raasta"],
    [/role/gi, "zimmedari wala kaam"],
    [/direction/gi, "raasta"],
    [/\bwork\b/gi, "kaam"],
    [/current/gi, "abhi ka"],
    [/complete/gi, "poora"],
    [/meaning/gi, "matlab"],
    [/focus/gi, "dhyaan"],
    [/team/gi, "samooh"],
    [/achieve/gi, "paana"],
    [/difficult/gi, "mushkil"],
  ];
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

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
    questionText: localizedCopyById.get(question.id)?.en[0] || question.prompt,
    questionTextHi: localizedCopyById.get(question.id)?.hi[0] || question.prompt,
    questionTextHinglish: localizedCopyById.get(question.id)?.hinglish[0] || simplifyWorkingProfessionalHinglish(question.prompt),
    category: "interest" as const,
    categoryGroup: `Module ${module.order}: ${localizedCopyById.get(question.id)?.group.en || module.title}`,
    categoryGroupHi: `मॉड्यूल ${module.order}: ${localizedCopyById.get(question.id)?.group.hi || module.title}`,
    categoryGroupHinglish: `Module ${module.order}: ${localizedCopyById.get(question.id)?.group.hinglish || module.title}`,
    options: question.options.map((option) => {
      const localized = localizedCopyById.get(question.id);
      const optionIndex = localized?.optionIds.indexOf(option.code) ?? -1;
      const scores: Record<string, number> = {};
      for (const tag of option.responsePatternIds || []) {
        scores[`wp_m${module.order}_${keyPart(tag)}`] = 1;
      }
      if (option.dimensionLabel) {
        scores[`wp_m${module.order}_dimension_${keyPart(option.dimensionLabel)}`] = 1;
      }
      return {
        id: option.id,
        text: optionIndex >= 0 ? localized?.en[optionIndex + 1] || option.text : option.text,
        textHi: optionIndex >= 0 ? localized?.hi[optionIndex + 1] || option.text : option.text,
        textHinglish: optionIndex >= 0 ? localized?.hinglish[optionIndex + 1] || simplifyWorkingProfessionalHinglish(option.text) : simplifyWorkingProfessionalHinglish(option.text),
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
