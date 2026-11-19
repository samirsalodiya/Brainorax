export type HabitTrack = "class_9_10" | "class_11_12" | "after_graduate" | "job_seeker" | "working_professional" | "business_owner" | "parents";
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
  job_seeker: {
    label: "Job Seeker",
    sections: [
      { id: "health", en: "Energy & wellbeing", hi: "Energy aur wellbeing", descriptionEn: "Support steady energy while you search and prepare.", descriptionHi: "Job search aur preparation ke dauran apni energy ka dhyan rakhein.", habits: copy([
        ["movement", "I took a walk or movement break between application tasks.", "Applications ke beech maine walk ya movement break liya."],
        ["sleep", "I followed a rest routine that supports tomorrow's search.", "Maine aisa rest routine rakha jo kal ki search ko support kare."],
        ["water", "I paused to drink water during my job-search day.", "Job search ke din maine ruk kar paani piya."],
        ["screen_break", "I took a screen break after a long search or interview-prep session.", "Lambi job search ya interview preparation ke baad maine screen break liya."],
        ["balanced_energy", "I made time for a meal or pause that helped my energy.", "Maine meal ya pause ke liye time nikala jisse energy support hui."],
      ]) },
      { id: "learning", en: "Job skills & preparation", hi: "Job skills aur preparation", descriptionEn: "Build job-search skills through small, practical steps.", descriptionHi: "Chhote practical steps se job-search skills par kaam karein.", habits: copy([
        ["reading", "I reviewed one role description or reliable career resource.", "Maine ek role description ya reliable career resource dekha."],
        ["learning", "I practised one skill relevant to a role I am exploring.", "Maine explore kiye ja rahe role se judi ek skill practice ki."],
        ["study_focus", "I completed one focused block for an application or interview task.", "Maine application ya interview task ke liye ek focused block poora kiya."],
        ["ask_question", "I wrote down one question to clarify about a role or employer.", "Maine role ya employer ke baare mein clear karne ke liye ek sawaal note kiya."],
        ["revision", "I reviewed one resume, portfolio, or interview answer.", "Maine resume, portfolio ya interview answer mein se ek cheez review ki."],
      ]) },
      { id: "digital", en: "Digital balance", hi: "Digital balance", descriptionEn: "Use job platforms and social media intentionally, with time for breaks.", descriptionHi: "Job platforms aur social media soch-samajh kar use karein, breaks ke liye bhi time rakhein.", habits: copy([
        ["social_media", "I kept social media within the limit I chose today.", "Maine social media apni chuni hui limit ke andar use kiya."],
        ["gaming_plan", "I kept entertainment within the downtime I planned.", "Maine entertainment ko planned downtime tak rakha."],
        ["phone_free", "I put my phone away during one focused application or learning block.", "Ek focused application ya learning block mein maine phone door rakha."],
        ["stop_scroll", "I paused scrolling when it interrupted a job-search priority.", "Scrolling job-search priority ko interrupt karne lagi toh maine pause kiya."],
        ["entertainment_after_priority", "I made space for rest or entertainment after a planned task.", "Planned task ke baad rest ya entertainment ke liye time nikala."],
      ]) },
      { id: "respect", en: "Communication & network", hi: "Communication aur network", descriptionEn: "Keep communication thoughtful with peers, mentors, and employers.", descriptionHi: "Peers, mentors aur employers ke saath communication soch-samajh kar karein.", habits: copy([
        ["family_listen", "I gave someone supporting my search my attention in a conversation.", "Meri search support karne wale kisi person ko conversation mein dhyan se suna."],
        ["respectful_speak", "I communicated one request or update clearly and respectfully.", "Maine ek request ya update clearly aur respectfully communicate ki."],
        ["help_home", "I contributed to one agreed responsibility at home.", "Maine ghar ki ek agreed responsibility mein yogdaan diya."],
        ["appreciate", "I thanked someone who offered useful help or feedback.", "Useful help ya feedback dene wale ko maine thank you kaha."],
        ["calm_disagreement", "I considered another person's feedback before responding.", "Reply se pehle maine doosre person ke feedback par socha."],
      ]) },
      { id: "decisions", en: "Job-search planning", hi: "Job-search planning", descriptionEn: "Make the search manageable and verify important details.", descriptionHi: "Search ko manageable rakhein aur important details verify karein.", habits: copy([
        ["daily_plan", "I completed one priority from my job-search plan.", "Maine job-search plan ka ek priority task poora kiya."],
        ["priority_first", "I started with one important application or preparation step.", "Maine ek important application ya preparation step se shuru kiya."],
        ["compare_options", "I compared role details before deciding where to apply.", "Apply karne se pehle maine role details compare ki."],
        ["time_estimate", "I set a realistic time block for one job-search task.", "Ek job-search task ke liye maine realistic time block rakha."],
        ["reflect_decision", "I noted what information I still need before a career choice.", "Career choice se pehle abhi kaunsi information chahiye, maine note ki."],
      ]) },
      { id: "growth", en: "Confidence & support", hi: "Confidence aur support", descriptionEn: "Notice effort, recover, and ask for support when useful.", descriptionHi: "Apna effort notice karein, rest lein aur zaroorat par support maangein.", habits: copy([
        ["name_feeling", "I checked in with myself about how the search felt today.", "Maine notice kiya ki aaj job search ke dauran kaisa feel hua."],
        ["ask_support", "I asked a trusted person for perspective when useful.", "Useful laga toh maine trusted person se perspective maanga."],
        ["reset_break", "I took a short reset break when I needed one.", "Zaroorat par maine chhota reset break liya."],
        ["notice_progress", "I recognised one useful step I took, however small.", "Maine apna ek useful step notice kiya, chahe chhota ho."],
        ["tomorrow_step", "I chose one realistic job-search step for tomorrow.", "Maine kal ke liye ek realistic job-search step chuna."],
      ]) },
    ],
  },
  working_professional: {
    label: "Working Professional",
    sections: [
      { id: "health", en: "Energy & recovery", hi: "Energy aur recovery", descriptionEn: "Make room for movement and recovery around work.", descriptionHi: "Work ke saath movement aur recovery ke liye jagah banayein.", habits: copy([
        ["movement", "I made time to walk, stretch, or move during my workday.", "Workday mein maine walk, stretch ya movement ke liye time nikala."],
        ["sleep", "I followed a rest routine that supports my work and personal life.", "Maine aisa rest routine follow kiya jo work aur personal life ko support kare."],
        ["water", "I took a moment to hydrate between work tasks.", "Work tasks ke beech maine paani peene ka waqt nikala."],
        ["screen_break", "I took a screen break during a long work session.", "Lambe work session ke dauran maine screen break liya."],
        ["balanced_energy", "I made room for a meal or pause that supported my energy.", "Maine meal ya pause ke liye jagah banayi jo energy support kare."],
      ]) },
      { id: "learning", en: "Professional learning", hi: "Professional learning", descriptionEn: "Keep skills current through focused, manageable practice.", descriptionHi: "Focused aur manageable practice se skills par kaam jaari rakhein.", habits: copy([
        ["reading", "I read one useful work, industry, or skill resource.", "Maine work, industry ya skill se judi ek useful cheez padhi."],
        ["learning", "I practised one skill that supports my current or future role.", "Maine current ya future role ko support karne wali ek skill practice ki."],
        ["study_focus", "I completed one focused block on a meaningful work priority.", "Maine meaningful work priority par ek focused block poora kiya."],
        ["ask_question", "I clarified one task expectation or work-related question.", "Maine task expectation ya work-related ek sawaal clear kiya."],
        ["revision", "I reviewed one piece of work and identified a useful improvement.", "Maine ek work item review karke useful improvement identify ki."],
      ]) },
      { id: "digital", en: "Digital boundaries", hi: "Digital boundaries", descriptionEn: "Use devices intentionally across work and personal time.", descriptionHi: "Work aur personal time mein devices soch-samajh kar use karein.", habits: copy([
        ["social_media", "I used social media within the limit I set for myself.", "Maine social media apni set ki hui limit mein use kiya."],
        ["gaming_plan", "I kept entertainment within my planned personal time.", "Maine entertainment ko apne planned personal time tak rakha."],
        ["phone_free", "I put my phone away for one focused work or personal activity.", "Ek focused work ya personal activity ke liye phone door rakha."],
        ["stop_scroll", "I paused scrolling when it interrupted work or rest.", "Scrolling work ya rest ko interrupt karne lagi toh maine pause kiya."],
        ["entertainment_after_priority", "I made room for downtime after a planned priority.", "Planned priority ke baad downtime ke liye time nikala."],
      ]) },
      { id: "respect", en: "Work & personal relationships", hi: "Work aur personal relationships", descriptionEn: "Practise clear, respectful communication with colleagues and family.", descriptionHi: "Colleagues aur family ke saath clear, respectful communication karein.", habits: copy([
        ["family_listen", "I listened attentively to a colleague or family member.", "Maine colleague ya family member ko dhyan se suna."],
        ["respectful_speak", "I shared a work or personal viewpoint respectfully.", "Maine work ya personal viewpoint respect se share kiya."],
        ["help_home", "I contributed to one agreed responsibility at home.", "Maine ghar ki ek agreed responsibility mein yogdaan diya."],
        ["appreciate", "I acknowledged someone's contribution or helpful feedback.", "Maine kisi ke contribution ya helpful feedback ko appreciate kiya."],
        ["calm_disagreement", "I considered another perspective before replying to a disagreement.", "Disagreement ka reply dene se pehle maine doosra perspective socha."],
      ]) },
      { id: "decisions", en: "Priorities & decisions", hi: "Priorities aur decisions", descriptionEn: "Choose priorities and make considered next-step plans.", descriptionHi: "Priorities chunein aur soch-samajh kar next-step plan banayein.", habits: copy([
        ["daily_plan", "I completed one priority from my work or personal plan.", "Maine work ya personal plan ka ek priority poora kiya."],
        ["priority_first", "I moved one important responsibility forward.", "Maine ek important responsibility par progress ki."],
        ["compare_options", "I considered options before making a work-related decision.", "Work-related decision se pehle maine options par vichaar kiya."],
        ["time_estimate", "I set a realistic time block for one task.", "Maine ek task ke liye realistic time block rakha."],
        ["reflect_decision", "I reviewed one decision and what I may need to learn next.", "Maine ek decision aur aage kya seekhna hai, review kiya."],
      ]) },
      { id: "growth", en: "Wellbeing & development", hi: "Wellbeing aur development", descriptionEn: "Notice workload, recovery, progress, and support needs.", descriptionHi: "Workload, recovery, progress aur support ki zaroorat notice karein.", habits: copy([
        ["name_feeling", "I checked in with myself about workload or energy.", "Maine apne workload ya energy ka haal notice kiya."],
        ["ask_support", "I asked a trusted person for input when it would help.", "Helpful laga toh maine trusted person se input maanga."],
        ["reset_break", "I took a pause to reset during a demanding day.", "Demanding din mein reset ke liye pause liya."],
        ["notice_progress", "I recognised one contribution or skill I practised today.", "Maine aaj apna ek contribution ya practice ki hui skill notice ki."],
        ["tomorrow_step", "I chose one manageable next step for tomorrow.", "Maine kal ke liye ek manageable agla step chuna."],
      ]) },
    ],
  },
  business_owner: {
    label: "Business Owner",
    sections: [
      { id: "health", en: "Energy & sustainability", hi: "Energy aur sustainability", descriptionEn: "Support your wellbeing while managing business responsibilities.", descriptionHi: "Business responsibilities ke saath apni wellbeing ka bhi dhyan rakhein.", habits: copy([
        ["movement", "I made time to walk, stretch, or move between business tasks.", "Business tasks ke beech walk, stretch ya movement ka time nikala."],
        ["sleep", "I kept a rest routine that supports tomorrow's responsibilities.", "Maine aisa rest routine rakha jo kal ki responsibilities support kare."],
        ["water", "I remembered to hydrate during my workday.", "Workday ke dauran maine paani peena yaad rakha."],
        ["screen_break", "I stepped away from screens during a long work block.", "Lambe work block mein maine screen se break liya."],
        ["balanced_energy", "I made time for a meal or pause that supported my energy.", "Maine meal ya pause ke liye time nikala jo energy support kare."],
      ]) },
      { id: "learning", en: "Business learning", hi: "Business learning", descriptionEn: "Build knowledge through focused, practical learning.", descriptionHi: "Focused practical learning se business knowledge badhayein.", habits: copy([
        ["reading", "I reviewed one reliable resource relevant to my customers or industry.", "Customers ya industry se judi ek reliable resource review ki."],
        ["learning", "I practised one skill useful to my business or team.", "Business ya team ke kaam aane wali ek skill practice ki."],
        ["study_focus", "I completed one focused block on an important business priority.", "Important business priority par ek focused block poora kiya."],
        ["ask_question", "I clarified one customer, operations, or finance question.", "Customer, operations ya finance ka ek sawaal clear kiya."],
        ["revision", "I reviewed one process or customer communication for improvement.", "Improvement ke liye ek process ya customer communication review ki."],
      ]) },
      { id: "digital", en: "Digital boundaries", hi: "Digital boundaries", descriptionEn: "Keep business tools useful while protecting focus and downtime.", descriptionHi: "Business tools useful rakhein aur focus aur downtime ko bhi protect karein.", habits: copy([
        ["social_media", "I used social media intentionally for business or personal time.", "Maine social media business ya personal use ke liye soch-samajh kar use kiya."],
        ["gaming_plan", "I kept entertainment within the time I planned.", "Maine entertainment ko planned time ke andar rakha."],
        ["phone_free", "I put my phone away for one focused planning or family moment.", "Ek focused planning ya family moment mein phone door rakha."],
        ["stop_scroll", "I paused nonessential scrolling during a business priority.", "Business priority ke waqt unnecessary scrolling pause ki."],
        ["entertainment_after_priority", "I made room for downtime after a planned responsibility.", "Planned responsibility ke baad downtime ke liye jagah banayi."],
      ]) },
      { id: "respect", en: "Customers & relationships", hi: "Customers aur relationships", descriptionEn: "Communicate clearly and respectfully with customers, team, and family.", descriptionHi: "Customers, team aur family ke saath clear aur respectful communication karein.", habits: copy([
        ["family_listen", "I listened carefully to a customer, team member, or family member.", "Maine customer, team member ya family member ko dhyan se suna."],
        ["respectful_speak", "I communicated one business decision or request respectfully.", "Maine ek business decision ya request respect se communicate ki."],
        ["help_home", "I shared one agreed responsibility at home.", "Maine ghar ki ek agreed responsibility share ki."],
        ["appreciate", "I recognised someone's contribution to work or home.", "Maine work ya home mein kisi ke contribution ko appreciate kiya."],
        ["calm_disagreement", "I considered another person's concern before deciding how to respond.", "Reply decide karne se pehle maine doosre person ki concern samjhi."],
      ]) },
      { id: "decisions", en: "Operations & decisions", hi: "Operations aur decisions", descriptionEn: "Turn business goals into manageable, informed actions.", descriptionHi: "Business goals ko manageable aur informed actions mein badlein.", habits: copy([
        ["daily_plan", "I completed one priority from my business plan.", "Maine business plan ka ek priority task poora kiya."],
        ["priority_first", "I moved one important customer, team, or operations task forward.", "Maine customer, team ya operations ka ek important task aage badhaya."],
        ["compare_options", "I compared practical options before a business decision.", "Business decision se pehle maine practical options compare kiye."],
        ["time_estimate", "I set a realistic time block for one business task.", "Ek business task ke liye realistic time block rakha."],
        ["reflect_decision", "I reviewed one decision and noted any information still needed.", "Ek decision review karke jo information abhi chahiye woh note ki."],
      ]) },
      { id: "growth", en: "Resilience & reflection", hi: "Resilience aur reflection", descriptionEn: "Notice progress, recovery, and where support could help.", descriptionHi: "Progress aur recovery notice karein, aur dekhein support kahan helpful hoga.", habits: copy([
        ["name_feeling", "I checked in with myself about stress or energy.", "Maine apne stress ya energy ka haal check kiya."],
        ["ask_support", "I sought trusted advice when it could help me assess an option.", "Option assess karne mein helpful ho toh trusted advice maangi."],
        ["reset_break", "I took a short reset break during a demanding day.", "Demanding din mein maine chhota reset break liya."],
        ["notice_progress", "I recognised one useful step I or my team took today.", "Maine aaj apna ya team ka ek useful step notice kiya."],
        ["tomorrow_step", "I chose one manageable business or personal step for tomorrow.", "Kal ke liye ek manageable business ya personal step chuna."],
      ]) },
    ],
  },
  parents: {
    label: "Parents",
    sections: [
      { id: "health", en: "Parent wellbeing", hi: "Parent wellbeing", descriptionEn: "Make room for your own rest and energy while supporting family.", descriptionHi: "Family ko support karte hue apne rest aur energy ke liye bhi waqt rakhein.", habits: copy([
        ["movement", "I made time for a walk, stretch, or movement break.", "Maine walk, stretch ya movement break ke liye waqt nikala."],
        ["sleep", "I followed a rest routine that supports my wellbeing.", "Maine apni wellbeing ko support karne wala rest routine follow kiya."],
        ["water", "I remembered to drink water during my day.", "Maine din mein paani peena yaad rakha."],
        ["screen_break", "I took a pause away from screens when I needed one.", "Zaroorat par maine screen se door pause liya."],
        ["balanced_energy", "I made room for a meal or break that supported my energy.", "Maine meal ya break ke liye waqt rakha jo energy support kare."],
      ]) },
      { id: "learning", en: "Learning & guidance", hi: "Learning aur guidance", descriptionEn: "Use reliable information to support a learner without pressure.", descriptionHi: "Learner ko bina pressure support karne ke liye reliable information use karein.", habits: copy([
        ["reading", "I reviewed one reliable resource about learning or career options.", "Learning ya career options par ek reliable resource dekhi."],
        ["learning", "I learned one way to support my child's independent thinking.", "Maine child ki independent thinking support karne ka ek tareeka seekha."],
        ["study_focus", "I gave focused time to one family or learning priority.", "Ek family ya learning priority ko focused time diya."],
        ["ask_question", "I noted one question to clarify with a teacher or trusted source.", "Teacher ya trusted source se clear karne ke liye ek sawaal note kiya."],
        ["revision", "I reviewed one family plan or piece of guidance before discussing it.", "Discuss karne se pehle ek family plan ya guidance review ki."],
      ]) },
      { id: "digital", en: "Family digital wellbeing", hi: "Family digital wellbeing", descriptionEn: "Model thoughtful screen use and discuss online safety calmly.", descriptionHi: "Screen ka thoughtful use dikhayein aur online safety par shaanti se baat karein.", habits: copy([
        ["social_media", "I used social media within a limit that works for my day.", "Maine social media apne din ke liye sahi limit mein use kiya."],
        ["gaming_plan", "I discussed or followed a balanced plan for entertainment time.", "Maine entertainment time ka balanced plan discuss ya follow kiya."],
        ["phone_free", "I put my phone away for one attentive family conversation.", "Ek attentive family conversation mein maine phone door rakha."],
        ["stop_scroll", "I paused scrolling when it took time from rest or family.", "Scrolling rest ya family ka time lene lagi toh maine pause kiya."],
        ["entertainment_after_priority", "I balanced family responsibilities with some planned downtime.", "Family responsibilities ke saath planned downtime ka balance rakha."],
      ]) },
      { id: "respect", en: "Listening & connection", hi: "Listening aur connection", descriptionEn: "Make space for the learner's voice and respectful family conversations.", descriptionHi: "Learner ki baat aur respectful family conversation ke liye jagah banayein.", habits: copy([
        ["family_listen", "I listened to my child or family member without rushing to advise.", "Bina jaldi advice diye maine child ya family member ko suna."],
        ["respectful_speak", "I shared a concern or boundary calmly and respectfully.", "Maine apni concern ya boundary shaanti aur respect se batayi."],
        ["help_home", "I shared one suitable household responsibility fairly.", "Maine ghar ki ek suitable responsibility fair tareeke se share ki."],
        ["appreciate", "I appreciated a family member's effort or point of view.", "Maine family member ke effort ya point of view ko appreciate kiya."],
        ["calm_disagreement", "I tried to understand the other person's concern before replying.", "Reply se pehle maine doosre person ki concern samajhne ki koshish ki."],
      ]) },
      { id: "decisions", en: "Family planning & choices", hi: "Family planning aur choices", descriptionEn: "Help the family compare options and agree on practical next steps.", descriptionHi: "Options compare karke practical next steps par family ke saath agree karein.", habits: copy([
        ["daily_plan", "I completed one priority from my family or personal plan.", "Maine family ya personal plan ka ek priority poora kiya."],
        ["priority_first", "I moved one useful family or learner-support step forward.", "Maine family ya learner-support ka ek useful step aage badhaya."],
        ["compare_options", "I considered more than one option before a family decision.", "Family decision se pehle maine ek se zyada options soche."],
        ["time_estimate", "I set a realistic time for one home or family task.", "Ghar ya family task ke liye realistic time rakha."],
        ["reflect_decision", "I reflected on one choice and what we may need to verify.", "Ek choice par socha aur kya verify karna hai woh note kiya."],
      ]) },
      { id: "growth", en: "Reflection & support", hi: "Reflection aur support", descriptionEn: "Notice your own needs and seek support when helpful.", descriptionHi: "Apni zaroorat notice karein aur helpful ho toh support maangein.", habits: copy([
        ["name_feeling", "I checked in with myself about how I was feeling today.", "Maine apna aaj ka mood aur feelings notice ki."],
        ["ask_support", "I reached out to someone I trust when I needed support.", "Support ki zaroorat par maine trusted person se baat ki."],
        ["reset_break", "I took a pause to reset during a busy family day.", "Busy family day mein reset ke liye pause liya."],
        ["notice_progress", "I noticed one supportive moment or small step from today.", "Aaj ka ek supportive moment ya chhota step notice kiya."],
        ["tomorrow_step", "I chose one manageable family or personal step for tomorrow.", "Kal ke liye ek manageable family ya personal step chuna."],
      ]) },
    ],
  },
};

export const HABIT_IDS = HABIT_TRACKS.class_9_10.sections.flatMap((section) => section.habits.map((habit) => habit.id));

export function habitTrackForProfile(classGrade: string, role: string): HabitTrack | null {
  // Teachers and institution principals use the adult work-and-wellbeing track.
  if (role === "teacher" || role === "school") return "working_professional";
  if (role !== "student") return null;
  const value = classGrade.toLowerCase().replace(/[–—]/g, "-").trim();
  if (/^(class\s*)?(9|10)(?:\s*-\s*10)?(?:\b.*)?$/.test(value)) return "class_9_10";
  if (/^(class\s*)?(11|12)(?:\s*-\s*12)?(?:\b.*)?$/.test(value)) return "class_11_12";
  if (value === "after graduate" || value === "graduate") return "after_graduate";
  if (value.includes("job seeker")) return "job_seeker";
  if (value.includes("working professional")) return "working_professional";
  if (value.includes("business owner")) return "business_owner";
  if (value === "parent" || value === "parents") return "parents";
  return null;
}
