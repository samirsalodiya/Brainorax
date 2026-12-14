import module1 from "../Graduates — Degree-to-Career Discovery/Module 1 Interests, Strengths & Transferable Skills/brainorax_college_module1.json";
import module2 from "../Graduates — Degree-to-Career Discovery/Module 2 Academic Knowledge to Practical Skills/brainorax_college_module2.json";
import module3 from "../Graduates — Degree-to-Career Discovery/Module 3 Internship, Project & Professional Readiness/brainorax_college_module3.json";
import module4 from "../Graduates — Degree-to-Career Discovery/Module 4 Skill-Gap Analysis & Learning Roadmap/brainorax_college_module4.json";
import module5 from "../Graduates — Degree-to-Career Discovery/Module 5 Career Directions & Specialization Discovery/brainorax_college_module5.json";
import module6 from "../Graduates — Degree-to-Career Discovery/Module 6 Career Action Planning & Professional Readiness/brainorax_college_module6.json";
import type { Question } from "./types";

const modules = [module1, module2, module3, module4, module5, module6] as const;
const moduleColors = ["#7C3AED", "#2563EB", "#0891B2", "#DB2777", "#059669", "#D97706"];
type SourceObject = Record<string, unknown>;

function asObject(value: unknown): SourceObject {
  return value && typeof value === "object" && !Array.isArray(value) ? value as SourceObject : {};
}

function asObjects(value: unknown): SourceObject[] {
  return Array.isArray(value) ? value.map(asObject) : [];
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function simplifyGraduateHinglish(text: string) {
  const replacements: Array<[RegExp, string]> = [
    [/Kaunsi activity karte waqt/gi, "Kaunsa kaam karte waqt"],
    [/activity karte waqt/gi, "kaam karte waqt"],
    [/sabse zyada curiosity feel hoti hai/gi, "sabse zyada jaanne ka mann hota hai"],
    [/curiosity feel hoti hai/gi, "jaan-ne ka mann hota hai"],
    [/feel hota hai/gi, "lagta hai"],
    [/feel hoti hai/gi, "lagti hai"],
    [/transferable skills/gi, "alag-alag kaamon mein kaam aane wale hunar"],
    [/professional readiness/gi, "kaam shuru karne ki taiyaari"],
    [/career action planning/gi, "kaam ke raaste par aage badhne ki yojana"],
    [/skill-gap analysis/gi, "hunar mein kami ko samajhna"],
    [/career directions/gi, "kaam ke alag raaste"],
    [/career/gi, "kaam ka raasta"],
    [/specialization/gi, "khaas kshetra"],
    [/academic knowledge/gi, "padhai ki jaankari"],
    [/practical skills/gi, "kaam ke hunar"],
    [/professional/gi, "kaam se juda"],
    [/internship/gi, "kaam seekhne ka mauka"],
    [/project/gi, "kaam"],
    [/activity/gi, "kaam"],
    [/curiosity/gi, "jaan-ne ki ichchha"],
    [/technology/gi, "takneek"],
    [/tools/gi, "auzaar"],
    [/explore/gi, "samajhna"],
    [/solution/gi, "hal"],
    [/problem/gi, "dikkat"],
    [/creative/gi, "naya aur alag"],
    [/design/gi, "roop-rekha"],
    [/writing/gi, "likhna"],
    [/videos/gi, "video"],
    [/art/gi, "kala"],
    [/presentation/gi, "sabke saamne apni baat rakhna"],
    [/business ideas/gi, "kamaai ke kaam ke vichaar"],
    [/planning/gi, "yojana banana"],
    [/organizing/gi, "sahi tarah se rakhna"],
    [/lead karna/gi, "aage badhkar sambhalna"],
    [/strengths/gi, "khoobiyan"],
    [/mindset/gi, "soch"],
    [/confidence/gi, "bharosa"],
    [/motivation/gi, "kaam karne ki wajah"],
    [/potential/gi, "kabiliyat"],
    [/experience/gi, "anubhav"],
    [/priority/gi, "zaroorat"],
    [/option/gi, "raasta"],
    [/assessment/gi, "test"],
    [/help/gi, "madad"],
    [/skills/gi, "hunar"],
    [/skill/gi, "hunar"],
    [/challenge/gi, "mushkil kaam"],
    [/deadline/gi, "aakhri tareekh"],
    [/growth/gi, "tarakki"],
    [/learning/gi, "seekhne"],
    [/responsibility/gi, "zimmedari"],
    [/collaboration/gi, "milkar kaam karna"],
    [/decision-making/gi, "faisla lena"],
    [/ethical/gi, "sahi aur imaandaar"],
    [/empathy/gi, "doosron ki baat aur bhaavna samajhna"],
    [/contribution/gi, "yogdaan"],
    [/goal/gi, "lakshya"],
    [/align/gi, "milana"],
    [/achievement/gi, "uplabdhi"],
    [/portfolio/gi, "apne kaam ka sangrah"],
    [/networking/gi, "kaam ke liye logon se judna"],
    [/communication/gi, "baat-cheet"],
    [/strategy/gi, "tareeka"],
    [/feedback/gi, "sujhav"],
    [/impact/gi, "asar"],
    [/resource/gi, "saadhan"],
    [/resources/gi, "saadhan"],
    [/mentor/gi, "raah dikhane wale"],
    [/opportunity/gi, "mauka"],
    [/opportunities/gi, "mauke"],
    [/industry/gi, "kaam ka kshetra"],
    [/field/gi, "kshetra"],
    [/research/gi, "jaankari dhoondhna"],
    [/data/gi, "jaankari"],
    [/analyse/gi, "samajhkar dekhna"],
    [/analysis/gi, "jaanch"],
    [/evaluate/gi, "parakhna"],
  ];
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

function getQuestionText(question: SourceObject) {
  return String(question.prompt || question.question_text || "");
}

function getOptionId(option: SourceObject) {
  return String(option.id || option.option_id || "");
}

function getQuestionOptions(question: SourceObject, moduleId: string) {
  return asObjects(question.options).map((option) => {
    const scores: Record<string, number> = {};
    const tags = asStrings(option.dimension_tags);
    for (const tag of tags) scores[`grad_${moduleId}_${tag}`] = 1;

    const mapping = asObject(option.mapping);
    const signal = mapping.signal || mapping.interest_or_signal;
    if (signal) scores[`grad_signal_${String(signal)}`] = 1;

    return {
      id: getOptionId(option),
      text: String(option.text || ""),
      textHi: String(option.text || ""),
      textHinglish: simplifyGraduateHinglish(String(option.text || "")),
      scores,
    };
  });
}

export const GRADUATE_QUESTIONS: Question[] = modules.flatMap((module, moduleIndex) => {
  const source = module as unknown as SourceObject;
  const questions = asObjects(source.questions);
  const moduleId = String(source.module_id || `COL_M${moduleIndex + 1}`);
  const moduleTitle = String(source.module_title || `Module ${moduleIndex + 1}`);

  return questions.map((question) => {
    const moduleNumber = Number(source.module_number || moduleIndex + 1);
    const questionNumber = Number(question.number || question.question_number || 0);
    const id = String(question.id || `${moduleId}_Q${String(questionNumber).padStart(2, "0")}`);
    const prompt = getQuestionText(question);
    const promptHinglish = simplifyGraduateHinglish(prompt);
    return {
      id,
      track: "graduate",
      questionText: prompt,
      questionTextHi: prompt,
      questionTextHinglish: promptHinglish,
      category: "interest",
      categoryGroup: `Module ${moduleNumber}: ${moduleTitle}`,
      options: getQuestionOptions(question, moduleId),
    };
  });
});

export const GRADUATE_MODULE_META = modules.map((module, index) => {
  const source = module as unknown as SourceObject;
  const dimensions = asObject(source.dimensions);
  return {
    id: String(source.module_id || `COL_M${index + 1}`),
    number: Number(source.module_number || index + 1),
    title: String(source.module_title || `Module ${index + 1}`),
    color: moduleColors[index],
    completionTitle: String(asObject(asObject(source.completion).popup || source.completion_popup).title || `Module ${index + 1} complete`),
    completionMessage: String(asObject(asObject(source.completion).popup || source.completion_popup).message || "Take a short pause, then continue when you feel ready."),
    dimensionLabels: Object.fromEntries(Object.entries(dimensions).map(([key, value]) => [
      key,
      typeof value === "string" ? value : String(asObject(value).name || key),
    ])) as Record<string, string>,
  };
});
