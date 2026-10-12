const fs = require('fs');
const path = require('path');

// Raw text from user prompt for Q1 to Q100
const rawText = `Q1. Aapki class ko ek aisi activity banani hai jisse students safai ki importance samajh sakein. Aap kya suggest karenge?
A. Safai ke sahi tareekon ka ek informative chart banana.
B. Class mein ek chhota practical demonstration karna.
C. Students ke saath milkar safai ki daily routine plan karna.
D. Safai se judi ek creative story ya presentation banana.

Q2. Ghar par aapko purane cardboard boxes milte hain. Aap unka useful istemal kaise karenge?
A. Unse books aur stationery rakhne ka organizer banaunga.
B. Unse ek model ya miniature structure banaunga.
C. Unhe alag karke samjhunga ki kaunse parts dobara use ho sakte hain.
D. Family se ideas lekar ghar ke kisi kaam ki cheez banaunga.

Q3. School garden mein paudhon ke liye jagah kam hai. Aapka idea kya hoga?
A. Available jagah ko measure karke arrangement plan karunga.
B. Suitable containers mein paudhe lagane ka idea dunga.
C. Teacher ke saath milkar jagah ka better use dhoondhunga.
D. Paudhon ko sunlight aur paani milne ke hisaab se layout banaunga.

Q4. Aapko kisi difficult topic ko classmates ke liye interesting banana hai. Aap kya karenge?
A. Daily-life examples se topic explain karunga.
B. Ek visual chart ya diagram banaunga.
C. Ek chhoti activity ya demonstration plan karunga.
D. Topic ko chhote parts mein baantkar discussion karunga.

Q5. Aapke school mein paani bachane ke liye ek naya idea dena hai. Aap kis taraf sochenge?
A. Paani ka use kahan zyada hota hai, uska observation karunga.
B. Paani bachane ke liye clear signs aur reminders suggest karunga.
C. Water-saving routine ko students ke saath plan karunga.
D. Rainwater collection jaise practical solutions ke baare mein information dhoondhunga.

Q6. Aapko science activity ke liye ek simple model banana hai. Aap shuruaat kaise karenge?
A. Pehle model ka rough sketch banaunga.
B. Required materials ki list taiyar karunga.
C. Model ke working principle ko samajhkar design banaunga.
D. Ek basic version banakar usmein improvements try karunga.

Q7. School event ke liye aapko ek naya display corner banana hai. Aap kya karna pasand karenge?
A. Theme aur colours ke saath creative layout design karna.
B. Information ko interesting aur easy-to-read format mein arrange karna.
C. Reusable materials se display items banana.
D. Team ke ideas ko jodkar final arrangement plan karna.

Q8. Aap notice karte hain ki classmates ko classroom mein books dhoondhne mein samay lagta hai. Aap kya suggest karenge?
A. Books ko subject-wise arrange karna.
B. Clear labels aur colour-coded sections banana.
C. Books issue aur return karne ka simple system banana.
D. Classmates se unki needs poochhkar suitable arrangement choose karna.

Q9. Aapko ek outdoor activity mein nature ko samajhne ka mauka milta hai. Aap kya explore karna pasand karenge?
A. Paudhon aur patton ke shapes aur patterns observe karna.
B. Alag jagahon par paudhon ki growth compare karna.
C. Natural materials se ek creative artwork banana.
D. Environment ko saaf aur healthy rakhne ke practical ideas sochna.

Q10. Aapko ek useful object design karna hai jo school bag ko better organize kare. Aap kaise contribute karenge?
A. Bag mein rakhi cheezon ke size aur quantity ko samajhunga.
B. Compartments ka ek design sketch banaunga.
C. Paper ya cardboard se sample model banaunga.
D. Students se feedback lekar design improve karunga.

Q11. Aapko ek school notice ko aisa banana hai ki sab students use aasani se samajh sakein. Aap kya karenge?
A. Main points ko simple language mein likhunga.
B. Information ko headings aur sections mein arrange karunga.
C. Relevant illustrations ya symbols add karunga.
D. Students se check karwaunga ki notice clear hai ya nahi.

Q12. Ghar mein study corner ko zyada useful banana hai. Aapka approach kya hoga?
A. Books aur stationery ko need ke hisaab se arrange karunga.
B. Light aur sitting position ko comfortable banane ka plan karunga.
C. Study materials rakhne ke liye simple organizer banaunga.
D. Apni study routine observe karke jagah mein suitable changes karunga.

Q13. Aapke school mein ek community-help activity plan ho rahi hai. Aap kis tarah ka creative contribution dena chahenge?
A. Logon ki zaroorat samajhne ke liye short survey banana.
B. Help activity ke liye clear plan aur schedule tayyar karna.
C. Awareness ke liye poster ya informative material banana.
D. Volunteers ke ideas ko jodkar practical solution develop karna.

Q14. Aapko ek simple experiment ke result ko classmates ke saamne dikhana hai. Aap kya choose karenge?
A. Experiment ke steps ko diagram mein dikhana.
B. Observations ko table ya chart mein present karna.
C. Experiment ko live demonstrate karna.
D. Result ka reason explain karke classmates ke questions lena.

Q15. Aapko apne area mein kisi everyday problem ko improve karne ka chance milta hai. Aap kaise shuru karenge?
A. Problem ko observe karke uske possible reasons samjhunga.
B. Logon se poochhunga ki unhe kis tarah ki difficulty hoti hai.
C. Ek simple solution ka sample ya plan banaunga.
D. Alag ideas compare karke sabse practical option suggest karunga.

Q16. Aapko school ke liye ek chhota schedule banana hai. Kaise decide karenge ki kaunsa kaam pehle hoga?
A. Har kaam ki urgency aur importance compare karunga.
B. Kaamon ko step-by-step sequence mein arrange karunga.
C. Teacher ya team se requirements confirm karunga.
D. Schedule bana kar dekhoonga ki sab kaam ke liye enough time hai.

Q17. Aap ek paper bridge bana rahe hain aur woh rakha hua weight sambhal nahi pa raha. Aap kya karenge?
A. Bridge ke design aur support points check karunga.
B. Paper ko fold karne ka doosra tareeka try karunga.
C. Chhote tests karke dekhoonga ki kis design mein strength badhti hai.
D. Teacher ya teammate se suggestions lekar design improve karunga.

Q18. Aapko school garden ke liye plants ko paani dene ka fair schedule banana hai. Aap kya karenge?
A. Plants ki needs aur available time samajhunga.
B. Students ke beech duties rotate karne ka schedule banaunga.
C. Har duty ke baad completion mark karne ka simple system rakhunga.
D. Team se discuss karke schedule ko practical banaunga.

Q19. Aapko ek chart mein kuch observations compare karne hain. Aap kaise kaam karenge?
A. Information ko categories mein arrange karunga.
B. Similarities aur differences note karunga.
C. Chart banakar patterns ko clearly dikhane ki koshish karunga.
D. Result ko dobara check karunga ki data sahi represent hua hai.

Q20. Aapke group ko ek task poora karne ke liye limited time mila hai. Aap kya karenge?
A. Sabse zaroori steps identify karunga.
B. Team members ke saath kaam divide karunga.
C. Time ke hisaab se simple, achievable plan banaunga.
D. Progress check karke zaroorat par plan adjust karunga.

Q21. Aapko ek school activity ke liye teen kaam karne hain: materials collect karna, model banana aur presentation taiyar karna. Aap kaise plan karenge?
A. Kaamon ko unki zaroorat aur sequence ke hisaab se arrange karunga.
B. Team members ki strengths dekhkar responsibilities baantunga.
C. Har kaam ke liye time fix karke progress check karunga.
D. Pehle team se discuss karke milkar workable plan banaunga.

Q22. Aap notice karte hain ki classroom ki ek shelf par rakhi cheezein baar-baar girti hain. Aap kya karenge?
A. Check karunga ki shelf par weight kaise distribute hua hai.
B. Cheezon ko size aur weight ke hisaab se dobara arrange karunga.
C. Shelf ki stability check karne ke liye teacher ko bataunga.
D. Cheezein rakhne ka aisa arrangement suggest karunga jo aasani se maintain ho.

Q23. Aapko school garden mein kuch paudhon ki growth doosron se kam dikhai deti hai. Aap kaise investigate karenge?
A. Unhe milne wali sunlight aur paani compare karunga.
B. Mitti aur jagah ki conditions observe karunga.
C. Kuch din tak growth ka record banaunga.
D. Observations ko teacher ke saath discuss karke possible reasons samjhunga.

Q24. Group project mein do members ek hi task kar rahe hain, jabki doosra task abhi shuru nahi hua. Aap kya suggest karenge?
A. Sabhi tasks aur unke owners ki list dobara check karna.
B. Team ke saath pending work ko baantna.
C. Har task ki progress clear rakhne ke liye simple tracker banana.
D. Team se discuss karke responsibilities ko fair tareeke se adjust karna.

Q25. Aapko ek craft model banana hai, lekin available material se aapka pehla design nahi ban pa raha. Aap kya karenge?
A. Design ko available material ke hisaab se modify karunga.
B. Dekhunga ki kaunse parts simpler banaye ja sakte hain.
C. Alternative materials ke safe aur practical uses explore karunga.
D. Ek chhota sample bana kar design test karunga.

Q26. Aapko school event ke liye seating arrangement banana hai, taaki sab log aasani se baith sakein aur chalne ki jagah bhi rahe. Aap kya karenge?
A. Available space ko measure karke seating plan banaunga.
B. Logon ki sankhya aur zarooraton ke hisaab se seats arrange karunga.
C. Entry aur exit ke liye clear pathways rakhunga.
D. Plan ko pehle review karke zaroori changes karunga.

Q27. Aapko ek activity mein alag-alag objects ko unki properties ke hisaab se classify karna hai. Aap kaise shuru karenge?
A. Objects ki common properties identify karunga.
B. Ek clear rule chun kar uske according groups banaunga.
C. Objects ko compare karke similarities aur differences note karunga.
D. Grouping ke baad check karunga ki har object sahi group mein hai.

Q28. Aap ghar par apne study materials ko arrange kar rahe hain, lekin zaroori cheezein dhoondhne mein samay lagta hai. Aap kya karenge?
A. Materials ko subject ya use ke hisaab se group karunga.
B. Roz use hone wali cheezon ko aasaan jagah par rakhunga.
C. Labels ya ek simple inventory list banaunga.
D. Kuch din use karke dekhunga aur phir arrangement improve karunga.

Q29. Aapki team ka plan expected result nahi de raha. Aap kaise pata lagayenge ki kya badalna chahiye?
A. Plan aur actual result ko compare karunga.
B. Har step ko review karke problem ka source dhoondhunga.
C. Team members se unke observations aur suggestions lunga.
D. Ek change karke result test karunga, phir agla step decide karunga.

Q30. Aapko ek outdoor school activity ke liye paani, materials aur samay manage karna hai. Aapka approach kya hoga?
A. Zaroori resources ki list aur quantity pehle check karunga.
B. Activity ke steps aur time ka practical schedule banaunga.
C. Backup plan sochunga taaki koi resource kam ho to activity chal sake.
D. Team ke saath responsibilities aur resources ka arrangement confirm karunga.

Q31. Jab aap koi naya concept seekhte hain, to sabse pehle kis cheez se aapko help milti hai?
A. Us concept ka clear explanation aur basic rules.
B. Ek diagram ya visual example.
C. Real-life example ya practical demonstration.
D. Apne sawal poochhkar aur discussion karke samajhna.

Q32. Aapko ek nayi practical skill seekhni hai. Aap kaise shuru karna pasand karenge?
A. Pehle instructions ko dhyan se samajhkar.
B. Kisi ko skill karte hue dekhkar.
C. Khud chhote steps try karke.
D. Kisi guide ke saath practice karke aur feedback lekar.

Q33. Aap nature walk par hain aur ek aisa paudha dekhte hain jise pehle nahi dekha. Aap kya karenge?
A. Uske shape, leaves aur surroundings ko observe karunga.
B. Us paudhe ke baare mein reliable information dhoondhunga.
C. Use doosre paudhon se compare karke differences samjhunga.
D. Apne observations note karke kisi jaankar vyakti se poochhunga.

Q34. Aapko koi topic interesting lagta hai, lekin uske baare mein abhi bahut kam jaante hain. Aap kya karenge?
A. Uske basic concepts se padhna shuru karunga.
B. Topic se jude sawalon ki list banaunga.
C. Uska koi simple practical example explore karunga.
D. Kisi teacher ya knowledgeable person se discussion karunga.

Q35. Aapko kisi lesson ki main baatein yaad rakhni hain. Kaunsa tareeka aapko explore karna pasand hoga?
A. Apne words mein short notes banana.
B. Diagram, mind map ya chart banana.
C. Examples aur practice activities ke through revise karna.
D. Kisi ko samjhana ya sawal-jawab karna.

Q36. Aap ek science demonstration dekhte hain aur uska result aapko interesting lagta hai. Aapki curiosity kis taraf jayegi?
A. Yeh result kyun hua, iska reason samajhna.
B. Kaunse conditions badalne se result badal sakta hai, yeh explore karna.
C. Is concept ka real life mein use dhoondhna.
D. Isi principle se judi koi doosri activity try karna.

Q37. Aapko ek aisa topic padhne ka mauka milta hai jo aapke regular lessons se alag hai. Aap kya karenge?
A. Pehle overview lekar samjhunga ki topic kis baare mein hai.
B. Us topic se jude sawal aur interesting facts explore karunga.
C. Uska practical use ya example dhoondhunga.
D. Topic ko apni kisi existing interest se connect karunga.

Q38. Aap kisi problem ko solve karne ke baad samajhna chahte hain ki aapne kya seekha. Aap kya karenge?
A. Apne solution ke steps dobara review karunga.
B. Doosre possible solutions compare karunga.
C. Apni learning ko notes ya diagram mein record karunga.
D. Kisi aur ko solution explain karke apni understanding check karunga.

Q39. Aapko school project ke liye apni pasand ka topic explore karne ki freedom milti hai. Aap kaise topic choose karenge?
A. Jo sawal mujhe kaafi samay se curious karta hai.
B. Jo topic mere aas-paas ki kisi real-life cheez ko explain karta hai.
C. Jis topic mein kuch banana, test karna ya observe karna possible ho.
D. Jis topic se main kuch naya seekh sakun aur apne ideas share kar sakun.

Q40. Aapne koi nayi baat seekhi hai aur ab use aur achhe se samajhna chahte hain. Aapka agla step kya hoga?
A. Us topic ke advanced examples explore karunga.
B. Usse judi practical activity ya mini-project karunga.
C. Apne sawal likhkar unke answers dhoondhunga.
D. Apni understanding kisi teacher ya classmate ke saath discuss karunga.

Q41. School project mein aapke paas do achhe ideas hain, lekin samay sirf ek idea par kaam karne ka hai. Aap kya karenge?
A. Dono ideas ke fayde dekhkar project ke goal ke hisaab se chununga.
B. Teacher se feedback lekar apne ideas ki tulna karunga.
C. Team members se unki rai lekar milkar faisla karunga.
D. Jis idea ko main sabse achhe se poora kar sakta hoon, use chununga.

Q42. Aapko koi naya school task diya gaya hai aur shuruaat kaise karni hai, yeh clear nahi hai. Aapka pehla step kya hoga?
A. Task ko chhote steps mein baantkar shuru karunga.
B. Pehle example ya instructions samajhunga.
C. Apna ek idea try karke dekhunga aur usse seekhunga.
D. Kisi classmate ke saath milkar pehla step samajhunga.

Q43. Aapne kisi kaam ke liye plan banaya, lekin beech mein situation badal gayi. Aap kya karenge?
A. Nayi situation dekhkar plan mein zaroori badlav karunga.
B. Pehle samajhunga ki plan kyun nahi chal raha.
C. Kisi bharosemand vyakti se salah lekar aage badhunga.
D. Jo kaam abhi bhi ho sakta hai, use poora karunga aur baaki dobara plan karunga.

Q44. Group activity mein do classmates ke ideas alag hain aur dono apne idea ko achha samajhte hain. Aap kya karenge?
A. Dono ideas ke fayde aur limitations samajhne mein help karunga.
B. Dono ideas ka useful hissa jodkar teesra solution sochunga.
C. Activity ke goal ke hisaab se group ko choice karne mein help karunga.
D. Dono ko shaantipoorvak apni baat rakhne ka mauka dunga.

Q45. Aapko apni padhai ke liye do alag tareeke mile hain aur aap jaan-na chahte hain ki kaunsa aapke liye useful hai. Aap kya karenge?
A. Dono tareekon ko thode samay ke liye try karke compare karunga.
B. Apni samajh aur yaad rakhne ki ability ke hisaab se chununga.
C. Teacher ya mentor se apni zaroorat ke hisaab se salah lunga.
D. Jis tareeke se main regular reh sakta hoon, use apnaunga.

Q46. Aapne kisi problem ka solution socha, lekin pehli koshish mein woh kaam nahi kiya. Aapka agla step kya hoga?
A. Dekhoonga ki galti ya dikkat kis step mein hui.
B. Ek doosra solution try karunga.
C. Kisi se feedback lekar apne solution ko improve karunga.
D. Problem ko chhote hisson mein baantkar phir se solve karunga.

Q47. Aapko school aur ghar ke kaamon ko manage karna hai aur samay limited hai. Aap kaise decide karenge ki pehle kya karna hai?
A. Jo kaam sabse zaroori hai, use pehle karunga.
B. Har kaam ke liye samay tay karke schedule banaunga.
C. Jis kaam ki deadline pehle hai, use priority dunga.
D. Bade kaam ko chhote steps mein baantkar shuru karunga.

Q48. Aapke saamne kisi naye subject ya activity ke baare mein faisla lena hai, lekin abhi uski poori jaankari nahi hai. Aap kya karenge?
A. Uske baare mein reliable information ikatthi karunga.
B. Usse judi ek chhoti activity try karke dekhunga.
C. Teacher ya us subject ko padhne wale student se baat karunga.
D. Apni interest, strengths aur future possibilities ko compare karunga.

Q49. Aapko kisi kaam mein help chahiye, lekin aapko samajh nahi aa raha ki kis se poochhein. Aap kya karenge?
A. Pehle khud samajhne ki koshish karunga ki dikkat kahan hai.
B. Us vyakti se poochhunga jo is kaam ko achhe se samajhta hai.
C. Apni problem clearly batakar teacher ya mentor ki help lunga.
D. Kisi classmate ke saath milkar solution dhoondhunga.

Q50. Aapke saamne aisa choice hai jisme ek option jaldi result de sakta hai aur doosra seekhne ka zyada mauka deta hai. Aap kaise decide karenge?
A. Dono options ke long-term fayde samajhunga.
B. Dekhoonga ki is samay mera main goal kya hai.
C. Agar samay mile, to seekhne wale option ko explore karunga.
D. Situation aur available time ke hisaab se practical choice karunga.

Q51. Aap dekhte hain ki ek classmate ko classwork samajhne mein dikkat ho rahi hai. Aap kya karenge?
A. Usse poochhunga ki kis part mein help chahiye.
B. Apne tareeke se example dekar samjhaunga.
C. Uske saath milkar question ko steps mein solve karunga.
D. Zaroorat ho to teacher se samjhane mein help lene ko kahunga.

Q52. School project mein kuch students apna kaam jaldi poora kar lete hain aur kuch ko zyada samay lagta hai. Aap kya karenge?
A. Team ke kaam ko sabki abilities ke hisaab se baantne ka sujhav dunga.
B. Jinka kaam ho gaya hai, unse baaki members ko support karne ko kahunga.
C. Milkar progress check karunga aur zaroori changes suggest karunga.
D. Jis part mein main achha hoon, usmein extra help dunga.

Q53. Aapke group ka ek member meeting ya activity mein apni baat nahi rakh pa raha. Aap kya karenge?
A. Usse aaram se apni rai batane ka mauka dunga.
B. Usse poochhunga ki woh kis tarah contribute karna chahega.
C. Use pehle se taiyari ka samay aur support dene ka sujhav dunga.
D. Group mein har member ke liye bolne ka turn rakhne ko kahunga.

Q54. Aapke school mein safai ya environment se judi ek chhoti problem hai. Aap kaise contribute karenge?
A. Apne aas-paas safai rakhne se shuru karunga.
B. Classmates ke saath ek practical solution plan karunga.
C. Teacher ko problem aur possible solution bataunga.
D. Sabko saath jodne ke liye ek chhoti awareness activity suggest karunga.

Q55. Aapki team activity mein aapke paas ek useful idea hai, lekin aapke teammate ka idea bhi achha hai. Aap kya karenge?
A. Dono ideas ko jodkar behtar plan banane ki koshish karunga.
B. Team ko dono ideas ke fayde compare karne mein help karunga.
C. Teammate ka idea samajhkar apne idea mein improvement dhoondhunga.
D. Team ke goal ke liye jo approach zyada suitable ho, use support karunga.

Q56. Aapko team ka chhota leader banaya gaya hai. Aap kaise kaam karna pasand karenge?
A. Sabko unki strengths ke hisaab se roles dene mein help karunga.
B. Team ke saath goal aur plan clear karunga.
C. Sabki baat sununga aur milkar decisions lunga.
D. Khud example dekar kaam shuru karunga aur doosron ko support karunga.

Q57. Aapka koi friend kisi task mein galti kar deta hai aur use samajh nahi aa raha ki aage kya kare. Aap kya karenge?
A. Uske saath milkar galti ka reason samajhne ki koshish karunga.
B. Use agla step plan karne mein help karunga.
C. Uski baat sunkar use dobara try karne ke liye encourage karunga.
D. Apne experience se koi useful tareeka share karunga.

Q58. Ghar par kisi family member ko ek kaam mein help chahiye, jabki aapka apna kaam bhi baaki hai. Aap kya karenge?
A. Dono kaam ki urgency samajhkar samay baantunga.
B. Jitni help abhi kar sakta hoon, utni karke apna kaam poora karunga.
C. Family member se baat karke milkar kaam ka plan banaunga.
D. Agar mera kaam urgent hai, to help ke liye doosra suitable samay bataunga.

Q59. Aapko pata chalta hai ki class mein ek naya student hai jo abhi kisi ko achhe se nahi jaanta. Aap kya karenge?
A. Usse milkar school aur class ke baare mein bataunga.
B. Use group activity mein saath aane ka invite dunga.
C. Uski interests jaanunga aur common interests par baat karunga.
D. Use comfortable hone ka samay dunga aur zaroorat par help offer karunga.

Q60. Aapki team ne achha result diya, lekin kaam mein har member ka contribution alag tha. Aap kya karenge?
A. Har member ke useful contribution ko acknowledge karunga.
B. Team ke saath review karunga ki kya achha kaam kiya.
C. Dekhoonga ki agle project mein hum aur behtar kaise kar sakte hain.
D. Jo members pichhe reh gaye the, unki progress aur learning ko bhi appreciate karunga.

Q61. Aap kisi science activity ka model bana rahe hain, lekin pehli baar mein woh sahi tarah se kaam nahi karta. Aap kya karenge?
A. Model ke parts check karke samajhne ki koshish karunga ki dikkat kahan hai.
B. Ek chhota badlav karke dobara test karunga.
C. Teacher ya kisi experienced person se feedback lekar sudhar karunga.
D. Model ko banane ka doosra tareeka sochunga.

Q62. Aapko ek aisa topic padhna hai jo shuru mein thoda mushkil lagta hai. Aap kaise aage badhenge?
A. Topic ko chhote parts mein baantkar ek-ek karke samjhunga.
B. Examples aur practical activities ke through seekhunga.
C. Apne doubts likhkar teacher se poochhunga.
D. Jo samajh aa gaya hai usse shuru karke dheere-dheere aage badhunga.

Q63. Teacher aapke project mein kuch improvements suggest karte hain. Aapka response kya hoga?
A. Suggestions ko samajhkar project mein useful changes karunga.
B. Pehle poochhunga ki sabse important improvement kaunsa hai.
C. Feedback ko apne original idea ke saath compare karke behtar version banaunga.
D. Suggestions ko ek-ek karke apply karke result check karunga.

Q64. Aapko school mein ek nayi activity mein participate karne ka mauka milta hai, lekin aapne pehle aisa kaam nahi kiya. Aap kya karenge?
A. Activity ke baare mein jaan kar participate karne ki taiyari karunga.
B. Kisi friend ke saath shuru karke confidence badhaunga.
C. Chhoti responsibility lekar pehle experience hasil karunga.
D. Apni interest dekhkar activity mein apni taraf se contribution dhoondhunga.

Q65. Aapne ek goal tay kiya tha, lekin kuch din tak us par kaam nahi kar paaye. Aap kya karenge?
A. Dobara shuru karne ke liye ek chhota aur practical target banaunga.
B. Samajhunga ki rukawat kya thi aur uska solution dhoondhunga.
C. Apne schedule mein regular samay fix karunga.
D. Kisi teacher, family member ya friend se encouragement ya guidance lunga.

Q66. Aapko kisi topic ko samajhne ke liye pehla tareeka useful nahi lag raha. Aap kya karenge?
A. Diagram, chart ya visual example se samajhne ki koshish karunga.
B. Practical example ya activity ke through seekhunga.
C. Kisi se topic ko alag tareeke se explain karne ko kahunga.
D. Khud notes banakar ya apne words mein samjha kar dekhunga.

Q67. Aapke group ko project ki deadline se pehle pata chalta hai ki kuch kaam abhi baaki hai. Aap kya karenge?
A. Baaki kaam ki list banakar priority decide karunga.
B. Team ke members ke saath kaam ko dobara baantunga.
C. Sabse zaroori pending task mein khud help karunga.
D. Teacher se guidance lekar deadline ke hisaab se plan adjust karunga.

Q68. Aap kisi activity mein achha perform karna chahte hain, aur aapko pata chalta hai ki regular practice se improvement ho sakti hai. Aap kya karenge?
A. Har din thoda samay practice ke liye rakhunga.
B. Practice ke baad apni progress note karunga.
C. Experienced person se technique aur feedback seekhunga.
D. Chhote milestones banaunga taaki improvement dekh sakun.

Q69. Aapko school ke kaam ke liye ek naya tool ya material mila hai jise aapne pehle use nahi kiya. Aap kya karenge?
A. Instructions padhkar uska sahi use samjhunga.
B. Safe aur suitable situation mein use karke dekhunga.
C. Kisi jaankar vyakti se demonstration dekhunga.
D. Sochunga ki is tool se apne task ko kaise behtar kar sakta hoon.

Q70. Aapne ek kaam poora kar liya hai aur ab aapko usse kuch naya seekhne ka mauka mil sakta hai. Aap kya karenge?
A. Review karunga ki kya achha hua aur kya improve ho sakta hai.
B. Kisi aur se feedback lekar apni learning badhaunga.
C. Usi skill ka thoda advanced task try karunga.
D. Seekhi hui baat ko kisi naye project mein apply karunga.

Q71. Aapko apne aas-paas ki natural cheezon, jaise paudhon, jaanwaron ya environment ke baare mein jaanne ka mauka milta hai. Aapko kaunsa kaam zyada pasand aayega?
A. Observe karna ki natural cheezein kaise badalti hain.
B. Unke baare mein information collect karke reasons samajhna.
C. Environment ki kisi problem ka practical solution dhoondhna.
D. Jo dekha hai uski pictures, notes ya presentation banana.

Q72. Aapko school mein ek aisi activity chunni hai jisme aap apni strength explore kar sakein. Aap kis taraf zyada attract honge?
A. Numbers, patterns aur logical problems ko solve karna.
B. Writing, drawing, design ya presentation ke through ideas dikhana.
C. Practical experiment, model ya hands-on activity karna.
D. Logon ke saath milkar organize karna, samjhana ya help karna.

Q73. Aapko ek local area ki problem ko samajhne ka project diya gaya hai. Aap kis tarah contribute karna pasand karenge?
A. Logon se baat karke unke experiences samajhna.
B. Observations aur data collect karke patterns dekhna.
C. Problem ke liye practical model ya solution design karna.
D. Findings ko report, chart ya presentation mein samjhana.

Q74. Aapko school event ke liye contribution chunna hai. Kaunsa kaam aapko sabse zyada engaging lagega?
A. Event ka schedule aur arrangements plan karna.
B. Poster, decoration ya creative material design karna.
C. Equipment, setup ya practical arrangements sambhalna.
D. Participants ko guide karna aur team coordination karna.

Q75. Aap ek naye concept ko seekh rahe hain. Kis tarah ki activity aapko usse achhe se explore karne mein help karegi?
A. Concept ke rules aur logic ko samajhna.
B. Uska real-life example dekhna ya experiment karna.
C. Us concept par discussion karke apne doubts clear karna.
D. Concept ka diagram, summary ya apna explanation banana.

Q76. Aapko future mein kisi useful problem ko solve karne ka mauka mile. Aap kis type ki problem explore karna chahenge?
A. Aisi problem jisme scientific reasons samajhne hon.
B. Aisi problem jisme design ya naya idea banana ho.
C. Aisi problem jisme planning, resources aur calculations ki zaroorat ho.
D. Aisi problem jisme logon ki needs samajhkar unki help karni ho.

Q77. Aapko apni subject choice ke baare mein sochna hai. Aap kis information ko sabse useful samjhenge?
A. Kaunse topics mujhe naturally interesting lagte hain.
B. Kin subjects ki activities mein main achha perform karta hoon.
C. Har subject aage kin courses aur career options se jud sakta hai.
D. Teachers, family aur counsellor ki guidance ke saath apni interests compare karna.

Q78. Aapko ek chhota school research project karna hai. Aap kaunsa role choose karna pasand karenge?
A. Research question banana aur information dhoondhna.
B. Observations ya survey responses ko organize karna.
C. Model, chart ya visual presentation tayyar karna.
D. Team ke saath findings discuss karke conclusion samjhana.

Q79. Aapko ek practical skill seekhne ka mauka milta hai, jaise basic repair, gardening, model-making ya organizing. Aap kaise chunenge?
A. Jo skill kisi real-life problem ko solve karne mein kaam aaye.
B. Jo skill mujhe cheezein banana ya design karna sikhaye.
C. Jo skill mujhe planning aur systematic kaam karna sikhaye.
D. Jo skill mujhe doosron ki help karne ya unke saath kaam karne de.

Q80. Aapko agle kuch mahino mein apni kisi strength ko aur develop karne ka goal chunna hai. Aap kya explore karenge?
A. Logical thinking aur problems ko systematically solve karna.
B. Creative ideas ko design, writing ya presentation mein badalna.
C. Science, practical work ya kisi technical skill ko samajhna.
D. Communication, teamwork aur responsible leadership ko improve karna.

Q81. Aapko school mein ek responsibility di gayi hai jise samay par poora karna zaroori hai. Aap kaise kaam karenge?
A. Kaam ko steps mein baantkar samay par poora karunga.
B. Pehle requirements samajhkar phir kaam shuru karunga.
C. Zaroorat padne par team ke saath milkar responsibility nibhaunga.
D. Beech-beech mein progress check karunga taaki kaam adhura na rahe.

Q82. Aap kisi group activity mein apni galti notice karte hain, jisse team ke kaam par asar pad sakta hai. Aap kya karenge?
A. Galti accept karke use sudharne ki koshish karunga.
B. Team ko bataunga aur milkar solution dhoondhunga.
C. Samajhunga ki galti kyun hui, taaki agli baar sudhar kar sakun.
D. Jis kaam par asar pada hai, use theek karne ke liye practical plan banaunga.

Q83. Aapko ek aisa school task diya jata hai jiska result turant nahi dikhega. Aapko motivation kaise milegi?
A. Apni progress ko chhote milestones mein dekhunga.
B. Yaad rakhunga ki is kaam se main kya seekhna chahta hoon.
C. Regular routine banakar dheere-dheere kaam karta rahunga.
D. Kisi teacher ya family member se feedback aur encouragement lunga.

Q84. Aapke friend ko group activity mein credit nahi mil raha, jabki usne bhi mehnat ki hai. Aap kya karenge?
A. Uske contribution ko respectfully group ke saamne acknowledge karunga.
B. Team ko suggest karunga ki sabke efforts ko clearly recognize kiya jaye.
C. Friend se baat karke poochhunga ki use kis tarah support chahiye.
D. Aage ke projects mein roles aur contributions clear rakhne ka sujhav dunga.

Q85. Aapko apni padhai aur personal interests ke liye samay manage karna hai. Aap kya karenge?
A. Apni priorities ke hisaab se weekly plan banaunga.
B. Zaroori kaam pehle karke interests ke liye samay nikaalunga.
C. Har din ka realistic target banaunga.
D. Apne schedule ko review karke zaroorat ke hisaab se badalta rahunga.

Q86. Aapko apne naye subject mein interest hai, lekin abhi aapko nahi pata ki usmein aap kitna achha kar sakte hain. Aap kya karenge?
A. Us subject se judi chhoti activity try karunga.
B. Uske basic topics padhkar dekhunga ki kya mujhe interesting lagta hai.
C. Teacher se poochhunga ki us subject mein kis tarah ka kaam hota hai.
D. Apni interest aur current strengths ko samajhkar agla step decide karunga.

Q87. Aapko kisi school ya ghar ke kaam mein do logon ne alag-alag help maangi hai. Aap kya karenge?
A. Dono ki zaroorat samajhkar pehle urgent kaam chununga.
B. Apne available time ke hisaab se dono ko help karne ka plan banaunga.
C. Agar dono kaam ek saath mumkin nahi hain, to clearly bataunga aur alternative suggest karunga.
D. Dono se baat karke decide karunga ki kis tarah help sabse useful hogi.

Q88. Aapko pata chalta hai ki aapki kisi skill mein improvement ki zaroorat hai. Aap kya karenge?
A. Skill ko improve karne ke liye regular practice karunga.
B. Feedback lekar apne improvement areas samjhunga.
C. Us skill ko chhote tasks mein use karke experience badhaunga.
D. Kisi achhe example ya mentor se seekhne ka tareeka dhoondhunga.

Q89. Aapke liye kisi kaam mein success ka sabse meaningful matlab kya hai?
A. Apne goal ko mehnat aur planning se poora karna.
B. Kuch naya seekhna aur apni ability improve karna.
C. Doosron ke saath milkar useful result banana.
D. Apne kaam ki quality aur responsibility par garv mehsoos karna.

Q90. Aapko ek naya goal choose karna hai jise aap agle kuch mahino mein achieve kar sakein. Aap kya karenge?
A. Aisa goal chununga jo meri kisi important skill ko improve kare.
B. Aisa goal chununga jo meri curiosity ko explore karne de.
C. Aisa goal chununga jisse school, ghar ya community mein useful contribution ho.
D. Aisa goal chununga jise main apne available time aur resources mein poora kar sakun.

Q91. Jab aap kisi activity mein achha perform karte hain, to aap kaise samajhte hain ki aapki strength kya hai?
A. Dekhta hoon ki activity ka kaunsa part mujhe naturally achha laga.
B. Feedback se samajhta hoon ki meri kaunsi ability useful thi.
C. Apne kaam ke result ko review karke strengths identify karta hoon.
D. Alag-alag activities try karke apni strengths compare karta hoon.

Q92. Aapko apne future subject choices ke baare mein sochna hai. Sabse pehle kya explore karna chahenge?
A. Kaunse topics aur activities mujhe genuinely interesting lagte hain.
B. Kaunse subjects meri reasoning, creativity ya practical skills se match karte hain.
C. Kaunse subjects aage alag-alag courses aur career paths kholte hain.
D. Teacher ya counsellor ke saath apni interests, performance aur options discuss karna.

Q93. Aapko kisi class activity mein apni baat sabke saamne rakhni hai. Aap kaise taiyari karenge?
A. Main points likhkar unhe achhe se organize karunga.
B. Pehle chhote group mein practice karunga.
C. Examples ya visuals tayyar karunga taaki baat clear ho.
D. Topic ko achhe se samajhkar possible questions ki practice karunga.

Q94. Aapko apni kisi strength ka use karke doosron ki help karne ka mauka milta hai. Aap kya karenge?
A. Jo topic mujhe achha samajh aata hai, use kisi ko explain karunga.
B. Kisi group ko organize karne ya plan banane mein help karunga.
C. Creative ya practical solution banane mein contribute karunga.
D. Pehle saamne wale ki need samajhkar uske hisaab se help karunga.

Q95. Aapko koi future career interesting lagta hai, lekin aap uske baare mein zyada nahi jaante. Aapka agla step kya hoga?
A. Us career mein roz kaam kis tarah hota hai, yeh jaanunga.
B. Uske liye zaroori subjects aur skills ke baare mein information lunga.
C. Us field mein kaam karne wale ya guide kar sakne wale vyakti se baat karunga.
D. Us field se judi chhoti activity try karke apni interest explore karunga.

Q96. Aapko kisi bade goal ko achieve karne ke liye ek nayi skill seekhni hai. Aap kaise shuru karenge?
A. Skill ke basics seekhkar chhoti practice karunga.
B. Goal tak pahunchne ke liye learning steps ki list banaunga.
C. Kisi mentor ya teacher se suitable learning resources poochhunga.
D. Ek chhota project choose karke us par kaam karte hue seekhunga.

Q97. Jab aapko koi important decision lena hota hai, to aap apni choice ko kaise check karte hain?
A. Dekhta hoon ki choice mere goal se kitni match karti hai.
B. Options ke fayde aur limitations compare karta hoon.
C. Reliable information aur experienced logon ki advice leta hoon.
D. Sochta hoon ki decision ka mere aur doosron par kya asar ho sakta hai.

Q98. Aapko ek aisa project choose karna hai jo aapko agle level par seekhne mein help kare. Aap kya chunenge?
A. Aisa project jisme research aur information ko samajhna ho.
B. Aisa project jisme kuch design, create ya build karna ho.
C. Aisa project jisme planning, data ya problem-solving ho.
D. Aisa project jisme teamwork aur kisi real need ka solution ho.

Q99. Aapko lagta hai ki aapke interests samay ke saath badal sakte hain. Aap apne future plans ko kaise dekhenge?
A. Ek direction chununga aur naye experiences se use refine karta rahunga.
B. Alag subjects aur activities explore karke apni understanding badhaunga.
C. Apni progress aur interests ko samay-samay par review karunga.
D. Guidance lekar options samajhunga aur zaroorat par plan badlunga.

Q100. Aptora AI se aapko apni subject aur future planning mein sabse useful kis tarah ki guidance lagegi?
A. Meri interests aur strengths se match karne wale subjects samajhna.
B. Mujhe kin skills par kaam karna chahiye, iska practical plan paana.
C. Subjects se jude possible courses aur career options explore karna.
D. Meri interests, strengths aur goals ko mila kar step-by-step guidance paana.`;

// Parse raw text into structured array
const lines = rawText.split(/\r?\n/);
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

console.log('Parsed questions count:', questions.length);

// Validate
if (questions.length !== 100) {
  console.error('ERROR: Expected 100 questions, got', questions.length);
  process.exit(1);
}

for (let i = 0; i < 100; i++) {
  const q = questions[i];
  if (q.num !== i + 1) {
    console.error('ERROR: Question sequence mismatch at index ' + i + ': expected Q' + (i + 1) + ', got Q' + q.num);
    process.exit(1);
  }
  for (const optKey of ['a', 'b', 'c', 'd']) {
    if (!q.options[optKey]) {
      console.error('ERROR: Question Q' + q.num + ' is missing option ' + optKey.toUpperCase());
      process.exit(1);
    }
  }
}

console.log('All 100 questions and all 4 options A-D validated successfully!');

function getCategoryInfo(num) {
  if (num >= 1 && num <= 15) {
    return {
      group: 'Category A: Creativity & Invention',
      category: 'interest'
    };
  } else if (num >= 16 && num <= 30) {
    return {
      group: 'Category B: Logical Thinking & Problem-Solving',
      category: 'aptitude_logical'
    };
  } else if (num >= 31 && num <= 40) {
    return {
      group: 'Category C: Learning Preferences & Curiosity',
      category: 'mindset'
    };
  } else if (num >= 41 && num <= 50) {
    return {
      group: 'Category D: Decision-Making & Responsible Choices',
      category: 'aptitude_numerical'
    };
  } else if (num >= 51 && num <= 60) {
    return {
      group: 'Category E: Helping, Cooperation & Leadership',
      category: 'personality'
    };
  } else if (num >= 61 && num <= 70) {
    return {
      group: 'Category F: Persistence, Adaptability & Self-Development',
      category: 'mindset'
    };
  } else if (num >= 71 && num <= 80) {
    return {
      group: 'Category G: Subject Interest & Career Exploration',
      category: 'interest'
    };
  } else if (num >= 81 && num <= 90) {
    return {
      group: 'Category H: Values, Motivation & Future Goals',
      category: 'personality'
    };
  } else {
    return {
      group: 'Category I: Self-Awareness, Confidence & Future Readiness',
      category: 'personality'
    };
  }
}

// Generate the TypeScript definition for JUNIOR_QUESTIONS
let tsCode = `// ============================================================================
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
  return {
    id,
    track: "junior",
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

export const JUNIOR_QUESTIONS: Question[] = [\n`;

for (const q of questions) {
  const id = 'jq' + String(q.num).padStart(2, '0');
  const catInfo = getCategoryInfo(q.num);
  const escapeStr = (s) => s.replace(/\\\\/g, '\\\\\\\\').replace(/"/g, '\\\\"');
  
  tsCode += `  jq(\n    "${id}",\n    "${escapeStr(catInfo.group)}",\n    "${catInfo.category}",\n    "${escapeStr(q.questionText)}",\n    "${escapeStr(q.options.a)}",\n    "${escapeStr(q.options.b)}",\n    "${escapeStr(q.options.c)}",\n    "${escapeStr(q.options.d)}"\n  ),\n`;
}

tsCode += `];\n`;

fs.writeFileSync('scripts/junior_questions_gen.ts', tsCode, 'utf8');
console.log('Generated scripts/junior_questions_gen.ts successfully! Size:', tsCode.length, 'bytes');
