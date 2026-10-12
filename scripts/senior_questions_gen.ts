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
  return {
    id,
    track: "senior",
    questionText,
    questionTextHi: questionText,
    questionTextHinglish: questionText,
    category,
    categoryGroup,
    options: [
      opt("a", a, a, {}, a),
      opt("b", b, b, {}, b),
      opt("c", c, c, {}, c),
      opt("d", d, d, {}, d),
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
