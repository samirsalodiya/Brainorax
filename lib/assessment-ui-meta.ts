import type { QuestionCategory } from "./types";

// Keep assessment UI metadata independent from question-bank modules. The bank
// modules import large source JSON and are used only by server-side assessment
// routes; importing them in the client page made assessment startup expensive.
export const SECTION_META: Record<QuestionCategory, { title: string; titleHi: string; titleHinglish: string; emoji: string; color: string }> = {
  mindset: { title: "Mindset Lab", titleHi: "माइंडसेट लैब", titleHinglish: "Mindset Lab", emoji: "1", color: "#7C3AED" },
  aptitude_logical: { title: "Logic Arena", titleHi: "लॉजिक अखाड़ा", titleHinglish: "Logic Arena", emoji: "2", color: "#2563EB" },
  aptitude_numerical: { title: "Number Quest", titleHi: "नंबर क्वेस्ट", titleHinglish: "Number Quest", emoji: "3", color: "#0891B2" },
  interest: { title: "Interest Map", titleHi: "रुचि मानचित्र", titleHinglish: "Interest Map", emoji: "4", color: "#DB2777" },
  personality: { title: "Personality Pulse", titleHi: "पर्सनालिटी पल्स", titleHinglish: "Personality Pulse", emoji: "5", color: "#059669" },
};

export type ModuleUiMeta = {
  id: string;
  number: number;
  title: string;
  color: string;
  completionTitle: string;
  completionMessage: string;
  durationSeconds: number;
};

function modules(track: string, titles: string[], durationSeconds: number): ModuleUiMeta[] {
  const colors = ["#7C3AED", "#2563EB", "#0891B2", "#DB2777", "#059669", "#D97706"];
  return titles.map((title, index) => ({
    id: `${track}_module${index + 1}`,
    number: index + 1,
    title,
    color: colors[index],
    completionTitle: `Module ${index + 1} complete`,
    completionMessage: "Take a short break, then continue when you feel ready.",
    durationSeconds,
  }));
}

export const GRADUATE_MODULE_META = modules("graduate", [
  "Interests, Strengths & Transferable Skills",
  "Academic Knowledge to Practical Skills",
  "Internship, Project & Professional Readiness",
  "Skill-Gap Analysis & Learning Roadmap",
  "Career Directions & Specialization Discovery",
  "Career Action Planning & Professional Readiness",
], 5);

export const JOB_SEEKER_MODULE_META = modules("jobseeker", [
  "Career Direction & Job Preferences",
  "Skills & Strengths Snapshot",
  "Job Search Readiness",
  "Mind & Social Strength",
  "Work Style & Leadership",
  "Job Search Strategy & Action Plan",
], 10);
JOB_SEEKER_MODULE_META[5].completionMessage = "Aapne apna job-search action plan explore kiya. Apni report review karke ek practical next step choose karein.";

export const WORKING_PROFESSIONAL_MODULE_META = modules("workingprofessional", [
  "Career Satisfaction & Self-Discovery",
  "Workplace Pressure & Emotional Resilience",
  "Communication, Relationships & Teamwork",
  "Leadership Psychology, Ownership & Decision-Making",
  "Skills, Growth & Career Advancement",
  "Career Strategy, Work-Life Priorities & Future Plan",
], 10);

export const BUSINESS_OWNER_MODULE_META = modules("businessowner", [
  "Entrepreneurial Mindset & Self-Discovery",
  "Business Pressure & Emotional Resilience",
  "Leadership, Communication & Team Psychology",
  "Business Identity, Conflict & Difficult Relationships",
  "Business Vision, Priorities & Future Direction",
  "Personal Growth, Action Planning & Guided Progress",
], 10);
const businessOwnerCompletions = [
  ["Aapne Apni Entrepreneurial Thinking Ko Explore Kiya!", "Aapne Module 1 complete kar liya hai. Apne business ke peeche ki motivation, apni strengths aur challenges ko samajhne ke liye waqt nikalna ek useful step hai. Aapke answers aapko apni thinking par reflect karne mein madad kar sakte hain. Agla module business pressure aur emotional resilience ko explore karega."],
  ["Aapne Business Pressure Ko Samajhne Ke Liye Waqt Nikala!", "Module 2 complete karne ke liye shukriya. Aapne business responsibilities, setbacks aur pressure ke dauraan apne responses par gaur kiya. Har business phase alag hota hai; apni habits ko pehchanna aapko practical next steps choose karne mein madad kar sakta hai. Agla module leadership, communication aur team relationships ko explore karega."],
  ["Aapne Apni Leadership Style Ko Explore Kiya!", "Module 3 complete karne ke liye shukriya. Aapne trust, communication, team relationships aur decision-making ke dauraan apne responses par reflect kiya. Har team aur business ki situation alag hoti hai; apne patterns ko pehchanna aapko practical next steps choose karne mein madad kar sakta hai. Agla module business identity, trust, expectations aur difficult conversations mein aapke responses ko explore karega."],
  ["Aapne Apne Relationship Patterns Ko Explore Kiya!", "Module 4 complete karne ke liye shukriya. Aapne trust, boundaries, difficult conversations aur relationships mein apne responses par reflect kiya. Har relationship aur situation alag hoti hai; apne patterns ko pehchanna aapko thoughtful next steps choose karne mein madad kar sakta hai. Agla module aapko apni business direction aur future priorities par reflect karne mein madad karega."],
  ["Aapne Apni Future Direction Par Reflect Kiya!", "Module 5 complete karne ke liye shukriya. Aapne apne business ke future, personal priorities aur success ke meaning par reflect kiya. Aapki direction samay ke saath badal sakti hai; apni priorities ko samajhna aapko zyada thoughtful next steps choose karne mein madad kar sakta hai."],
  ["Aapne Apni Growth Journey Par Reflect Kiya!", "Module 6 complete karne ke liye shukriya. Aapne apni learning preferences, practical action aur business growth ke liye useful support par reflect kiya. Apni priorities ko organize karna aur relevant guidance ko zaroorat ke waqt refer kar pana aapko apne next steps par thoughtfully kaam karne mein madad kar sakta hai."],
];
BUSINESS_OWNER_MODULE_META.forEach((module, index) => {
  module.completionTitle = businessOwnerCompletions[index][0];
  module.completionMessage = businessOwnerCompletions[index][1];
});

export const PARENTS_MODULE_META = modules("parents", [
  "Everyday Parenting Interaction & Emotional Connection",
  "Mobile, Social Media, Online Fame & Child Safety",
  "Academic Pressure, Motivation & Learning Support",
  "Child Confidence, Emotional Well-being & Peer Pressure",
  "Career Choices, Independence & Future Readiness",
  "Family Career Planning & Follow-Through",
], 10);
