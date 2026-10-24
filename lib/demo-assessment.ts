export type DemoLanguage = "en" | "hinglish";

export type LocalizedDemoText = { en: string; hinglish: string };

export type DemoAssessmentOption = {
  id: string;
  text: LocalizedDemoText;
};

export type DemoAssessmentQuestion = {
  id: string;
  question: LocalizedDemoText;
  options: [DemoAssessmentOption, DemoAssessmentOption, DemoAssessmentOption, DemoAssessmentOption];
};

export const DEMO_ASSESSMENT_STARTER_QUESTIONS: DemoAssessmentQuestion[] = [
  {
    id: "demo-q1",
    question: {
      en: "When a difficult task comes up, what do you do first?",
      hinglish: "Jab koi mushkil kaam aaye, aap sabse pehle kya karte hain?",
    },
    options: [
      { id: "a", text: { en: "Break it into smaller steps", hinglish: "Use chhote steps mein baant deta hoon" } },
      { id: "b", text: { en: "Look for a practical example", hinglish: "Koi practical example dhoondhta hoon" } },
      { id: "c", text: { en: "Ask someone a clear question", hinglish: "Kisi se apna specific doubt poochhta hoon" } },
      { id: "d", text: { en: "Compare a few different approaches", hinglish: "Alag-alag tareeke compare karta hoon" } },
    ],
  },
  {
    id: "demo-q2",
    question: {
      en: "Your team has a tight deadline. How do you begin?",
      hinglish: "Team ke paas kam time hai. Aap kaise shuru karenge?",
    },
    options: [
      { id: "a", text: { en: "List the tasks and deadlines", hinglish: "Tasks aur deadlines ki list banaunga" } },
      { id: "b", text: { en: "Find the most important task", hinglish: "Sabse zaroori task pehle identify karunga" } },
      { id: "c", text: { en: "Check who is available", hinglish: "Team mein kaun available hai check karunga" } },
      { id: "d", text: { en: "Estimate the time for each task", hinglish: "Har task ka time estimate karunga" } },
    ],
  },
  {
    id: "demo-q3",
    question: {
      en: "You receive feedback that surprises you. What is your first response?",
      hinglish: "Aapko aisa feedback mila jiski umeed nahi thi. Aapka pehla response kya hoga?",
    },
    options: [
      { id: "a", text: { en: "Listen and ask what could improve", hinglish: "Dhyan se sununga aur poochhunga kya better ho sakta hai" } },
      { id: "b", text: { en: "Think it over before responding", hinglish: "Jawab dene se pehle us par sochunga" } },
      { id: "c", text: { en: "Explain the context behind my choice", hinglish: "Apne decision ka context samjhaunga" } },
      { id: "d", text: { en: "Choose one useful action to try", hinglish: "Ek useful step choose karke try karunga" } },
    ],
  },
  {
    id: "demo-q4",
    question: {
      en: "A new opportunity feels exciting but unfamiliar. What helps you decide?",
      hinglish: "Naya mauka exciting hai par unfamiliar lag raha hai. Faisla lene mein kya help karega?",
    },
    options: [
      { id: "a", text: { en: "Understand what I would learn", hinglish: "Samajhna ki mujhe kya seekhne milega" } },
      { id: "b", text: { en: "Check how it fits my priorities", hinglish: "Dekhna ki yeh meri priorities se match karta hai ya nahi" } },
      { id: "c", text: { en: "Talk it through with someone", hinglish: "Kisi ke saath is par baat karna" } },
      { id: "d", text: { en: "Try a small first step", hinglish: "Pehle ek chhota step try karna" } },
    ],
  },
  {
    id: "demo-q5",
    question: {
      en: "What helps you stay focused on a long-term goal?",
      hinglish: "Long-term goal par focus banaye rakhne mein aapko kya help karta hai?",
    },
    options: [
      { id: "a", text: { en: "Following a clear routine", hinglish: "Ek clear routine follow karna" } },
      { id: "b", text: { en: "Seeing small progress", hinglish: "Chhoti-chhoti progress dekhna" } },
      { id: "c", text: { en: "Getting support from others", hinglish: "Doosron se support milna" } },
      { id: "d", text: { en: "Having room to adjust my approach", hinglish: "Apna tareeka adjust karne ki flexibility" } },
    ],
  },
];

export function copyDemoAssessmentQuestions(questions: DemoAssessmentQuestion[]) {
  return questions.map((question) => ({
    ...question,
    question: { ...question.question },
    options: question.options.map((option) => ({ ...option, text: { ...option.text } })) as DemoAssessmentQuestion["options"],
  }));
}

export function isDemoAssessmentQuestions(value: unknown): value is DemoAssessmentQuestion[] {
  if (!Array.isArray(value) || value.length !== 5) return false;
  const validText = (text: unknown, maxLength: number) =>
    typeof text === "object" && text !== null &&
    typeof (text as LocalizedDemoText).en === "string" && (text as LocalizedDemoText).en.trim().length > 0 && (text as LocalizedDemoText).en.length <= maxLength &&
    typeof (text as LocalizedDemoText).hinglish === "string" && (text as LocalizedDemoText).hinglish.trim().length > 0 && (text as LocalizedDemoText).hinglish.length <= maxLength;

  return value.every((question) => {
    if (typeof question !== "object" || question === null) return false;
    const item = question as DemoAssessmentQuestion;
    return typeof item.id === "string" && /^demo-q[1-5]$/.test(item.id) &&
      validText(item.question, 240) && Array.isArray(item.options) && item.options.length === 4 &&
      item.options.every((option, index) => typeof option?.id === "string" && option.id === ["a", "b", "c", "d"][index] && validText(option.text, 120));
  }) && new Set(value.map((question) => (question as DemoAssessmentQuestion).id)).size === 5;
}
