export type HabitTrack = "class_9_10" | "class_11_12" | "after_graduate";
export type HabitId =
  | "movement" | "sleep" | "water" | "screen_break" | "balanced_energy"
  | "reading" | "learning" | "study_focus" | "ask_question" | "revision"
  | "social_media" | "gaming_plan" | "phone_free" | "stop_scroll" | "entertainment_after_priority"
  | "family_listen" | "respectful_speak" | "help_home" | "appreciate" | "calm_disagreement"
  | "daily_plan" | "priority_first" | "compare_options" | "time_estimate" | "reflect_decision"
  | "name_feeling" | "ask_support" | "reset_break" | "notice_progress" | "tomorrow_step";

type HabitCopy = { id: HabitId; en: string; hi: string };
type HabitSection = { id: string; en: string; hi: string; descriptionEn: string; descriptionHi: string; habits: HabitCopy[] };

const copy = (values: Array<[HabitId, string, string]>): HabitCopy[] => values.map(([id, en, hi]) => ({ id, en, hi }));

export const HABIT_TRACKS: Record<HabitTrack, { label: string; sections: HabitSection[] }> = {
  class_9_10: {
    label: "Class 9–10",
    sections: [
      { id: "health", en: "Health & movement", hi: "Health aur movement", descriptionEn: "Small routines that support energy, rest, and movement.", descriptionHi: "Energy, aaram aur movement ko support karne wali chhoti routines.", habits: copy([
        ["movement", "I made time to walk, stretch, play, or move.", "Aaj maine walk, stretch, khelne ya movement ke liye time nikala."],
        ["sleep", "I followed a bedtime routine that helps me rest.", "Maine aisa bedtime routine follow kiya jisse mujhe aaram mile."],
        ["water", "I remembered to drink water during my day.", "Maine din mein paani peena yaad rakha."],
        ["screen_break", "I took a short screen break when I needed one.", "Zaroorat par maine screen se chhota break liya."],
        ["balanced_energy", "I chose food or a break that helped my energy.", "Maine apni energy ke liye sahi khana ya break chuna."],
      ]) },
      { id: "learning", en: "Learning & school", hi: "Padhai aur school", descriptionEn: "Practice, reading, questions, and revision at your own pace.", descriptionHi: "Apni pace par practice, reading, sawaal aur revision.", habits: copy([
        ["reading", "I spent a little time reading or learning today.", "Aaj maine thoda waqt padhne ya seekhne mein lagaya."],
        ["learning", "I practised one school skill or topic.", "Maine school ka ek skill ya topic practice kiya."],
        ["study_focus", "I gave one study task my focused attention.", "Maine ek padhai ke kaam par dhyan se focus kiya."],
        ["ask_question", "I asked or noted one question I want to understand.", "Maine ek sawaal poocha ya note kiya jise samajhna hai."],
        ["revision", "I reviewed a lesson or a few key points.", "Maine ek lesson ya kuch important points revise kiye."],
      ]) },
      { id: "digital", en: "Digital balance", hi: "Digital balance", descriptionEn: "Choose screen-time boundaries that leave room for study, rest, and fun.", descriptionHi: "Aisi screen limits chunein jisme padhai, aaram aur fun sabke liye jagah ho.", habits: copy([
        ["social_media", "I used social media within the limit I chose.", "Maine social media apni chuni hui limit mein use kiya."],
        ["gaming_plan", "I kept gaming or entertainment to the time I planned.", "Maine gaming ya entertainment ko apne planned time tak rakha."],
        ["phone_free", "I kept my phone away during one study or family moment.", "Ek study ya family moment mein maine phone side mein rakha."],
        ["stop_scroll", "I paused scrolling when it was time for another activity.", "Dusri activity ka time hone par maine scrolling rok di."],
        ["entertainment_after_priority", "I made room for fun after one important task.", "Ek zaroori kaam ke baad maine fun ke liye time nikala."],
      ]) },
      { id: "respect", en: "Respect & relationships", hi: "Respect aur relationships", descriptionEn: "Practise listening, kindness, and sharing your view respectfully.", descriptionHi: "Dhyan se sunna, kindness aur apni baat respect se rakhna practice karein.", habits: copy([
        ["family_listen", "I listened carefully when a family member spoke.", "Jab family member baat kar rahe the, maine dhyan se suna."],
        ["respectful_speak", "I shared my thoughts politely, even when I disagreed.", "Alag soch hone par bhi maine apni baat politely rakhi."],
        ["help_home", "I helped with one suitable task at home.", "Maine ghar ka ek munasib kaam karne mein help ki."],
        ["appreciate", "I thanked or encouraged someone today.", "Maine aaj kisi ko thank you bola ya encourage kiya."],
        ["calm_disagreement", "I tried to understand another view during a disagreement.", "Disagreement mein maine doosri baat samajhne ki koshish ki."],
      ]) },
      { id: "decisions", en: "Responsibility & decisions", hi: "Responsibility aur decisions", descriptionEn: "Plan one step, think through choices, and learn from what happened.", descriptionHi: "Ek step plan karein, options sochein aur experience se seekhein.", habits: copy([
        ["daily_plan", "I completed one small priority from my plan.", "Maine apne plan ka ek chhota important kaam poora kiya."],
        ["priority_first", "I started with one task that mattered to me.", "Maine pehle apne liye important ek kaam shuru kiya."],
        ["compare_options", "I thought of two choices before deciding something.", "Koi decision lene se pehle maine do options soche."],
        ["time_estimate", "I set a realistic time for a school or home task.", "Maine school ya ghar ke kaam ke liye realistic time rakha."],
        ["reflect_decision", "I noticed what I can learn from one choice I made.", "Maine socha ki apne ek decision se kya seekh sakta/sakti hoon."],
      ]) },
      { id: "growth", en: "Wellbeing & growth", hi: "Wellbeing aur growth", descriptionEn: "Notice feelings, take a reset, and ask for support when useful.", descriptionHi: "Apni feelings samjhein, zaroorat par break lein aur help maangein.", habits: copy([
        ["name_feeling", "I paused to notice how I was feeling.", "Maine ruk kar notice kiya ki main kaisa feel kar raha/rahi hoon."],
        ["ask_support", "I asked a trusted person for help when I needed it.", "Zaroorat par maine kisi trusted person se help maangi."],
        ["reset_break", "I took a calm break when I felt overwhelmed.", "Overwhelmed feel hone par maine shaant break liya."],
        ["notice_progress", "I noticed one thing I handled or learned today.", "Maine notice kiya ki aaj maine kya sambhala ya seekha."],
        ["tomorrow_step", "I chose one manageable step for tomorrow.", "Maine kal ke liye ek manageable step chuna."],
      ]) },
    ],
  },
  class_11_12: {
    label: "Class 11–12",
    sections: [
      { id: "health", en: "Health & movement", hi: "Health aur movement", descriptionEn: "Protect energy and recovery alongside a demanding study schedule.", descriptionHi: "Busy study schedule ke saath energy aur recovery ka bhi dhyan rakhein.", habits: copy([
        ["movement", "I made time for a walk, workout, sport, or stretch.", "Aaj maine walk, workout, sport ya stretch ke liye time nikala."],
        ["sleep", "I followed a sleep routine that supports my next day.", "Maine aisa sleep routine follow kiya jo agle din support kare."],
        ["water", "I took a moment to hydrate between study sessions.", "Study sessions ke beech maine paani peene ka dhyan rakha."],
        ["screen_break", "I stepped away from a screen during a long study block.", "Lambe study block ke beech maine screen se break liya."],
        ["balanced_energy", "I chose a meal or reset break that supported my energy.", "Maine energy ke liye sahi meal ya reset break chuna."],
      ]) },
      { id: "learning", en: "Learning & academics", hi: "Learning aur academics", descriptionEn: "Build consistent practice, revision, and subject understanding.", descriptionHi: "Regular practice, revision aur subject understanding banayein.", habits: copy([
        ["reading", "I read or explored something related to my learning goals.", "Maine apne learning goals se judi cheez padhi ya explore ki."],
        ["learning", "I practised a subject, exam, or practical skill.", "Maine subject, exam ya practical skill ki practice ki."],
        ["study_focus", "I completed one focused study block with a clear target.", "Maine clear target ke saath ek focused study block poora kiya."],
        ["ask_question", "I clarified or recorded a question about a difficult topic.", "Mushkil topic par maine sawaal clear kiya ya note kiya."],
        ["revision", "I revised key ideas or checked my understanding.", "Maine key ideas revise kiye ya apni understanding check ki."],
      ]) },
      { id: "digital", en: "Digital balance", hi: "Digital balance", descriptionEn: "Use devices intentionally around study, sleep, and downtime.", descriptionHi: "Study, sleep aur free time ke aas-paas devices ko soch-samajh kar use karein.", habits: copy([
        ["social_media", "I kept social media within the limit I set for myself.", "Maine social media apni set ki hui limit mein rakha."],
        ["gaming_plan", "I kept gaming or streaming within my planned break time.", "Maine gaming ya streaming planned break time ke andar rakhi."],
        ["phone_free", "I put my phone away during one focused study session.", "Ek focused study session mein maine phone door rakha."],
        ["stop_scroll", "I stopped scrolling when it began to interrupt a priority.", "Scrolling priority ko interrupt karne laga toh maine rok diya."],
        ["entertainment_after_priority", "I planned downtime after making progress on a priority.", "Priority par progress ke baad maine downtime plan kiya."],
      ]) },
      { id: "respect", en: "Respect & relationships", hi: "Respect aur relationships", descriptionEn: "Communicate thoughtfully with family, peers, and mentors.", descriptionHi: "Family, peers aur mentors ke saath samajhdari se communicate karein.", habits: copy([
        ["family_listen", "I gave a family member my attention during a conversation.", "Conversation ke dauran maine family member ko poora attention diya."],
        ["respectful_speak", "I explained my point respectfully, including when I disagreed.", "Disagree karte waqt bhi maine apni baat respect se samjhayi."],
        ["help_home", "I contributed to one agreed responsibility at home.", "Maine ghar ki ek agreed responsibility mein hissa liya."],
        ["appreciate", "I acknowledged someone's help, effort, or perspective.", "Maine kisi ki help, effort ya perspective ko appreciate kiya."],
        ["calm_disagreement", "I listened for the other person's reason before responding.", "Reply dene se pehle maine saamne wale ki wajah samajhne ki koshish ki."],
      ]) },
      { id: "decisions", en: "Responsibility & decisions", hi: "Responsibility aur decisions", descriptionEn: "Make realistic plans and practise evaluating options independently.", descriptionHi: "Realistic plans banayein aur options ko khud evaluate karna practice karein.", habits: copy([
        ["daily_plan", "I completed one meaningful priority from today's plan.", "Maine aaj ke plan ka ek meaningful priority task poora kiya."],
        ["priority_first", "I moved one important academic or personal task forward.", "Maine ek important academic ya personal kaam aage badhaya."],
        ["compare_options", "I compared options before making a study or career choice.", "Study ya career choice se pehle maine options compare kiye."],
        ["time_estimate", "I gave a task a realistic time estimate and adjusted if needed.", "Maine kaam ka realistic time estimate diya aur zaroorat par adjust kiya."],
        ["reflect_decision", "I reviewed one decision and what I would carry forward.", "Maine ek decision aur usse aage kya le jaana hai, review kiya."],
      ]) },
      { id: "growth", en: "Wellbeing & growth", hi: "Wellbeing aur growth", descriptionEn: "Balance ambition with reflection, recovery, and support.", descriptionHi: "Ambition ke saath reflection, recovery aur support ka balance rakhein.", habits: copy([
        ["name_feeling", "I checked in with myself about stress, energy, or mood.", "Maine apne stress, energy ya mood ko notice kiya."],
        ["ask_support", "I reached out to a trusted person when I needed perspective.", "Perspective ki zaroorat par maine trusted person se baat ki."],
        ["reset_break", "I took a useful pause instead of pushing through exhaustion.", "Thakaan mein khud ko force karne ke bajay useful pause liya."],
        ["notice_progress", "I recognised one step of progress, however small.", "Maine progress ka ek step notice kiya, chahe chhota hi ho."],
        ["tomorrow_step", "I chose one realistic next step for tomorrow.", "Maine kal ke liye ek realistic next step chuna."],
      ]) },
    ],
  },
  after_graduate: {
    label: "After Graduate",
    sections: [
      { id: "health", en: "Health & movement", hi: "Health aur movement", descriptionEn: "Support sustainable energy through work, applications, and daily life.", descriptionHi: "Work, applications aur daily life ke liye sustainable energy ka support karein.", habits: copy([
        ["movement", "I made time for a walk, exercise, or movement break.", "Aaj maine walk, exercise ya movement break ke liye waqt nikala."],
        ["sleep", "I kept a sleep routine that supports my responsibilities.", "Maine apni responsibilities ko support karne wala sleep routine rakha."],
        ["water", "I remembered to hydrate during work or study time.", "Work ya study ke dauran maine paani peena yaad rakha."],
        ["screen_break", "I took a screen break during a long work session.", "Lambe work session ke dauran maine screen break liya."],
        ["balanced_energy", "I chose a meal or pause that helped me sustain energy.", "Maine energy banaye rakhne ke liye meal ya pause chuna."],
      ]) },
      { id: "learning", en: "Skills & career growth", hi: "Skills aur career growth", descriptionEn: "Keep learning connected to the role, work, or direction you are exploring.", descriptionHi: "Learning ko apne explore kiye ja rahe role, work ya direction se jodein.", habits: copy([
        ["reading", "I read or explored something useful for my career direction.", "Maine career direction ke liye useful cheez padhi ya explore ki."],
        ["learning", "I practised one job-related, professional, or practical skill.", "Maine job-related, professional ya practical skill practice ki."],
        ["study_focus", "I completed one focused block for a career or work priority.", "Career ya work priority ke liye ek focused block poora kiya."],
        ["ask_question", "I clarified a question about a role, task, or next step.", "Maine role, task ya next step ka ek sawaal clear kiya."],
        ["revision", "I reviewed a skill, application, or work item to improve it.", "Maine skill, application ya work item ko improve karne ke liye review kiya."],
      ]) },
      { id: "digital", en: "Digital balance", hi: "Digital balance", descriptionEn: "Set intentional boundaries for feeds, gaming, and online downtime.", descriptionHi: "Feeds, gaming aur online downtime ke liye sochi-samjhi limits rakhein.", habits: copy([
        ["social_media", "I used social media within the limit I chose.", "Maine social media apni chuni hui limit ke andar use kiya."],
        ["gaming_plan", "I kept gaming or streaming within my planned downtime.", "Maine gaming ya streaming planned downtime tak rakhi."],
        ["phone_free", "I put my phone away for one focused work or personal task.", "Ek focused work ya personal task ke liye phone door rakha."],
        ["stop_scroll", "I stepped away from scrolling when it displaced a priority.", "Scrolling priority ki jagah lene lagi toh maine break liya."],
        ["entertainment_after_priority", "I made space for entertainment after a planned priority.", "Planned priority ke baad entertainment ke liye time rakha."],
      ]) },
      { id: "respect", en: "Respect & relationships", hi: "Respect aur relationships", descriptionEn: "Build considerate communication at home, at work, and with your network.", descriptionHi: "Ghar, work aur network mein considerate communication banayein.", habits: copy([
        ["family_listen", "I listened attentively to someone important in my life.", "Maine apni life ke kisi important person ko dhyan se suna."],
        ["respectful_speak", "I expressed a different view professionally and respectfully.", "Maine alag view ko professionally aur respect se rakha."],
        ["help_home", "I contributed to one shared responsibility at home.", "Maine ghar ki ek shared responsibility mein yogdaan diya."],
        ["appreciate", "I acknowledged someone's support, effort, or useful feedback.", "Maine kisi ke support, effort ya useful feedback ko acknowledge kiya."],
        ["calm_disagreement", "I tried to understand the other perspective before replying.", "Reply se pehle maine doosra perspective samajhne ki koshish ki."],
      ]) },
      { id: "decisions", en: "Responsibility & decisions", hi: "Responsibility aur decisions", descriptionEn: "Turn a career or personal goal into considered, manageable actions.", descriptionHi: "Career ya personal goal ko soch-samajh kar manageable actions mein badlein.", habits: copy([
        ["daily_plan", "I completed one priority from my work or career plan.", "Maine work ya career plan ka ek priority task poora kiya."],
        ["priority_first", "I moved one important job-search, skill, or work task forward.", "Maine job-search, skill ya work ka ek important kaam aage badhaya."],
        ["compare_options", "I compared practical options before making a career decision.", "Career decision se pehle maine practical options compare kiye."],
        ["time_estimate", "I set a realistic time block for a meaningful task.", "Maine meaningful task ke liye realistic time block rakha."],
        ["reflect_decision", "I reviewed a choice and the information I still need.", "Maine choice aur abhi aur kaunsi information chahiye, review kiya."],
      ]) },
      { id: "growth", en: "Wellbeing & growth", hi: "Wellbeing aur growth", descriptionEn: "Keep reflection, recovery, and asking for support part of progress.", descriptionHi: "Progress ka hissa reflection, recovery aur support maangne ko bhi banayein.", habits: copy([
        ["name_feeling", "I checked in with myself about workload, stress, or energy.", "Maine workload, stress ya energy ko lekar apna haal check kiya."],
        ["ask_support", "I sought advice or support when it would help me move forward.", "Aage badhne ke liye useful ho toh maine advice ya support maanga."],
        ["reset_break", "I took a pause to reset during a demanding day.", "Demanding din mein reset hone ke liye maine pause liya."],
        ["notice_progress", "I recognised one action that moved me closer to a goal.", "Maine ek action notice kiya jo mujhe goal ke kareeb le gaya."],
        ["tomorrow_step", "I chose one manageable next action for tomorrow.", "Maine kal ke liye ek manageable next action chuna."],
      ]) },
    ],
  },
};

export const HABIT_IDS = HABIT_TRACKS.class_9_10.sections.flatMap((section) => section.habits.map((habit) => habit.id));

export function habitTrackForProfile(classGrade: string, role: string): HabitTrack | null {
  if (role !== "student") return null;
  const value = classGrade.toLowerCase().replace(/[–—]/g, "-").trim();
  if (/^(class\s*)?(9|10)$/.test(value)) return "class_9_10";
  if (/^(class\s*)?(11|12)$/.test(value)) return "class_11_12";
  if (value === "after graduate" || value === "graduate") return "after_graduate";
  return null;
}
