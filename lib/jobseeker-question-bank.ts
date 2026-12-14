import module1 from "../Job Seeker Data/Module 1 Career Direction & Job Preferences/brainorax_jobseeker_module1.json";
import module2 from "../Job Seeker Data/Module 2 Skills, Knowledge & Job Requirements/brainorax_jobseeker_module2.json";
import module3 from "../Job Seeker Data/Module 3/brainorax_jobseeker_module3.json";
import module4 from "../Job Seeker Data/Module 4 Mind & Social Strength/brainorax_jobseekers_module4_mind_social_strength.json";
import module5 from "../Job Seeker Data/Module 5 Work Style & Leadership/brainorax_jobseekers_module5_work_style_leadership.json";
import module6 from "../Job Seeker Data/Module 6 Job Search Strategy & Action Plan/brainorax_jobseekers_module6_job_search_strategy.json";
import completeMapping from "../Job Seeker Data/Job Seeker Career Discovery/job_seeker_complete_option_mapping.json";
import { JOB_SEEKER_QUESTION_LOCALES } from "./jobseeker-question-locales";
import type { Question } from "./types";

type SourceQuestion = Record<string, unknown>;
type SourceModule = Record<string, unknown>;
type SourceObject = Record<string, unknown>;

function asObject(value: unknown): SourceObject {
  return value && typeof value === "object" && !Array.isArray(value) ? value as SourceObject : {};
}

function asObjects(value: unknown): SourceObject[] {
  return Array.isArray(value) ? value.map(asObject) : [];
}

function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

const sources = [module1, module2, module3, module4, module5, module6] as unknown as SourceModule[];
const colors = ["#7C3AED", "#2563EB", "#0891B2", "#DB2777", "#059669", "#D97706"];
const optionMappingByKey = new Map<string, SourceObject>(
  asObjects((completeMapping as unknown as { mappings?: unknown }).mappings).map((row) => [`${row.question_id}:${row.option_id}`, row] as const),
);

function simplifyJobseekerHinglish(text: string) {
  const replacements: Array<[RegExp, string]> = [
    [/target achieve kiya/gi, "lakshya poora kiya"],
    [/problem solve ki/gi, "dikkat ka hal nikala"],
    [/achieve kiya/gi, "poora kiya"],
    [/Koi sahi ya galat jawab nahi hai/gi, "Ismein koi jawab sahi ya galat nahi hai"],
    [/job preferences/gi, "kaam ki pasand"],
    [/job search strategy/gi, "kaam dhoondhne ka tareeka"],
    [/career direction/gi, "kaam ka raasta"],
    [/career/gi, "kaam ka raasta"],
    [/preferences/gi, "pasand"],
    [/organise/gi, "sahi tarah sajana"],
    [/organize/gi, "sahi tarah sajana"],
    [/planning/gi, "yojana banana"],
    [/design/gi, "roop ya naksha"],
    [/craft/gi, "haath se banayi cheez"],
    [/technical problem/gi, "takneek se judi dikkat"],
    [/technical/gi, "takneek se judi"],
    [/problem/gi, "dikkat"],
    [/solve/gi, "hal karna"],
    [/solution/gi, "hal"],
    [/records/gi, "hisaab ki jaankari"],
    [/repair/gi, "theek karna"],
    [/practical/gi, "khud karke seekhne wala"],
    [/hands-on/gi, "khud karke seekhne wala"],
    [/focus/gi, "dhyaan"],
    [/team/gi, "samooh"],
    [/target/gi, "lakshya"],
    [/achieve/gi, "paana"],
    [/feedback/gi, "sujhav"],
    [/profile/gi, "jaankaari"],
    [/skills/gi, "hunar"],
    [/skill/gi, "hunar"],
    [/qualification/gi, "padhai aur yogyata"],
    [/application/gi, "aavedan"],
    [/interview/gi, "naukri ki baatcheet"],
    [/networking/gi, "kaam ke liye logon se judna"],
    [/role/gi, "kaam"],
    [/responsibilities/gi, "zimmedariyan"],
    [/responsibility/gi, "zimmedari"],
    [/deadline/gi, "aakhri tareekh"],
    [/priority/gi, "zaroori kaam"],
    [/experience/gi, "anubhav"],
    [/strengths/gi, "khoobiyan"],
    [/strength/gi, "khoobi"],
    [/motivation/gi, "kaam karne ki wajah"],
    [/communication/gi, "baat-cheet"],
    [/creative/gi, "naya aur alag"],
    [/independent/gi, "apne dam par"],
    [/collaborate/gi, "milkar kaam karna"],
    [/collaboration/gi, "milkar kaam karna"],
    [/strategy/gi, "tareeka"],
    [/criteria/gi, "zaroori baatein"],
    [/reliable/gi, "bharosemand"],
    [/research/gi, "jaankari dhoondhna"],
    [/evaluate/gi, "parakhna"],
    [/opportunity/gi, "mauka"],
    [/opportunities/gi, "mauke"],
    [/achieve/gi, "poora karna"],
    [/end mein/gi, "aakhir mein"],
    [/curiosity/gi, "jaan-ne ki ichchha"],
  ];
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

function tagsFor(option: SourceObject): string[] {
  const mapping = asObject(option.response_mapping);
  const sourceTags = asStrings(option.tags);
  const raw = sourceTags.length ? sourceTags : asStrings(mapping.response_theme_codes);
  const dimensionTags = asStrings(mapping.dimension_tags);
  return [...new Set([...raw, ...dimensionTags].map(String))];
}

function getOptions(question: SourceQuestion, moduleNumber: number, locale?: (typeof JOB_SEEKER_QUESTION_LOCALES)[string]) {
  const options = asObjects(question.options).map((option, index) => {
    const id = String(option.option_id || option.id || "");
    const mapping = asObject(option.response_mapping);
    const aggregateMapping = optionMappingByKey.get(`${question.id}:${id}`) || {};
    const tags = [...new Set([
      ...tagsFor(option),
      ...asStrings(aggregateMapping.existing_tags),
      ...asStrings(aggregateMapping.response_theme_codes),
      ...asStrings(aggregateMapping.dimension_tags),
    ].map(String))];
    const scores: Record<string, number> = {};
    for (const tag of tags) scores[`jobseeker_m${moduleNumber}_${tag}`] = 1;
    const resourceId = aggregateMapping.guidebook_resource_id || mapping.guidebook_resource_id || option.guidebook_resource_id;
    if (resourceId) scores[`jobseeker_resource_${String(resourceId)}`] = 1;
    const responseId = mapping.response_id;
    if (responseId) scores[`jobseeker_response_${String(responseId)}`] = 1;
    return {
      id,
      text: String(locale?.en[index + 1] || option.text || mapping.selected_response_text || ""),
      textHi: String(locale?.hi[index + 1] || option.text || mapping.selected_response_text || ""),
      textHinglish: String(locale?.hinglish[index + 1] || simplifyJobseekerHinglish(String(option.text || mapping.selected_response_text || ""))),
      scores,
    };
  });

  if (moduleNumber === 4) {
    options.push({
      id: "SKIP",
      text: "Is sawal ko skip karna chahta/chahti hoon",
      textHi: "मैं इस सवाल को छोड़ना चाहता/चाहती हूँ",
      textHinglish: "Is sawal ko chhodna chahta/chahti hoon",
      scores: {},
    });
  }
  return options;
}

function moduleQuestions(module: SourceModule): SourceQuestion[] {
  return asObjects(module.questions);
}

export const JOB_SEEKER_QUESTIONS: Question[] = sources.flatMap((source, index) => {
  const moduleNumber = Number(source.module_number || index + 1);
  const moduleTitle = String(source.module_title || source.module_name || `Module ${moduleNumber}`);
  const moduleId = String(source.module_id || `jobseekers_module${moduleNumber}`);
  return moduleQuestions(source).map((question) => {
    const prompt = String(question.prompt || question.text || question.question || "");
    const locale = JOB_SEEKER_QUESTION_LOCALES[String(question.id)];
    return {
      id: String(question.id || `${moduleId}_Q${String(question.number || 0).padStart(2, "0")}`),
      track: "jobseeker",
      questionText: locale?.en[0] || prompt,
      questionTextHi: locale?.hi[0] || prompt,
      questionTextHinglish: locale?.hinglish[0] || simplifyJobseekerHinglish(prompt),
      category: "interest",
      categoryGroup: `Module ${moduleNumber}: ${locale?.group.en || moduleTitle}`,
      categoryGroupHi: `मॉड्यूल ${moduleNumber}: ${locale?.group.hi || moduleTitle}`,
      categoryGroupHinglish: `Module ${moduleNumber}: ${locale?.group.hinglish || moduleTitle}`,
      options: getOptions(question, moduleNumber, locale),
    };
  });
});

export const JOB_SEEKER_MODULE_META = sources.map((source, index) => {
  const popup = asObject(source.popup || asObject(source.completion).popup || source.completion_popup);
  return {
    number: Number(source.module_number || index + 1),
    id: String(source.module_id || `jobseekers_module${index + 1}`),
    title: String(source.module_title || source.module_name || `Module ${index + 1}`),
    color: colors[index],
    completionTitle: String(popup.title || `Module ${index + 1} complete`),
    completionMessage: String(popup.message || "Take a short break, then continue when you feel ready."),
    durationSeconds: Number(popup.duration_seconds || 10),
  };
});
