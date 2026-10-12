const fs = require('fs');
const path = require('path');

const rawSeniorText = `Q1. Jab kisi difficult chapter ka concept samajh nahi aata, aap sabse pehle kya karte hain?
A. Concept ko chhote parts mein todkar samajhta hoon
B. Ek practical example dhoondhta hoon
C. Teacher ya friend se specific doubt poochhta hoon
D. Alag explanation padhkar compare karta hoon
Q2. Kisi project ke results expected nahi aate. Aapka pehla step kya hoga?
A. Data aur steps dobara check karunga
B. Possible reasons ki list banaunga
C. Kisi teammate se apna approach review karwaunga
D. Naya method try karke compare karunga
Q3. Aapke paas ek hi problem solve karne ke teen tareeke hain. Kaise choose karenge?
A. Evidence aur logic compare karke
B. Time aur resources dekhkar
C. Har option ka small test karke
D. Experienced person ki advice lekar
Q4. Ek group assignment mein information aapas mein match nahi kar rahi. Aap kya karenge?
A. Original sources verify karunga
B. Differences ko table mein arrange karunga
C. Group se assumptions discuss karunga
D. Reliable source milne tak conclusion hold karunga
Q5. Aapko ek monthly budget banana hai. Sabse useful starting point kya hoga?
A. Income aur fixed expenses note karna
B. Needs aur wants ko alag karna
C. Pichhle kharchon ka pattern dekhna
D. Possible unexpected costs include karna
Q6. Kisi online claim par log alag-alag opinions de rahe hain. Aap kaise judge karenge?
A. Original source aur evidence check karunga
B. Multiple reliable sources compare karunga
C. Claim ke logic aur assumptions dekhunga
D. Jab tak clarity na ho, conclusion share nahi karunga
Q7. Ek science ya commerce problem mein answer galat aa raha hai. Aap kya karenge?
A. Calculation ke steps trace karunga
B. Formula ya method dobara samajhunga
C. Similar solved example se compare karunga
D. Ek alternate method se solve karunga
Q8. Aapko school event ke liye limited time mein kaam plan karna hai. Kaise shuru karenge?
A. Tasks aur deadlines list karunga
B. Sabse critical task pehle identify karunga
C. Team ki availability check karunga
D. Plan banakar time estimate test karunga
Q9. Kisi decision ke do options ke benefits similar hain. Aap kya dekhna chahenge?
A. Long-term impact
B. Risk aur uncertainty
C. Available evidence
D. Meri priorities ke saath fit
Q10. Aapko ek unfamiliar topic par presentation banani hai. Aap information kaise organize karenge?
A. Main question aur subtopics define karunga
B. Reliable sources se key facts collect karunga
C. Ideas ke beech connections map karunga
D. Audience ke questions se structure decide karunga
Q11. Naya skill seekhte waqt aapko kis tarah ki shuruaat sabse helpful lagti hai?
A. Step-by-step explanation
B. Khud karke dekhna
C. Real-life example dekhna
D. Kisi knowledgeable person se discuss karna
Q12. Aap kisi topic mein interest feel karte hain lekin syllabus mein nahi hai. Kya karenge?
A. Introductory material padhunga
B. Chhota experiment ya project karunga
C. Us field ke logon ke experiences dekhunga
D. Topic ko apne current subjects se connect karunga
Q13. Aapko yaad ki hui information jaldi bhool jaati hai. Aap kya try karenge?
A. Regular spaced revision
B. Practice questions solve karna
C. Concept ko apni language mein explain karna
D. Flashcards ya visual notes banana
Q14. Kisi lecture ka ek part confusing hai. Aap kaise proceed karenge?
A. Usi waqt note karke clarification loonga
B. Lecture ke baad trusted resource dekhoonga
C. Related example solve karunga
D. Topic ko peer ke saath discuss karunga
Q15. Aapko ek long-term assignment diya gaya hai. Kaunsa learning approach choose karenge?
A. Weekly milestones set karunga
B. Pehle prototype ya rough draft banaunga
C. Research se scope clear karunga
D. Feedback lekar direction refine karunga
Q16. Aapko do naye subjects explore karne ka chance milta hai. Kaise decide karenge?
A. Dono ke introductory topics try karunga
B. Apne interests se relation dekhunga
C. Aage ke courses aur applications check karunga
D. Teachers ya students se unka experience poochhunga
Q17. Jab koi concept real life se connect hota hai, aap kya karte hain?
A. Uske aur examples dhoondhta hoon
B. Us concept ka practical use try karta hoon
C. Underlying principle samajhne ki koshish karta hoon
D. Kisi aur ko example dekar explain karta hoon
Q18. Aapki study routine kaam nahi kar rahi. Aap kya badlenge?
A. Study blocks aur breaks adjust karunga
B. Distractions identify karke reduce karunga
C. Different study technique test karunga
D. Progress track karke routine revise karunga
Q19. Aap kisi expert ki baat sunte hain jo aapki understanding se alag hai. Aap kya karenge?
A. Unka reasoning aur evidence samajhunga
B. Apne sources verify karunga
C. Clarifying questions poochhunga
D. Evidence ke basis par apni view update karunga
Q20. Aapko ek difficult skill mein progress slow lagti hai. Kya helpful hoga?
A. Skill ko smaller steps mein divide karna
B. Regular short practice karna
C. Specific feedback lena
D. Progress ko pehle ke attempts se compare karna
Q21. Aapko important submission aur family commitment ek hi din manage karne hain. Kya karenge?
A. Dono ki timing aur urgency clear karunga
B. Jaldi se realistic schedule banaunga
C. Family se expectations discuss karunga
D. Zaroorat par support ya extension maangunga
Q22. Friends kisi decision ke liye pressure kar rahe hain lekin aap unsure hain. Aap kya karenge?
A. Apni concerns clearly bataunga
B. Decision lene se pehle facts check karunga
C. Trusted person se advice loonga
D. Pressure ke bajaye apni values ke hisaab se choose karunga
Q23. Aap group project mein apna promised task time par complete nahi kar pa rahe. Kya karenge?
A. Team ko jaldi inform karunga
B. Remaining work ka realistic plan doonga
C. Help ya task adjustment request karunga
D. Quality compromise kiye bina priority set karunga
Q24. Aapko pata chalta hai ki aapne report mein galat information likh di. Kya karenge?
A. Error verify karke correct karunga
B. Jin logon par effect pada unhe bataunga
C. Correction ka source mention karunga
D. Future mein verification step add karunga
Q25. Aapko limited money se course ya equipment choose karna hai. Kaise decide karenge?
A. Long-term usefulness compare karunga
B. Free ya low-cost alternatives check karunga
C. Apni current learning need dekhoonga
D. Budget aur future expenses calculate karunga
Q26. Kisi opportunity ka benefit achha hai lekin conditions unclear hain. Kya karenge?
A. Terms detail mein padhunga
B. Questions poochhkar clarity loonga
C. Risks aur commitments compare karunga
D. Decision se pehle trusted advice loonga
Q27. Aapka plan fail hone se doosre log bhi affect hue. Aapka response kya hoga?
A. Responsibility accept karunga
B. Impact kam karne ke steps loonga
C. Team ke saath lessons review karunga
D. Updated plan aur timeline share karunga
Q28. Aapko ek task karne ke liye aisa shortcut milta hai jo rules ke against ho sakta hai. Kya karenge?
A. Rules aur consequences verify karunga
B. Safe aur acceptable alternative dhoondhunga
C. Concern responsible person ko bataunga
D. Deadline ke liye honest adjustment maangunga
Q29. Do achhe options mein se ek chunna hai aur dono sab kuch satisfy nahi karte. Kya karenge?
A. Must-have priorities rank karunga
B. Trade-offs clearly likhunga
C. Long-term goals se compare karunga
D. Decision ki uncertainty accept karke choose karunga
Q30. Aapko kisi important decision ke baad doubt hota hai. Kya karenge?
A. Decision ke reasons review karunga
B. Nayi information aaye to revise karunga
C. Outcome se seekhne ke points note karunga
D. Trusted feedback loonga, phir overthinking rokunga
Q31. Group discussion mein do members ek doosre ki baat nahi sun rahe. Aap kya karenge?
A. Dono ki baat alag-alag summarize karunga
B. Shared goal ya common point dhoondhunga
C. Discussion ke clear rules suggest karunga
D. Neutral questions se issue clarify karunga
Q32. Aapko apna idea aise person ko samjhana hai jo topic nahi jaanta. Kaise samjhayenge?
A. Simple language aur example use karunga
B. Visual ya diagram banaunga
C. Unki understanding check karunga
D. Main point pehle aur details baad mein doonga
Q33. Team member apna task baar-baar late karta hai. Aap kya karenge?
A. Private mein reason samajhne ki koshish karunga
B. Task aur deadline clear karunga
C. Support ya workload adjustment discuss karunga
D. Team ko impact batakar practical solution propose karunga
Q34. Aapko feedback milta hai ki aapki presentation unclear thi. Aap kya karenge?
A. Specific example poochhunga
B. Structure aur key message improve karunga
C. Practice karke kisi se review loonga
D. Visuals aur language audience ke hisaab se badlunga
Q35. Team mein aapki opinion majority se different hai. Kya karenge?
A. Apne reasons evidence ke saath rakhunga
B. Doosron ke concerns samajhunga
C. Small test ya comparison suggest karunga
D. Final decision support karunga agar fair process follow hua
Q36. Aap kisi classmate ko topic samjha rahe hain aur woh samajh nahi pa raha. Kya karenge?
A. Different example use karunga
B. Unse poochhunga kis part mein difficulty hai
C. Steps ko aur simple banaunga
D. Unhe khud explain karne ka chance doonga
Q37. Team project mein credit distribution unfair lag raha hai. Kya karenge?
A. Contributions ka factual record share karunga
B. Team se calmly baat karunga
C. Roles aur ownership pehle clear karne ka suggestion doonga
D. Zaroorat par teacher se neutral guidance loonga
Q38. Aapko kisi senior ya teacher se help maangni hai. Kaise approach karenge?
A. Question aur context pehle prepare karunga
B. Apni koshish aur specific gap bataunga
C. Unki availability ka respect karunga
D. Jo advice mile use follow-up mein summarize karunga
Q39. Ek group member bilkul quiet hai. Aap kya karenge?
A. Usse comfortable tareeke se opinion poochhunga
B. Written ideas share karne ka option doonga
C. Uski interest ke hisaab se role suggest karunga
D. Bina pressure ke participation ka space doonga
Q40. Discussion heated ho rahi hai. Aap kya karenge?
A. Tone calm rakhunga
B. Facts aur assumptions alag karunga
C. Short break suggest karunga
D. Issue ko shared goal ke around wapas launga
Q41. Exam ya project mein pehla attempt unsuccessful raha. Aap kya karenge?
A. Mistakes analyze karunga
B. Naya strategy try karunga
C. Practice schedule banaunga
D. Feedback lekar next attempt target karunga
Q42. Aapka carefully made plan achanak change ho gaya. Kya karenge?
A. New constraints samajhunga
B. Priority tasks dobara set karunga
C. Alternative route dhoondhunga
D. Affected logon ko update karunga
Q43. Aap kisi skill mein doosron se slow progress kar rahe hain. Kya karenge?
A. Apni progress track karunga
B. Practice method review karunga
C. Specific feedback loonga
D. Realistic milestone set karunga
Q44. Aapko ek repetitive task karna hai jiska result late milega. Kaise continue karenge?
A. Small milestones banaunga
B. Routine aur reminders set karunga
C. Progress ka evidence record karunga
D. Task ko larger purpose se connect karunga
Q45. Kisi project ke beech mein resources kam ho gaye. Kya karenge?
A. Essential requirements identify karunga
B. Low-cost alternatives dhoondhunga
C. Scope ko realistic banaunga
D. Team ya mentor se resources ke options discuss karunga
Q46. Aapko public mein mistake ho jaati hai. Aapka response kya hoga?
A. Mistake acknowledge karke correct karunga
B. Usse seekhne ka point identify karunga
C. Next time ke liye preparation improve karunga
D. Ek mistake ko apni overall ability ka verdict nahi maanunga
Q47. Naya environment aapko initially uncomfortable lagta hai. Kya karenge?
A. Observe karke norms samajhunga
B. Ek-do logon se conversation start karunga
C. Chhote achievable goals set karunga
D. Help ya orientation maangunga
Q48. Aapko ek task ke liye repeated rejection mil raha hai. Kya karenge?
A. Feedback patterns identify karunga
B. Approach refine karke phir try karunga
C. Alternative opportunities explore karunga
D. Check karunga ki goal ab bhi meri priorities se match karta hai
Q49. Aapka motivation kam ho gaya hai. Kya karenge?
A. Goal ka reason dobara review karunga
B. Task ko chhote steps mein todunga
C. Rest aur routine balance karunga
D. Progress ya accountability partner use karunga
Q50. Unexpected result se aapki assumption galat sabit hoti hai. Kya karenge?
A. Apni assumption update karunga
B. Naya evidence collect karunga
C. Method ki limitations samajhunga
D. Next attempt ko improved hypothesis ke saath design karunga
Q51. Aapko apne career interest ka abhi clear idea nahi hai. Aap kaise explore karenge?
A. Different fields ke introductory projects try karunga
B. Professionals ke day-to-day work ke baare mein jaanunga
C. Subjects aur courses ke options compare karunga
D. Apni activities aur interests ka record banaunga
Q52. Aapko ek career attractive lagta hai, lekin uski daily reality nahi pata. Kya karenge?
A. Job shadowing ya interview ka chance dhoondhunga
B. Reliable career information research karunga
C. Us field ki beginner activity try karunga
D. Required study aur skills map karunga
Q53. Aapke interests aur family ki career preference alag hain. Kya karenge?
A. Apne reasons aur strengths explain karunga
B. Family ki concerns samajhunga
C. Courses, costs aur career paths ka evidence collect karunga
D. Counsellor ya trusted mentor ke saath options discuss karunga
Q54. Aapko creative aur analytical dono tarah ke tasks pasand hain. Kya karenge?
A. Dono ko combine karne wale fields explore karunga
B. Dono type ke projects try karunga
C. Dekhunga kis type ka work mujhe zyada energize karta hai
D. Course requirements aur future pathways compare karunga
Q55. Kisi career ke baare mein social media par bahut high salary claims hain. Aap kya karenge?
A. Reliable salary data aur range check karunga
B. Entry-level aur experienced roles compare karunga
C. Required skills aur competition samajhunga
D. Ek source par depend nahi karunga
Q56. Aapko internship ya volunteering ka chance milta hai. Kaise choose karenge?
A. Learning opportunities compare karunga
B. Role aur responsibilities clear karunga
C. Safety, timing aur travel practicalities check karunga
D. Apne longer-term interests se relevance dekhunga
Q57. Aapko do courses pasand hain, par ek hi choose kar sakte hain. Kya karenge?
A. Course content aur teaching style compare karunga
B. Future pathways aur flexibility check karunga
C. Cost, location aur duration compare karunga
D. Short trial ya sample lesson explore karunga
Q58. Kisi field mein success ke liye required skills unclear hain. Kya karenge?
A. Job descriptions aur course requirements compare karunga
B. Field ke logon se poochhunga
C. Beginner project se current skill gaps identify karunga
D. Skills ko priority order mein plan karunga
Q59. Aapko ek career mein interest hai lekin us field ke baare mein stereotypes sunte hain. Kya karenge?
A. Actual work aur evidence research karunga
B. Different people ke experiences sununga
C. Apni strengths aur constraints evaluate karunga
D. Ek chhota exposure experience dhoondhunga
Q60. Career options shortlist karte waqt sabse useful evidence kya hoga?
A. Mere interests aur activities ka experience
B. Required education aur skills
C. Work environment aur daily tasks
D. Realistic opportunities, costs aur constraints
Q61. Aapke liye successful project ka sabse important outcome kya ho sakta hai?
A. Useful problem solve hona
B. Naya skill ya knowledge develop hona
C. Team ne milkar achha result dena
D. High-quality result aur recognition milna
Q62. Aapko do opportunities milti hain: ek secure aur ek uncertain lekin interesting. Kya karenge?
A. Risk aur benefits compare karunga
B. Small trial se uncertainty reduce karunga
C. Apni financial aur personal situation dekhunga
D. Long-term learning value compare karunga
Q63. Aap kisi kaam ko tab meaningful maante hain jab...
A. Woh kisi real need ko address kare
B. Mujhe kuch naya seekhne ko mile
C. Main apni strengths use kar sakun
D. Uska result measurable aur useful ho
Q64. Team ka result achha hai lekin process unfair tha. Aap kya karenge?
A. Process concern respectfully raise karunga
B. Affected people ki perspective samajhunga
C. Fairer process suggest karunga
D. Future work ke liye clear standards propose karunga
Q65. Aapko ek task choose karna hai: easy aur familiar ya challenging aur new. Kya karenge?
A. Current goals ke hisaab se choose karunga
B. Challenge ka risk aur learning compare karunga
C. Pehle small trial karunga
D. Available support aur time dekhunga
Q66. Aapke liye work-life balance ka matlab kya hoga?
A. Responsibilities aur rest ka realistic balance
B. Personal relationships aur health ke liye time
C. Flexible routine aur priorities
D. Meaningful work ke saath sustainable pace
Q67. Aap kisi cause ko support karna chahte hain. Kaise decide karenge?
A. Cause ki actual needs research karunga
B. Apne skills se useful contribution dhoondhunga
C. Trusted organization verify karunga
D. Time aur resources ke hisaab se commitment choose karunga
Q68. Aapko achievement ka credit milta hai jab team ne bhi contribute kiya tha. Kya karenge?
A. Team contributions acknowledge karunga
B. Apna specific role honestly explain karunga
C. Team ko appreciation share karunga
D. Future mein roles aur credit clear rakhunga
Q69. Aapke liye learning aur earning ke beech trade-off aaye to kya dekhna chahenge?
A. Immediate financial need
B. Long-term skill growth
C. Opportunity ki quality aur credibility
D. Alternative paths jo dono ko balance kar sakein
Q70. Aap apne liye meaningful goal kaise identify karenge?
A. Apni values aur interests reflect karunga
B. Goal ka practical impact imagine karunga
C. Trusted logon se perspective loonga
D. Small experiment se interest test karunga
Q71. Aap apni strongest skills kaise identify karenge?
A. Repeated activities jahan main engaged rehta hoon
B. Feedback aur results ke patterns
C. Different tasks try karke compare karna
D. Apne difficult aur easy tasks ka reflection
Q72. Koi task aapko energy deta hai, lekin result average hai. Aap kya samjhenge?
A. Practice se skill improve ho sakti hai
B. Interest aur current ability alag cheezein hain
C. Feedback se next step clear ho sakta hai
D. Task ka different role bhi explore kar sakta hoon
Q73. Aapko feedback milta hai jo aapki self-image se match nahi karta. Kya karenge?
A. Specific examples poochhunga
B. Different sources ka feedback compare karunga
C. Time ke saath apna behavior observe karunga
D. Useful point ko test karke dekhunga
Q74. Aapko pata chalta hai ki aap pressure mein jaldi decisions lete hain. Kya karenge?
A. Pause aur checklist use karunga
B. High-pressure situations ka pattern note karunga
C. Trusted person se review karwaunga
D. Decision ke baad outcomes reflect karunga
Q75. Aapko apni ek weakness par kaam karna hai. Kaise start karenge?
A. Specific behavior define karunga
B. Small practice target set karunga
C. Feedback aur progress track karunga
D. Support ya learning resource dhoondhunga
Q76. Aapko solo work aur group work dono karne hain. Kaise decide karenge kis task mein kya best hai?
A. Task ki complexity dekhunga
B. Required perspectives aur skills dekhunga
C. Apni focus needs samajhunga
D. Deadline aur coordination cost compare karunga
Q77. Aapko lagta hai ki aapki interest change ho rahi hai. Kya karenge?
A. Recent experiences reflect karunga
B. Naye options explore karunga
C. Purane goals ko updated priorities se compare karunga
D. Decision se pehle time aur evidence doonga
Q78. Aap apni progress ko meaningful tareeke se kaise measure karenge?
A. Starting point se compare karunga
B. Specific skills ke milestones track karunga
C. Feedback aur real outputs dekhoonga
D. Consistency aur learning dono note karunga
Q79. Koi task aapko difficult lagta hai kyunki aapko help maangne mein hesitation hoti hai. Kya karenge?
A. Specific question prepare karunga
B. Trusted person se small help maangunga
C. Pehle khud try karke gap identify karunga
D. Help ko learning strategy samajhunga
Q80. Aapko apni preference aur actual performance mein difference dikhta hai. Kya karenge?
A. Dono ko alag-alag note karunga
B. More practice se performance test karunga
C. Feedback aur results compare karunga
D. Interest ke saath required effort bhi consider karunga
Q81. Agle 6 mahine ke liye ek important goal set karna hai. Kaise shuru karenge?
A. Clear outcome define karunga
B. Goal ko monthly milestones mein todunga
C. Available time aur resources check karunga
D. Progress review dates set karunga
Q82. Aapke exams, applications aur personal commitments ek saath aa rahe hain. Kya karenge?
A. Sab deadlines ek jagah likhunga
B. Urgency aur impact ke basis par prioritize karunga
C. Weekly realistic schedule banaunga
D. Zaroorat par help ya adjustment maangunga
Q83. Aapko higher education ke liye options shortlist karne hain. Kya compare karenge?
A. Course content aur eligibility
B. Cost, scholarships aur location
C. Teaching quality aur practical exposure
D. Future pathways aur flexibility
Q84. Aap ek skill-building plan bana rahe hain. Kaunsa plan zyada workable hoga?
A. Fixed weekly practice slots
B. Project-based learning with milestones
C. Course plus feedback from a mentor
D. Multiple small resources with progress tracking
Q85. Aapko apne future plan ke liye backup option banana hai. Kya karenge?
A. Main plan ke risks identify karunga
B. Transferable skills build karunga
C. Related alternative courses ya paths shortlist karunga
D. Review points set karunga jahan plan adjust ho sake
Q86. Aapko ek opportunity ke liye application submit karni hai. Kaise prepare karenge?
A. Requirements aur deadline verify karunga
B. Apne relevant examples collect karunga
C. Application ko review karwaunga
D. Submission ke baad follow-up plan banaunga
Q87. Aapke goal ke liye abhi ek important skill missing hai. Kya karenge?
A. Skill ka current level assess karunga
B. Beginner learning path choose karunga
C. Practice project set karunga
D. Feedback se progress check karunga
Q88. Aapko financial constraints ki wajah se preferred course mushkil lagta hai. Kya karenge?
A. Scholarship aur financial aid options check karunga
B. Alternative credible institutions compare karunga
C. Lower-cost learning resources explore karunga
D. Long-term costs aur realistic earning paths evaluate karunga
Q89. Aap ek saal baad apni progress review kar rahe hain. Kya evidence dekhenge?
A. Skills aur completed projects
B. Interests aur priorities mein changes
C. Feedback aur actual outcomes
D. Goals, effort aur wellbeing ka balance
Q90. Aptora AI ki career guidance se aapko sabse useful output kya lagega?
A. Mere interests aur strengths ka clear summary
B. Subjects aur course pathways ka comparison
C. Skills gap aur practical action plan
D. Career options ke pros, cons aur next steps
Q91. Aapko kisi online article ko apne project mein use karna hai. Kya karenge?
A. Original publisher aur date verify karunga
B. Claim ko doosre reliable sources se compare karunga
C. Author ka evidence aur possible bias check karunga
D. Source ko properly cite karke apne words mein summarize karunga
Q92. Kisi AI tool ne aapko confident answer diya hai lekin source nahi diya. Aap kya karenge?
A. Important facts ko independent sources se verify karunga
B. AI answer ko starting point samjhunga, final proof nahi
C. Missing evidence ke liye specific follow-up poochhunga
D. High-stakes decision ke liye qualified human guidance loonga
Q93. Aapko group project mein kisi aur ka content copy karne ka suggestion milta hai. Kya karenge?
A. Original source ka credit dene aur paraphrase karne ka suggestion doonga
B. Team ko academic integrity rules check karne ko kahunga
C. Apna original contribution add karunga
D. Deadline ke liye teacher se honest guidance maangunga
Q94. Kisi online opportunity mein personal information maangi ja rahi hai. Kya karenge?
A. Organization aur website ki authenticity verify karunga
B. Privacy policy aur information requirement check karunga
C. Trusted adult ya mentor se advice loonga
D. Unnecessary sensitive details share nahi karunga
Q95. Aapko kisi social issue par strong claim dikhta hai. Kaise respond karenge?
A. Evidence aur context verify karunga
B. Affected logon ke different perspectives samajhunga
C. Reliable sources se claim compare karunga
D. Verification se pehle usse fact ki tarah forward nahi karunga
Q96. Aap ek team ke liye shared digital files organize kar rahe hain. Kya choose karenge?
A. Clear folder names aur version labels
B. Access permissions ko role ke hisaab se set karna
C. Important changes ka record rakhna
D. Backup aur final-file location clearly define karna
Q97. Aapke paas online course choose karne ke liye do options hain. Kaise verify karenge?
A. Provider aur instructor credentials check karunga
B. Syllabus, practice aur support compare karunga
C. Independent reviews aur sample lesson dekhoonga
D. Total cost aur refund conditions padhunga
Q98. Aapko kisi sensitive team issue par message bhejna hai. Kya karenge?
A. Facts aur purpose ko clearly likhunga
B. Private channel choose karunga
C. Tone ko respectful rakhkar send karne se pehle review karunga
D. Zaroorat par direct conversation prefer karunga
Q99. Kisi project ka data collect karte waqt participants ki privacy kaise protect karenge?
A. Sirf required information collect karunga
B. Purpose aur consent clearly explain karunga
C. Personal identifiers ko secure aur limited access mein rakhunga
D. Data ko kitne time tak rakhna hai, pehle define karunga
Q100. Aap kisi naye tool ya technology ko use karna chahte hain. Kaise decide karenge ki woh suitable hai?
A. Apni actual need aur expected benefit define karunga
B. Privacy, security aur reliability check karunga
C. Small test karke limitations samajhunga
D. Cost, accessibility aur alternatives compare karunga`;

const lines = rawSeniorText.split(/\r?\n/);
const questions = [];
let currentQ = null;

for (let line of lines) {
  line = line.trim();
  if (!line) continue;
  
  const qMatch = line.match(/^Q(\d+)\.\s*(.+)$/);
  if (qMatch) {
    if (currentQ) questions.push(currentQ);
    const num = parseInt(qMatch[1], 10);
    currentQ = {
      num,
      questionText: qMatch[2].trim(),
      options: {}
    };
    continue;
  }
  
  const optMatch = line.match(/^([A-D])\.\s*(.+)$/);
  if (optMatch && currentQ) {
    const key = optMatch[1].toLowerCase();
    currentQ.options[key] = optMatch[2].trim();
  }
}
if (currentQ) questions.push(currentQ);

console.log('Parsed senior questions count:', questions.length);

if (questions.length !== 100) {
  console.error('ERROR: Expected 100 questions, got', questions.length);
  process.exit(1);
}

for (let i = 0; i < 100; i++) {
  const q = questions[i];
  if (q.num !== i + 1) {
    console.error('ERROR: Sequence mismatch at', i, 'expected', (i+1), 'got', q.num);
    process.exit(1);
  }
  for (const k of ['a', 'b', 'c', 'd']) {
    if (!q.options[k]) {
      console.error('ERROR: Q' + q.num + ' missing option ' + k);
      process.exit(1);
    }
  }
}

console.log('All 100 senior questions and all 4 options A-D validated successfully!');

function getSeniorCategoryInfo(num) {
  if (num >= 1 && num <= 10) {
    return {
      group: 'Analytical Thinking & Problem Solving',
      category: 'aptitude_logical'
    };
  } else if (num >= 11 && num <= 20) {
    return {
      group: 'Learning Style & Curiosity',
      category: 'mindset'
    };
  } else if (num >= 21 && num <= 30) {
    return {
      group: 'Decision Making & Responsibility',
      category: 'aptitude_numerical'
    };
  } else if (num >= 31 && num <= 40) {
    return {
      group: 'Communication & Collaboration',
      category: 'personality'
    };
  } else if (num >= 41 && num <= 50) {
    return {
      group: 'Persistence & Adaptability',
      category: 'mindset'
    };
  } else if (num >= 51 && num <= 60) {
    return {
      group: 'Interests & Career Exploration',
      category: 'interest'
    };
  } else if (num >= 61 && num <= 70) {
    return {
      group: 'Values & Motivation',
      category: 'personality'
    };
  } else if (num >= 71 && num <= 80) {
    return {
      group: 'Self-Awareness & Strengths',
      category: 'personality'
    };
  } else if (num >= 81 && num <= 90) {
    return {
      group: 'Planning & Future Readiness',
      category: 'interest'
    };
  } else {
    return {
      group: 'Digital Responsibility & Information Judgment',
      category: 'aptitude_logical'
    };
  }
}

let tsCode = `// ============================================================================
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

export const QUESTIONS: Question[] = [\n`;

for (const q of questions) {
  const id = 'sq' + String(q.num).padStart(2, '0');
  const catInfo = getSeniorCategoryInfo(q.num);
  const escapeStr = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  
  tsCode += `  sq(\n    "${id}",\n    "${escapeStr(catInfo.group)}",\n    "${catInfo.category}",\n    "${escapeStr(q.questionText)}",\n    "${escapeStr(q.options.a)}",\n    "${escapeStr(q.options.b)}",\n    "${escapeStr(q.options.c)}",\n    "${escapeStr(q.options.d)}"\n  ),\n`;
}

tsCode += `];\n`;

fs.writeFileSync('scripts/senior_questions_gen.ts', tsCode, 'utf8');
console.log('Generated scripts/senior_questions_gen.ts successfully! Size:', tsCode.length, 'bytes');
