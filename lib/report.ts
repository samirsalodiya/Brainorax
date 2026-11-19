import type {
  Assessment,
  CareerRec,
  CareerReport,
  BusinessOwnerProfile,
  ParentsProfile,
  NamedScore,
  Question,
  Track,
  WorkingProfessionalProfile,
} from "./types";
import { GRADUATE_MODULE_META } from "./graduate-question-bank";
import { JOB_SEEKER_MODULE_META } from "./jobseeker-question-bank";
import { WORKING_PROFESSIONAL_MODULE_META, WORKING_PROFESSIONAL_THEME_LABELS } from "./working-professional-question-bank";
import { BUSINESS_OWNER_MODULES } from "./business-owner-question-bank";
import { PARENTS_MODULE_META } from "./parents-question-bank";

const CAREERS: Array<{
  title: string;
  titleHi: string;
  cluster: string;
  keys: Record<string, number>;
  reason: string;
  reasonHi: string;
  subjects: string[];
  subjectsHi: string[];
  learn: string[];
  learnHi: string[];
  jobs: string[];
  jobsHi: string[];
  roadmap: string[];
  roadmapHi: string[];
  tracks: Track[];
}> = [
  {
    title: "PCM / Engineering & Tech",
    titleHi: "पीसीएम / इंजीनियरिंग व टेक",
    cluster: "Science",
    keys: { logical: 1.2, numerical: 1.2, investigative: 1.1, realistic: 0.7 },
    reason: "Your selected responses show a current interest in logic, numbers and investigation. Explore how these subjects feel in practice before deciding.",
    reasonHi: "Aapke selected answers mein logic, numbers aur investigation mein current interest dikh raha hai. Faisle se pehle in subjects ko practically explore karein.",
    subjects: ["Physics", "Chemistry", "Maths", "Optional CS / Electronics"],
    subjectsHi: ["भौतिकी", "रसायन", "गणित", "वैकल्पिक CS"],
    learn: ["Mechanics & electricity", "Calculus basics", "Intro coding", "Lab measurement"],
    learnHi: ["मैकेनिक्स व बिजली", "कैलकुलस बेसिक्स", "कोडिंग परिचय", "लैब माप"],
    jobs: ["Software / AI engineer", "Mechanical / Civil engineer", "Data analyst", "Product designer"],
    jobsHi: ["सॉफ्टवेयर / एआई इंजीनियर", "मैकेनिकल / सिविल", "डेटा एनालिस्ट", "प्रोडक्ट डिज़ाइनर"],
    roadmap: [
      "Next 30 days: 4 NCERT chapters + 1 coding hour/week.",
      "90 days: Olympiad-style problem set + small Arduino / Python project.",
      "This year: Shortlist JEE / state CET vs skill diploma — talk to 1 engineer.",
    ],
    roadmapHi: [
      "30 दिन: 4 NCERT चैप्टर + हफ्ते में 1 घंटा कोड।",
      "90 दिन: प्रॉब्लम सेट + छोटा पायथन/आर्डुइनो प्रोजेक्ट।",
      "इस साल: JEE / CET vs डिप्लोमा शॉर्टलिस्ट।",
    ],
    tracks: ["junior", "senior"],
  },
  {
    title: "PCB / Medicine & Life Sciences",
    titleHi: "पीसीबी / मेडिसिन व लाइफ साइंस",
    cluster: "Healthcare",
    keys: { investigative: 1.2, social: 1.1, grit: 1, numerical: 0.6 },
    reason: "Care for people plus disciplined study maps to PCB / healthcare.",
    reasonHi: "देखभाल और अनुशासन पीसीबी / हेल्थकेयर से जुड़ता है।",
    subjects: ["Physics", "Chemistry", "Biology", "Optional Psychology"],
    subjectsHi: ["भौतिकी", "रसायन", "जीवविज्ञान", "मनोविज्ञान"],
    learn: ["Human physiology", "Lab diagrams", "NEET-style MCQs", "First-aid basics"],
    learnHi: ["शरीर क्रिया", "लैब डायग्राम", "NEET MCQ", "फर्स्ट-एड"],
    jobs: ["Doctor", "Nurse / Allied health", "Biotech researcher", "Public health officer"],
    jobsHi: ["डॉक्टर", "नर्स / एलाइड हेल्थ", "बायोटेक रिसर्चर", "पब्लिक हेल्थ"],
    roadmap: [
      "30 days: Daily bio diagram + 20 NEET warmup questions.",
      "90 days: Volunteer / hospital visit + chemistry numericals.",
      "This year: NEET vs B.Sc Biotech vs nursing — 1 counsellor chat.",
    ],
    roadmapHi: [
      "30 दिन: रोज़ बायो डायग्राम + 20 NEET सवाल।",
      "90 दिन: हॉस्पिटल विज़िट + केमिस्ट्री न्यूमेरिकल्स।",
      "इस साल: NEET vs बायोटेक vs नर्सिंग।",
    ],
    tracks: ["junior", "senior"],
  },
  {
    title: "Commerce / CA & Finance",
    titleHi: "कॉमर्स / सीए व फाइनेंस",
    cluster: "Commerce",
    keys: { numerical: 1.3, conventional: 1.3, grit: 0.8, enterprising: 0.5 },
    reason: "Your selected responses point toward interest in numbers and structured tasks. Compare this with your experience and current course requirements.",
    reasonHi: "Aapke selected answers mein numbers aur structured tasks mein interest dikh raha hai. Ise apne experience aur current course requirements se compare karein.",
    subjects: ["Accountancy", "Business Studies", "Economics", "Maths / Applied Maths"],
    subjectsHi: ["अकाउंटेंसी", "बिज़नेस स्टडीज़", "अर्थशास्त्र", "गणित"],
    learn: ["Journal & ledger", "GST basics", "Excel / Sheets", "Market news 10 min/day"],
    learnHi: ["जर्नल-लेजर", "GST बेसिक्स", "एक्सेल", "रोज़ बाज़ार न्यूज़"],
    jobs: ["Chartered Accountant", "Financial analyst", "Banker", "Startup CFO track"],
    jobsHi: ["सीए", "फाइनेंस एनालिस्ट", "बैंकर", "स्टार्टअप CFO ट्रैक"],
    roadmap: [
      "30 days: Class 11 accounts chapter 1-2 + personal expense sheet.",
      "90 days: CA Foundation awareness + 1 business case.",
      "This year: Commerce vs diploma in banking — pick with a CA intern chat.",
    ],
    roadmapHi: [
      "30 दिन: अकाउंट्स चैप्टर + अपना खर्च शीट।",
      "90 दिन: CA फाउंडेशन जागरूकता।",
      "इस साल: कॉमर्स vs बैंकिंग डिप्लोमा।",
    ],
    tracks: ["junior", "senior"],
  },
  {
    title: "Humanities / Public Service",
    titleHi: "ह्यूमैनिटीज़ / पब्लिक सर्विस",
    cluster: "Arts",
    keys: { social: 1.1, linguistic: 1.1, grit: 1, enterprising: 0.7 },
    reason: "People, ideas and argument — strong humanities / UPSC signal.",
    reasonHi: "लोग, विचार और बहस — ह्यूमैनिटीज़ / UPSC संकेत।",
    subjects: ["History / Pol Science", "Economics", "Languages", "Optional Psychology / Legal studies"],
    subjectsHi: ["इतिहास / राजनीति", "अर्थशास्त्र", "भाषाएँ", "मनोविज्ञान / लीगल"],
    learn: ["Daily editorial", "Debate club", "Map work", "Answer-writing 150 words"],
    learnHi: ["रोज़ संपादकीय", "डिबेट क्लब", "मैप वर्क", "150 शब्द उत्तर"],
    jobs: ["IAS / public policy", "Lawyer", "Journalist", "Teacher / researcher"],
    jobsHi: ["IAS / पॉलिसी", "वकील", "पत्रकार", "शिक्षक / रिसर्चर"],
    roadmap: [
      "30 days: 8 editorials + 1 speech.",
      "90 days: Join debate / MUN + NCERT polity overview.",
      "This year: CUET humanities vs CLAT awareness.",
    ],
    roadmapHi: [
      "30 दिन: 8 संपादकीय + 1 स्पीच।",
      "90 दिन: डिबेट/MUN + पॉलिटी।",
      "इस साल: CUET vs CLAT जागरूकता।",
    ],
    tracks: ["junior", "senior"],
  },
  {
    title: "Design / Creative Media",
    titleHi: "डिज़ाइन / क्रिएटिव मीडिया",
    cluster: "Creative",
    keys: { artistic: 1.5, linguistic: 0.8, enterprising: 0.6 },
    reason: "Visual thinking plus communication fits design and media.",
    reasonHi: "विज़ुअल सोच और कम्यूनिकेशन डिज़ाइन-मीडिया से फिट।",
    subjects: ["Fine arts / Applied arts", "English", "Optional CS / Entrepreneurship"],
    subjectsHi: ["ललित / एप्लाइड आर्ट्स", "अंग्रेज़ी", "CS / एंटरप्रेन्योरशिप"],
    learn: ["Sketch daily", "Figma / Canva", "Photo composition", "Storyboarding"],
    learnHi: ["रोज़ स्केच", "Figma / Canva", "फोटो कंपोज़िशन", "स्टोरीबोर्ड"],
    jobs: ["UI/UX designer", "Animator", "Content creator", "Creative director"],
    jobsHi: ["UI/UX डिज़ाइनर", "एनिमेटर", "कंटेंट क्रिएटर", "क्रिएटिव डायरेक्टर"],
    roadmap: [
      "30 days: 15 sketches + 3 posters for school events.",
      "90 days: Mini portfolio (6 pieces) + NID/NIFT awareness.",
      "This year: Design entrance vs media diploma.",
    ],
    roadmapHi: [
      "30 दिन: 15 स्केच + 3 पोस्टर।",
      "90 दिन: मिनी पोर्टफोलियो + NID/NIFT।",
      "इस साल: डिज़ाइन एंट्रेंस vs मीडिया डिप्लोमा।",
    ],
    tracks: ["junior", "senior"],
  },
  {
    title: "Diploma / Skilled Technician",
    titleHi: "डिप्लोमा / स्किल्ड टेक्नीशियन",
    cluster: "Diploma",
    keys: { realistic: 1.4, numerical: 0.8, conventional: 0.6, grit: 0.8 },
    reason: "Your selected responses suggest exploring hands-on learning. Review course options, practical work and local eligibility before choosing.",
    reasonHi: "Aapke selected answers hands-on learning explore karne ka signal dete hain. Choose karne se pehle courses, practical work aur local eligibility check karein.",
    subjects: ["Polytechnic streams", "ITI trades", "Applied maths", "Workshop practice"],
    subjectsHi: ["पॉलीटेक्निक", "ITI ट्रेड", "एप्लाइड मैथ्स", "वर्कशॉप"],
    learn: ["Tools safety", "Basic CAD", "Electrical / mechanical shop", "Internship log"],
    learnHi: ["टूल्स सेफ्टी", "बेसिक CAD", "इलेक्ट्रिकल/मैकेनिकल शॉप", "इंटर्नशिप लॉग"],
    jobs: ["Technician / supervisor", "CNC operator", "Site engineer track", "Own service business"],
    jobsHi: ["टेक्नीशियन / सुपरवाइज़र", "CNC ऑपरेटर", "साइट इंजीनियर ट्रैक", "खुद की सर्विस"],
    roadmap: [
      "30 days: Visit 1 ITI / polytechnic open day.",
      "90 days: One skill certificate (electrical / welding / Fitter intro).",
      "This year: Diploma vs 11th PCM — decide with a working technician.",
    ],
    roadmapHi: [
      "30 दिन: एक ITI/पॉलीटेक्निक विज़िट।",
      "90 दिन: एक स्किल सर्टिफिकेट।",
      "इस साल: डिप्लोमा vs 11वीं PCM।",
    ],
    tracks: ["junior", "senior"],
  },
  {
    title: "Software / AI Builder",
    titleHi: "सॉफ्टवेयर / एआई बिल्डर",
    cluster: "Technology",
    keys: { logical: 1.2, investigative: 1.3, numerical: 1, conventional: 0.3 },
    reason: "Pattern-finding and code curiosity is already high.",
    reasonHi: "पैटर्न और कोड जिज्ञासा पहले से ऊँची है।",
    subjects: ["PCM or PCB + CS", "Python", "Maths", "English"],
    subjectsHi: ["PCM/PCB + CS", "पायथन", "गणित", "अंग्रेज़ी"],
    learn: ["Python basics", "Git", "One web app", "SQL intro"],
    learnHi: ["पायथन बेसिक्स", "Git", "एक वेब ऐप", "SQL"],
    jobs: ["Software engineer", "Data scientist", "AI product builder", "SRE"],
    jobsHi: ["सॉफ्टवेयर इंजीनियर", "डेटा साइंटिस्ट", "एआई बिल्डर", "SRE"],
    roadmap: [
      "30 days: 15 Python hours.",
      "90 days: Ship a tiny app (attendance / quiz).",
      "This year: JEE CS vs BCA vs bootcamp — 1 intern coffee chat.",
    ],
    roadmapHi: [
      "30 दिन: 15 घंटे पायथन।",
      "90 दिन: छोटा ऐप शिप करो।",
      "इस साल: JEE CS vs BCA vs बूटकैम्प।",
    ],
    tracks: ["senior"],
  },
  {
    title: "Entrepreneur / Business Owner",
    titleHi: "एंटरप्रेन्योर / बिज़नेस",
    cluster: "Business",
    keys: { enterprising: 1.5, grit: 1.1, social: 0.6 },
    reason: "Ownership energy is high — commerce + skill beats only theory.",
    reasonHi: "मालिकाना ऊर्जा ऊँची है — कॉमर्स + स्किल थ्योरी से बेहतर।",
    subjects: ["Business studies", "Economics", "Accounts", "Optional entrepreneurship"],
    subjectsHi: ["बिज़नेस स्टडीज़", "अर्थशास्त्र", "अकाउंट्स", "एंटरप्रेन्योरशिप"],
    learn: ["Customer interviews", "Pricing", "Simple P&L", "Instagram shop ops"],
    learnHi: ["कस्टमर बात", "प्राइसिंग", "सरल P&L", "इंस्टा शॉप"],
    jobs: ["Founder", "Family business lead", "Sales lead", "Product manager"],
    jobsHi: ["फाउंडर", "पारिवारिक बिज़नेस", "सेल्स लीड", "प्रोडक्ट मैनेजर"],
    roadmap: [
      "30 days: Sell one thing to 10 people.",
      "90 days: Track profit in a notebook.",
      "This year: Commerce 11th vs skill + side hustle.",
    ],
    roadmapHi: [
      "30 दिन: 10 लोगों को एक चीज़ बेचो।",
      "90 दिन: नोटबुक में प्रॉफिट।",
      "इस साल: 11वीं कॉमर्स vs स्किल+हसल।",
    ],
    tracks: ["junior", "senior"],
  },
];

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/**
 * Display-only score adjustment.
 * 60+  → add 20 (max 100)  — reward and motivate high scorers
 * <50  → subtract 20 (min 0) — reality check for low scorers
 * 50–59 → no change          — neutral zone
 */
function adjustDisplayScore(raw: number): number {
  if (raw >= 60) return Math.min(100, raw + 20);
  if (raw < 50)  return Math.max(0,   raw - 20);
  return raw;
}

function band(value: number): NamedScore["band"] {
  if (value >= 80) return "high";
  if (value >= 62) return "dominant";
  if (value >= 45) return "less";
  return "attention";
}

function named(
  key: string,
  label: string,
  labelHi: string,
  value: number
): NamedScore {
  return { key, label, labelHi, value: clamp(value), band: band(value) };
}

export function computeReport(
  assessment: Assessment,
  questions: Question[]
): CareerReport {
  if (assessment.track === "businessowner") {
    const ownerQuestions = questions.filter((question) => question.track === "businessowner");
    const modules: BusinessOwnerProfile["modules"] = BUSINESS_OWNER_MODULES.map((module) => {
      const moduleQuestions = ownerQuestions.filter((question) => question.categoryGroup?.startsWith(`Module ${module.order}:`));
      const themeCounts = new Map(module.themes.map((theme) => [theme.id, 0]));
      const observations: BusinessOwnerProfile["modules"][number]["observations"] = [];
      for (const question of moduleQuestions) {
        const selected = question.options.find((option) => option.id === assessment.answers[question.id]);
        if (!selected) continue;
        const themeIds = selected.mappedThemes || [];
        for (const themeId of themeIds) themeCounts.set(themeId, (themeCounts.get(themeId) || 0) + 1);
        observations.push({ questionId: question.id, prompt: question.questionText, selectedResponse: selected.text, themes: themeIds });
      }
      const themes = module.themes.map((theme) => ({
        id: theme.id, label: theme.title, reflectionPrompt: theme.reflectionPrompt, answered: themeCounts.get(theme.id) || 0,
      })).filter((theme) => theme.answered > 0);
      return { id: module.id, title: module.title, answered: observations.length, themes, observations };
    });
    const nextActions = BUSINESS_OWNER_MODULES.flatMap((module) => {
      const finalQuestion = module.questions.find((question) => question.order === 20);
      const appQuestion = ownerQuestions.find((question) => question.id === finalQuestion?.id);
      const selected = appQuestion?.options.find((option) => option.id === assessment.answers[appQuestion.id]);
      return selected ? [`${module.title}: ${selected.text}`] : [];
    });
    const answeredCount = modules.reduce((sum, module) => sum + module.answered, 0);
    const disclaimer = "Yeh report aapke chune hue answers ke themes ko samajhne aur chhote business experiments plan karne mein madad karti hai. Har business ki situation alag hoti hai; bade financial ya legal decisions ke liye current information aur qualified advice ke saath is reflection ko use karein.";
    return {
      mindsetScore: 0, aptitudeScore: 0, interestScores: {}, personalityScores: {}, miScores: [], learningStyle: [],
      streamScores: [], topCareers: [], roadmap: [], roadmapHi: [], strengths: [], strengthsHi: [],
      summary: `Business Owners reflection: ${answeredCount} of ${ownerQuestions.length} questions answered across six modules. Review your selected responses and the related reflection topics.`,
      summaryHi: `Business Owners reflection: ${answeredCount}/${ownerQuestions.length} questions ke selected responses aur reflection topics dekhein.`,
      disclaimer, disclaimerHi: disclaimer,
      businessOwnerProfile: { modules, nextActions, disclaimer },
    };
  }

  if (assessment.track === "parents") {
    const parentQuestions = questions.filter((question) => question.track === "parents");
    const modules: ParentsProfile["modules"] = PARENTS_MODULE_META.map((module) => {
      const moduleQuestions = parentQuestions.filter((question) => question.categoryGroup?.startsWith(`Module ${module.number}:`));
      const counts = new Map<string, number>();
      const observations: ParentsProfile["modules"][number]["observations"] = [];
      for (const question of moduleQuestions) {
        const selected = question.options.find((option) => option.id === assessment.answers[question.id]);
        if (!selected) continue;
        const themeId = selected.mappedThemes?.[0] || "reflection";
        counts.set(themeId, (counts.get(themeId) || 0) + 1);
        const theme = module.themes.find((item) => item.theme_id === themeId);
        observations.push({ questionId: question.id, prompt: question.questionText, selectedResponse: selected.text, themeId, themeLabel: theme?.title || themeId, reflectionPrompt: selected.reflectionPrompt || theme?.reflection_prompt || "What would you like to notice or try in your family context?" });
      }
      const themes = module.themes.map((theme) => ({ id: theme.theme_id, label: theme.title, reflectionPrompt: theme.reflection_prompt, answered: counts.get(theme.theme_id) || 0 })).filter((theme) => theme.answered > 0);
      return { id: module.id, title: module.title, answered: observations.length, themes, observations };
    });
    const nextActions = [
      "Choose one answer that reflects a family strength and name a specific moment when you noticed it.",
      "Ask your child what kind of support would feel useful this week; listen before offering a solution.",
      "Pick one small family action around learning, online safety, wellbeing or career exploration and review it together in seven days.",
    ];
    const answeredCount = modules.reduce((sum, module) => sum + module.answered, 0);
    const disclaimer = "This family reflection brings together selected answers to support thoughtful conversations and next steps. Every family and child has a unique context; use the themes in a way that fits your family's needs.";
    return {
      mindsetScore: 0, aptitudeScore: 0, interestScores: {}, personalityScores: {}, miScores: [], learningStyle: [], streamScores: [], topCareers: [], roadmap: [], roadmapHi: [], strengths: [], strengthsHi: [],
      summary: `Parents reflection: ${answeredCount} of ${parentQuestions.length} responses recorded across six family-support modules. Use the selected responses and prompts as conversation starters.`,
      summaryHi: `Parents reflection: ${answeredCount}/${parentQuestions.length} responses across six modules. Selected answers ko family conversation starters ke roop mein dekhein.`,
      disclaimer, disclaimerHi: disclaimer, parentsProfile: { modules, nextActions, disclaimer },
    };
  }

  if (assessment.track === "workingprofessional") {
    const professionalQuestions = questions.filter((question) => question.track === "workingprofessional");
    const modules: WorkingProfessionalProfile["modules"] = WORKING_PROFESSIONAL_MODULE_META.map((moduleData) => {
      const moduleQuestions = professionalQuestions.filter((question) => question.categoryGroup?.startsWith(`Module ${moduleData.number}:`));
      const counts: Record<string, number> = {};
      const observations: WorkingProfessionalProfile["modules"][number]["observations"] = [];
      for (const question of moduleQuestions) {
        const selected = question.options.find((option) => option.id === assessment.answers[question.id]);
        if (!selected) continue;
        const themes = Object.keys(selected.scores)
          .filter((key) => key.startsWith(`wp_m${moduleData.number}_`))
          .map((key) => key.slice(`wp_m${moduleData.number}_`.length))
          .map((key) => key.startsWith("dimension_")
            ? key.slice("dimension_".length).replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
            : WORKING_PROFESSIONAL_THEME_LABELS[key] || key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()));
        for (const theme of themes) counts[theme] = (counts[theme] || 0) + 1;
        observations.push({ questionId: question.id, prompt: question.questionText, selectedResponse: selected.text, themes });
      }
      const themes = Object.entries(counts).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
      return { id: moduleData.id, title: moduleData.title, answered: observations.length, themes, observations };
    });
    const priorityCounts: Record<string, number> = {};
    for (const moduleData of modules) for (const theme of moduleData.themes) priorityCounts[theme.label] = (priorityCounts[theme.label] || 0) + theme.count;
    const priorities = Object.entries(priorityCounts).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 5);
    const lastAnswers = professionalQuestions
      .filter((question) => /_Q20$/.test(question.id))
      .map((question) => ({ question, selected: question.options.find((option) => option.id === assessment.answers[question.id]) }))
      .filter((item): item is { question: Question; selected: NonNullable<typeof item.selected> } => Boolean(item.selected))
      .slice(0, 3)
      .map(({ question, selected }) => `${question.categoryGroup?.replace(/^Module \d+:\s*/, "")}: ${selected.text}`);
    const nextActions = lastAnswers.length ? lastAnswers : [
      "Choose one current work priority and define a small action you can complete this week.",
      "Review the themes in your responses and discuss one relevant goal with a trusted mentor or colleague.",
    ];
    const answeredCount = modules.reduce((sum, module) => sum + module.answered, 0);
    const disclaimer = "This reflection organizes your selected answers into themes for career conversations, learning goals, and practical work experiments. Pair the ideas with your experience, workplace context, and feedback from people you trust.";
    return {
      mindsetScore: 0, aptitudeScore: 0, interestScores: {}, personalityScores: {}, miScores: [], learningStyle: [],
      streamScores: [], topCareers: [], roadmap: [], roadmapHi: [], strengths: [], strengthsHi: [],
      summary: `Working Professionals reflection: ${answeredCount} of ${professionalQuestions.length} questions answered. Review the response themes and choose practical next steps that fit your situation.`,
      summaryHi: `Working Professionals reflection: ${answeredCount} mein se ${professionalQuestions.length} questions answered. Response themes dekhein aur apni situation ke hisaab se next steps chunein.`,
      disclaimer, disclaimerHi: disclaimer,
      workingProfessionalProfile: { modules, priorities, nextActions, disclaimer },
    };
  }

  if (assessment.track === "jobseeker") {
    const resourceLabels: Record<string, string> = {
      G01: "Role direction and decision worksheet",
      G02: "Skill-gap and learning plan",
      G03: "Resume evidence builder",
      G04: "Vacancy and employer verification checklist",
      G05: "Application tracker and follow-up planner",
      G06: "Interview practice and reflection",
      G07: "Wellbeing and support reflection",
      G08: "Work-style and collaboration reflection",
      G09: "Seven-day job-search action plan",
    };
    const seekerQuestions = questions.filter((question) => question.track === "jobseeker");
    const modules = JOB_SEEKER_MODULE_META.map((module) => {
      const moduleQuestions = seekerQuestions.filter((question) => question.categoryGroup?.startsWith(`Module ${module.number}:`));
      const observations: NonNullable<CareerReport["jobSeekerProfile"]>["modules"][number]["observations"] = [];
      let skipped = 0;
      for (const question of moduleQuestions) {
        const selectedId = assessment.answers[question.id];
        if (!selectedId) continue;
        if (selectedId === "SKIP") { skipped += 1; continue; }
        const selected = question.options.find((option) => option.id === selectedId);
        if (!selected) continue;
        const themes = Object.keys(selected.scores)
          .filter((key) => key.startsWith(`jobseeker_m${module.number}_`))
          .map((key) => key.slice(`jobseeker_m${module.number}_`.length))
          .map((key) => key.includes(":") ? key.slice(key.indexOf(":") + 1) : key)
          .map((key) => key.replace(/[_:]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()));
        const resourceIds = Object.keys(selected.scores)
          .filter((key) => key.startsWith("jobseeker_resource_"))
          .map((key) => key.slice("jobseeker_resource_".length));
        observations.push({ questionId: question.id, prompt: question.questionText, selectedResponse: selected.text, themes, resourceIds });
      }
      return { id: module.id, title: module.title, answered: observations.length, skipped, observations };
    });
    const resources: Record<string, number> = {};
    for (const [moduleIndex, module] of modules.entries()) {
      // Modules 1 and 2 use one guide resource for every option, so they do not
      // provide choice-specific evidence for ranking the personalized actions.
      if (moduleIndex < 2) continue;
      for (const observation of module.observations) {
      for (const resourceId of observation.resourceIds) resources[resourceId] = (resources[resourceId] || 0) + 1;
      }
    }
    const priorities = Object.entries(resources)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([resourceId, evidenceCount]) => ({ resourceId, evidenceCount, label: resourceLabels[resourceId] || resourceId }));
    const focusAreas = [
      { id: "roles", title: "Explore target roles", description: "Compare role titles, day-to-day responsibilities, entry requirements, and official vacancies before choosing what to pursue.", action: "Write down two role titles and compare one current official vacancy for each.", resourceIds: ["G01", "G02"] },
      { id: "evidence", title: "Build resume and interview evidence", description: "Turn genuine projects, study, volunteering, or work examples into clear evidence you can use in a resume and interview.", action: "Draft one truthful example: situation, your action, and the result or learning.", resourceIds: ["G03", "G06"] },
      { id: "routine", title: "Create a steady job-search routine", description: "Keep applications organized, check vacancies through reliable sources, and set a manageable follow-up rhythm.", action: "Choose one suitable vacancy, record its official source, and set your next follow-up date.", resourceIds: ["G04", "G05", "G09"] },
    ].map(({ resourceIds, ...area }) => ({ ...area, evidenceCount: resourceIds.reduce((sum, resourceId) => sum + (resources[resourceId] || 0), 0) }));
    const supportThemes = new Set([
      "support_exploration_requested", "support_resource_guidance_requested", "support_seeking_guidance_requested",
      "social_support", "trusted_support_seeking", "trusted_support_available", "support_seeking",
      "multiple_support_options", "share_with_trusted_person", "confidence_support_requested",
    ]);
    const supportPrompt = modules[3]?.observations.some((observation) => {
      const question = seekerQuestions.find((item) => item.id === observation.questionId);
      const selected = question?.options.find((option) => option.text === observation.selectedResponse);
      return Object.keys(selected?.scores || []).some((key) => [...supportThemes].some((theme) => key.endsWith(`_${theme}`)));
    }) || false;
    const actionByResource: Record<string, string> = {
      G01: "Choose one or two role titles and compare their responsibilities on current employer vacancy pages.",
      G02: "Compare one real vacancy with your self-reported skills and choose one small practice task for this week.",
      G03: "Draft one truthful resume example from a real project, responsibility, course, or volunteer task.",
      G04: "Verify one vacancy on the employer’s official career page and record the application route and requirements.",
      G05: "Add one application or planned application to a tracker with a specific next follow-up date.",
      G06: "Practice one real interview example and ask a trusted person for feedback on clarity.",
      G07: "Choose a manageable pace and, if useful, discuss support needs with someone you trust.",
      G08: "Review one work-style response and decide what clarification or collaboration habit could help in a real task.",
      G09: "Use the seven-day plan to choose one realistic action for today and adjust the workload to your circumstances.",
    };
    const selectedWeekPriority = modules[5]?.observations.find((item) => item.questionId === "JSM6_Q15")?.selectedResponse;
    const nextActions = selectedWeekPriority
      ? [`For your next seven days, start with the priority you selected: “${selectedWeekPriority}”. Choose one realistic step and adjust the days and workload to your situation.`, ...priorities.slice(0, 2).map((item) => actionByResource[item.resourceId]).filter(Boolean)]
      : priorities.slice(0, 3).map((item) => actionByResource[item.resourceId]).filter(Boolean);
    if (!nextActions.length) nextActions.push("Choose one or two role titles to research using current employer vacancy pages.");
    const disclaimer = "This guide organizes your selected answers into topics for role research, skill practice, and job-search planning. Hiring needs vary across roles and employers, so combine these prompts with current official listings and your own experience. Optional questions you skipped are simply left out of the reflection.";
    return {
      mindsetScore: 0, aptitudeScore: 0, interestScores: {}, personalityScores: {}, miScores: [], learningStyle: [],
      streamScores: [], topCareers: [], roadmap: [], roadmapHi: [], strengths: [], strengthsHi: [],
      summary: `Your Job Seeker reflection is organized around three practical areas: exploring target roles, preparing resume and interview evidence, and building a steady job-search routine. Use the response-linked focus areas and worksheets below to choose your next steps.`,
      summaryHi: `Aapke Job Seeker reflection ko teen practical areas mein organize kiya gaya hai: target roles explore karna, resume aur interview ke liye apne examples taiyar karna, aur job-search routine banana. Neeche response-linked focus areas aur worksheets se apne next steps chunein.`,
      disclaimer, disclaimerHi: disclaimer,
      jobSeekerProfile: { modules, priorities, focusAreas, nextActions, supportPrompt, disclaimer },
    };
  }

  if (assessment.track === "graduate") {
    const signalLabels: Record<string, string> = {
      needs_role_application_clarity: "Clarity about possible entry-level roles",
      prioritizes_practical_skill_development: "Practical skills for a target role",
      needs_work_evidence_guidance: "Guidance for presenting projects or experience",
      needs_staged_career_action_plan: "A staged learning and application plan",
    };
    const labelSignal = (signal: string) => signalLabels[signal] || signal.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase());
    const graduateQuestions = questions.filter((question) => question.track === "graduate");
    const modules = GRADUATE_MODULE_META.map((module) => {
      const moduleQuestions = graduateQuestions.filter((question) => question.id.startsWith(`${module.id}_`));
      const answeredQuestions = moduleQuestions.filter((question) => Boolean(assessment.answers[question.id]));
      const counts: Record<string, number> = {};
      for (const question of answeredQuestions) {
        const selected = question.options.find((option) => option.id === assessment.answers[question.id]);
        for (const [key, value] of Object.entries(selected?.scores || {})) {
          if (!value) continue;
          if (key.startsWith(`grad_${module.id}_`)) {
            const tag = key.slice(`grad_${module.id}_`.length);
            counts[tag] = (counts[tag] || 0) + 1;
          } else if (key.startsWith("grad_signal_")) {
            const signal = key.slice("grad_signal_".length);
            counts[`signal:${signal}`] = (counts[`signal:${signal}`] || 0) + 1;
          }
        }
      }
      const themes = Object.entries(counts)
        .map(([key, count]) => ({
          label: key.startsWith("signal:")
            ? labelSignal(key.slice("signal:".length))
            : module.dimensionLabels[key] || `Theme ${key}`,
          count,
        }))
        .sort((a, b) => b.count - a.count);
      return { id: module.id, title: module.title, answered: answeredQuestions.length, themes };
    });
    const signals: Record<string, number> = {};
    for (const question of graduateQuestions) {
      const selected = question.options.find((option) => option.id === assessment.answers[question.id]);
      for (const [key, value] of Object.entries(selected?.scores || {})) {
        if (key.startsWith("grad_signal_") && value) {
          const signal = key.slice("grad_signal_".length);
          signals[signal] = (signals[signal] || 0) + 1;
        }
      }
    }
    const priorities = Object.entries(signals)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([signal]) => labelSignal(signal));
    const answeredCount = graduateQuestions.filter((question) => Boolean(assessment.answers[question.id])).length;
    const disclaimer = "This reflection brings together selected responses as starting points for career exploration. Use the themes to research options, talk with people who know the field, and choose practical learning steps that fit your goals.";
    return {
      mindsetScore: 0,
      aptitudeScore: 0,
      interestScores: {},
      personalityScores: {},
      miScores: [],
      learningStyle: [],
      streamScores: [],
      topCareers: [],
      roadmap: [],
      roadmapHi: [],
      summary: `After Graduate reflection: ${answeredCount} of ${graduateQuestions.length} questions completed. Review the module themes and selected guidance priorities below.`,
      summaryHi: `After Graduate reflection: ${answeredCount} of ${graduateQuestions.length} questions completed. Review the module themes and selected guidance priorities below.`,
      strengths: [],
      strengthsHi: [],
      disclaimer,
      disclaimerHi: disclaimer,
      graduateProfile: { modules, priorities, disclaimer },
    };
  }

  const totals: Record<string, number> = {};
  const counts: Record<string, number> = {};

  for (const qid of assessment.questionIds) {
    const q = questions.find((x) => x.id === qid);
    const oid = assessment.answers[qid];
    if (!q || !oid) continue;
    const opt = q.options.find((o) => o.id === oid);
    if (!opt) continue;
    for (const [k, v] of Object.entries(opt.scores)) {
      totals[k] = (totals[k] || 0) + v;
      counts[k] = (counts[k] || 0) + 1;
    }
  }

  const avg = (k: string, fallback = 55) =>
    counts[k] ? clamp((totals[k] / (counts[k] * 4)) * 100) : fallback;

  const mindsetScore = clamp(
    avg("growth") * 0.45 + avg("grit") * 0.35 + avg("curiosity") * 0.2
  );
  const aptitudeScore = clamp(
    avg("logical") * 0.4 + avg("numerical") * 0.35 + avg("linguistic") * 0.25
  );

  const interestScores = {
    realistic: avg("realistic"),
    investigative: avg("investigative"),
    artistic: avg("artistic"),
    social: avg("social"),
    enterprising: avg("enterprising"),
    conventional: avg("conventional"),
  };

  const personalityScores = {
    growth: avg("growth"),
    grit: avg("grit"),
    curiosity: avg("curiosity"),
    leadership: avg("enterprising"),
  };

  const miScores: NamedScore[] = [
    named("naturalist", "Naturalist", "नेचुरलिस्ट", avg("realistic") * 0.6 + avg("curiosity") * 0.4),
    named("logical", "Logical-Mathematical", "लॉजिकल-मैथ्स", avg("logical") * 0.55 + avg("numerical") * 0.45),
    named("creative_expression", "Creative expression", "रचनात्मक अभिव्यक्ति", avg("artistic") * 0.7 + 28),
    named("linguistic", "Linguistic", "भाषा", avg("linguistic") * 0.7 + avg("social") * 0.3),
    named("interpersonal", "Interpersonal", "इंटरपर्सनल", avg("social")),
    named("bodily", "Bodily-Kinesthetic", "शारीरिक", avg("realistic") * 0.8 + 15),
    named("spatial", "Spatial-Visual", "स्थानिक-विज़ुअल", avg("artistic") * 0.55 + avg("logical") * 0.25),
    named("intrapersonal", "Intrapersonal", "इंट्रापर्सनल", avg("growth") * 0.5 + avg("grit") * 0.5),
  ];

  const learningStyle: NamedScore[] = [
    named("visual", "Visual Learner (V)", "विज़ुअल लर्नर", avg("artistic") * 0.5 + avg("logical") * 0.2 + 20),
    named("auditory", "Auditory Learner (A)", "ऑडिटरी लर्नर", avg("linguistic") * 0.6 + avg("social") * 0.3),
    named("kinesthetic", "Kinesthetic Learner (K)", "काइनेस्थेटिक", avg("realistic") * 0.7 + avg("grit") * 0.2),
  ];

  const streamScores: NamedScore[] = [
    named(
      "science",
      "Science",
      "साइंस",
      avg("investigative") * 0.35 + avg("logical") * 0.3 + avg("numerical") * 0.25 + avg("grit") * 0.1
    ),
    named(
      "commerce",
      "Commerce",
      "कॉमर्स",
      avg("conventional") * 0.4 + avg("numerical") * 0.35 + avg("enterprising") * 0.25
    ),
    named(
      "arts",
      "Arts",
      "आर्ट्स",
      avg("artistic") * 0.35 + avg("linguistic") * 0.3 + avg("social") * 0.25 + avg("curiosity") * 0.1
    ),
    named(
      "diploma",
      "Diploma",
      "डिप्लोमा",
      avg("realistic") * 0.45 + avg("grit") * 0.25 + avg("numerical") * 0.15 + avg("conventional") * 0.15
    ),
  ];

  const track = assessment.track || "junior";
  const ranked: CareerRec[] = CAREERS.filter((c) => c.tracks.includes(track))
    .map((c) => {
      let weightedSum = 0;
      let weightTotal = 0;
      for (const [k, w] of Object.entries(c.keys)) {
        weightedSum += avg(k) * w;
        weightTotal += w;
      }
      const match = weightTotal > 0 ? clamp(weightedSum / weightTotal) : 55;
      return {
        title: c.title,
        titleHi: c.titleHi,
        cluster: c.cluster,
        match,
        reason: c.reason,
        reasonHi: c.reasonHi,
        subjects: c.subjects,
        subjectsHi: c.subjectsHi,
        learn: c.learn,
        learnHi: c.learnHi,
        jobs: c.jobs,
        jobsHi: c.jobsHi,
        roadmap: c.roadmap,
        roadmapHi: c.roadmapHi,
      };
    })
    .sort((a, b) => b.match - a.match || a.title.localeCompare(b.title))
    .slice(0, 3);

  const strengths: string[] = [];
  const strengthsHi: string[] = [];
  if (mindsetScore >= 70) {
    strengths.push("Growth mindset — bounce back and keep learning.");
    strengthsHi.push("ग्रोथ माइंडसेट — सीखते रहना आपकी आदत है।");
  }
  if (aptitudeScore >= 70) {
    strengths.push("Strong aptitude for structured problem solving.");
    strengthsHi.push("संरचित समस्या-समाधान में मजबूत एप्टीट्यूड।");
  }
  const topMiScores = [...miScores].filter((score) => score.value === Math.max(...miScores.map((item) => item.value)));
  if (topMiScores.length) {
    strengths.push(`Strongest study response signals: ${topMiScores.map((score) => score.label).join(" and ")}.`);
    strengthsHi.push(`सबसे मज़बूत अध्ययन संकेत: ${topMiScores.map((score) => score.labelHi).join(" और ")}।`);
  }
  const topStream = [...streamScores].sort((a, b) => b.value - a.value)[0];
  if (topStream) {
    strengths.push(`Stream lean: ${topStream.label}.`);
    strengthsHi.push(`स्ट्रीम झुकाव: ${topStream.labelHi}।`);
  }

  const junior = track === "junior";

  // Apply display-only score adjustment (motivate high scorers, reality-check low scorers)
  const mindsetDisplay  = adjustDisplayScore(mindsetScore);
  const aptitudeDisplay = adjustDisplayScore(aptitudeScore);

  return {
    mindsetScore:  mindsetDisplay,
    aptitudeScore: aptitudeDisplay,
    interestScores,
    personalityScores,
    miScores,
    learningStyle,
    streamScores,
    topCareers: ranked,
    roadmap: ranked[0]?.roadmap || [],
    roadmapHi: ranked[0]?.roadmapHi || [],
    summary: junior
      ? `Class 9-10 exploration snapshot: your selected responses show current interest and problem-solving signals. Use the options below to research subject combinations for Class 11; they are prompts, not a ranked measure or final decision.`
      : `Class 11-12 planning snapshot: your selected responses show current interest and problem-solving signals. Use the options below to compare courses, eligibility and entrance requirements; they are prompts, not job predictions or a final decision.`,
    summaryHi: junior
      ? `कक्षा 9-10 स्नैपशॉट: माइंडसेट ${mindsetDisplay}/100, एप्टीट्यूड ${aptitudeDisplay}/100। स्ट्रीम झुकाव ${topStream?.labelHi}। यह ग्यारहवीं सब्जेक्ट गाइड है, अंतिम फैसला नहीं।`
      : `कक्षा 11-12 स्नैपशॉट: माइंडसेट ${mindsetDisplay}/100, एप्टीट्यूड ${aptitudeDisplay}/100। क्लस्टर ${ranked[0]?.cluster}। यह मार्गदर्शन है, अंतिम फैसला नहीं।`,
    strengths: strengths.slice(0, 4),
    strengthsHi: strengthsHi.slice(0, 4),
    disclaimer:
      "This is exploratory educational guidance based on selected responses, not a validated psychological, academic-ability or admission measure. It does not predict admission, employment or outcomes. Verify current course, eligibility, entrance-exam and fee information with official sources and discuss important choices with a trusted adviser.",
    disclaimerHi:
      "यह चुने गए उत्तरों पर आधारित खोजपरक शैक्षिक मार्गदर्शन है, कोई सत्यापित मनोवैज्ञानिक, शैक्षणिक क्षमता या प्रवेश माप नहीं। यह प्रवेश, नौकरी या परिणाम की भविष्यवाणी नहीं करता। कोर्स, पात्रता, प्रवेश परीक्षा और फीस की वर्तमान जानकारी आधिकारिक स्रोतों से जाँचें और महत्वपूर्ण फैसलों पर विश्वसनीय सलाहकार से बात करें।",
  };
}
