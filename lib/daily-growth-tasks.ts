import type { HabitTrack } from "@/lib/habit-tracker";

export type GrowthTaskStatus = "done" | "partial" | "not_today";
export type GrowthTask = { id: string; en: string; hi: string; reflectionEn: string; reflectionHi: string };

const makeTasks = (items: Array<[string, string, string]>): GrowthTask[] => items.map(([id, en, hi]) => ({
  id, en, hi, reflectionEn: "What did you notice?", reflectionHi: "Aapne kya notice kiya?",
}));

export const GROWTH_TASKS: Record<HabitTrack, GrowthTask[]> = {
  class_9_10: makeTasks([
    ["explain-a-topic", "Explain one school topic in your own words, aloud or in a few lines.", "School ka ek topic apne words mein bolkar ya kuch lines likhkar samjhaiye."],
    ["focus-block", "Choose one manageable school task and give it 20 focused minutes.", "School ka ek manageable kaam chuniye aur use 20 minute focus ke saath kijiye."],
    ["curiosity-question", "Write down one question about something you are learning.", "Jo cheez aap seekh rahe hain, uske baare mein ek sawaal likhiye."],
    ["organise-learning", "Organise one set of notes or your study space for the next session.", "Agli padhai ke liye apne notes ya study space ko thoda arrange kijiye."],
    ["ask-for-clarity", "Ask a teacher or trusted adult to clarify one point, if you need help.", "Zaroorat ho toh teacher ya trusted adult se ek baat clear karne ko poochhiye."],
    ["move-and-reset", "Take a short movement break, then note how you feel.", "Thoda movement break lijiye, phir notice kijiye ki aap kaisa feel kar rahe hain."],
    ["weekly-reflection", "Name one thing you learned this week and one small next step.", "Is hafte seekhi ek cheez aur apna ek chhota agla step likhiye."],
  ]),
  class_11_12: makeTasks([
    ["subject-focus", "Pick one subject goal and complete a focused 25-minute study block.", "Ek subject goal chuniye aur 25 minute ka focused study block poora kijiye."],
    ["compare-paths", "Compare two course or career options using one reliable source.", "Ek reliable source se do course ya career options compare kijiye."],
    ["practice-recall", "Close your notes and recall three key points from a recent lesson.", "Notes band karke recent lesson ke teen important points yaad karke likhiye."],
    ["exam-question", "Write one question about an exam, course, or requirement you want to verify.", "Exam, course ya requirement par ek aisa sawaal likhiye jise verify karna hai."],
    ["seek-guidance", "Discuss one study or next-step question with a teacher, counsellor, or trusted adult.", "Padhai ya next step ka ek sawaal teacher, counsellor ya trusted adult se discuss kijiye."],
    ["digital-study-space", "Set up a short study session with notifications paused, then take a proper break.", "Notifications pause karke chhota study session kijiye, phir achha break lijiye."],
    ["weekly-review", "Review what helped your learning this week and choose one adjustment for next week.", "Is hafte learning mein kya helpful raha review karke agle hafte ka ek adjustment chuniye."],
  ]),
  after_graduate: makeTasks([
    ["role-research", "Read one target-role description and note a skill or requirement to verify.", "Ek target role ki description padhkar ek skill ya requirement note kijiye jise verify karna hai."],
    ["skill-practice", "Spend 25 focused minutes practising one job-relevant or business skill.", "Job ya business se judi ek skill ko 25 minute focus ke saath practice kijiye."],
    ["evidence-bullet", "Improve one resume or portfolio bullet with a clear action and evidence.", "Resume ya portfolio ke ek bullet ko clear action aur evidence ke saath behtar kijiye."],
    ["market-scan", "Review one suitable opportunity or customer need and note your next question.", "Ek suitable opportunity ya customer need dekhkar apna agla sawaal note kijiye."],
    ["feedback-request", "Ask a peer, mentor, or colleague for specific feedback on one work sample.", "Ek work sample par peer, mentor ya colleague se specific feedback maangiye."],
    ["network-followup", "Send one thoughtful follow-up or make one useful professional connection.", "Ek thoughtful follow-up bhejiye ya ek useful professional connection banaiye."],
    ["weekly-next-step", "Review one step you took this week and define a realistic next action.", "Is hafte liya ek step review karke realistic agla action tay kijiye."],
  ]),
};
