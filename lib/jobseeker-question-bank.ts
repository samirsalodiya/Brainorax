import module1 from "../Job Seeker Data/Module 1 Career Direction & Job Preferences/brainorax_jobseeker_module1.json";
import module2 from "../Job Seeker Data/Module 2 Skills, Knowledge & Job Requirements/brainorax_jobseeker_module2.json";
import module3 from "../Job Seeker Data/Module 3/brainorax_jobseeker_module3.json";
import module4 from "../Job Seeker Data/Module 4 Mind & Social Strength/brainorax_jobseekers_module4_mind_social_strength.json";
import module5 from "../Job Seeker Data/Module 5 Work Style & Leadership/brainorax_jobseekers_module5_work_style_leadership.json";
import module6 from "../Job Seeker Data/Module 6 Job Search Strategy & Action Plan/brainorax_jobseekers_module6_job_search_strategy.json";
import completeMapping from "../Job Seeker Data/Job Seeker Career Discovery/job_seeker_complete_option_mapping.json";
import type { Question } from "./types";

type SourceQuestion = Record<string, any>;
type SourceModule = Record<string, any>;

const sources = [module1, module2, module3, module4, module5, module6] as unknown as SourceModule[];
const colors = ["#7C3AED", "#2563EB", "#0891B2", "#DB2777", "#059669", "#D97706"];
const optionMappingByKey = new Map(
  ((completeMapping as unknown as { mappings: Record<string, any>[] }).mappings || []).map((row) => [`${row.question_id}:${row.option_id}`, row]),
);

function tagsFor(option: Record<string, any>, moduleNumber: number): string[] {
  const raw = option.tags || option.response_mapping?.response_theme_codes || [];
  const dimensionTags = option.response_mapping?.dimension_tags || [];
  return [...new Set([...raw, ...dimensionTags].map(String))];
}

function getOptions(question: SourceQuestion, moduleNumber: number) {
  const options = (question.options || []).map((option: Record<string, any>) => {
    const id = String(option.option_id || option.id || "");
    const mapping = option.response_mapping || {};
    const aggregateMapping = optionMappingByKey.get(`${question.id}:${id}`) || {};
    const tags = [...new Set([
      ...tagsFor(option, moduleNumber),
      ...(aggregateMapping.existing_tags || []),
      ...(aggregateMapping.response_theme_codes || []),
      ...(aggregateMapping.dimension_tags || []),
    ].map(String))];
    const scores: Record<string, number> = {};
    for (const tag of tags) scores[`jobseeker_m${moduleNumber}_${tag}`] = 1;
    const resourceId = aggregateMapping.guidebook_resource_id || mapping.guidebook_resource_id || option.guidebook_resource_id;
    if (resourceId) scores[`jobseeker_resource_${String(resourceId)}`] = 1;
    const responseId = mapping.response_id;
    if (responseId) scores[`jobseeker_response_${String(responseId)}`] = 1;
    return {
      id,
      text: String(option.text || mapping.selected_response_text || ""),
      textHi: String(option.text || mapping.selected_response_text || ""),
      textHinglish: String(option.text || mapping.selected_response_text || ""),
      scores,
    };
  });

  if (moduleNumber === 4) {
    options.push({
      id: "SKIP",
      text: "Is sawal ko skip karna chahta/chahti hoon",
      textHi: "मैं इस सवाल को छोड़ना चाहता/चाहती हूँ",
      textHinglish: "Is sawal ko skip karna chahta/chahti hoon",
      scores: {},
    });
  }
  return options;
}

function moduleQuestions(module: SourceModule, moduleIndex: number): SourceQuestion[] {
  return (module.questions || []) as SourceQuestion[];
}

export const JOB_SEEKER_QUESTIONS: Question[] = sources.flatMap((source, index) => {
  const moduleNumber = Number(source.module_number || index + 1);
  const moduleTitle = String(source.module_title || source.module_name || `Module ${moduleNumber}`);
  const moduleId = String(source.module_id || `jobseekers_module${moduleNumber}`);
  return moduleQuestions(source, index).map((question) => {
    const prompt = String(question.prompt || question.text || question.question || "");
    return {
      id: String(question.id || `${moduleId}_Q${String(question.number || 0).padStart(2, "0")}`),
      track: "jobseeker",
      questionText: prompt,
      questionTextHi: prompt,
      questionTextHinglish: prompt,
      category: "interest",
      categoryGroup: `Module ${moduleNumber}: ${moduleTitle}`,
      options: getOptions(question, moduleNumber),
    };
  });
});

export const JOB_SEEKER_MODULE_META = sources.map((source, index) => {
  const popup = source.popup || source.completion?.popup || source.completion_popup || {};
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
