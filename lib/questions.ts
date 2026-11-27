import type { Question, QuestionCategory, QuestionOption, Track } from "./types";
import { SCORING_MATRIX } from "./scoring_matrix";
import { GRADUATE_QUESTIONS } from "./graduate-question-bank";
import { JOB_SEEKER_QUESTIONS } from "./jobseeker-question-bank";
import { WORKING_PROFESSIONAL_QUESTIONS } from "./working-professional-question-bank";
import { BUSINESS_OWNER_QUESTIONS } from "./business-owner-question-bank";
import { PARENTS_QUESTIONS } from "./parents-question-bank";
import { JUNIOR_ENGLISH } from "./junior-question-english";
import { JUNIOR_QUESTION_LOCALES } from "./junior-question-locales";

function opt(
  id: string,
  text: string,
  textHi: string,
  scores: Record<string, number>,
  textHinglish?: string
): QuestionOption {
  return { id, text, textHi, textHinglish: textHinglish || text, scores };
}

function simplifySeniorHinglish(text: string): string {
  const replacements: Array<[RegExp, string]> = [
    [/difficult chapter ka concept samajh nahi aata/gi, "chapter ki koi baat samajh nahi aati"],
    [/results expected nahi aate/gi, "nateeje soch ke mutabik nahi aate"],
    [/monthly budget/gi, "har mahine ke kharch ka hisaab"],
    [/dobara check karunga/gi, "dobara dekhunga"],
    [/check karunga/gi, "dekhunga"],
    [/check karungi/gi, "dekhungi"],
    [/try karke/gi, "aazma kar"],
    [/compare karke/gi, "tulna karke"],
    [/chhote parts/gi, "chhote hisson"],
    [/needs aur wants/gi, "zarooratein aur ichchhayein"],
    [/monthly/gi, "har mahine ka"],
    [/formula/gi, "sootr"],
    [/friend/gi, "dost"],
    [/list banaunga/gi, "suchi banaunga"],
    [/list banaungi/gi, "suchi banaungi"],
    [/list/gi, "suchi"],
    [/review karwaunga/gi, "dobara dekhne ko kahunga"],
    [/practical example/gi, "rozmarra ki misaal"],
    [/real-life example/gi, "asli zindagi ki misaal"],
    [/step-by-step explanation/gi, "ek-ek karke samjhana"],
    [/specific doubt/gi, "khaas sawaal"],
    [/original sources/gi, "jaankari ke asli zariye"],
    [/reliable sources/gi, "bharosemand jagahen"],
    [/difficult/gi, "mushkil"],
    [/concept/gi, "baat"],
    [/project/gi, "kaam"],
    [/results/gi, "nateeje"],
    [/data/gi, "jaankari"],
    [/possible reasons/gi, "mumkin wajahen"],
    [/teammate/gi, "team ke dost"],
    [/approach/gi, "tareeka"],
    [/review/gi, "dobara dekhna"],
    [/method/gi, "tareeka"],
    [/evidence/gi, "saboot"],
    [/logic/gi, "tark"],
    [/resources/gi, "saadhan"],
    [/small test/gi, "chhota aazmaav"],
    [/experienced person/gi, "anubhavi vyakti"],
    [/advice/gi, "salah"],
    [/assignment/gi, "group ka kaam"],
    [/benefits/gi, "fayde"],
    [/similar/gi, "milte-julte"],
    [/available evidence/gi, "maujood saboot"],
    [/tasks/gi, "kaam"],
    [/deadlines/gi, "aakhri tareekhein"],
    [/team/gi, "samooh"],
    [/steps/gi, "kadam"],
    [/step/gi, "kadam"],
    [/check/gi, "dekhna"],
    [/identify/gi, "pata karna"],
    [/organize/gi, "sahi tarah rakhna"],
    [/current/gi, "abhi ke"],
    [/connect/gi, "jodna"],
    [/experiences/gi, "anubhav"],
    [/regular/gi, "niyamit"],
    [/lecture/gi, "kaksha"],
    [/trusted resource/gi, "bharosemand jaankari"],
    [/alternate/gi, "doosra"],
    [/online/gi, "internet par"],
    [/sources/gi, "zariye"],
    [/source/gi, "zariya"],
    [/verify/gi, "jaanch"],
    [/assumptions/gi, "maan kar chali baatein"],
    [/reliable/gi, "bharosemand"],
    [/conclusion/gi, "nateeja"],
    [/budget/gi, "mahine ke kharch ka hisaab"],
    [/income/gi, "aamdani"],
    [/fixed expenses/gi, "pakke kharche"],
    [/needs and wants/gi, "zarooratein aur ichchhayein"],
    [/pattern/gi, "tareeka"],
    [/unexpected costs/gi, "achanak hone wale kharche"],
    [/claim/gi, "daava"],
    [/opinions/gi, "raay"],
    [/judge/gi, "parakh"],
    [/critical task/gi, "sabse zaroori kaam"],
    [/availability/gi, "kaun kab khaali hai"],
    [/estimate/gi, "andaaza"],
    [/long-term impact/gi, "aage chal kar asar"],
    [/risk and uncertainty/gi, "khatra aur anishchit baat"],
    [/priorities/gi, "zaroori baatein"],
    [/unfamiliar topic/gi, "naya vishay"],
    [/presentation/gi, "sabke saamne batane ki taiyaari"],
    [/subtopics/gi, "chhote vishay"],
    [/reliable sources/gi, "bharosemand jagah se"],
    [/key facts/gi, "zaroori jaankari"],
    [/structure/gi, "tarteeb"],
    [/knowledgeable person/gi, "jaankaar vyakti"],
    [/introductory material/gi, "shuruaati jaankari"],
    [/experiment/gi, "prayog"],
    [/syllabus/gi, "padhai ke vishayon ki list"],
    [/current subjects/gi, "abhi ke padhai ke vishay"],
    [/spaced revision/gi, "thode-thode samay baad dohraai"],
    [/practice questions/gi, "abhyas ke sawaal"],
    [/flashcards/gi, "yaad karne ke chhote cards"],
    [/visual notes/gi, "tasveer ya chart wale notes"],
    [/clarification/gi, "saaf jawaab"],
    [/proceed/gi, "aage badhenge"],
    [/doubt/gi, "sawaal"],
    [/alternate method/gi, "doosra tareeka"],
    [/small/gi, "chhota"],
  ];

  return replacements.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
}

// ============================================================================
// APPROVED SENIOR QUESTION BANK (CLASS 11-12) — 100 QUESTIONS (Q1 - Q100)
// Source: Aptora AI Senior Question Bank Draft for Review
// Category Map:
// Q1-10:   Analytical Thinking & Problem Solving
// Q11-20:  Learning Style & Curiosity
// Q21-30:  Decision Making & Responsibility
// Q31-40:  Communication & Collaboration
// Q41-50:  Persistence & Adaptability
// Q51-60:  Interests & Career Exploration
// Q61-70:  Values & Motivation
// Q71-80:  Self-Awareness & Strengths
// Q81-90:  Planning & Future Readiness
// Q91-100: Digital Responsibility & Information Judgment
// NOTE: Option scoring dimensions remain unmapped ({}) pending official dimension mapping.
// ============================================================================

function sq(
  id: string,
  categoryGroup: string,
  category: QuestionCategory,
  questionText: string,
  a: string,
  b: string,
  c: string,
  d: string
): Question {
  const scores = SCORING_MATRIX[id] || { a: {}, b: {}, c: {}, d: {} };
  return {
    id,
    track: "senior",
    questionText,
    questionTextHi: questionText,
    questionTextHinglish: simplifySeniorHinglish(questionText),
    category,
    categoryGroup,
    options: [
      opt("a", a, a, scores.a || {}, simplifySeniorHinglish(a)),
      opt("b", b, b, scores.b || {}, simplifySeniorHinglish(b)),
      opt("c", c, c, scores.c || {}, simplifySeniorHinglish(c)),
      opt("d", d, d, scores.d || {}, simplifySeniorHinglish(d)),
    ],
  };
}

export const QUESTIONS: Question[] = [
  sq(
    "sq01",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Jab kisi difficult chapter ka concept samajh nahi aata, aap sabse pehle kya karte hain?",
    "Concept ko chhote parts mein todkar samajhta hoon",
    "Ek practical example dhoondhta hoon",
    "Teacher ya friend se specific doubt poochhta hoon",
    "Alag explanation padhkar compare karta hoon"
  ),
  sq(
    "sq02",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Kisi project ke results expected nahi aate. Aapka pehla step kya hoga?",
    "Data aur steps dobara check karunga",
    "Possible reasons ki list banaunga",
    "Kisi teammate se apna approach review karwaunga",
    "Naya method try karke compare karunga"
  ),
  sq(
    "sq03",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Aapke paas ek hi problem solve karne ke teen tareeke hain. Kaise choose karenge?",
    "Evidence aur logic compare karke",
    "Time aur resources dekhkar",
    "Har option ka small test karke",
    "Experienced person ki advice lekar"
  ),
  sq(
    "sq04",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Ek group assignment mein information aapas mein match nahi kar rahi. Aap kya karenge?",
    "Original sources verify karunga",
    "Differences ko table mein arrange karunga",
    "Group se assumptions discuss karunga",
    "Reliable source milne tak conclusion hold karunga"
  ),
  sq(
    "sq05",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Aapko ek monthly budget banana hai. Sabse useful starting point kya hoga?",
    "Income aur fixed expenses note karna",
    "Needs aur wants ko alag karna",
    "Pichhle kharchon ka pattern dekhna",
    "Possible unexpected costs include karna"
  ),
  sq(
    "sq06",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Kisi online claim par log alag-alag opinions de rahe hain. Aap kaise judge karenge?",
    "Original source aur evidence check karunga",
    "Multiple reliable sources compare karunga",
    "Claim ke logic aur assumptions dekhunga",
    "Jab tak clarity na ho, conclusion share nahi karunga"
  ),
  sq(
    "sq07",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Ek science ya commerce problem mein answer galat aa raha hai. Aap kya karenge?",
    "Calculation ke steps trace karunga",
    "Formula ya method dobara samajhunga",
    "Similar solved example se compare karunga",
    "Ek alternate method se solve karunga"
  ),
  sq(
    "sq08",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Aapko school event ke liye limited time mein kaam plan karna hai. Kaise shuru karenge?",
    "Tasks aur deadlines list karunga",
    "Sabse critical task pehle identify karunga",
    "Team ki availability check karunga",
    "Plan banakar time estimate test karunga"
  ),
  sq(
    "sq09",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Kisi decision ke do options ke benefits similar hain. Aap kya dekhna chahenge?",
    "Long-term impact",
    "Risk aur uncertainty",
    "Available evidence",
    "Meri priorities ke saath fit"
  ),
  sq(
    "sq10",
    "Analytical Thinking & Problem Solving",
    "aptitude_logical",
    "Aapko ek unfamiliar topic par presentation banani hai. Aap information kaise organize karenge?",
    "Main question aur subtopics define karunga",
    "Reliable sources se key facts collect karunga",
    "Ideas ke beech connections map karunga",
    "Audience ke questions se structure decide karunga"
  ),
  sq(
    "sq11",
    "Learning Style & Curiosity",
    "mindset",
    "Naya skill seekhte waqt aapko kis tarah ki shuruaat sabse helpful lagti hai?",
    "Step-by-step explanation",
    "Khud karke dekhna",
    "Real-life example dekhna",
    "Kisi knowledgeable person se discuss karna"
  ),
  sq(
    "sq12",
    "Learning Style & Curiosity",
    "mindset",
    "Aap kisi topic mein interest feel karte hain lekin syllabus mein nahi hai. Kya karenge?",
    "Introductory material padhunga",
    "Chhota experiment ya project karunga",
    "Us field ke logon ke experiences dekhunga",
    "Topic ko apne current subjects se connect karunga"
  ),
  sq(
    "sq13",
    "Learning Style & Curiosity",
    "mindset",
    "Aapko yaad ki hui information jaldi bhool jaati hai. Aap kya try karenge?",
    "Regular spaced revision",
    "Practice questions solve karna",
    "Concept ko apni language mein explain karna",
    "Flashcards ya visual notes banana"
  ),
  sq(
    "sq14",
    "Learning Style & Curiosity",
    "mindset",
    "Kisi lecture ka ek part confusing hai. Aap kaise proceed karenge?",
    "Usi waqt note karke clarification loonga",
    "Lecture ke baad trusted resource dekhoonga",
    "Related example solve karunga",
    "Topic ko peer ke saath discuss karunga"
  ),
  sq(
    "sq15",
    "Learning Style & Curiosity",
    "mindset",
    "Aapko ek long-term assignment diya gaya hai. Kaunsa learning approach choose karenge?",
    "Weekly milestones set karunga",
    "Pehle prototype ya rough draft banaunga",
    "Research se scope clear karunga",
    "Feedback lekar direction refine karunga"
  ),
  sq(
    "sq16",
    "Learning Style & Curiosity",
    "mindset",
    "Aapko do naye subjects explore karne ka chance milta hai. Kaise decide karenge?",
    "Dono ke introductory topics try karunga",
    "Apne interests se relation dekhunga",
    "Aage ke courses aur applications check karunga",
    "Teachers ya students se unka experience poochhunga"
  ),
  sq(
    "sq17",
    "Learning Style & Curiosity",
    "mindset",
    "Jab koi concept real life se connect hota hai, aap kya karte hain?",
    "Uske aur examples dhoondhta hoon",
    "Us concept ka practical use try karta hoon",
    "Underlying principle samajhne ki koshish karta hoon",
    "Kisi aur ko example dekar explain karta hoon"
  ),
  sq(
    "sq18",
    "Learning Style & Curiosity",
    "mindset",
    "Aapki study routine kaam nahi kar rahi. Aap kya badlenge?",
    "Study blocks aur breaks adjust karunga",
    "Distractions identify karke reduce karunga",
    "Different study technique test karunga",
    "Progress track karke routine revise karunga"
  ),
  sq(
    "sq19",
    "Learning Style & Curiosity",
    "mindset",
    "Aap kisi expert ki baat sunte hain jo aapki understanding se alag hai. Aap kya karenge?",
    "Unka reasoning aur evidence samajhunga",
    "Apne sources verify karunga",
    "Clarifying questions poochhunga",
    "Evidence ke basis par apni view update karunga"
  ),
  sq(
    "sq20",
    "Learning Style & Curiosity",
    "mindset",
    "Aapko ek difficult skill mein progress slow lagti hai. Kya helpful hoga?",
    "Skill ko smaller steps mein divide karna",
    "Regular short practice karna",
    "Specific feedback lena",
    "Progress ko pehle ke attempts se compare karna"
  ),
  sq(
    "sq21",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aapko important submission aur family commitment ek hi din manage karne hain. Kya karenge?",
    "Dono ki timing aur urgency clear karunga",
    "Jaldi se realistic schedule banaunga",
    "Family se expectations discuss karunga",
    "Zaroorat par support ya extension maangunga"
  ),
  sq(
    "sq22",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Friends kisi decision ke liye pressure kar rahe hain lekin aap unsure hain. Aap kya karenge?",
    "Apni concerns clearly bataunga",
    "Decision lene se pehle facts check karunga",
    "Trusted person se advice loonga",
    "Pressure ke bajaye apni values ke hisaab se choose karunga"
  ),
  sq(
    "sq23",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aap group project mein apna promised task time par complete nahi kar pa rahe. Kya karenge?",
    "Team ko jaldi inform karunga",
    "Remaining work ka realistic plan doonga",
    "Help ya task adjustment request karunga",
    "Quality compromise kiye bina priority set karunga"
  ),
  sq(
    "sq24",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aapko pata chalta hai ki aapne report mein galat information likh di. Kya karenge?",
    "Error verify karke correct karunga",
    "Jin logon par effect pada unhe bataunga",
    "Correction ka source mention karunga",
    "Future mein verification step add karunga"
  ),
  sq(
    "sq25",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aapko limited money se course ya equipment choose karna hai. Kaise decide karenge?",
    "Long-term usefulness compare karunga",
    "Free ya low-cost alternatives check karunga",
    "Apni current learning need dekhoonga",
    "Budget aur future expenses calculate karunga"
  ),
  sq(
    "sq26",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Kisi opportunity ka benefit achha hai lekin conditions unclear hain. Kya karenge?",
    "Terms detail mein padhunga",
    "Questions poochhkar clarity loonga",
    "Risks aur commitments compare karunga",
    "Decision se pehle trusted advice loonga"
  ),
  sq(
    "sq27",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aapka plan fail hone se doosre log bhi affect hue. Aapka response kya hoga?",
    "Responsibility accept karunga",
    "Impact kam karne ke steps loonga",
    "Team ke saath lessons review karunga",
    "Updated plan aur timeline share karunga"
  ),
  sq(
    "sq28",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aapko ek task karne ke liye aisa shortcut milta hai jo rules ke against ho sakta hai. Kya karenge?",
    "Rules aur consequences verify karunga",
    "Safe aur acceptable alternative dhoondhunga",
    "Concern responsible person ko bataunga",
    "Deadline ke liye honest adjustment maangunga"
  ),
  sq(
    "sq29",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Do achhe options mein se ek chunna hai aur dono sab kuch satisfy nahi karte. Kya karenge?",
    "Must-have priorities rank karunga",
    "Trade-offs clearly likhunga",
    "Long-term goals se compare karunga",
    "Decision ki uncertainty accept karke choose karunga"
  ),
  sq(
    "sq30",
    "Decision Making & Responsibility",
    "aptitude_numerical",
    "Aapko kisi important decision ke baad doubt hota hai. Kya karenge?",
    "Decision ke reasons review karunga",
    "Nayi information aaye to revise karunga",
    "Outcome se seekhne ke points note karunga",
    "Trusted feedback loonga, phir overthinking rokunga"
  ),
  sq(
    "sq31",
    "Communication & Collaboration",
    "personality",
    "Group discussion mein do members ek doosre ki baat nahi sun rahe. Aap kya karenge?",
    "Dono ki baat alag-alag summarize karunga",
    "Shared goal ya common point dhoondhunga",
    "Discussion ke clear rules suggest karunga",
    "Neutral questions se issue clarify karunga"
  ),
  sq(
    "sq32",
    "Communication & Collaboration",
    "personality",
    "Aapko apna idea aise person ko samjhana hai jo topic nahi jaanta. Kaise samjhayenge?",
    "Simple language aur example use karunga",
    "Visual ya diagram banaunga",
    "Unki understanding check karunga",
    "Main point pehle aur details baad mein doonga"
  ),
  sq(
    "sq33",
    "Communication & Collaboration",
    "personality",
    "Team member apna task baar-baar late karta hai. Aap kya karenge?",
    "Private mein reason samajhne ki koshish karunga",
    "Task aur deadline clear karunga",
    "Support ya workload adjustment discuss karunga",
    "Team ko impact batakar practical solution propose karunga"
  ),
  sq(
    "sq34",
    "Communication & Collaboration",
    "personality",
    "Aapko feedback milta hai ki aapki presentation unclear thi. Aap kya karenge?",
    "Specific example poochhunga",
    "Structure aur key message improve karunga",
    "Practice karke kisi se review loonga",
    "Visuals aur language audience ke hisaab se badlunga"
  ),
  sq(
    "sq35",
    "Communication & Collaboration",
    "personality",
    "Team mein aapki opinion majority se different hai. Kya karenge?",
    "Apne reasons evidence ke saath rakhunga",
    "Doosron ke concerns samajhunga",
    "Small test ya comparison suggest karunga",
    "Final decision support karunga agar fair process follow hua"
  ),
  sq(
    "sq36",
    "Communication & Collaboration",
    "personality",
    "Aap kisi classmate ko topic samjha rahe hain aur woh samajh nahi pa raha. Kya karenge?",
    "Different example use karunga",
    "Unse poochhunga kis part mein difficulty hai",
    "Steps ko aur simple banaunga",
    "Unhe khud explain karne ka chance doonga"
  ),
  sq(
    "sq37",
    "Communication & Collaboration",
    "personality",
    "Team project mein credit distribution unfair lag raha hai. Kya karenge?",
    "Contributions ka factual record share karunga",
    "Team se calmly baat karunga",
    "Roles aur ownership pehle clear karne ka suggestion doonga",
    "Zaroorat par teacher se neutral guidance loonga"
  ),
  sq(
    "sq38",
    "Communication & Collaboration",
    "personality",
    "Aapko kisi senior ya teacher se help maangni hai. Kaise approach karenge?",
    "Question aur context pehle prepare karunga",
    "Apni koshish aur specific gap bataunga",
    "Unki availability ka respect karunga",
    "Jo advice mile use follow-up mein summarize karunga"
  ),
  sq(
    "sq39",
    "Communication & Collaboration",
    "personality",
    "Ek group member bilkul quiet hai. Aap kya karenge?",
    "Usse comfortable tareeke se opinion poochhunga",
    "Written ideas share karne ka option doonga",
    "Uski interest ke hisaab se role suggest karunga",
    "Bina pressure ke participation ka space doonga"
  ),
  sq(
    "sq40",
    "Communication & Collaboration",
    "personality",
    "Discussion heated ho rahi hai. Aap kya karenge?",
    "Tone calm rakhunga",
    "Facts aur assumptions alag karunga",
    "Short break suggest karunga",
    "Issue ko shared goal ke around wapas launga"
  ),
  sq(
    "sq41",
    "Persistence & Adaptability",
    "mindset",
    "Exam ya project mein pehla attempt unsuccessful raha. Aap kya karenge?",
    "Mistakes analyze karunga",
    "Naya strategy try karunga",
    "Practice schedule banaunga",
    "Feedback lekar next attempt target karunga"
  ),
  sq(
    "sq42",
    "Persistence & Adaptability",
    "mindset",
    "Aapka carefully made plan achanak change ho gaya. Kya karenge?",
    "New constraints samajhunga",
    "Priority tasks dobara set karunga",
    "Alternative route dhoondhunga",
    "Affected logon ko update karunga"
  ),
  sq(
    "sq43",
    "Persistence & Adaptability",
    "mindset",
    "Aap kisi skill mein doosron se slow progress kar rahe hain. Kya karenge?",
    "Apni progress track karunga",
    "Practice method review karunga",
    "Specific feedback loonga",
    "Realistic milestone set karunga"
  ),
  sq(
    "sq44",
    "Persistence & Adaptability",
    "mindset",
    "Aapko ek repetitive task karna hai jiska result late milega. Kaise continue karenge?",
    "Small milestones banaunga",
    "Routine aur reminders set karunga",
    "Progress ka evidence record karunga",
    "Task ko larger purpose se connect karunga"
  ),
  sq(
    "sq45",
    "Persistence & Adaptability",
    "mindset",
    "Kisi project ke beech mein resources kam ho gaye. Kya karenge?",
    "Essential requirements identify karunga",
    "Low-cost alternatives dhoondhunga",
    "Scope ko realistic banaunga",
    "Team ya mentor se resources ke options discuss karunga"
  ),
  sq(
    "sq46",
    "Persistence & Adaptability",
    "mindset",
    "Aapko public mein mistake ho jaati hai. Aapka response kya hoga?",
    "Mistake acknowledge karke correct karunga",
    "Usse seekhne ka point identify karunga",
    "Next time ke liye preparation improve karunga",
    "Ek mistake ko apni overall ability ka verdict nahi maanunga"
  ),
  sq(
    "sq47",
    "Persistence & Adaptability",
    "mindset",
    "Naya environment aapko initially uncomfortable lagta hai. Kya karenge?",
    "Observe karke norms samajhunga",
    "Ek-do logon se conversation start karunga",
    "Chhote achievable goals set karunga",
    "Help ya orientation maangunga"
  ),
  sq(
    "sq48",
    "Persistence & Adaptability",
    "mindset",
    "Aapko ek task ke liye repeated rejection mil raha hai. Kya karenge?",
    "Feedback patterns identify karunga",
    "Approach refine karke phir try karunga",
    "Alternative opportunities explore karunga",
    "Check karunga ki goal ab bhi meri priorities se match karta hai"
  ),
  sq(
    "sq49",
    "Persistence & Adaptability",
    "mindset",
    "Aapka motivation kam ho gaya hai. Kya karenge?",
    "Goal ka reason dobara review karunga",
    "Task ko chhote steps mein todunga",
    "Rest aur routine balance karunga",
    "Progress ya accountability partner use karunga"
  ),
  sq(
    "sq50",
    "Persistence & Adaptability",
    "mindset",
    "Unexpected result se aapki assumption galat sabit hoti hai. Kya karenge?",
    "Apni assumption update karunga",
    "Naya evidence collect karunga",
    "Method ki limitations samajhunga",
    "Next attempt ko improved hypothesis ke saath design karunga"
  ),
  sq(
    "sq51",
    "Interests & Career Exploration",
    "interest",
    "Aapko apne career interest ka abhi clear idea nahi hai. Aap kaise explore karenge?",
    "Different fields ke introductory projects try karunga",
    "Professionals ke day-to-day work ke baare mein jaanunga",
    "Subjects aur courses ke options compare karunga",
    "Apni activities aur interests ka record banaunga"
  ),
  sq(
    "sq52",
    "Interests & Career Exploration",
    "interest",
    "Aapko ek career attractive lagta hai, lekin uski daily reality nahi pata. Kya karenge?",
    "Job shadowing ya interview ka chance dhoondhunga",
    "Reliable career information research karunga",
    "Us field ki beginner activity try karunga",
    "Required study aur skills map karunga"
  ),
  sq(
    "sq53",
    "Interests & Career Exploration",
    "interest",
    "Aapke interests aur family ki career preference alag hain. Kya karenge?",
    "Apne reasons aur strengths explain karunga",
    "Family ki concerns samajhunga",
    "Courses, costs aur career paths ka evidence collect karunga",
    "Counsellor ya trusted mentor ke saath options discuss karunga"
  ),
  sq(
    "sq54",
    "Interests & Career Exploration",
    "interest",
    "Aapko creative aur analytical dono tarah ke tasks pasand hain. Kya karenge?",
    "Dono ko combine karne wale fields explore karunga",
    "Dono type ke projects try karunga",
    "Dekhunga kis type ka work mujhe zyada energize karta hai",
    "Course requirements aur future pathways compare karunga"
  ),
  sq(
    "sq55",
    "Interests & Career Exploration",
    "interest",
    "Kisi career ke baare mein social media par bahut high salary claims hain. Aap kya karenge?",
    "Reliable salary data aur range check karunga",
    "Entry-level aur experienced roles compare karunga",
    "Required skills aur competition samajhunga",
    "Ek source par depend nahi karunga"
  ),
  sq(
    "sq56",
    "Interests & Career Exploration",
    "interest",
    "Aapko internship ya volunteering ka chance milta hai. Kaise choose karenge?",
    "Learning opportunities compare karunga",
    "Role aur responsibilities clear karunga",
    "Safety, timing aur travel practicalities check karunga",
    "Apne longer-term interests se relevance dekhunga"
  ),
  sq(
    "sq57",
    "Interests & Career Exploration",
    "interest",
    "Aapko do courses pasand hain, par ek hi choose kar sakte hain. Kya karenge?",
    "Course content aur teaching style compare karunga",
    "Future pathways aur flexibility check karunga",
    "Cost, location aur duration compare karunga",
    "Short trial ya sample lesson explore karunga"
  ),
  sq(
    "sq58",
    "Interests & Career Exploration",
    "interest",
    "Kisi field mein success ke liye required skills unclear hain. Kya karenge?",
    "Job descriptions aur course requirements compare karunga",
    "Field ke logon se poochhunga",
    "Beginner project se current skill gaps identify karunga",
    "Skills ko priority order mein plan karunga"
  ),
  sq(
    "sq59",
    "Interests & Career Exploration",
    "interest",
    "Aapko ek career mein interest hai lekin us field ke baare mein stereotypes sunte hain. Kya karenge?",
    "Actual work aur evidence research karunga",
    "Different people ke experiences sununga",
    "Apni strengths aur constraints evaluate karunga",
    "Ek chhota exposure experience dhoondhunga"
  ),
  sq(
    "sq60",
    "Interests & Career Exploration",
    "interest",
    "Career options shortlist karte waqt sabse useful evidence kya hoga?",
    "Mere interests aur activities ka experience",
    "Required education aur skills",
    "Work environment aur daily tasks",
    "Realistic opportunities, costs aur constraints"
  ),
  sq(
    "sq61",
    "Values & Motivation",
    "personality",
    "Aapke liye successful project ka sabse important outcome kya ho sakta hai?",
    "Useful problem solve hona",
    "Naya skill ya knowledge develop hona",
    "Team ne milkar achha result dena",
    "High-quality result aur recognition milna"
  ),
  sq(
    "sq62",
    "Values & Motivation",
    "personality",
    "Aapko do opportunities milti hain: ek secure aur ek uncertain lekin interesting. Kya karenge?",
    "Risk aur benefits compare karunga",
    "Small trial se uncertainty reduce karunga",
    "Apni financial aur personal situation dekhunga",
    "Long-term learning value compare karunga"
  ),
  sq(
    "sq63",
    "Values & Motivation",
    "personality",
    "Aap kisi kaam ko tab meaningful maante hain jab...",
    "Woh kisi real need ko address kare",
    "Mujhe kuch naya seekhne ko mile",
    "Main apni strengths use kar sakun",
    "Uska result measurable aur useful ho"
  ),
  sq(
    "sq64",
    "Values & Motivation",
    "personality",
    "Team ka result achha hai lekin process unfair tha. Aap kya karenge?",
    "Process concern respectfully raise karunga",
    "Affected people ki perspective samajhunga",
    "Fairer process suggest karunga",
    "Future work ke liye clear standards propose karunga"
  ),
  sq(
    "sq65",
    "Values & Motivation",
    "personality",
    "Aapko ek task choose karna hai: easy aur familiar ya challenging aur new. Kya karenge?",
    "Current goals ke hisaab se choose karunga",
    "Challenge ka risk aur learning compare karunga",
    "Pehle small trial karunga",
    "Available support aur time dekhunga"
  ),
  sq(
    "sq66",
    "Values & Motivation",
    "personality",
    "Aapke liye work-life balance ka matlab kya hoga?",
    "Responsibilities aur rest ka realistic balance",
    "Personal relationships aur health ke liye time",
    "Flexible routine aur priorities",
    "Meaningful work ke saath sustainable pace"
  ),
  sq(
    "sq67",
    "Values & Motivation",
    "personality",
    "Aap kisi cause ko support karna chahte hain. Kaise decide karenge?",
    "Cause ki actual needs research karunga",
    "Apne skills se useful contribution dhoondhunga",
    "Trusted organization verify karunga",
    "Time aur resources ke hisaab se commitment choose karunga"
  ),
  sq(
    "sq68",
    "Values & Motivation",
    "personality",
    "Aapko achievement ka credit milta hai jab team ne bhi contribute kiya tha. Kya karenge?",
    "Team contributions acknowledge karunga",
    "Apna specific role honestly explain karunga",
    "Team ko appreciation share karunga",
    "Future mein roles aur credit clear rakhunga"
  ),
  sq(
    "sq69",
    "Values & Motivation",
    "personality",
    "Aapke liye learning aur earning ke beech trade-off aaye to kya dekhna chahenge?",
    "Immediate financial need",
    "Long-term skill growth",
    "Opportunity ki quality aur credibility",
    "Alternative paths jo dono ko balance kar sakein"
  ),
  sq(
    "sq70",
    "Values & Motivation",
    "personality",
    "Aap apne liye meaningful goal kaise identify karenge?",
    "Apni values aur interests reflect karunga",
    "Goal ka practical impact imagine karunga",
    "Trusted logon se perspective loonga",
    "Small experiment se interest test karunga"
  ),
  sq(
    "sq71",
    "Self-Awareness & Strengths",
    "personality",
    "Aap apni strongest skills kaise identify karenge?",
    "Repeated activities jahan main engaged rehta hoon",
    "Feedback aur results ke patterns",
    "Different tasks try karke compare karna",
    "Apne difficult aur easy tasks ka reflection"
  ),
  sq(
    "sq72",
    "Self-Awareness & Strengths",
    "personality",
    "Koi task aapko energy deta hai, lekin result average hai. Aap kya samjhenge?",
    "Practice se skill improve ho sakti hai",
    "Interest aur current ability alag cheezein hain",
    "Feedback se next step clear ho sakta hai",
    "Task ka different role bhi explore kar sakta hoon"
  ),
  sq(
    "sq73",
    "Self-Awareness & Strengths",
    "personality",
    "Aapko feedback milta hai jo aapki self-image se match nahi karta. Kya karenge?",
    "Specific examples poochhunga",
    "Different sources ka feedback compare karunga",
    "Time ke saath apna behavior observe karunga",
    "Useful point ko test karke dekhunga"
  ),
  sq(
    "sq74",
    "Self-Awareness & Strengths",
    "personality",
    "Aapko pata chalta hai ki aap pressure mein jaldi decisions lete hain. Kya karenge?",
    "Pause aur checklist use karunga",
    "High-pressure situations ka pattern note karunga",
    "Trusted person se review karwaunga",
    "Decision ke baad outcomes reflect karunga"
  ),
  sq(
    "sq75",
    "Self-Awareness & Strengths",
    "personality",
    "Aapko apni ek weakness par kaam karna hai. Kaise start karenge?",
    "Specific behavior define karunga",
    "Small practice target set karunga",
    "Feedback aur progress track karunga",
    "Support ya learning resource dhoondhunga"
  ),
  sq(
    "sq76",
    "Self-Awareness & Strengths",
    "personality",
    "Aapko solo work aur group work dono karne hain. Kaise decide karenge kis task mein kya best hai?",
    "Task ki complexity dekhunga",
    "Required perspectives aur skills dekhunga",
    "Apni focus needs samajhunga",
    "Deadline aur coordination cost compare karunga"
  ),
  sq(
    "sq77",
    "Self-Awareness & Strengths",
    "personality",
    "Aapko lagta hai ki aapki interest change ho rahi hai. Kya karenge?",
    "Recent experiences reflect karunga",
    "Naye options explore karunga",
    "Purane goals ko updated priorities se compare karunga",
    "Decision se pehle time aur evidence doonga"
  ),
  sq(
    "sq78",
    "Self-Awareness & Strengths",
    "personality",
    "Aap apni progress ko meaningful tareeke se kaise measure karenge?",
    "Starting point se compare karunga",
    "Specific skills ke milestones track karunga",
    "Feedback aur real outputs dekhoonga",
    "Consistency aur learning dono note karunga"
  ),
  sq(
    "sq79",
    "Self-Awareness & Strengths",
    "personality",
    "Koi task aapko difficult lagta hai kyunki aapko help maangne mein hesitation hoti hai. Kya karenge?",
    "Specific question prepare karunga",
    "Trusted person se small help maangunga",
    "Pehle khud try karke gap identify karunga",
    "Help ko learning strategy samajhunga"
  ),
  sq(
    "sq80",
    "Self-Awareness & Strengths",
    "personality",
    "Aapko apni preference aur actual performance mein difference dikhta hai. Kya karenge?",
    "Dono ko alag-alag note karunga",
    "More practice se performance test karunga",
    "Feedback aur results compare karunga",
    "Interest ke saath required effort bhi consider karunga"
  ),
  sq(
    "sq81",
    "Planning & Future Readiness",
    "interest",
    "Agle 6 mahine ke liye ek important goal set karna hai. Kaise shuru karenge?",
    "Clear outcome define karunga",
    "Goal ko monthly milestones mein todunga",
    "Available time aur resources check karunga",
    "Progress review dates set karunga"
  ),
  sq(
    "sq82",
    "Planning & Future Readiness",
    "interest",
    "Aapke exams, applications aur personal commitments ek saath aa rahe hain. Kya karenge?",
    "Sab deadlines ek jagah likhunga",
    "Urgency aur impact ke basis par prioritize karunga",
    "Weekly realistic schedule banaunga",
    "Zaroorat par help ya adjustment maangunga"
  ),
  sq(
    "sq83",
    "Planning & Future Readiness",
    "interest",
    "Aapko higher education ke liye options shortlist karne hain. Kya compare karenge?",
    "Course content aur eligibility",
    "Cost, scholarships aur location",
    "Teaching quality aur practical exposure",
    "Future pathways aur flexibility"
  ),
  sq(
    "sq84",
    "Planning & Future Readiness",
    "interest",
    "Aap ek skill-building plan bana rahe hain. Kaunsa plan zyada workable hoga?",
    "Fixed weekly practice slots",
    "Project-based learning with milestones",
    "Course plus feedback from a mentor",
    "Multiple small resources with progress tracking"
  ),
  sq(
    "sq85",
    "Planning & Future Readiness",
    "interest",
    "Aapko apne future plan ke liye backup option banana hai. Kya karenge?",
    "Main plan ke risks identify karunga",
    "Transferable skills build karunga",
    "Related alternative courses ya paths shortlist karunga",
    "Review points set karunga jahan plan adjust ho sake"
  ),
  sq(
    "sq86",
    "Planning & Future Readiness",
    "interest",
    "Aapko ek opportunity ke liye application submit karni hai. Kaise prepare karenge?",
    "Requirements aur deadline verify karunga",
    "Apne relevant examples collect karunga",
    "Application ko review karwaunga",
    "Submission ke baad follow-up plan banaunga"
  ),
  sq(
    "sq87",
    "Planning & Future Readiness",
    "interest",
    "Aapke goal ke liye abhi ek important skill missing hai. Kya karenge?",
    "Skill ka current level assess karunga",
    "Beginner learning path choose karunga",
    "Practice project set karunga",
    "Feedback se progress check karunga"
  ),
  sq(
    "sq88",
    "Planning & Future Readiness",
    "interest",
    "Aapko financial constraints ki wajah se preferred course mushkil lagta hai. Kya karenge?",
    "Scholarship aur financial aid options check karunga",
    "Alternative credible institutions compare karunga",
    "Lower-cost learning resources explore karunga",
    "Long-term costs aur realistic earning paths evaluate karunga"
  ),
  sq(
    "sq89",
    "Planning & Future Readiness",
    "interest",
    "Aap ek saal baad apni progress review kar rahe hain. Kya evidence dekhenge?",
    "Skills aur completed projects",
    "Interests aur priorities mein changes",
    "Feedback aur actual outcomes",
    "Goals, effort aur wellbeing ka balance"
  ),
  sq(
    "sq90",
    "Planning & Future Readiness",
    "interest",
    "Aptora AI ki career guidance se aapko sabse useful output kya lagega?",
    "Mere interests aur strengths ka clear summary",
    "Subjects aur course pathways ka comparison",
    "Skills gap aur practical action plan",
    "Career options ke pros, cons aur next steps"
  ),
  sq(
    "sq91",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aapko kisi online article ko apne project mein use karna hai. Kya karenge?",
    "Original publisher aur date verify karunga",
    "Claim ko doosre reliable sources se compare karunga",
    "Author ka evidence aur possible bias check karunga",
    "Source ko properly cite karke apne words mein summarize karunga"
  ),
  sq(
    "sq92",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Kisi AI tool ne aapko confident answer diya hai lekin source nahi diya. Aap kya karenge?",
    "Important facts ko independent sources se verify karunga",
    "AI answer ko starting point samjhunga, final proof nahi",
    "Missing evidence ke liye specific follow-up poochhunga",
    "High-stakes decision ke liye qualified human guidance loonga"
  ),
  sq(
    "sq93",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aapko group project mein kisi aur ka content copy karne ka suggestion milta hai. Kya karenge?",
    "Original source ka credit dene aur paraphrase karne ka suggestion doonga",
    "Team ko academic integrity rules check karne ko kahunga",
    "Apna original contribution add karunga",
    "Deadline ke liye teacher se honest guidance maangunga"
  ),
  sq(
    "sq94",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Kisi online opportunity mein personal information maangi ja rahi hai. Kya karenge?",
    "Organization aur website ki authenticity verify karunga",
    "Privacy policy aur information requirement check karunga",
    "Trusted adult ya mentor se advice loonga",
    "Unnecessary sensitive details share nahi karunga"
  ),
  sq(
    "sq95",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aapko kisi social issue par strong claim dikhta hai. Kaise respond karenge?",
    "Evidence aur context verify karunga",
    "Affected logon ke different perspectives samajhunga",
    "Reliable sources se claim compare karunga",
    "Verification se pehle usse fact ki tarah forward nahi karunga"
  ),
  sq(
    "sq96",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aap ek team ke liye shared digital files organize kar rahe hain. Kya choose karenge?",
    "Clear folder names aur version labels",
    "Access permissions ko role ke hisaab se set karna",
    "Important changes ka record rakhna",
    "Backup aur final-file location clearly define karna"
  ),
  sq(
    "sq97",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aapke paas online course choose karne ke liye do options hain. Kaise verify karenge?",
    "Provider aur instructor credentials check karunga",
    "Syllabus, practice aur support compare karunga",
    "Independent reviews aur sample lesson dekhoonga",
    "Total cost aur refund conditions padhunga"
  ),
  sq(
    "sq98",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aapko kisi sensitive team issue par message bhejna hai. Kya karenge?",
    "Facts aur purpose ko clearly likhunga",
    "Private channel choose karunga",
    "Tone ko respectful rakhkar send karne se pehle review karunga",
    "Zaroorat par direct conversation prefer karunga"
  ),
  sq(
    "sq99",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Kisi project ka data collect karte waqt participants ki privacy kaise protect karenge?",
    "Sirf required information collect karunga",
    "Purpose aur consent clearly explain karunga",
    "Personal identifiers ko secure aur limited access mein rakhunga",
    "Data ko kitne time tak rakhna hai, pehle define karunga"
  ),
  sq(
    "sq100",
    "Digital Responsibility & Information Judgment",
    "aptitude_logical",
    "Aap kisi naye tool ya technology ko use karna chahte hain. Kaise decide karenge ki woh suitable hai?",
    "Apni actual need aur expected benefit define karunga",
    "Privacy, security aur reliability check karunga",
    "Small test karke limitations samajhunga",
    "Cost, accessibility aur alternatives compare karunga"
  ),
];

// ============================================================================
// APPROVED JUNIOR QUESTION BANK (CLASS 9-10) — 100 QUESTIONS (Q1 - Q100)
// Source: Aptora_Junior_Questions_Approved_Copy.docx (Consolidated Review Draft)
// Category Map:
// Q1-15:   Category A: Creativity & Invention
// Q16-30:  Category B: Logical Thinking & Problem-Solving
// Q31-40:  Category C: Learning Preferences & Curiosity
// Q41-50:  Category D: Decision-Making & Responsible Choices
// Q51-60:  Category E: Helping, Cooperation & Leadership
// Q61-70:  Category F: Persistence, Adaptability & Self-Development
// Q71-80:  Category G: Subject Interest & Career Exploration
// Q81-90:  Category H: Values, Motivation & Future Goals
// Q91-100: Category I: Self-Awareness, Confidence & Future Readiness
// NOTE: Option scoring dimensions remain unmapped ({}) pending official dimension mapping.
// ============================================================================

function jq(
  id: string,
  categoryGroup: string,
  category: QuestionCategory,
  questionText: string,
  a: string,
  b: string,
  c: string,
  d: string
): Question {
  const scores = SCORING_MATRIX[id] || { a: {}, b: {}, c: {}, d: {} };
  const english = JUNIOR_ENGLISH[id];
  const localized = JUNIOR_QUESTION_LOCALES[id];
  return {
    id,
    track: "junior",
    questionText: english?.[0] || questionText,
    questionTextHi: localized?.hi[0] || english?.[0] || questionText,
    questionTextHinglish: localized?.hinglish[0] || questionText,
    category,
    categoryGroup,
    options: [
      opt("a", english?.[1] || a, localized?.hi[1] || english?.[1] || a, scores.a || {}, localized?.hinglish[1] || a),
      opt("b", english?.[2] || b, localized?.hi[2] || english?.[2] || b, scores.b || {}, localized?.hinglish[2] || b),
      opt("c", english?.[3] || c, localized?.hi[3] || english?.[3] || c, scores.c || {}, localized?.hinglish[3] || c),
      opt("d", english?.[4] || d, localized?.hi[4] || english?.[4] || d, scores.d || {}, localized?.hinglish[4] || d),
    ],
  };
}

export const JUNIOR_QUESTIONS: Question[] = [
  jq(
    "jq01",
    "Category A: Creativity & Invention",
    "interest",
    "Aapki class ko ek aisi activity banani hai jisse students safai ki importance samajh sakein. Aap kya suggest karenge?",
    "Safai ke sahi tareekon ka ek informative chart banana.",
    "Class mein ek chhota practical demonstration karna.",
    "Students ke saath milkar safai ki daily routine plan karna.",
    "Safai se judi ek creative story ya presentation banana."
  ),
  jq(
    "jq02",
    "Category A: Creativity & Invention",
    "interest",
    "Ghar par aapko purane cardboard boxes milte hain. Aap unka useful istemal kaise karenge?",
    "Unse books aur stationery rakhne ka organizer banaunga.",
    "Unse ek model ya miniature structure banaunga.",
    "Unhe alag karke samjhunga ki kaunse parts dobara use ho sakte hain.",
    "Family se ideas lekar ghar ke kisi kaam ki cheez banaunga."
  ),
  jq(
    "jq03",
    "Category A: Creativity & Invention",
    "interest",
    "School garden mein paudhon ke liye jagah kam hai. Aapka idea kya hoga?",
    "Available jagah ko measure karke arrangement plan karunga.",
    "Suitable containers mein paudhe lagane ka idea dunga.",
    "Teacher ke saath milkar jagah ka better use dhoondhunga.",
    "Paudhon ko sunlight aur paani milne ke hisaab se layout banaunga."
  ),
  jq(
    "jq04",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko kisi difficult topic ko classmates ke liye interesting banana hai. Aap kya karenge?",
    "Daily-life examples se topic explain karunga.",
    "Ek visual chart ya diagram banaunga.",
    "Ek chhoti activity ya demonstration plan karunga.",
    "Topic ko chhote parts mein baantkar discussion karunga."
  ),
  jq(
    "jq05",
    "Category A: Creativity & Invention",
    "interest",
    "Aapke school mein paani bachane ke liye ek naya idea dena hai. Aap kis taraf sochenge?",
    "Paani ka use kahan zyada hota hai, uska observation karunga.",
    "Paani bachane ke liye clear signs aur reminders suggest karunga.",
    "Water-saving routine ko students ke saath plan karunga.",
    "Rainwater collection jaise practical solutions ke baare mein information dhoondhunga."
  ),
  jq(
    "jq06",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko science activity ke liye ek simple model banana hai. Aap shuruaat kaise karenge?",
    "Pehle model ka rough sketch banaunga.",
    "Required materials ki list taiyar karunga.",
    "Model ke working principle ko samajhkar design banaunga.",
    "Ek basic version banakar usmein improvements try karunga."
  ),
  jq(
    "jq07",
    "Category A: Creativity & Invention",
    "interest",
    "School event ke liye aapko ek naya display corner banana hai. Aap kya karna pasand karenge?",
    "Theme aur colours ke saath creative layout design karna.",
    "Information ko interesting aur easy-to-read format mein arrange karna.",
    "Reusable materials se display items banana.",
    "Team ke ideas ko jodkar final arrangement plan karna."
  ),
  jq(
    "jq08",
    "Category A: Creativity & Invention",
    "interest",
    "Aap notice karte hain ki classmates ko classroom mein books dhoondhne mein samay lagta hai. Aap kya suggest karenge?",
    "Books ko subject-wise arrange karna.",
    "Clear labels aur colour-coded sections banana.",
    "Books issue aur return karne ka simple system banana.",
    "Classmates se unki needs poochhkar suitable arrangement choose karna."
  ),
  jq(
    "jq09",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko ek outdoor activity mein nature ko samajhne ka mauka milta hai. Aap kya explore karna pasand karenge?",
    "Paudhon aur patton ke shapes aur patterns observe karna.",
    "Alag jagahon par paudhon ki growth compare karna.",
    "Natural materials se ek creative artwork banana.",
    "Environment ko saaf aur healthy rakhne ke practical ideas sochna."
  ),
  jq(
    "jq10",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko ek useful object design karna hai jo school bag ko better organize kare. Aap kaise contribute karenge?",
    "Bag mein rakhi cheezon ke size aur quantity ko samajhunga.",
    "Compartments ka ek design sketch banaunga.",
    "Paper ya cardboard se sample model banaunga.",
    "Students se feedback lekar design improve karunga."
  ),
  jq(
    "jq11",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko ek school notice ko aisa banana hai ki sab students use aasani se samajh sakein. Aap kya karenge?",
    "Main points ko simple language mein likhunga.",
    "Information ko headings aur sections mein arrange karunga.",
    "Relevant illustrations ya symbols add karunga.",
    "Students se check karwaunga ki notice clear hai ya nahi."
  ),
  jq(
    "jq12",
    "Category A: Creativity & Invention",
    "interest",
    "Ghar mein study corner ko zyada useful banana hai. Aapka approach kya hoga?",
    "Books aur stationery ko need ke hisaab se arrange karunga.",
    "Light aur sitting position ko comfortable banane ka plan karunga.",
    "Study materials rakhne ke liye simple organizer banaunga.",
    "Apni study routine observe karke jagah mein suitable changes karunga."
  ),
  jq(
    "jq13",
    "Category A: Creativity & Invention",
    "interest",
    "Aapke school mein ek community-help activity plan ho rahi hai. Aap kis tarah ka creative contribution dena chahenge?",
    "Logon ki zaroorat samajhne ke liye short survey banana.",
    "Help activity ke liye clear plan aur schedule tayyar karna.",
    "Awareness ke liye poster ya informative material banana.",
    "Volunteers ke ideas ko jodkar practical solution develop karna."
  ),
  jq(
    "jq14",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko ek simple experiment ke result ko classmates ke saamne dikhana hai. Aap kya choose karenge?",
    "Experiment ke steps ko diagram mein dikhana.",
    "Observations ko table ya chart mein present karna.",
    "Experiment ko live demonstrate karna.",
    "Result ka reason explain karke classmates ke questions lena."
  ),
  jq(
    "jq15",
    "Category A: Creativity & Invention",
    "interest",
    "Aapko apne area mein kisi everyday problem ko improve karne ka chance milta hai. Aap kaise shuru karenge?",
    "Problem ko observe karke uske possible reasons samjhunga.",
    "Logon se poochhunga ki unhe kis tarah ki difficulty hoti hai.",
    "Ek simple solution ka sample ya plan banaunga.",
    "Alag ideas compare karke sabse practical option suggest karunga."
  ),
  jq(
    "jq16",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko school ke liye ek chhota schedule banana hai. Kaise decide karenge ki kaunsa kaam pehle hoga?",
    "Har kaam ki urgency aur importance compare karunga.",
    "Kaamon ko step-by-step sequence mein arrange karunga.",
    "Teacher ya team se requirements confirm karunga.",
    "Schedule bana kar dekhoonga ki sab kaam ke liye enough time hai."
  ),
  jq(
    "jq17",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aap ek paper bridge bana rahe hain aur woh rakha hua weight sambhal nahi pa raha. Aap kya karenge?",
    "Bridge ke design aur support points check karunga.",
    "Paper ko fold karne ka doosra tareeka try karunga.",
    "Chhote tests karke dekhoonga ki kis design mein strength badhti hai.",
    "Teacher ya teammate se suggestions lekar design improve karunga."
  ),
  jq(
    "jq18",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko school garden ke liye plants ko paani dene ka fair schedule banana hai. Aap kya karenge?",
    "Plants ki needs aur available time samajhunga.",
    "Students ke beech duties rotate karne ka schedule banaunga.",
    "Har duty ke baad completion mark karne ka simple system rakhunga.",
    "Team se discuss karke schedule ko practical banaunga."
  ),
  jq(
    "jq19",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko ek chart mein kuch observations compare karne hain. Aap kaise kaam karenge?",
    "Information ko categories mein arrange karunga.",
    "Similarities aur differences note karunga.",
    "Chart banakar patterns ko clearly dikhane ki koshish karunga.",
    "Result ko dobara check karunga ki data sahi represent hua hai."
  ),
  jq(
    "jq20",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapke group ko ek task poora karne ke liye limited time mila hai. Aap kya karenge?",
    "Sabse zaroori steps identify karunga.",
    "Team members ke saath kaam divide karunga.",
    "Time ke hisaab se simple, achievable plan banaunga.",
    "Progress check karke zaroorat par plan adjust karunga."
  ),
  jq(
    "jq21",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko ek school activity ke liye teen kaam karne hain: materials collect karna, model banana aur presentation taiyar karna. Aap kaise plan karenge?",
    "Kaamon ko unki zaroorat aur sequence ke hisaab se arrange karunga.",
    "Team members ki strengths dekhkar responsibilities baantunga.",
    "Har kaam ke liye time fix karke progress check karunga.",
    "Pehle team se discuss karke milkar workable plan banaunga."
  ),
  jq(
    "jq22",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aap notice karte hain ki classroom ki ek shelf par rakhi cheezein baar-baar girti hain. Aap kya karenge?",
    "Check karunga ki shelf par weight kaise distribute hua hai.",
    "Cheezon ko size aur weight ke hisaab se dobara arrange karunga.",
    "Shelf ki stability check karne ke liye teacher ko bataunga.",
    "Cheezein rakhne ka aisa arrangement suggest karunga jo aasani se maintain ho."
  ),
  jq(
    "jq23",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko school garden mein kuch paudhon ki growth doosron se kam dikhai deti hai. Aap kaise investigate karenge?",
    "Unhe milne wali sunlight aur paani compare karunga.",
    "Mitti aur jagah ki conditions observe karunga.",
    "Kuch din tak growth ka record banaunga.",
    "Observations ko teacher ke saath discuss karke possible reasons samjhunga."
  ),
  jq(
    "jq24",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Group project mein do members ek hi task kar rahe hain, jabki doosra task abhi shuru nahi hua. Aap kya suggest karenge?",
    "Sabhi tasks aur unke owners ki list dobara check karna.",
    "Team ke saath pending work ko baantna.",
    "Har task ki progress clear rakhne ke liye simple tracker banana.",
    "Team se discuss karke responsibilities ko fair tareeke se adjust karna."
  ),
  jq(
    "jq25",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko ek craft model banana hai, lekin available material se aapka pehla design nahi ban pa raha. Aap kya karenge?",
    "Design ko available material ke hisaab se modify karunga.",
    "Dekhunga ki kaunse parts simpler banaye ja sakte hain.",
    "Alternative materials ke safe aur practical uses explore karunga.",
    "Ek chhota sample bana kar design test karunga."
  ),
  jq(
    "jq26",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko school event ke liye seating arrangement banana hai, taaki sab log aasani se baith sakein aur chalne ki jagah bhi rahe. Aap kya karenge?",
    "Available space ko measure karke seating plan banaunga.",
    "Logon ki sankhya aur zarooraton ke hisaab se seats arrange karunga.",
    "Entry aur exit ke liye clear pathways rakhunga.",
    "Plan ko pehle review karke zaroori changes karunga."
  ),
  jq(
    "jq27",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko ek activity mein alag-alag objects ko unki properties ke hisaab se classify karna hai. Aap kaise shuru karenge?",
    "Objects ki common properties identify karunga.",
    "Ek clear rule chun kar uske according groups banaunga.",
    "Objects ko compare karke similarities aur differences note karunga.",
    "Grouping ke baad check karunga ki har object sahi group mein hai."
  ),
  jq(
    "jq28",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aap ghar par apne study materials ko arrange kar rahe hain, lekin zaroori cheezein dhoondhne mein samay lagta hai. Aap kya karenge?",
    "Materials ko subject ya use ke hisaab se group karunga.",
    "Roz use hone wali cheezon ko aasaan jagah par rakhunga.",
    "Labels ya ek simple inventory list banaunga.",
    "Kuch din use karke dekhunga aur phir arrangement improve karunga."
  ),
  jq(
    "jq29",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapki team ka plan expected result nahi de raha. Aap kaise pata lagayenge ki kya badalna chahiye?",
    "Plan aur actual result ko compare karunga.",
    "Har step ko review karke problem ka source dhoondhunga.",
    "Team members se unke observations aur suggestions lunga.",
    "Ek change karke result test karunga, phir agla step decide karunga."
  ),
  jq(
    "jq30",
    "Category B: Logical Thinking & Problem-Solving",
    "aptitude_logical",
    "Aapko ek outdoor school activity ke liye paani, materials aur samay manage karna hai. Aapka approach kya hoga?",
    "Zaroori resources ki list aur quantity pehle check karunga.",
    "Activity ke steps aur time ka practical schedule banaunga.",
    "Backup plan sochunga taaki koi resource kam ho to activity chal sake.",
    "Team ke saath responsibilities aur resources ka arrangement confirm karunga."
  ),
  jq(
    "jq31",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Jab aap koi naya concept seekhte hain, to sabse pehle kis cheez se aapko help milti hai?",
    "Us concept ka clear explanation aur basic rules.",
    "Ek diagram ya visual example.",
    "Real-life example ya practical demonstration.",
    "Apne sawal poochhkar aur discussion karke samajhna."
  ),
  jq(
    "jq32",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aapko ek nayi practical skill seekhni hai. Aap kaise shuru karna pasand karenge?",
    "Pehle instructions ko dhyan se samajhkar.",
    "Kisi ko skill karte hue dekhkar.",
    "Khud chhote steps try karke.",
    "Kisi guide ke saath practice karke aur feedback lekar."
  ),
  jq(
    "jq33",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aap nature walk par hain aur ek aisa paudha dekhte hain jise pehle nahi dekha. Aap kya karenge?",
    "Uske shape, leaves aur surroundings ko observe karunga.",
    "Us paudhe ke baare mein reliable information dhoondhunga.",
    "Use doosre paudhon se compare karke differences samjhunga.",
    "Apne observations note karke kisi jaankar vyakti se poochhunga."
  ),
  jq(
    "jq34",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aapko koi topic interesting lagta hai, lekin uske baare mein abhi bahut kam jaante hain. Aap kya karenge?",
    "Uske basic concepts se padhna shuru karunga.",
    "Topic se jude sawalon ki list banaunga.",
    "Uska koi simple practical example explore karunga.",
    "Kisi teacher ya knowledgeable person se discussion karunga."
  ),
  jq(
    "jq35",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aapko kisi lesson ki main baatein yaad rakhni hain. Kaunsa tareeka aapko explore karna pasand hoga?",
    "Apne words mein short notes banana.",
    "Diagram, mind map ya chart banana.",
    "Examples aur practice activities ke through revise karna.",
    "Kisi ko samjhana ya sawal-jawab karna."
  ),
  jq(
    "jq36",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aap ek science demonstration dekhte hain aur uska result aapko interesting lagta hai. Aapki curiosity kis taraf jayegi?",
    "Yeh result kyun hua, iska reason samajhna.",
    "Kaunse conditions badalne se result badal sakta hai, yeh explore karna.",
    "Is concept ka real life mein use dhoondhna.",
    "Isi principle se judi koi doosri activity try karna."
  ),
  jq(
    "jq37",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aapko ek aisa topic padhne ka mauka milta hai jo aapke regular lessons se alag hai. Aap kya karenge?",
    "Pehle overview lekar samjhunga ki topic kis baare mein hai.",
    "Us topic se jude sawal aur interesting facts explore karunga.",
    "Uska practical use ya example dhoondhunga.",
    "Topic ko apni kisi existing interest se connect karunga."
  ),
  jq(
    "jq38",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aap kisi problem ko solve karne ke baad samajhna chahte hain ki aapne kya seekha. Aap kya karenge?",
    "Apne solution ke steps dobara review karunga.",
    "Doosre possible solutions compare karunga.",
    "Apni learning ko notes ya diagram mein record karunga.",
    "Kisi aur ko solution explain karke apni understanding check karunga."
  ),
  jq(
    "jq39",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aapko school project ke liye apni pasand ka topic explore karne ki freedom milti hai. Aap kaise topic choose karenge?",
    "Jo sawal mujhe kaafi samay se curious karta hai.",
    "Jo topic mere aas-paas ki kisi real-life cheez ko explain karta hai.",
    "Jis topic mein kuch banana, test karna ya observe karna possible ho.",
    "Jis topic se main kuch naya seekh sakun aur apne ideas share kar sakun."
  ),
  jq(
    "jq40",
    "Category C: Learning Preferences & Curiosity",
    "mindset",
    "Aapne koi nayi baat seekhi hai aur ab use aur achhe se samajhna chahte hain. Aapka agla step kya hoga?",
    "Us topic ke advanced examples explore karunga.",
    "Usse judi practical activity ya mini-project karunga.",
    "Apne sawal likhkar unke answers dhoondhunga.",
    "Apni understanding kisi teacher ya classmate ke saath discuss karunga."
  ),
  jq(
    "jq41",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "School project mein aapke paas do achhe ideas hain, lekin samay sirf ek idea par kaam karne ka hai. Aap kya karenge?",
    "Dono ideas ke fayde dekhkar project ke goal ke hisaab se chununga.",
    "Teacher se feedback lekar apne ideas ki tulna karunga.",
    "Team members se unki rai lekar milkar faisla karunga.",
    "Jis idea ko main sabse achhe se poora kar sakta hoon, use chununga."
  ),
  jq(
    "jq42",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapko koi naya school task diya gaya hai aur shuruaat kaise karni hai, yeh clear nahi hai. Aapka pehla step kya hoga?",
    "Task ko chhote steps mein baantkar shuru karunga.",
    "Pehle example ya instructions samajhunga.",
    "Apna ek idea try karke dekhunga aur usse seekhunga.",
    "Kisi classmate ke saath milkar pehla step samajhunga."
  ),
  jq(
    "jq43",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapne kisi kaam ke liye plan banaya, lekin beech mein situation badal gayi. Aap kya karenge?",
    "Nayi situation dekhkar plan mein zaroori badlav karunga.",
    "Pehle samajhunga ki plan kyun nahi chal raha.",
    "Kisi bharosemand vyakti se salah lekar aage badhunga.",
    "Jo kaam abhi bhi ho sakta hai, use poora karunga aur baaki dobara plan karunga."
  ),
  jq(
    "jq44",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Group activity mein do classmates ke ideas alag hain aur dono apne idea ko achha samajhte hain. Aap kya karenge?",
    "Dono ideas ke fayde aur limitations samajhne mein help karunga.",
    "Dono ideas ka useful hissa jodkar teesra solution sochunga.",
    "Activity ke goal ke hisaab se group ko choice karne mein help karunga.",
    "Dono ko shaantipoorvak apni baat rakhne ka mauka dunga."
  ),
  jq(
    "jq45",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapko apni padhai ke liye do alag tareeke mile hain aur aap jaan-na chahte hain ki kaunsa aapke liye useful hai. Aap kya karenge?",
    "Dono tareekon ko thode samay ke liye try karke compare karunga.",
    "Apni samajh aur yaad rakhne ki ability ke hisaab se chununga.",
    "Teacher ya mentor se apni zaroorat ke hisaab se salah lunga.",
    "Jis tareeke se main regular reh sakta hoon, use apnaunga."
  ),
  jq(
    "jq46",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapne kisi problem ka solution socha, lekin pehli koshish mein woh kaam nahi kiya. Aapka agla step kya hoga?",
    "Dekhoonga ki galti ya dikkat kis step mein hui.",
    "Ek doosra solution try karunga.",
    "Kisi se feedback lekar apne solution ko improve karunga.",
    "Problem ko chhote hisson mein baantkar phir se solve karunga."
  ),
  jq(
    "jq47",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapko school aur ghar ke kaamon ko manage karna hai aur samay limited hai. Aap kaise decide karenge ki pehle kya karna hai?",
    "Jo kaam sabse zaroori hai, use pehle karunga.",
    "Har kaam ke liye samay tay karke schedule banaunga.",
    "Jis kaam ki deadline pehle hai, use priority dunga.",
    "Bade kaam ko chhote steps mein baantkar shuru karunga."
  ),
  jq(
    "jq48",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapke saamne kisi naye subject ya activity ke baare mein faisla lena hai, lekin abhi uski poori jaankari nahi hai. Aap kya karenge?",
    "Uske baare mein reliable information ikatthi karunga.",
    "Usse judi ek chhoti activity try karke dekhunga.",
    "Teacher ya us subject ko padhne wale student se baat karunga.",
    "Apni interest, strengths aur future possibilities ko compare karunga."
  ),
  jq(
    "jq49",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapko kisi kaam mein help chahiye, lekin aapko samajh nahi aa raha ki kis se poochhein. Aap kya karenge?",
    "Pehle khud samajhne ki koshish karunga ki dikkat kahan hai.",
    "Us vyakti se poochhunga jo is kaam ko achhe se samajhta hai.",
    "Apni problem clearly batakar teacher ya mentor ki help lunga.",
    "Kisi classmate ke saath milkar solution dhoondhunga."
  ),
  jq(
    "jq50",
    "Category D: Decision-Making & Responsible Choices",
    "aptitude_numerical",
    "Aapke saamne aisa choice hai jisme ek option jaldi result de sakta hai aur doosra seekhne ka zyada mauka deta hai. Aap kaise decide karenge?",
    "Dono options ke long-term fayde samajhunga.",
    "Dekhoonga ki is samay mera main goal kya hai.",
    "Agar samay mile, to seekhne wale option ko explore karunga.",
    "Situation aur available time ke hisaab se practical choice karunga."
  ),
  jq(
    "jq51",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aap dekhte hain ki ek classmate ko classwork samajhne mein dikkat ho rahi hai. Aap kya karenge?",
    "Usse poochhunga ki kis part mein help chahiye.",
    "Apne tareeke se example dekar samjhaunga.",
    "Uske saath milkar question ko steps mein solve karunga.",
    "Zaroorat ho to teacher se samjhane mein help lene ko kahunga."
  ),
  jq(
    "jq52",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "School project mein kuch students apna kaam jaldi poora kar lete hain aur kuch ko zyada samay lagta hai. Aap kya karenge?",
    "Team ke kaam ko sabki abilities ke hisaab se baantne ka sujhav dunga.",
    "Jinka kaam ho gaya hai, unse baaki members ko support karne ko kahunga.",
    "Milkar progress check karunga aur zaroori changes suggest karunga.",
    "Jis part mein main achha hoon, usmein extra help dunga."
  ),
  jq(
    "jq53",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapke group ka ek member meeting ya activity mein apni baat nahi rakh pa raha. Aap kya karenge?",
    "Usse aaram se apni rai batane ka mauka dunga.",
    "Usse poochhunga ki woh kis tarah contribute karna chahega.",
    "Use pehle se taiyari ka samay aur support dene ka sujhav dunga.",
    "Group mein har member ke liye bolne ka turn rakhne ko kahunga."
  ),
  jq(
    "jq54",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapke school mein safai ya environment se judi ek chhoti problem hai. Aap kaise contribute karenge?",
    "Apne aas-paas safai rakhne se shuru karunga.",
    "Classmates ke saath ek practical solution plan karunga.",
    "Teacher ko problem aur possible solution bataunga.",
    "Sabko saath jodne ke liye ek chhoti awareness activity suggest karunga."
  ),
  jq(
    "jq55",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapki team activity mein aapke paas ek useful idea hai, lekin aapke teammate ka idea bhi achha hai. Aap kya karenge?",
    "Dono ideas ko jodkar behtar plan banane ki koshish karunga.",
    "Team ko dono ideas ke fayde compare karne mein help karunga.",
    "Teammate ka idea samajhkar apne idea mein improvement dhoondhunga.",
    "Team ke goal ke liye jo approach zyada suitable ho, use support karunga."
  ),
  jq(
    "jq56",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapko team ka chhota leader banaya gaya hai. Aap kaise kaam karna pasand karenge?",
    "Sabko unki strengths ke hisaab se roles dene mein help karunga.",
    "Team ke saath goal aur plan clear karunga.",
    "Sabki baat sununga aur milkar decisions lunga.",
    "Khud example dekar kaam shuru karunga aur doosron ko support karunga."
  ),
  jq(
    "jq57",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapka koi friend kisi task mein galti kar deta hai aur use samajh nahi aa raha ki aage kya kare. Aap kya karenge?",
    "Uske saath milkar galti ka reason samajhne ki koshish karunga.",
    "Use agla step plan karne mein help karunga.",
    "Uski baat sunkar use dobara try karne ke liye encourage karunga.",
    "Apne experience se koi useful tareeka share karunga."
  ),
  jq(
    "jq58",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Ghar par kisi family member ko ek kaam mein help chahiye, jabki aapka apna kaam bhi baaki hai. Aap kya karenge?",
    "Dono kaam ki urgency samajhkar samay baantunga.",
    "Jitni help abhi kar sakta hoon, utni karke apna kaam poora karunga.",
    "Family member se baat karke milkar kaam ka plan banaunga.",
    "Agar mera kaam urgent hai, to help ke liye doosra suitable samay bataunga."
  ),
  jq(
    "jq59",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapko pata chalta hai ki class mein ek naya student hai jo abhi kisi ko achhe se nahi jaanta. Aap kya karenge?",
    "Usse milkar school aur class ke baare mein bataunga.",
    "Use group activity mein saath aane ka invite dunga.",
    "Uski interests jaanunga aur common interests par baat karunga.",
    "Use comfortable hone ka samay dunga aur zaroorat par help offer karunga."
  ),
  jq(
    "jq60",
    "Category E: Helping, Cooperation & Leadership",
    "personality",
    "Aapki team ne achha result diya, lekin kaam mein har member ka contribution alag tha. Aap kya karenge?",
    "Har member ke useful contribution ko acknowledge karunga.",
    "Team ke saath review karunga ki kya achha kaam kiya.",
    "Dekhoonga ki agle project mein hum aur behtar kaise kar sakte hain.",
    "Jo members pichhe reh gaye the, unki progress aur learning ko bhi appreciate karunga."
  ),
  jq(
    "jq61",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aap kisi science activity ka model bana rahe hain, lekin pehli baar mein woh sahi tarah se kaam nahi karta. Aap kya karenge?",
    "Model ke parts check karke samajhne ki koshish karunga ki dikkat kahan hai.",
    "Ek chhota badlav karke dobara test karunga.",
    "Teacher ya kisi experienced person se feedback lekar sudhar karunga.",
    "Model ko banane ka doosra tareeka sochunga."
  ),
  jq(
    "jq62",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapko ek aisa topic padhna hai jo shuru mein thoda mushkil lagta hai. Aap kaise aage badhenge?",
    "Topic ko chhote parts mein baantkar ek-ek karke samjhunga.",
    "Examples aur practical activities ke through seekhunga.",
    "Apne doubts likhkar teacher se poochhunga.",
    "Jo samajh aa gaya hai usse shuru karke dheere-dheere aage badhunga."
  ),
  jq(
    "jq63",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Teacher aapke project mein kuch improvements suggest karte hain. Aapka response kya hoga?",
    "Suggestions ko samajhkar project mein useful changes karunga.",
    "Pehle poochhunga ki sabse important improvement kaunsa hai.",
    "Feedback ko apne original idea ke saath compare karke behtar version banaunga.",
    "Suggestions ko ek-ek karke apply karke result check karunga."
  ),
  jq(
    "jq64",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapko school mein ek nayi activity mein participate karne ka mauka milta hai, lekin aapne pehle aisa kaam nahi kiya. Aap kya karenge?",
    "Activity ke baare mein jaan kar participate karne ki taiyari karunga.",
    "Kisi friend ke saath shuru karke confidence badhaunga.",
    "Chhoti responsibility lekar pehle experience hasil karunga.",
    "Apni interest dekhkar activity mein apni taraf se contribution dhoondhunga."
  ),
  jq(
    "jq65",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapne ek goal tay kiya tha, lekin kuch din tak us par kaam nahi kar paaye. Aap kya karenge?",
    "Dobara shuru karne ke liye ek chhota aur practical target banaunga.",
    "Samajhunga ki rukawat kya thi aur uska solution dhoondhunga.",
    "Apne schedule mein regular samay fix karunga.",
    "Kisi teacher, family member ya friend se encouragement ya guidance lunga."
  ),
  jq(
    "jq66",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapko kisi topic ko samajhne ke liye pehla tareeka useful nahi lag raha. Aap kya karenge?",
    "Diagram, chart ya visual example se samajhne ki koshish karunga.",
    "Practical example ya activity ke through seekhunga.",
    "Kisi se topic ko alag tareeke se explain karne ko kahunga.",
    "Khud notes banakar ya apne words mein samjha kar dekhunga."
  ),
  jq(
    "jq67",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapke group ko project ki deadline se pehle pata chalta hai ki kuch kaam abhi baaki hai. Aap kya karenge?",
    "Baaki kaam ki list banakar priority decide karunga.",
    "Team ke members ke saath kaam ko dobara baantunga.",
    "Sabse zaroori pending task mein khud help karunga.",
    "Teacher se guidance lekar deadline ke hisaab se plan adjust karunga."
  ),
  jq(
    "jq68",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aap kisi activity mein achha perform karna chahte hain, aur aapko pata chalta hai ki regular practice se improvement ho sakti hai. Aap kya karenge?",
    "Har din thoda samay practice ke liye rakhunga.",
    "Practice ke baad apni progress note karunga.",
    "Experienced person se technique aur feedback seekhunga.",
    "Chhote milestones banaunga taaki improvement dekh sakun."
  ),
  jq(
    "jq69",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapko school ke kaam ke liye ek naya tool ya material mila hai jise aapne pehle use nahi kiya. Aap kya karenge?",
    "Instructions padhkar uska sahi use samjhunga.",
    "Safe aur suitable situation mein use karke dekhunga.",
    "Kisi jaankar vyakti se demonstration dekhunga.",
    "Sochunga ki is tool se apne task ko kaise behtar kar sakta hoon."
  ),
  jq(
    "jq70",
    "Category F: Persistence, Adaptability & Self-Development",
    "mindset",
    "Aapne ek kaam poora kar liya hai aur ab aapko usse kuch naya seekhne ka mauka mil sakta hai. Aap kya karenge?",
    "Review karunga ki kya achha hua aur kya improve ho sakta hai.",
    "Kisi aur se feedback lekar apni learning badhaunga.",
    "Usi skill ka thoda advanced task try karunga.",
    "Seekhi hui baat ko kisi naye project mein apply karunga."
  ),
  jq(
    "jq71",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko apne aas-paas ki natural cheezon, jaise paudhon, jaanwaron ya environment ke baare mein jaanne ka mauka milta hai. Aapko kaunsa kaam zyada pasand aayega?",
    "Observe karna ki natural cheezein kaise badalti hain.",
    "Unke baare mein information collect karke reasons samajhna.",
    "Environment ki kisi problem ka practical solution dhoondhna.",
    "Jo dekha hai uski pictures, notes ya presentation banana."
  ),
  jq(
    "jq72",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko school mein ek aisi activity chunni hai jisme aap apni strength explore kar sakein. Aap kis taraf zyada attract honge?",
    "Numbers, patterns aur logical problems ko solve karna.",
    "Writing, drawing, design ya presentation ke through ideas dikhana.",
    "Practical experiment, model ya hands-on activity karna.",
    "Logon ke saath milkar organize karna, samjhana ya help karna."
  ),
  jq(
    "jq73",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko ek local area ki problem ko samajhne ka project diya gaya hai. Aap kis tarah contribute karna pasand karenge?",
    "Logon se baat karke unke experiences samajhna.",
    "Observations aur data collect karke patterns dekhna.",
    "Problem ke liye practical model ya solution design karna.",
    "Findings ko report, chart ya presentation mein samjhana."
  ),
  jq(
    "jq74",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko school event ke liye contribution chunna hai. Kaunsa kaam aapko sabse zyada engaging lagega?",
    "Event ka schedule aur arrangements plan karna.",
    "Poster, decoration ya creative material design karna.",
    "Equipment, setup ya practical arrangements sambhalna.",
    "Participants ko guide karna aur team coordination karna."
  ),
  jq(
    "jq75",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aap ek naye concept ko seekh rahe hain. Kis tarah ki activity aapko usse achhe se explore karne mein help karegi?",
    "Concept ke rules aur logic ko samajhna.",
    "Uska real-life example dekhna ya experiment karna.",
    "Us concept par discussion karke apne doubts clear karna.",
    "Concept ka diagram, summary ya apna explanation banana."
  ),
  jq(
    "jq76",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko future mein kisi useful problem ko solve karne ka mauka mile. Aap kis type ki problem explore karna chahenge?",
    "Aisi problem jisme scientific reasons samajhne hon.",
    "Aisi problem jisme design ya naya idea banana ho.",
    "Aisi problem jisme planning, resources aur calculations ki zaroorat ho.",
    "Aisi problem jisme logon ki needs samajhkar unki help karni ho."
  ),
  jq(
    "jq77",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko apni subject choice ke baare mein sochna hai. Aap kis information ko sabse useful samjhenge?",
    "Kaunse topics mujhe naturally interesting lagte hain.",
    "Kin subjects ki activities mein main achha perform karta hoon.",
    "Har subject aage kin courses aur career options se jud sakta hai.",
    "Teachers, family aur counsellor ki guidance ke saath apni interests compare karna."
  ),
  jq(
    "jq78",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko ek chhota school research project karna hai. Aap kaunsa role choose karna pasand karenge?",
    "Research question banana aur information dhoondhna.",
    "Observations ya survey responses ko organize karna.",
    "Model, chart ya visual presentation tayyar karna.",
    "Team ke saath findings discuss karke conclusion samjhana."
  ),
  jq(
    "jq79",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko ek practical skill seekhne ka mauka milta hai, jaise basic repair, gardening, model-making ya organizing. Aap kaise chunenge?",
    "Jo skill kisi real-life problem ko solve karne mein kaam aaye.",
    "Jo skill mujhe cheezein banana ya design karna sikhaye.",
    "Jo skill mujhe planning aur systematic kaam karna sikhaye.",
    "Jo skill mujhe doosron ki help karne ya unke saath kaam karne de."
  ),
  jq(
    "jq80",
    "Category G: Subject Interest & Career Exploration",
    "interest",
    "Aapko agle kuch mahino mein apni kisi strength ko aur develop karne ka goal chunna hai. Aap kya explore karenge?",
    "Logical thinking aur problems ko systematically solve karna.",
    "Creative ideas ko design, writing ya presentation mein badalna.",
    "Science, practical work ya kisi technical skill ko samajhna.",
    "Communication, teamwork aur responsible leadership ko improve karna."
  ),
  jq(
    "jq81",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko school mein ek responsibility di gayi hai jise samay par poora karna zaroori hai. Aap kaise kaam karenge?",
    "Kaam ko steps mein baantkar samay par poora karunga.",
    "Pehle requirements samajhkar phir kaam shuru karunga.",
    "Zaroorat padne par team ke saath milkar responsibility nibhaunga.",
    "Beech-beech mein progress check karunga taaki kaam adhura na rahe."
  ),
  jq(
    "jq82",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aap kisi group activity mein apni galti notice karte hain, jisse team ke kaam par asar pad sakta hai. Aap kya karenge?",
    "Galti accept karke use sudharne ki koshish karunga.",
    "Team ko bataunga aur milkar solution dhoondhunga.",
    "Samajhunga ki galti kyun hui, taaki agli baar sudhar kar sakun.",
    "Jis kaam par asar pada hai, use theek karne ke liye practical plan banaunga."
  ),
  jq(
    "jq83",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko ek aisa school task diya jata hai jiska result turant nahi dikhega. Aapko motivation kaise milegi?",
    "Apni progress ko chhote milestones mein dekhunga.",
    "Yaad rakhunga ki is kaam se main kya seekhna chahta hoon.",
    "Regular routine banakar dheere-dheere kaam karta rahunga.",
    "Kisi teacher ya family member se feedback aur encouragement lunga."
  ),
  jq(
    "jq84",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapke friend ko group activity mein credit nahi mil raha, jabki usne bhi mehnat ki hai. Aap kya karenge?",
    "Uske contribution ko respectfully group ke saamne acknowledge karunga.",
    "Team ko suggest karunga ki sabke efforts ko clearly recognize kiya jaye.",
    "Friend se baat karke poochhunga ki use kis tarah support chahiye.",
    "Aage ke projects mein roles aur contributions clear rakhne ka sujhav dunga."
  ),
  jq(
    "jq85",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko apni padhai aur personal interests ke liye samay manage karna hai. Aap kya karenge?",
    "Apni priorities ke hisaab se weekly plan banaunga.",
    "Zaroori kaam pehle karke interests ke liye samay nikaalunga.",
    "Har din ka realistic target banaunga.",
    "Apne schedule ko review karke zaroorat ke hisaab se badalta rahunga."
  ),
  jq(
    "jq86",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko apne naye subject mein interest hai, lekin abhi aapko nahi pata ki usmein aap kitna achha kar sakte hain. Aap kya karenge?",
    "Us subject se judi chhoti activity try karunga.",
    "Uske basic topics padhkar dekhunga ki kya mujhe interesting lagta hai.",
    "Teacher se poochhunga ki us subject mein kis tarah ka kaam hota hai.",
    "Apni interest aur current strengths ko samajhkar agla step decide karunga."
  ),
  jq(
    "jq87",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko kisi school ya ghar ke kaam mein do logon ne alag-alag help maangi hai. Aap kya karenge?",
    "Dono ki zaroorat samajhkar pehle urgent kaam chununga.",
    "Apne available time ke hisaab se dono ko help karne ka plan banaunga.",
    "Agar dono kaam ek saath mumkin nahi hain, to clearly bataunga aur alternative suggest karunga.",
    "Dono se baat karke decide karunga ki kis tarah help sabse useful hogi."
  ),
  jq(
    "jq88",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko pata chalta hai ki aapki kisi skill mein improvement ki zaroorat hai. Aap kya karenge?",
    "Skill ko improve karne ke liye regular practice karunga.",
    "Feedback lekar apne improvement areas samjhunga.",
    "Us skill ko chhote tasks mein use karke experience badhaunga.",
    "Kisi achhe example ya mentor se seekhne ka tareeka dhoondhunga."
  ),
  jq(
    "jq89",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapke liye kisi kaam mein success ka sabse meaningful matlab kya hai?",
    "Apne goal ko mehnat aur planning se poora karna.",
    "Kuch naya seekhna aur apni ability improve karna.",
    "Doosron ke saath milkar useful result banana.",
    "Apne kaam ki quality aur responsibility par garv mehsoos karna."
  ),
  jq(
    "jq90",
    "Category H: Values, Motivation & Future Goals",
    "personality",
    "Aapko ek naya goal choose karna hai jise aap agle kuch mahino mein achieve kar sakein. Aap kya karenge?",
    "Aisa goal chununga jo meri kisi important skill ko improve kare.",
    "Aisa goal chununga jo meri curiosity ko explore karne de.",
    "Aisa goal chununga jisse school, ghar ya community mein useful contribution ho.",
    "Aisa goal chununga jise main apne available time aur resources mein poora kar sakun."
  ),
  jq(
    "jq91",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Jab aap kisi activity mein achha perform karte hain, to aap kaise samajhte hain ki aapki strength kya hai?",
    "Dekhta hoon ki activity ka kaunsa part mujhe naturally achha laga.",
    "Feedback se samajhta hoon ki meri kaunsi ability useful thi.",
    "Apne kaam ke result ko review karke strengths identify karta hoon.",
    "Alag-alag activities try karke apni strengths compare karta hoon."
  ),
  jq(
    "jq92",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko apne future subject choices ke baare mein sochna hai. Sabse pehle kya explore karna chahenge?",
    "Kaunse topics aur activities mujhe genuinely interesting lagte hain.",
    "Kaunse subjects meri reasoning, creativity ya practical skills se match karte hain.",
    "Kaunse subjects aage alag-alag courses aur career paths kholte hain.",
    "Teacher ya counsellor ke saath apni interests, performance aur options discuss karna."
  ),
  jq(
    "jq93",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko kisi class activity mein apni baat sabke saamne rakhni hai. Aap kaise taiyari karenge?",
    "Main points likhkar unhe achhe se organize karunga.",
    "Pehle chhote group mein practice karunga.",
    "Examples ya visuals tayyar karunga taaki baat clear ho.",
    "Topic ko achhe se samajhkar possible questions ki practice karunga."
  ),
  jq(
    "jq94",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko apni kisi strength ka use karke doosron ki help karne ka mauka milta hai. Aap kya karenge?",
    "Jo topic mujhe achha samajh aata hai, use kisi ko explain karunga.",
    "Kisi group ko organize karne ya plan banane mein help karunga.",
    "Creative ya practical solution banane mein contribute karunga.",
    "Pehle saamne wale ki need samajhkar uske hisaab se help karunga."
  ),
  jq(
    "jq95",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko koi future career interesting lagta hai, lekin aap uske baare mein zyada nahi jaante. Aapka agla step kya hoga?",
    "Us career mein roz kaam kis tarah hota hai, yeh jaanunga.",
    "Uske liye zaroori subjects aur skills ke baare mein information lunga.",
    "Us field mein kaam karne wale ya guide kar sakne wale vyakti se baat karunga.",
    "Us field se judi chhoti activity try karke apni interest explore karunga."
  ),
  jq(
    "jq96",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko kisi bade goal ko achieve karne ke liye ek nayi skill seekhni hai. Aap kaise shuru karenge?",
    "Skill ke basics seekhkar chhoti practice karunga.",
    "Goal tak pahunchne ke liye learning steps ki list banaunga.",
    "Kisi mentor ya teacher se suitable learning resources poochhunga.",
    "Ek chhota project choose karke us par kaam karte hue seekhunga."
  ),
  jq(
    "jq97",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Jab aapko koi important decision lena hota hai, to aap apni choice ko kaise check karte hain?",
    "Dekhta hoon ki choice mere goal se kitni match karti hai.",
    "Options ke fayde aur limitations compare karta hoon.",
    "Reliable information aur experienced logon ki advice leta hoon.",
    "Sochta hoon ki decision ka mere aur doosron par kya asar ho sakta hai."
  ),
  jq(
    "jq98",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko ek aisa project choose karna hai jo aapko agle level par seekhne mein help kare. Aap kya chunenge?",
    "Aisa project jisme research aur information ko samajhna ho.",
    "Aisa project jisme kuch design, create ya build karna ho.",
    "Aisa project jisme planning, data ya problem-solving ho.",
    "Aisa project jisme teamwork aur kisi real need ka solution ho."
  ),
  jq(
    "jq99",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aapko lagta hai ki aapke interests samay ke saath badal sakte hain. Aap apne future plans ko kaise dekhenge?",
    "Ek direction chununga aur naye experiences se use refine karta rahunga.",
    "Alag subjects aur activities explore karke apni understanding badhaunga.",
    "Apni progress aur interests ko samay-samay par review karunga.",
    "Guidance lekar options samajhunga aur zaroorat par plan badlunga."
  ),
  jq(
    "jq100",
    "Category I: Self-Awareness, Confidence & Future Readiness",
    "personality",
    "Aptora AI se aapko apni subject aur future planning mein sabse useful kis tarah ki guidance lagegi?",
    "Meri interests aur strengths se match karne wale subjects samajhna.",
    "Mujhe kin skills par kaam karna chahiye, iska practical plan paana.",
    "Subjects se jude possible courses aur career options explore karna.",
    "Meri interests, strengths aur goals ko mila kar step-by-step guidance paana."
  ),
];

export const ALL_QUESTIONS: Question[] = [...QUESTIONS, ...JUNIOR_QUESTIONS, ...GRADUATE_QUESTIONS, ...JOB_SEEKER_QUESTIONS, ...WORKING_PROFESSIONAL_QUESTIONS, ...BUSINESS_OWNER_QUESTIONS, ...PARENTS_QUESTIONS];

export const SECTION_META: Record<
  QuestionCategory,
  { title: string; titleHi: string; titleHinglish: string; emoji: string; color: string }
> = {
  mindset: { title: "Mindset Lab", titleHi: "माइंडसेट लैब", titleHinglish: "Mindset Lab", emoji: "1", color: "#7C3AED" },
  aptitude_logical: { title: "Logic Arena", titleHi: "लॉजिक अखाड़ा", titleHinglish: "Logic Arena", emoji: "2", color: "#2563EB" },
  aptitude_numerical: { title: "Number Quest", titleHi: "नंबर क्वेस्ट", titleHinglish: "Number Quest", emoji: "3", color: "#0891B2" },
  interest: { title: "Interest Map", titleHi: "रुचि मानचित्र", titleHinglish: "Interest Map", emoji: "4", color: "#DB2777" },
  personality: { title: "Personality Pulse", titleHi: "पर्सनालिटी पल्स", titleHinglish: "Personality Pulse", emoji: "5", color: "#059669" },
};

export function questionsForTrack(track: Track) {
  return ALL_QUESTIONS.filter((q) => q.track === track);
}

export function questionsByCategory(track: Track = "senior") {
  const map: Record<QuestionCategory, Question[]> = {
    mindset: [],
    aptitude_logical: [],
    aptitude_numerical: [],
    interest: [],
    personality: [],
  };
  for (const qn of questionsForTrack(track)) map[qn.category].push(qn);
  return map;
}
