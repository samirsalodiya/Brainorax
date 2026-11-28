import type { Question } from "./types";
import questionLocales from "./parents-question-locales.json";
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
const localizedQuestionById = new Map(questionLocales.map((item) => [item.id, item]));
const moduleTitles = [
  { hi: "रोज़मर्रा की परवरिश और भावनात्मक जुड़ाव", hinglish: "Rozmarra ki parvarish aur mann ka judav" },
  { hi: "मोबाइल, सोशल मीडिया और बच्चे की ऑनलाइन सुरक्षा", hinglish: "Mobile, social media aur bachche ki online suraksha" },
  { hi: "पढ़ाई का दबाव, मन लगाना और सीखने में मदद", hinglish: "Padhai ka dabaav, mann lagana aur seekhne mein madad" },
  { hi: "बच्चे का आत्मविश्वास, मन की सेहत और दोस्तों का दबाव", hinglish: "Bachche ka bharosa, mann ki sehat aur doston ka dabaav" },
  { hi: "काम के रास्ते चुनना, आत्मनिर्भरता और भविष्य की तैयारी", hinglish: "Kaam ke raaste chunna, khud faisle lena aur aage ki taiyaari" },
  { hi: "परिवार की भविष्य की योजना और उस पर आगे बढ़ना", hinglish: "Parivaar ki aage ki yojana aur us par amal" },
];

function simplifyParentsHinglish(text: string) {
  const replacements: Array<[RegExp, string]> = [
    [/aam taur par ya sabse realistic response kya hota hai/gi, "aam taur par aap kya karte hain"],
    [/realistic response/gi, "aam taur par aapka tareeka"],
    [/daily life/gi, "rozmarra ki zindagi"],
    [/Aisi sthiti mein/gi, "Aise waqt par"],
    [/aise interest mein time lagata hai/gi, "aise kaam mein waqt lagata hai"],
    [/important nahi lagta/gi, "zaroori nahi lagta"],
    [/daily responsibilities/gi, "roz ki zimmedariyon"],
    [/responsibilities/gi, "zimmedariyan"],
    [/responsibility/gi, "zimmedari"],
    [/interests/gi, "pasand ke kaam"],
    [/interest/gi, "pasand ka kaam"],
    [/circumstances/gi, "haalat"],
    [/perspective/gi, "nazariya"],
    [/point of view/gi, "apni baat"],
    [/common ground/gi, "dono ki milti baat"],
    [/disagree karta hai/gi, "alag raay rakhta hai"],
    [/disagreement/gi, "alag raay"],
    [/heated ho jaaye/gi, "baat garam ho jaaye"],
    [/conversation/gi, "baat-cheet"],
    [/respond karta/gi, "jawab deta"],
    [/responses/gi, "jawab"],
    [/response/gi, "jawab"],
    [/body language/gi, "haav-bhaav"],
    [/approach choose/gi, "tareeka chunta"],
    [/approach/gi, "tareeka"],
    [/seriousness/gi, "baat ki gambhirta"],
    [/improve kar/gi, "behtar kar"],
    [/relax kar/gi, "aaraam kar"],
    [/express karta/gi, "batata"],
    [/express/gi, "batana"],
    [/manage kare/gi, "sambhale"],
    [/manage/gi, "sambhalna"],
    [/check karta/gi, "dekhte hain"],
    [/check/gi, "dekhna"],
    [/impact/gi, "asar"],
    [/support/gi, "madad"],
    [/emotional/gi, "mann se judi"],
    [/well-being/gi, "sehat aur sukoon"],
    [/confidence/gi, "bharosa"],
    [/peer pressure/gi, "doston ka dabaav"],
    [/academic pressure/gi, "padhai ka dabaav"],
    [/motivation/gi, "mann lagna"],
    [/career choices/gi, "kaam ke raaste chunna"],
    [/career/gi, "kaam ka raasta"],
    [/future readiness/gi, "aage ke liye taiyaari"],
    [/follow-through/gi, "kiye hue faisle par aage badhna"],
    [/independence/gi, "apne faisle khud lena"],
    [/online fame/gi, "internet par mashhoori"],
    [/social media/gi, "social media"],
    [/child safety/gi, "bachche ki suraksha"],
    [/privacy/gi, "niji jaankari ki suraksha"],
    [/screen time/gi, "screen dekhne ka waqt"],
    [/digital/gi, "internet aur phone se judi"],
    [/technology/gi, "takneek"],
    [/communication/gi, "baat-cheet"],
    [/communicate/gi, "baat karna"],
    [/feedback/gi, "sujhav"],
    [/guidance/gi, "salah"],
    [/decision-making/gi, "faisla lena"],
    [/decision/gi, "faisla"],
    [/pressure/gi, "dabaav"],
    [/challenges/gi, "mushkilein"],
    [/challenge/gi, "mushkil"],
    [/problem/gi, "dikkat"],
    [/solution/gi, "hal"],
    [/questions/gi, "sawaal"],
    [/question/gi, "sawaal"],
    [/supportive/gi, "saath dene wala"],
    [/independently/gi, "apne dam par"],
    [/independent/gi, "apne dam par"],
    [/responsible/gi, "zimmedar"],
    [/specific/gi, "khaas"],
    [/clearly/gi, "saaf taur par"],
    [/clear/gi, "saaf"],
    [/exactly/gi, "saaf-saaf"],
    [/daily/gi, "roz ka"],
    [/school/gi, "school"],
    [/children/gi, "bachche"],
    [/child/gi, "bachcha"],
    [/learn/gi, "seekhna"],
    [/learning/gi, "seekhna"],
    [/future/gi, "aage ka samay"],
    [/goals/gi, "lakshya"],
    [/goal/gi, "lakshya"],
    [/planning/gi, "yojana banana"],
    [/plans/gi, "yojanaen"],
    [/choices/gi, "chunaav"],
    [/choice/gi, "chunaav"],
    [/plan/gi, "yojana"],
    [/important/gi, "zaroori"],
    [/focus/gi, "dhyaan"],
    [/specific/gi, "khaas"],
  ];
  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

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
  return source.questions.map((question) => {
    const localized = localizedQuestionById.get(question.question_id);
    return {
      id: question.question_id,
      track: "parents",
      questionText: localized?.question.en || question.prompt,
      questionTextHi: localized?.question.hi || question.prompt,
      questionTextHinglish: localized?.question.hinglish || simplifyParentsHinglish(question.prompt),
      category: "interest",
      categoryGroup: `Module ${moduleIndex + 1}: ${source.module.module_title}`,
      categoryGroupHi: `मॉड्यूल ${moduleIndex + 1}: ${moduleTitles[moduleIndex].hi}`,
      categoryGroupHinglish: `Module ${moduleIndex + 1}: ${moduleTitles[moduleIndex].hinglish}`,
      options: question.options.map((option) => {
      const mapped = optionMap.get(`${question.question_id}:${option.option_id}`);
      const localizedOption = localized?.options[option.option_id as keyof typeof localized.options];
      return {
        id: option.option_id,
        text: localizedOption?.en || option.text,
        textHi: localizedOption?.hi || option.text,
        textHinglish: localizedOption?.hinglish || simplifyParentsHinglish(option.text),
        scores: {},
        mappedThemes: mapped ? [mapped.theme_id] : [],
        mappingType: "option_reflection_only" as const,
        reflectionPrompt: mapped?.reflection_prompt,
      };
      }),
    };
  });
});
