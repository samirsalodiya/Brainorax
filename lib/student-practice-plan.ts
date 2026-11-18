import type { NamedScore } from "@/lib/types";

export type StudentPracticeIdea = {
  id: string;
  title: string;
  signal: string;
  why: string;
  skills: string[];
  project: string;
  weeks: [string, string, string, string];
};

const SIGNAL_PRACTICE: Record<string, Omit<StudentPracticeIdea, "id" | "signal">> = {
  naturalist: {
    title: "Observe, record and explain",
    why: "Your answers show a response pattern around noticing details and real-world examples. Try it with a school topic and see whether it helps you learn.",
    skills: ["Observation", "Evidence notes", "Clear explanation"],
    project: "Choose a nearby science or social-science topic, record five observations from trusted sources or your surroundings, and make a one-page evidence sheet.",
    weeks: ["Choose a topic and write 3 questions.", "Collect 5 observations or reliable facts.", "Turn them into a labelled chart or one-page note.", "Ask a teacher for feedback and revise the explanation."],
  },
  logical: {
    title: "Solve a problem step by step",
    why: "Your answers show a response pattern around structured reasoning. A small worked problem can help you check whether you enjoy this kind of practice.",
    skills: ["Stepwise reasoning", "Checking work", "Spreadsheet basics"],
    project: "Pick a maths or science problem and show the solution in clear steps; use a small spreadsheet to check one calculation or compare cases.",
    weeks: ["Pick one topic and list what you need to learn.", "Solve 3 examples and show each step.", "Use a spreadsheet or diagram to check one result.", "Explain one solution to a classmate and correct unclear steps."],
  },
  musical: {
    title: "Create a visual study explainer",
    why: "Older saved results may store this under a legacy key. It now appears as creative expression: a response pattern, not a career recommendation.",
    skills: ["Visual communication", "Organizing ideas", "Revision from feedback"],
    project: "Turn one school lesson into a labelled diagram, concept map or illustrated revision sheet focused on the subject.",
    weeks: ["Choose a lesson and identify its 5 key ideas.", "Sketch a concept map or labelled diagram.", "Create a clean revision sheet using paper or a digital tool.", "Ask a classmate what is unclear, then improve it."],
  },
  creative_expression: {
    title: "Create a visual study explainer",
    why: "Your answers show a response pattern around expressing ideas creatively. A subject-based visual project tests whether that approach supports your study.",
    skills: ["Visual communication", "Organizing ideas", "Revision from feedback"],
    project: "Turn one school lesson into a labelled diagram, concept map or illustrated revision sheet.",
    weeks: ["Choose a lesson and identify its 5 key ideas.", "Sketch a concept map or labelled diagram.", "Create a clean revision sheet using paper or a digital tool.", "Ask a classmate what is unclear, then improve it."],
  },
  linguistic: {
    title: "Explain a topic in clear writing",
    why: "Your answers show a response pattern around words and explanations. Try making a short, accurate explanation of a school topic.",
    skills: ["Research", "Clear writing", "Summarizing"],
    project: "Write a one-page explainer on a current class topic using two reliable sources, and mark which facts need checking.",
    weeks: ["Choose a topic and write 3 research questions.", "Read two reliable sources and note the source for each fact.", "Draft a one-page explanation in your own words.", "Check accuracy and ask a teacher or peer to review clarity."],
  },
  interpersonal: {
    title: "Learn through peer explanation",
    why: "Your answers show a response pattern around discussion and shared learning. Try explaining a lesson with a partner and compare understanding.",
    skills: ["Listening", "Teamwork", "Explaining ideas"],
    project: "Prepare a short peer lesson on one school topic: ask what your partner already knows, explain one idea, and record questions to revisit.",
    weeks: ["Choose one lesson and note what you find confusing.", "Prepare a 5-minute explanation and 3 questions.", "Teach it to a peer and listen to their questions.", "Update your notes and write what you learned from the discussion."],
  },
  bodily: {
    title: "Build a safe hands-on model",
    why: "Your answers show a response pattern around practical activity. A small, safe model can connect classroom ideas to visible steps.",
    skills: ["Planning", "Measurement", "Safe practical work"],
    project: "With teacher or family approval, make a low-cost paper model or demonstration for a class topic and label the steps and safety limits.",
    weeks: ["Choose a topic and sketch a simple model.", "List materials, steps and safety checks.", "Build the model with appropriate supervision.", "Show how it represents the topic and note what it cannot show."],
  },
  spatial: {
    title: "Map ideas with diagrams",
    why: "Your answers show a response pattern around visual organization. Try representing relationships in a subject with a clear diagram.",
    skills: ["Diagramming", "Pattern recognition", "Visual note-taking"],
    project: "Create a labelled flowchart, map or diagram that connects the main ideas in one school chapter.",
    weeks: ["Choose a chapter and list its main concepts.", "Decide how the concepts connect.", "Draw and label a clear diagram.", "Use it to revise, then correct any missing or confusing links."],
  },
  intrapersonal: {
    title: "Plan and review your own learning",
    why: "Your answers show a response pattern around reflection and self-direction. A short study experiment can test which routine works for you.",
    skills: ["Goal setting", "Self-review", "Study planning"],
    project: "Choose one topic, set a realistic weekly target, and keep a brief log of study time, questions and what helped.",
    weeks: ["Set one clear learning goal and baseline.", "Try two short study sessions and note what helped.", "Review one practice task and identify a gap.", "Compare your notes, adjust the routine and choose the next goal."],
  },
};

const DIGITAL_PRACTICE: StudentPracticeIdea = {
  id: "digital-research",
  title: "Digital research and data basics",
  signal: "Useful across school subjects",
  why: "This is a broadly useful study skill, not a career prediction. It helps you check sources and present information clearly.",
  skills: ["Source checking", "Spreadsheet basics", "Digital presentation"],
  project: "Compare three sources on a school question, record author/date/evidence in a simple table, and make one chart from the findings.",
  weeks: ["Write a research question and find three sources.", "Check who published them, when, and what evidence they give.", "Record key facts in a spreadsheet and make one simple chart.", "Present a short conclusion with sources and one uncertainty."],
};

export function normalizeStudySignal(score: NamedScore): NamedScore {
  if (score.key !== "musical") return score;
  return { ...score, key: "creative_expression", label: "Creative expression", labelHi: "रचनात्मक अभिव्यक्ति" };
}

export function getStudentPracticeIdeas(scores: NamedScore[]): StudentPracticeIdea[] {
  const normalized = scores.map(normalizeStudySignal).filter((score) => Number.isFinite(score.value));
  const highest = Math.max(...normalized.map((score) => score.value), -1);
  const leading = normalized.filter((score) => score.value === highest).slice(0, 2);
  const personal = leading.flatMap((score) => {
    const idea = SIGNAL_PRACTICE[score.key];
    return idea ? [{ ...idea, id: `practice-${score.key}`, signal: score.label }] : [];
  });
  return [...personal, DIGITAL_PRACTICE];
}
