import type { HabitTrack } from "@/lib/habit-tracker";

export type PracticeTrack = Extract<HabitTrack, "class_9_10" | "class_11_12" | "after_graduate">;
export type PracticeStatus = "done" | "partly" | "not_yet";

const monthlyThemes: Record<number, string[]> = {
  1: ["Notice what matters to me", "Recognise strengths in action", "Turn a difficulty into a learning step", "Practise steady self-confidence"],
  2: ["Pause before replying", "Listen to understand", "Explain one idea clearly", "Disagree with respect"],
  3: ["Name an emotion", "Notice what triggers frustration", "Practise a calm pause", "Choose a healthy way to reset"],
  4: ["Keep a small promise", "Speak honestly about a mistake", "Take responsibility for a choice", "Build trust through follow-through"],
  5: ["Ask a useful question", "Check a claim before sharing", "Compare evidence", "Break a problem into steps"],
  6: ["List realistic options", "Think through likely outcomes", "Check risks and support", "Make and review a small decision"],
  7: ["Notice another perspective", "Listen without interrupting", "Offer practical kindness", "Respect a difference"],
  8: ["Contribute to a team", "Share roles fairly", "Give helpful feedback", "Resolve a small disagreement"],
  9: ["Choose a weekly priority", "Estimate time realistically", "Start with a small step", "Review and adjust a plan"],
  10: ["Practise attentive conversation", "Show appreciation", "Set a respectful boundary", "Strengthen a healthy connection"],
  11: ["Own one responsibility", "Consider who a choice affects", "Repair a missed commitment", "Act with care in a group"],
  12: ["Look back at a learning moment", "Notice progress", "Choose what to carry forward", "Year-End Reflection"],
};

const novemberThemes = ["Self Awareness", "Strengths", "Skills to Strengthen", "Self Confidence"];
const contexts: Record<PracticeTrack, { label: string; context: string; task: string }> = {
  class_9_10: { label: "Class 9–10", context: "a class activity, friendship, or a school decision", task: "Try one small step in class, at home, or with a trusted friend." },
  class_11_12: { label: "Class 11–12", context: "exam preparation, subject choices, or a team assignment", task: "Try one small step in your study plan, subject research, or a team task." },
  after_graduate: { label: "After Graduate", context: "higher-study research, a job search, or an early-work decision", task: "Try one small step in your application, learning plan, or work routine." },
};

export function practiceTrackFor(track: HabitTrack | null): PracticeTrack | null {
  return track === "class_9_10" || track === "class_11_12" || track === "after_graduate" ? track : null;
}

export function currentPracticeWeek(now = new Date()) {
  const local = new Date(now.getTime() + 330 * 60_000);
  const day = local.getUTCDay();
  const start = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - day));
  const end = new Date(start); end.setUTCDate(end.getUTCDate() + 6);
  const dateKey = (date: Date) => date.toISOString().slice(0, 10);
  const month = start.getUTCMonth() + 1;
  const weekNumber = Math.floor((start.getUTCDate() - 1) / 7) + 1;
  const monthIndex = month === 11 ? weekNumber - 1 : weekNumber === 5 ? 3 : weekNumber - 1;
  const topic = month === 11
    ? (novemberThemes[monthIndex] ?? "Year-End Reflection")
    : (monthlyThemes[month]?.[monthIndex] ?? "Monthly Reflection");
  return { weekKey: dateKey(start), weekEnd: dateKey(end), dayIndex: day, weekNumber, topic };
}

export function practiceContent(track: PracticeTrack, topic: string, dayIndex = 0) {
  const profile = contexts[track];
  const dailySteps = ["Notice one moment connected to this week’s topic.", "Write or name one example from your day.", "Pause and try one different response.", "Practise explaining your thought calmly to someone you trust.", "Use the idea in a small real-life task.", "Look back: what helped, and what was difficult?", "Choose one small action to carry into next week."];
  const detail = topic.toLowerCase().includes("self awareness")
    ? "They notice they feel nervous before speaking and name that feeling instead of judging themselves. That helps them choose one manageable next step."
    : topic.toLowerCase() === "strengths"
      ? "They notice they are good at organising ideas and helping a group listen. They use that strength in one small task, while remembering that everyone has different strengths."
      : topic.toLowerCase().includes("strengthen")
        ? "They find one part difficult, such as starting on time, and break it into a smaller practice step. A difficulty becomes something to work on, not a label about the person."
        : topic.toLowerCase().includes("confidence")
          ? "They feel unsure about asking a question, prepare one sentence, and try it with a trusted person. Confidence grows through practice and support; it does not mean never feeling nervous."
          : `They practise ${topic.toLowerCase()} in a real situation, pause to notice what happened, and choose a reasonable next step.`;
  const scenario = track === "class_9_10"
    ? `A student is working through ${profile.context}. ${detail} They can ask a trusted adult for help when useful. This is an example to consider, not a rule or guaranteed outcome.`
    : track === "class_11_12"
      ? `A learner is handling ${profile.context}. ${detail} They can adjust the step around study pressure and ask a trusted person for perspective. This is an example to consider, not a guaranteed outcome.`
      : `Someone is handling ${profile.context}. ${detail} They can review what is practical for their circumstances and seek relevant guidance. This is an example to consider, not a guaranteed outcome.`;
  return {
    trackLabel: profile.label,
    topic,
    scenario,
    task: `${dailySteps[dayIndex] ?? dailySteps[0]} ${profile.task}`,
    prompts: ["Did you try today’s small task?", "What did you notice, or what will you try next time?"],
    learning: `${daysForLearning[dayIndex] ?? "Review your week"}: practise ${topic.toLowerCase()} through a small, realistic action. A missed day is information—not a failure or a score.`,
  };
}

const daysForLearning = ["Day 1 · Notice", "Day 2 · Find an example", "Day 3 · Try a pause", "Day 4 · Communicate", "Day 5 · Apply", "Day 6 · Reflect", "Day 7 · Carry it forward"];
