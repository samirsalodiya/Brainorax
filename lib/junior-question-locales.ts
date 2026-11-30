type LocalizedQuestion = readonly [string, string, string, string, string];
type JuniorQuestionLocales = { hinglish: LocalizedQuestion; hi: LocalizedQuestion };

/** Plain, student-friendly wording. Each tuple contains the question, then choices A–D. */
export const JUNIOR_QUESTION_LOCALES: Record<string, JuniorQuestionLocales> = {
  jq01: {
    hinglish: ["Aapki class ke bachchon ko safai ki zaroorat samjhani hai. Aap kaunsi activity rakhenge?", "Safai ki achchhi aadaton ka chart banana.", "Class mein safai karke dikhana.", "Class ke saath roz safai ki aadat ka plan banana.", "Safai par chhoti kahani banana ya sunana."],
    hi: ["आपकी कक्षा के बच्चों को सफ़ाई की ज़रूरत समझानी है। आप कौन-सी गतिविधि रखेंगे?", "सफ़ाई की अच्छी आदतों का चार्ट बनाना।", "कक्षा में सफ़ाई करके दिखाना।", "कक्षा के साथ रोज़ सफ़ाई की आदत का कार्यक्रम बनाना।", "सफ़ाई पर छोटी कहानी बनाना या सुनाना।"],
  },
  jq02: {
    hinglish: ["Ghar par purane gatte ke dibbe milte hain. Aap unka dobara kaise istemal karenge?", "Unse kitaabein aur pen-pencil rakhne ka dabba banana.", "Unse koi chhota model banana.", "Dibbon ko kholkar dekhna ki unke kaunse hisse dobara kaam aa sakte hain.", "Ghar ke kisi kaam ki cheez banane ke liye parivaar se idea lena."],
    hi: ["घर पर पुराने गत्ते के डिब्बे मिलते हैं। आप उनका दोबारा कैसे इस्तेमाल करेंगे?", "उनसे किताबें और पेन-पेंसिल रखने का डिब्बा बनाना।", "उनसे कोई छोटा मॉडल बनाना।", "डिब्बों को खोलकर देखना कि उनके कौन-से हिस्से फिर काम आ सकते हैं।", "घर के काम की कोई चीज़ बनाने के लिए परिवार से विचार लेना।"],
  },
  jq03: {
    hinglish: ["School ke bagiche mein paudhon ke liye jagah kam hai. Aap kya sujhav denge?", "Mili hui jagah naapkar paudhon ki jagah tay karna.", "Paudhon ko gamlon ya dibbon mein lagane ka sujhav dena.", "Teacher ke saath milkar jagah ka achchha istemal dhoondhna.", "Dhoop aur paani ko dekhkar tay karna ki paudhe kahan rakhein."],
    hi: ["स्कूल के बगीचे में पौधों के लिए जगह कम है। आप क्या सुझाव देंगे?", "मिली हुई जगह नापकर पौधों की जगह तय करना।", "पौधों को गमलों या डिब्बों में लगाने का सुझाव देना।", "शिक्षक के साथ मिलकर जगह का अच्छा उपयोग ढूँढ़ना।", "धूप और पानी देखकर तय करना कि पौधे कहाँ रखें।"],
  },
  jq04: {
    hinglish: ["Aapko ek mushkil topic class ke doston ko samjhana hai. Aap kya karenge?", "Roz ki zindagi ke examples se samjhana.", "Tasveeron wala chart ya diagram banana.", "Chhoti activity karke dikhana.", "Topic ko chhote hisson mein baantkar samjhana."],
    hi: ["आपको कक्षा के दोस्तों को एक मुश्किल विषय समझाना है। आप क्या करेंगे?", "रोज़मर्रा की ज़िंदगी के उदाहरण देकर समझाना।", "तस्वीरों वाला चार्ट या चित्र बनाना।", "छोटी गतिविधि करके दिखाना।", "विषय को छोटे हिस्सों में बाँटकर समझाना।"],
  },
  jq05: {
    hinglish: ["Aapke school mein paani bachane ka naya tareeka sochna hai. Aap kya sujhav denge?", "Dekhna ki school mein paani sabse zyada kahan istemal hota hai.", "Paani bachane ke liye saaf-saadhe poster aur yaad dilane wale sandesh lagana.", "Students ke saath paani bachane ka roz ka plan banana.", "Baarish ka paani jama karne jaise tareekon ke baare mein pata karna."],
    hi: ["आपके स्कूल में पानी बचाने का नया तरीका सोचना है। आप क्या सुझाव देंगे?", "देखना कि स्कूल में पानी सबसे ज़्यादा कहाँ इस्तेमाल होता है।", "पानी बचाने के लिए आसान पोस्टर और याद दिलाने वाले संदेश लगाना।", "छात्रों के साथ पानी बचाने का रोज़ का कार्यक्रम बनाना।", "बारिश का पानी जमा करने जैसे तरीकों के बारे में पता करना।"],
  },
  jq06: {
    hinglish: ["Science activity ke liye ek chhota model banana hai. Aap kaise shuru karenge?", "Pehle model ki ek saadhaaran tasveer banana.", "Banane ke liye zaroori cheezon ki list banana.", "Pehle samajhna ki model kaam kaise karega, phir uska design banana.", "Pehle saada model banana, phir use behtar karna."],
    hi: ["विज्ञान की गतिविधि के लिए एक छोटा मॉडल बनाना है। आप कैसे शुरू करेंगे?", "पहले मॉडल का एक साधारण चित्र बनाना।", "बनाने के लिए ज़रूरी चीज़ों की सूची बनाना।", "पहले समझना कि मॉडल काम कैसे करेगा, फिर उसका रूप बनाना।", "पहले साधारण मॉडल बनाना, फिर उसे बेहतर करना।"],
  },
  jq07: {
    hinglish: ["School ke karyakram ke liye dikhane ka ek naya kona banana hai. Aap kya karna pasand karenge?", "Ek vishay aur rang chunkar jagah sajana.", "Jaankari ko saaf aur padhne mein aasaan tareeke se lagana.", "Dobara kaam aa sakne wali cheezon se sajawat banana.", "Team ke ideas jodkar aakhri sajawat ka plan banana."],
    hi: ["स्कूल के कार्यक्रम के लिए चीज़ें दिखाने का नया कोना बनाना है। आप क्या करना पसंद करेंगे?", "एक विषय और रंग चुनकर जगह सजाना।", "जानकारी को साफ़ और पढ़ने में आसान तरीके से लगाना।", "दोबारा काम आने वाली चीज़ों से सजावट बनाना।", "टीम के विचार जोड़कर सजावट का आख़िरी रूप तय करना।"],
  },
  jq08: {
    hinglish: ["Classroom mein doston ko kitaabein dhoondhne mein bahut samay lagta hai. Aap kya sujhav denge?", "Kitaabon ko subject ke hisaab se rakhna.", "Har jagah ka naam saaf likhna aur alag rang lagana.", "Kitaab lene aur lautane ka aasaan tareeka banana.", "Doston se poochhkar kitaabein rakhne ki sahi jagah chunna."],
    hi: ["कक्षा में दोस्तों को किताबें ढूँढ़ने में बहुत समय लगता है। आप क्या सुझाव देंगे?", "किताबों को विषय के हिसाब से रखना।", "हर जगह का नाम साफ़ लिखना और अलग रंग लगाना।", "किताब लेने और लौटाने का आसान तरीका बनाना।", "दोस्तों से पूछकर किताबें रखने की सही जगह चुनना।"],
  },
  jq09: {
    hinglish: ["Bahar ki activity mein aapko prakriti ke baare mein jaanne ka mauka milta hai. Aap kya dekhna chahenge?", "Paudhon aur patton ke aakaar aur nishaan dekhna.", "Alag jagah ke paudhon ki badhotri dekhkar farq samajhna.", "Prakriti se mili cheezon se kuchh sundar banana.", "Aas-paas ki jagah ko saaf aur sehatmand rakhne ke tareeke sochna."],
    hi: ["बाहर की गतिविधि में आपको प्रकृति के बारे में जानने का मौका मिलता है। आप क्या देखना चाहेंगे?", "पौधों और पत्तों के आकार और निशान देखना।", "अलग-अलग जगहों के पौधों की बढ़त में फ़र्क समझना।", "प्रकृति से मिली चीज़ों से कुछ सुंदर बनाना।", "आस-पास की जगह को साफ़ और स्वस्थ रखने के तरीके सोचना।"],
  },
  jq10: {
    hinglish: ["School bag ki cheezon ko theek se rakhne mein madad ke liye ek cheez ka design banana hai. Aap kya karenge?", "Bag mein rakhi cheezon ka aakaar aur ginti dekhna.", "Alag-alag jebon ka ek saadhaaran chitra banana.", "Kaagaz ya gatte se uska chhota namoona banana.", "Students se raay lekar design behtar karna."],
    hi: ["स्कूल बैग की चीज़ें ठीक से रखने में मदद के लिए एक चीज़ का रूप बनाना है। आप क्या करेंगे?", "बैग में रखी चीज़ों का आकार और गिनती देखना।", "अलग-अलग जेबों का साधारण चित्र बनाना।", "कागज़ या गत्ते से उसका छोटा नमूना बनाना।", "छात्रों की राय लेकर उसका रूप बेहतर करना।"],
  },
  jq11: {
    hinglish: ["School ka notice aisa banana hai ki sab students aasaani se samajh sakein. Aap kya karenge?", "Zaroori baatein aasaan shabdon mein likhna.", "Jaankari ko saaf headings aur hisson mein baantna.", "Samajhne mein madad ke liye sahi tasveerein ya nishaan lagana.", "Students se poochhna ki notice saaf samajh aa raha hai ya nahi."],
    hi: ["स्कूल का सूचना-पत्र ऐसा बनाना है कि सभी छात्र आसानी से समझ सकें। आप क्या करेंगे?", "ज़रूरी बातें आसान शब्दों में लिखना।", "जानकारी को साफ़ शीर्षकों और हिस्सों में बाँटना।", "समझने में मदद के लिए सही तस्वीरें या निशान लगाना।", "छात्रों से पूछना कि सूचना-पत्र आसानी से समझ आ रहा है या नहीं।"],
  },
  jq12: {
    hinglish: ["Ghar mein padhai ki jagah ko aur kaam ka banana hai. Aap kis baat par dhyaan denge?", "Kitaabein aur pen-pencil zaroorat ke hisaab se rakhna.", "Roshni aur baithne ki jagah ko aaraamdayak banana.", "Padhai ki cheezein rakhne ka aasaan dabba banana.", "Apni padhai ka tareeka dekhkar jagah mein sahi badlaav karna."],
    hi: ["घर में पढ़ाई की जगह को और काम का बनाना है। आप किस बात पर ध्यान देंगे?", "किताबें और पेन-पेंसिल ज़रूरत के हिसाब से रखना।", "रोशनी और बैठने की जगह को आरामदायक बनाना।", "पढ़ाई की चीज़ें रखने का आसान डिब्बा बनाना।", "पढ़ाई का अपना तरीका देखकर जगह में सही बदलाव करना।"],
  },
  jq13: {
    hinglish: ["School mein logon ki madad ke liye ek activity ho rahi hai. Aap kya kaam karna chahenge?", "Logon ko kya chahiye, yeh jaanne ke liye chhote sawal taiyaar karna.", "Madad ke kaam ka saaf plan aur samay-suchi banana.", "Logon tak jaankari pahunchane ke liye poster banana.", "Swayamsevakon ke ideas jodkar kaam ka hal dhoondhna."],
    hi: ["स्कूल में लोगों की मदद के लिए एक गतिविधि हो रही है। आप क्या काम करना चाहेंगे?", "लोगों को क्या चाहिए, यह जानने के लिए छोटे सवाल तैयार करना।", "मदद के काम का साफ़ कार्यक्रम और समय-सूची बनाना।", "लोगों तक जानकारी पहुँचाने के लिए पोस्टर बनाना।", "स्वयंसेवकों के विचार जोड़कर काम का हल ढूँढ़ना।"],
  },
  jq14: {
    hinglish: ["Ek saadhaaran prayog ka nateeja class ke doston ko dikhana hai. Aap kya chunenge?", "Prayog ke kadam tasveer mein dikhana.", "Jo dekha use table ya chart mein likhna.", "Prayog karke sabko dikhana.", "Nateeja kyun aaya yeh samjhana aur doston ke sawalon ke jawaab dena."],
    hi: ["एक साधारण प्रयोग का नतीजा कक्षा के दोस्तों को दिखाना है। आप क्या चुनेंगे?", "प्रयोग के कदम चित्र में दिखाना।", "जो देखा उसे तालिका या चार्ट में लिखना।", "प्रयोग करके सबको दिखाना।", "नतीजा क्यों आया यह समझाना और दोस्तों के सवालों के जवाब देना।"],
  },
  jq15: {
    hinglish: ["Aapke aas-paas ki roz ki kisi dikkat ko sudhaarne ka mauka hai. Aap kaise shuru karenge?", "Dikkat ko dekhkar uske mumkin kaaran samajhna.", "Logon se poochhna ki unhe kya pareshaani hoti hai.", "Aasaan hal ka chhota namoona ya plan banana.", "Alag tareeke dekhkar sabse kaam ka tareeka sujhana."],
    hi: ["आपके आस-पास की रोज़ की किसी परेशानी को सुधारने का मौका है। आप कैसे शुरू करेंगे?", "परेशानी देखकर उसके संभावित कारण समझना।", "लोगों से पूछना कि उन्हें क्या दिक्कत होती है।", "आसान हल का छोटा नमूना या कार्यक्रम बनाना।", "अलग-अलग तरीकों में से सबसे काम का तरीका सुझाना।"],
  },
  jq16: {
    hinglish: ["School ke kaamon ki chhoti samay-suchi banani hai. Aap kaise tay karenge ki pehle kya hoga?", "Kaunsa kaam jaldi aur zaroori hai, yeh dekhna.", "Kaamon ko karne ke sahi kram mein rakhna.", "Teacher ya team se poochhna ki kya-kya karna hai.", "Samay-suchi dekhna ki har kaam ke liye kaafi samay hai ya nahi."],
    hi: ["स्कूल के कामों की छोटी समय-सूची बनानी है। आप कैसे तय करेंगे कि पहले क्या होगा?", "कौन-सा काम जल्दी और ज़रूरी है, यह देखना।", "कामों को करने के सही क्रम में रखना।", "शिक्षक या टीम से पूछना कि क्या-क्या करना है।", "समय-सूची देखकर तय करना कि हर काम के लिए काफ़ी समय है या नहीं।"],
  },
  jq17: {
    hinglish: ["Aapka kaagaz ka pul us par rakha bhaar nahi sambhaal paa raha. Aap kya karenge?", "Pul ka aakaar aur sahaare waali jagah dekhna.", "Kaagaz ko modhne ka doosra tareeka azmaana.", "Chhote badlaav karke dekhna ki pul kab zyada mazboot hota hai.", "Teacher ya team ke dost se sujhav lekar pul sudhaarna."],
    hi: ["आपका कागज़ का पुल उस पर रखा वज़न नहीं सँभाल पा रहा। आप क्या करेंगे?", "पुल का आकार और सहारे वाली जगह देखना।", "कागज़ मोड़ने का दूसरा तरीका आज़माना।", "छोटे बदलाव करके देखना कि पुल कब ज़्यादा मज़बूत होता है।", "शिक्षक या टीम के दोस्त से सुझाव लेकर पुल सुधारना।"],
  },
  jq18: {
    hinglish: ["School ke bagiche mein paudhon ko paani dene ka barabar bantaa hua plan banana hai. Aap kya karenge?", "Paudhon ko kitna paani chahiye aur kitna samay hai, yeh dekhna.", "Students ki baari badal-badal kar paani dene ka plan banana.", "Kaam ke baad nishaan lagane ka aasaan tareeka rakhna.", "Team se baat karke plan ko aasaan aur kaam ka banana."],
    hi: ["स्कूल के बगीचे में पौधों को पानी देने का बराबर बँटा हुआ कार्यक्रम बनाना है। आप क्या करेंगे?", "पौधों को कितना पानी चाहिए और कितना समय है, यह देखना।", "छात्रों की बारी बदल-बदलकर पानी देने का कार्यक्रम बनाना।", "काम के बाद निशान लगाने का आसान तरीका रखना।", "टीम से बात करके कार्यक्रम को आसान और काम का बनाना।"],
  },
  jq19: {
    hinglish: ["Kuchh dekhi hui baaton ko chart mein rakhkar unka farq samajhna hai. Aap kaise karenge?", "Jaankari ko alag-alag samoohon mein rakhna.", "Milti-julti aur alag baatein likhna.", "Chart se saamne aane wale tareeke saaf dikhana.", "Dobara dekhna ki chart mein jaankari sahi rakhi hai."],
    hi: ["कुछ देखी हुई बातों को चार्ट में रखकर उनका फ़र्क समझना है। आप कैसे करेंगे?", "जानकारी को अलग-अलग समूहों में रखना।", "मिलती-जुलती और अलग बातें लिखना।", "चार्ट में दिखने वाले तरीकों को साफ़ दिखाना।", "दोबारा देखना कि चार्ट में जानकारी सही रखी है।"],
  },
  jq20: {
    hinglish: ["Aapke group ko kaam poora karne ke liye kam samay mila hai. Aap kya karenge?", "Sabse zaroori kadam pehchanna.", "Team ke doston mein kaam baantna.", "Bache hue samay ke hisaab se aasaan plan banana.", "Kaam kitna hua dekhkar zaroorat par plan badalna."],
    hi: ["आपके समूह को काम पूरा करने के लिए कम समय मिला है। आप क्या करेंगे?", "सबसे ज़रूरी कदम पहचानना।", "टीम के दोस्तों में काम बाँटना।", "बचे हुए समय के हिसाब से आसान कार्यक्रम बनाना।", "काम कितना हुआ देखकर ज़रूरत पड़ने पर कार्यक्रम बदलना।"],
  },
  jq21: {
    hinglish: ["School ke ek kaam ke liye cheezein ikatthi karni hain, model banana hai aur uske baare mein batana hai. Aap kaise plan karenge?", "Kaam ko sahi kram mein rakhna.", "Team ke doston ki achchhi baatein dekhkar unhe kaam dena.", "Har kaam ka samay tay karke dekhna ki kitna poora hua.", "Pehle team se baat karke milkar kaam ka plan banana."],
    hi: ["स्कूल के एक काम के लिए चीज़ें इकट्ठी करनी हैं, मॉडल बनाना है और उसके बारे में बताना है। आप कैसे योजना बनाएँगे?", "कामों को सही क्रम में रखना।", "टीम के दोस्तों की खूबियाँ देखकर उन्हें काम देना।", "हर काम का समय तय करके देखना कि कितना पूरा हुआ।", "पहले टीम से बात करके मिलकर काम की योजना बनाना।"],
  },
  jq22: {
    hinglish: ["Class ki shelf par rakhi cheezein baar-baar gir jaati hain. Aap kya karenge?", "Dekhna ki shelf par bhaar kis tarah rakha hai.", "Cheezon ko aakaar aur bhaar ke hisaab se dobara rakhna.", "Teacher ko batana aur shelf mazboot hai ya nahi, yeh dekhna.", "Cheezon ko is tarah rakhne ka sujhav dena ki jagah saaf rahe."],
    hi: ["कक्षा की अलमारी पर रखी चीज़ें बार-बार गिर जाती हैं। आप क्या करेंगे?", "देखना कि अलमारी पर वज़न किस तरह रखा है।", "चीज़ों को आकार और वज़न के हिसाब से दोबारा रखना।", "शिक्षक को बताना और देखना कि अलमारी मज़बूत है या नहीं।", "चीज़ों को इस तरह रखने का सुझाव देना कि जगह साफ़ रहे।"],
  },
  jq23: {
    hinglish: ["School ke bagiche mein kuchh paudhe baaki paudhon se kam badh rahe hain. Aap kaise pata karenge kyun?", "Dekhna ki unhe kitni dhoop aur paani milta hai.", "Mitti aur paudhon ke aas-paas ki jagah dekhna.", "Kuchh din tak unki badhotri likhna.", "Jo dekha uske baare mein teacher se baat karna."],
    hi: ["स्कूल के बगीचे में कुछ पौधे बाकी पौधों से कम बढ़ रहे हैं। आप कैसे पता करेंगे कि ऐसा क्यों है?", "देखना कि उन्हें कितनी धूप और पानी मिलता है।", "मिट्टी और पौधों के आस-पास की जगह देखना।", "कुछ दिनों तक उनकी बढ़त लिखना।", "जो देखा उसके बारे में शिक्षक से बात करना।"],
  },
  jq24: {
    hinglish: ["Group ke do dost ek hi kaam kar rahe hain aur ek kaam shuru hi nahi hua. Aap kya sujhav denge?", "Kaamon ki list dekhna aur pata karna ki kaun kya kar raha hai.", "Jo kaam baaki hai use team mein baantna.", "Har kaam kitna hua, yeh dikhane ka aasaan tareeka banana.", "Team se baat karke kaam sab mein theek se baantna."],
    hi: ["समूह के दो दोस्त एक ही काम कर रहे हैं और एक काम शुरू ही नहीं हुआ। आप क्या सुझाव देंगे?", "कामों की सूची देखकर पता करना कि कौन क्या कर रहा है।", "जो काम बाकी है उसे टीम में बाँटना।", "हर काम कितना हुआ, यह दिखाने का आसान तरीका बनाना।", "टीम से बात करके काम सबमें ठीक से बाँटना।"],
  },
  jq25: {
    hinglish: ["Aapki banayi pehli craft cheez, paas maujood saamaan se nahi ban pa rahi. Aap kya karenge?", "Design ko milne wale saamaan ke hisaab se badalna.", "Dekhna ki kaunse hisse aur aasaan ban sakte hain.", "Doosre saamaan ko surakshit aur kaam ke tareeke se istemal karna.", "Chhota namoona bana kar dekhna ki design kaam karta hai ya nahi."],
    hi: ["आपकी बनाई पहली कला-कृति पास में मिले सामान से नहीं बन पा रही। आप क्या करेंगे?", "रूप को मिले हुए सामान के हिसाब से बदलना।", "देखना कि कौन-से हिस्से और आसान बन सकते हैं।", "दूसरे सामान को सुरक्षित और काम के तरीके से इस्तेमाल करना।", "छोटा नमूना बनाकर देखना कि रूप काम करता है या नहीं।"],
  },
  jq26: {
    hinglish: ["School ke karyakram mein sabke liye baithne aur chalne ki jagah rakhni hai. Aap kya karenge?", "Jagah naapkar baithne ka plan banana.", "Mehmaan kitne hain aur unhe kya chahiye, yeh dekhkar kursiyan rakhna.", "Aane-jaane ke liye raasta khaali rakhna.", "Plan dobara dekhkar zaroori badlaav karna."],
    hi: ["स्कूल के कार्यक्रम में सबके बैठने और चलने की जगह रखनी है। आप क्या करेंगे?", "जगह नापकर बैठने की योजना बनाना।", "मेहमान कितने हैं और उन्हें क्या चाहिए, यह देखकर कुर्सियाँ रखना।", "आने-जाने के लिए रास्ता खाली रखना।", "योजना दोबारा देखकर ज़रूरी बदलाव करना।"],
  },
  jq27: {
    hinglish: ["Class ki activity mein cheezon ko unki khaas baaton ke hisaab se alag samoohon mein rakhna hai. Aap kaise shuru karenge?", "Dekhna ki kin cheezon mein ek jaisi baat hai.", "Samooh banane ke liye ek saaf niyam chunna.", "Cheezon ko dekhkar unki milti aur alag baatein likhna.", "Dekhna ki har cheez sahi samooh mein hai."],
    hi: ["कक्षा की गतिविधि में चीज़ों को उनकी खास बातों के हिसाब से अलग समूहों में रखना है। आप कैसे शुरू करेंगे?", "देखना कि किन चीज़ों में एक जैसी बात है।", "समूह बनाने के लिए एक साफ़ नियम चुनना।", "चीज़ों को देखकर उनकी मिलती और अलग बातें लिखना।", "देखना कि हर चीज़ सही समूह में है।"],
  },
  jq28: {
    hinglish: ["Ghar par padhai ki cheezein dhoondhne mein aapka samay lagta hai. Aap kya karenge?", "Cheezon ko subject ya kaam ke hisaab se rakhna.", "Roz kaam aane wali cheezein paas rakhna.", "Naam ke parchhe lagana ya chhoti list banana.", "Kuchh din istemal karke dekhna aur phir jagah behtar karna."],
    hi: ["घर पर पढ़ाई की चीज़ें ढूँढ़ने में आपका समय लगता है। आप क्या करेंगे?", "चीज़ों को विषय या काम के हिसाब से रखना।", "रोज़ काम आने वाली चीज़ें पास रखना।", "नाम की पर्चियाँ लगाना या छोटी सूची बनाना।", "कुछ दिन इस्तेमाल करके देखना और फिर जगह बेहतर करना।"],
  },
  jq29: {
    hinglish: ["Aapki team ke plan se waisa nateeja nahi aa raha jaisa socha tha. Aap kya badalna hai, kaise jaanenge?", "Plan aur asal mein jo hua, unhe dekhna.", "Har kadam dekhkar pata karna ki dikkat kahan shuru hui.", "Team ke doston se poochhna ki unhone kya dekha aur kya sujhav hai.", "Ek cheez badalkar nateeja dekhna, phir agla kadam chunna."],
    hi: ["आपकी टीम की योजना से वैसा नतीजा नहीं आ रहा जैसा सोचा था। क्या बदलना है, यह आप कैसे जानेंगे?", "योजना और असल में जो हुआ, उन्हें देखना।", "हर कदम देखकर पता करना कि परेशानी कहाँ शुरू हुई।", "टीम के दोस्तों से पूछना कि उन्होंने क्या देखा और क्या सुझाव है।", "एक चीज़ बदलकर नतीजा देखना, फिर अगला कदम चुनना।"],
  },
  jq30: {
    hinglish: ["School ki bahar hone wali activity mein paani, saamaan aur samay sambhaalna hai. Aap kya karenge?", "Zaroori cheezon ki list aur unki ginti dekhna.", "Activity ke kaamon aur samay ka aasaan plan banana.", "Koi cheez kam padne par kaam aaye, aisa doosra plan rakhna.", "Team se kaam aur saamaan ka bantvaara pakka karna."],
    hi: ["स्कूल की बाहर होने वाली गतिविधि में पानी, सामान और समय सँभालना है। आप क्या करेंगे?", "ज़रूरी चीज़ों की सूची और उनकी गिनती देखना।", "गतिविधि के कामों और समय का आसान कार्यक्रम बनाना।", "कोई चीज़ कम पड़ने पर काम आए, ऐसा दूसरा कार्यक्रम रखना।", "टीम से काम और सामान का बँटवारा पक्का करना।"],
  },
  jq31: {
    hinglish: ["Jab aap koi nayi baat seekhte hain, to sabse pehle kya aapko samajhne mein madad karta hai?", "Us baat ki saaf samjhaai aur bunyaadi niyam.", "Ek chitra ya dekhne wala example.", "Roz ki zindagi ka example ya karke dikhana.", "Sawal poochhkar aur kisi se baat karke samajhna."],
    hi: ["जब आप कोई नई बात सीखते हैं, तो सबसे पहले क्या उसे समझने में मदद करता है?", "उस बात की साफ़ समझाइश और बुनियादी नियम।", "एक चित्र या देखने वाला उदाहरण।", "रोज़मर्रा की ज़िंदगी का उदाहरण या करके दिखाना।", "सवाल पूछकर और किसी से बात करके समझना।"],
  },
  jq32: {
    hinglish: ["Aapko koi naya kaam karna seekhna hai. Aap kaise shuru karna pasand karenge?", "Pehle us kaam ke tareeke padhna aur samajhna.", "Kisi ko woh kaam karte hue dekhna.", "Khud chhote-chhote kadam azmaana.", "Kisi ki madad se karna aur usse raay lena."],
    hi: ["आपको कोई नया काम करना सीखना है। आप कैसे शुरू करना पसंद करेंगे?", "पहले उस काम का तरीका पढ़ना और समझना।", "किसी को वह काम करते हुए देखना।", "खुद छोटे-छोटे कदम आज़माना।", "किसी की मदद से करना और उससे राय लेना।"],
  },
  jq33: {
    hinglish: ["Aap ghoomne nikle hain aur aapko ek aisa paudha dikhta hai jo pehle nahi dekha. Aap kya karenge?", "Uska aakaar, patte aur aas-paas ki jagah dekhna.", "Us paudhe ke baare mein bharosemand jaankari dhoondhna.", "Us paudhe ko doosre paudhon se milakar farq dekhna.", "Jo dekha use likhna aur jaankaar vyakti se poochhna."],
    hi: ["आप घूमने निकले हैं और आपको ऐसा पौधा दिखता है जिसे पहले नहीं देखा। आप क्या करेंगे?", "उसका आकार, पत्ते और आस-पास की जगह देखना।", "उस पौधे के बारे में भरोसेमंद जानकारी ढूँढ़ना।", "उस पौधे को दूसरे पौधों से मिलाकर फ़र्क देखना।", "जो देखा उसे लिखना और जानकार व्यक्ति से पूछना।"],
  },
  jq34: {
    hinglish: ["Aapko ek baat jaanne mein dilchaspi hai, lekin uske baare mein zyada nahi jaante. Aap kya karenge?", "Uski bunyaadi baatein jaanne se shuru karna.", "Us baat se jude sawalon ki list banana.", "Uska ek aasaan, asli zindagi ka example dekhna.", "Teacher ya us baat ko jaanne wale vyakti se baat karna."],
    hi: ["आपको किसी बात में दिलचस्पी है, लेकिन उसके बारे में ज़्यादा नहीं जानते। आप क्या करेंगे?", "उसकी बुनियादी बातें जानने से शुरू करना।", "उस बात से जुड़े सवालों की सूची बनाना।", "उसका एक आसान, असल ज़िंदगी का उदाहरण देखना।", "शिक्षक या उस बात को जानने वाले व्यक्ति से बात करना।"],
  },
  jq35: {
    hinglish: ["Aapko kisi paath ki zaroori baatein yaad rakhni hain. Aap kaunsa tareeka azmaana chahenge?", "Apne shabdon mein chhote notes banana.", "Chitra, soch ka naksha ya chart banana.", "Examples aur chhoti activities se dohrana.", "Kisi ko samjhana ya sawal-jawaab karna."],
    hi: ["आपको किसी पाठ की ज़रूरी बातें याद रखनी हैं। आप कौन-सा तरीका आज़माना चाहेंगे?", "अपने शब्दों में छोटे नोट्स बनाना।", "चित्र, विचार-नक्शा या चार्ट बनाना।", "उदाहरणों और छोटी गतिविधियों से दोहराना।", "किसी को समझाना या सवाल-जवाब करना।"],
  },
  jq36: {
    hinglish: ["Science ka ek prayog dekhkar uska nateeja aapko dilchasp lagta hai. Aap kya jaan-na chahenge?", "Yeh nateeja kyun aaya, yeh samajhna.", "Halaat badalne par nateeja kaise badlega, yeh dekhna.", "Is baat ka roz ki zindagi mein istemal dhoondhna.", "Isi tarah ka koi doosra prayog karna."],
    hi: ["विज्ञान का एक प्रयोग देखकर उसका नतीजा आपको दिलचस्प लगता है। आप क्या जानना चाहेंगे?", "यह नतीजा क्यों आया, यह समझना।", "हालात बदलने पर नतीजा कैसे बदलेगा, यह देखना।", "इस बात का रोज़मर्रा की ज़िंदगी में उपयोग ढूँढ़ना।", "इसी तरह का कोई दूसरा प्रयोग करना।"],
  },
  jq37: {
    hinglish: ["Aapko apne roz ke paathon se alag koi nayi baat padhne ka mauka milta hai. Aap kya karenge?", "Pehle yeh samajhna ki woh baat kis baare mein hai.", "Usse jude sawal aur dilchasp jaankari dekhna.", "Uska koi kaam ka istemal ya example dhoondhna.", "Usse apni pasand ki kisi cheez se jodna."],
    hi: ["आपको रोज़ के पाठों से अलग कोई नई बात पढ़ने का मौका मिलता है। आप क्या करेंगे?", "पहले यह समझना कि वह बात किस बारे में है।", "उससे जुड़े सवाल और दिलचस्प जानकारी देखना।", "उसका कोई काम का उपयोग या उदाहरण ढूँढ़ना।", "उसे अपनी पसंद की किसी चीज़ से जोड़ना।"],
  },
  jq38: {
    hinglish: ["Kisi paheli ya mushkil ko hal karne ke baad aap jaan-na chahte hain ki kya seekha. Aap kya karenge?", "Apne hal ke kadam dobara dekhna.", "Doosre mumkin hal dekhna.", "Jo seekha use notes ya chitra mein likhna.", "Kisi ko hal samjha kar dekhna ki baat samajh aayi ya nahi."],
    hi: ["किसी पहेली या परेशानी का हल करने के बाद आप जानना चाहते हैं कि क्या सीखा। आप क्या करेंगे?", "अपने हल के कदम दोबारा देखना।", "दूसरे संभावित हल देखना।", "जो सीखा उसे नोट्स या चित्र में लिखना।", "किसी को हल समझाकर देखना कि बात समझ आई या नहीं।"],
  },
  jq39: {
    hinglish: ["School ke kaam ke liye aap apni pasand ka koi bhi topic chun sakte hain. Aap kaise chunenge?", "Aisa sawal chunna jiske baare mein main pehle se jaan-na chahta hoon.", "Aisa topic chunna jo aas-paas ki kisi asli baat ko samjhaye.", "Aisa topic chunna jismein kuchh banana, aazmaana ya dekhna ho.", "Aisa topic chunna jisse kuchh naya seekhkar apne ideas bata sakun."],
    hi: ["स्कूल के काम के लिए आप अपनी पसंद का कोई भी विषय चुन सकते हैं। आप कैसे चुनेंगे?", "ऐसा सवाल चुनना जिसके बारे में मैं पहले से जानना चाहता हूँ।", "ऐसा विषय चुनना जो आस-पास की किसी असली बात को समझाए।", "ऐसा विषय चुनना जिसमें कुछ बनाना, आज़माना या देखना हो।", "ऐसा विषय चुनना जिससे कुछ नया सीखकर अपने विचार बता सकूँ।"],
  },
  jq40: {
    hinglish: ["Aapne koi nayi baat seekhi hai aur use aur achchhi tarah samajhna chahte hain. Ab kya karenge?", "Us baat ke thode mushkil examples dekhna.", "Usse judi chhoti activity ya project karna.", "Apne sawal likhkar unke jawaab dhoondhna.", "Teacher ya class ke dost se apni samajh ke baare mein baat karna."],
    hi: ["आपने कोई नई बात सीखी है और उसे और अच्छी तरह समझना चाहते हैं। अब क्या करेंगे?", "उस बात के कुछ कठिन उदाहरण देखना।", "उससे जुड़ी छोटी गतिविधि या काम करना।", "अपने सवाल लिखकर उनके जवाब ढूँढ़ना।", "शिक्षक या कक्षा के दोस्त से अपनी समझ के बारे में बात करना।"],
  },
  jq41: {
    hinglish: ["School ke kaam ke liye aapke paas do achchhe ideas hain, par samay ek par hi kaam karne ka hai. Aap kya karenge?", "Dono ideas ke fayde dekhkar kaam ke maksad se milta idea chunna.", "Teacher se raay lekar dono ideas ko samajhna.", "Team ke doston ki raay sunkar milkar faisla karna.", "Woh idea chunna jise main sabse achchhi tarah poora kar sakun."],
    hi: ["स्कूल के काम के लिए आपके पास दो अच्छे विचार हैं, पर समय एक पर ही काम करने का है। आप क्या करेंगे?", "दोनों विचारों के फ़ायदे देखकर काम के मकसद से मिलता विचार चुनना।", "शिक्षक की राय लेकर दोनों विचार समझना।", "टीम के दोस्तों की राय सुनकर मिलकर फ़ैसला करना।", "वह विचार चुनना जिसे मैं सबसे अच्छी तरह पूरा कर सकूँ।"],
  },
  jq42: {
    hinglish: ["Aapko school ka naya kaam mila hai, par yeh saaf nahi hai ki shuru kaise karein. Aap pehle kya karenge?", "Kaam ko chhote kadamon mein baantkar shuru karna.", "Pehle namoona ya diye gaye tareeke samajhna.", "Apna ek idea aazma kar usse seekhna.", "Class ke dost ke saath milkar pehla kadam samajhna."],
    hi: ["आपको स्कूल का नया काम मिला है, पर यह साफ़ नहीं है कि शुरू कैसे करें। आप पहले क्या करेंगे?", "काम को छोटे कदमों में बाँटकर शुरू करना।", "पहले नमूना या दिए गए तरीके समझना।", "अपना एक विचार आज़माकर उससे सीखना।", "कक्षा के दोस्त के साथ मिलकर पहला कदम समझना।"],
  },
  jq43: {
    hinglish: ["Aapne kaam ka plan banaya, par beech mein haalaat badal gaye. Aap kya karenge?", "Naye haalaat ke hisaab se plan badalna.", "Pehle samajhna ki purana plan kyun nahi chal raha.", "Bharose ke kisi bade se salah lekar aage badhna.", "Jo kaam ho sakta hai use poora karke baaki ka naya plan banana."],
    hi: ["आपने काम की योजना बनाई, पर बीच में हालात बदल गए। आप क्या करेंगे?", "नए हालात के हिसाब से योजना बदलना।", "पहले समझना कि पुरानी योजना क्यों नहीं चल रही।", "भरोसेमंद बड़े से सलाह लेकर आगे बढ़ना।", "जो काम हो सकता है उसे पूरा करके बाकी का नया कार्यक्रम बनाना।"],
  },
  jq44: {
    hinglish: ["Group ke do doston ke alag ideas hain aur dono ko apna idea achchha lagta hai. Aap kya karenge?", "Dono ideas ke achchhe aur kamzor pehlu samajhne mein madad karna.", "Dono ideas ki kaam ki baatein jodkar teesra tareeka sochna.", "Group ko activity ke maksad ke hisaab se chunne mein madad karna.", "Dono doston ko shaanti se apni baat kehne ka mauka dena."],
    hi: ["समूह के दो दोस्तों के अलग विचार हैं और दोनों को अपना विचार अच्छा लगता है। आप क्या करेंगे?", "दोनों विचारों की अच्छी और कमज़ोर बातें समझने में मदद करना।", "दोनों विचारों की काम की बातें जोड़कर तीसरा तरीका सोचना।", "समूह को गतिविधि के मकसद के हिसाब से चुनने में मदद करना।", "दोनों दोस्तों को शांति से अपनी बात कहने का मौका देना।"],
  },
  jq45: {
    hinglish: ["Aap padhai ke do tareeke mein se apne liye behtar tareeka dhoondhna chahte hain. Aap kya karenge?", "Dono tareeke kuchh samay aazma kar dekhna.", "Apni samajh aur yaad rakhne ke tareeke ke hisaab se chunna.", "Teacher ya maargdarshak se apni zaroorat ki salah lena.", "Woh tareeka apnaana jise main lagataar kar sakun."],
    hi: ["आप पढ़ाई के दो तरीकों में से अपने लिए बेहतर तरीका ढूँढ़ना चाहते हैं। आप क्या करेंगे?", "दोनों तरीकों को कुछ समय आज़माकर देखना।", "अपनी समझ और याद रखने के तरीके के हिसाब से चुनना।", "शिक्षक या मार्गदर्शक से अपनी ज़रूरत की सलाह लेना।", "वह तरीका अपनाना जिसे मैं लगातार कर सकूँ।"],
  },
  jq46: {
    hinglish: ["Aapne kisi dikkat ka hal socha, par pehli baar mein woh kaam nahi kiya. Ab kya karenge?", "Dekhna ki kis kadam par galti ya dikkat hui.", "Doosra hal aazma kar dekhna.", "Kisi ki salah lekar apne hal ko behtar karna.", "Dikkat ko chhote hisson mein baantkar dobara hal karna."],
    hi: ["आपने किसी परेशानी का हल सोचा, पर पहली बार में वह काम नहीं किया। अब क्या करेंगे?", "देखना कि किस कदम पर गलती या परेशानी हुई।", "दूसरा हल आज़माकर देखना।", "किसी की राय लेकर अपने हल को बेहतर करना।", "परेशानी को छोटे हिस्सों में बाँटकर दोबारा हल करना।"],
  },
  jq47: {
    hinglish: ["School aur ghar ke kaam karne hain, par samay kam hai. Aap pehle kya karna hai, kaise chunenge?", "Sabse zaroori kaam pehle karna.", "Har kaam ke liye samay tay karke list banana.", "Jis kaam ki aakhri tareekh pehle hai, use pehle karna.", "Bade kaam ko chhote kadamon mein baantkar shuru karna."],
    hi: ["स्कूल और घर के काम करने हैं, पर समय कम है। आप पहले क्या करना है, कैसे चुनेंगे?", "सबसे ज़रूरी काम पहले करना।", "हर काम का समय तय करके सूची बनाना।", "जिस काम की आख़िरी तारीख़ पहले है, उसे पहले करना।", "बड़े काम को छोटे कदमों में बाँटकर शुरू करना।"],
  },
  jq48: {
    hinglish: ["Aap koi naya school subject ya activity chunne ke baare mein soch rahe hain, par abhi uski poori jaankari nahi hai. Kya karenge?", "Uske baare mein sahi aur bharosemand jaankari dhoondhna.", "Usse judi koi chhoti activity karke dekhna.", "Teacher ya us subject ke student se baat karna.", "Dekhna ki woh meri pasand, achchhi baaton aur aage ke iraadon se kitna milta hai."],
    hi: ["आप स्कूल का नया विषय या गतिविधि चुनने की सोच रहे हैं, पर अभी उसकी पूरी जानकारी नहीं है। क्या करेंगे?", "उसके बारे में सही और भरोसेमंद जानकारी ढूँढ़ना।", "उससे जुड़ी कोई छोटी गतिविधि करके देखना।", "शिक्षक या उस विषय के छात्र से बात करना।", "देखना कि वह मेरी पसंद, खूबियों और आगे के इरादों से कितना मिलता है।"],
  },
  jq49: {
    hinglish: ["Aapko ek kaam mein madad chahiye, par samajh nahi aa raha ki kisse poochhein. Aap kya karenge?", "Pehle yeh samajhna ki kaunsa hissa mushkil lag raha hai.", "Us vyakti se poochhna jo woh kaam achchhi tarah jaanta hai.", "Apni dikkat saaf batakar teacher ya maargdarshak se madad lena.", "Class ke dost ke saath milkar hal dhoondhna."],
    hi: ["आपको एक काम में मदद चाहिए, पर समझ नहीं आ रहा कि किससे पूछें। आप क्या करेंगे?", "पहले यह समझना कि कौन-सा हिस्सा मुश्किल लग रहा है।", "उस व्यक्ति से पूछना जो वह काम अच्छी तरह जानता है।", "अपनी परेशानी साफ़ बताकर शिक्षक या मार्गदर्शक से मदद लेना।", "कक्षा के दोस्त के साथ मिलकर हल ढूँढ़ना।"],
  },
  jq50: {
    hinglish: ["Aapke paas do raaste hain: ek se jaldi nateeja milega, doosre se zyada seekhne ko milega. Aap kaise chunenge?", "Dono raaston ke aage ke fayde sochna.", "Dekhna ki abhi mera sabse zaroori maksad kya hai.", "Samay ho to seekhne wale raaste ko aazmaana.", "Haalaat aur samay ke hisaab se kaam ka raasta chunna."],
    hi: ["आपके पास दो रास्ते हैं: एक से जल्दी नतीजा मिलेगा, दूसरे से ज़्यादा सीखने को मिलेगा। आप कैसे चुनेंगे?", "दोनों रास्तों के आगे के फ़ायदे सोचना।", "देखना कि अभी मेरा सबसे ज़रूरी मकसद क्या है।", "समय हो तो सीखने वाले रास्ते को आज़माना।", "हालात और समय के हिसाब से काम का रास्ता चुनना।"],
  },
  jq51: {
    hinglish: ["Aap dekhte hain ki ek class ke dost ko padhai ka kaam samajhne mein mushkil ho rahi hai. Aap kya karenge?", "Usse poochhna ki kis baat mein madad chahiye.", "Ek example dekar apne tareeke se samjhana.", "Uske saath sawal ko chhote kadamon mein hal karna.", "Zaroorat ho to teacher se dobara samjhaane ko kehna."],
    hi: ["आप देखते हैं कि कक्षा के एक दोस्त को पढ़ाई का काम समझने में मुश्किल हो रही है। आप क्या करेंगे?", "उससे पूछना कि किस बात में मदद चाहिए।", "एक उदाहरण देकर अपने तरीके से समझाना।", "उसके साथ सवाल को छोटे कदमों में हल करना।", "ज़रूरत हो तो शिक्षक से दोबारा समझाने को कहना।"],
  },
  jq52: {
    hinglish: ["School ke kaam mein kuchh students jaldi poora kar lete hain aur kuchh ko zyada samay lagta hai. Aap kya karenge?", "Team ka kaam sabki achchhi baaton ke hisaab se baantne ka sujhav dena.", "Jinka kaam ho gaya hai, unse doosron ki madad karne ko kehna.", "Sabke saath kaam dekhkar zaroori badlaav sujhana.", "Jis hisse mein main achchha hoon, usmein zyada madad dena."],
    hi: ["स्कूल के काम में कुछ छात्र जल्दी पूरा कर लेते हैं और कुछ को ज़्यादा समय लगता है। आप क्या करेंगे?", "टीम का काम सबकी खूबियों के हिसाब से बाँटने का सुझाव देना।", "जिनका काम हो गया है, उनसे दूसरों की मदद करने को कहना।", "सबके साथ काम देखकर ज़रूरी बदलाव सुझाना।", "जिस हिस्से में मैं अच्छा हूँ, उसमें ज़्यादा मदद देना।"],
  },
  jq53: {
    hinglish: ["Aapki team ka ek dost activity mein apni baat kehne se jhijhak raha hai. Aap kya karenge?", "Use aaraam se apni rai batane ka mauka dena.", "Usse poochhna ki woh kaise madad karna chahega.", "Use taiyaari ke liye samay aur madad dena.", "Baari-baari se sabko bolne ka mauka dena."],
    hi: ["आपकी टीम का एक दोस्त गतिविधि में अपनी बात कहने से झिझक रहा है। आप क्या करेंगे?", "उसे आराम से अपनी राय बताने का मौका देना।", "उससे पूछना कि वह कैसे मदद करना चाहेगा।", "उसे तैयारी के लिए समय और मदद देना।", "बारी-बारी से सबको बोलने का मौका देना।"],
  },
  jq54: {
    hinglish: ["School mein safai ya aas-paas ki jagah se judi chhoti dikkat hai. Aap kya madad karenge?", "Apne aas-paas saaf rakhne se shuru karna.", "Class ke doston ke saath milkar aasaan hal banana.", "Teacher ko dikkat aur uska hal batana.", "Sabko jodne ke liye chhoti activity rakhne ka sujhav dena."],
    hi: ["स्कूल में सफ़ाई या आस-पास की जगह से जुड़ी छोटी परेशानी है। आप क्या मदद करेंगे?", "अपने आस-पास साफ़ रखने से शुरू करना।", "कक्षा के दोस्तों के साथ मिलकर आसान हल बनाना।", "शिक्षक को परेशानी और उसका हल बताना।", "सबको जोड़ने के लिए छोटी गतिविधि रखने का सुझाव देना।"],
  },
  jq55: {
    hinglish: ["Team ke kaam ke liye aapke paas ek achchha idea hai aur team ke dost ka idea bhi achchha hai. Aap kya karenge?", "Dono ideas jodkar behtar plan banana.", "Team ko dono ideas ke fayde dekhne mein madad karna.", "Dost ka idea samajhkar apne idea ko behtar banana.", "Team ke maksad se jo idea zyada milta hai, uska saath dena."],
    hi: ["टीम के काम के लिए आपके पास एक अच्छा विचार है और टीम के दोस्त का विचार भी अच्छा है। आप क्या करेंगे?", "दोनों विचार जोड़कर बेहतर योजना बनाना।", "टीम को दोनों विचारों के फ़ायदे देखने में मदद करना।", "दोस्त का विचार समझकर अपने विचार को बेहतर बनाना।", "टीम के मकसद से जो विचार ज़्यादा मिलता है, उसका साथ देना।"],
  },
  jq56: {
    hinglish: ["Aapko chhoti team ki aguvaai karne ko kaha gaya hai. Aap kaise kaam karenge?", "Sabko unki achchhi baaton ke hisaab se kaam baantne mein madad karna.", "Team ke saath maksad aur plan saaf karna.", "Sabki baat sunkar milkar faisla karna.", "Khud shuru karke dikhana aur doosron ki madad karna."],
    hi: ["आपको छोटी टीम की अगुवाई करने को कहा गया है। आप कैसे काम करेंगे?", "सबको उनकी खूबियों के हिसाब से काम बाँटने में मदद करना।", "टीम के साथ मकसद और योजना साफ़ करना।", "सबकी बात सुनकर मिलकर फ़ैसला करना।", "खुद शुरू करके दिखाना और दूसरों की मदद करना।"],
  },
  jq57: {
    hinglish: ["Aapka dost kisi kaam mein galti kar deta hai aur use samajh nahi aa raha ki ab kya kare. Aap kya karenge?", "Uske saath milkar galti ka kaaran samajhna.", "Agla kadam sochne mein uski madad karna.", "Uski baat sunkar dobara koshish ke liye hausla dena.", "Apne anubhav se koi kaam ka tareeka batana."],
    hi: ["आपका दोस्त किसी काम में गलती कर देता है और उसे समझ नहीं आ रहा कि अब क्या करे। आप क्या करेंगे?", "उसके साथ मिलकर गलती का कारण समझना।", "अगला कदम सोचने में उसकी मदद करना।", "उसकी बात सुनकर दोबारा कोशिश के लिए हौसला देना।", "अपने अनुभव से कोई काम का तरीका बताना।"],
  },
  jq58: {
    hinglish: ["Ghar ke kisi apne ko madad chahiye, par aapka apna kaam bhi baaki hai. Aap kya karenge?", "Dono kaamon mein kaunsa pehle zaroori hai, yeh dekhkar samay baantna.", "Abhi jitni madad ho sake karna, phir apna kaam poora karna.", "Unse baat karke milkar kaam ka plan banana.", "Agar mera kaam pehle zaroori hai, to madad ke liye doosra samay batana."],
    hi: ["घर के किसी अपने को मदद चाहिए, पर आपका काम भी बाकी है। आप क्या करेंगे?", "दोनों कामों में कौन-सा पहले ज़रूरी है, यह देखकर समय बाँटना।", "अभी जितनी मदद हो सके करना, फिर अपना काम पूरा करना।", "उनसे बात करके मिलकर काम की योजना बनाना।", "अगर मेरा काम पहले ज़रूरी है, तो मदद के लिए दूसरा समय बताना।"],
  },
  jq59: {
    hinglish: ["Aapki class mein naya student aaya hai jo abhi zyada logon ko nahi jaanta. Aap kya karenge?", "Usse milkar school aur class ke baare mein batana.", "Use group activity mein saath aane ke liye kehna.", "Uski pasand poochhkar milti-julti pasand par baat karna.", "Use ghulne-milne ka samay dena aur zaroorat par madad karna."],
    hi: ["आपकी कक्षा में नया छात्र आया है जो अभी ज़्यादा लोगों को नहीं जानता। आप क्या करेंगे?", "उससे मिलकर स्कूल और कक्षा के बारे में बताना।", "उसे समूह की गतिविधि में साथ आने के लिए कहना।", "उसकी पसंद पूछकर मिलती-जुलती पसंद पर बात करना।", "उसे घुलने-मिलने का समय देना और ज़रूरत पर मदद करना।"],
  },
  jq60: {
    hinglish: ["Aapki team ne achchha kaam kiya, par har dost ne alag tarah se madad ki. Aap kya karenge?", "Har dost ne jo madad ki, uski tareef karna.", "Team ke saath dekhna ki kya achchha raha.", "Sochna ki agle kaam mein aur achchha kaise kar sakte hain.", "Jin doston ko zyada samay laga, unki mehnat aur seekhne ki tareef karna."],
    hi: ["आपकी टीम ने अच्छा काम किया, पर हर दोस्त ने अलग तरह से मदद की। आप क्या करेंगे?", "हर दोस्त ने जो मदद की, उसकी तारीफ़ करना।", "टीम के साथ देखना कि क्या अच्छा रहा।", "सोचना कि अगले काम में और अच्छा कैसे कर सकते हैं।", "जिन दोस्तों को ज़्यादा समय लगा, उनकी मेहनत और सीखने की तारीफ़ करना।"],
  },
  jq61: {
    hinglish: ["Aap science activity ka model bana rahe hain, par pehli baar mein woh theek se kaam nahi karta. Aap kya karenge?", "Model ke hisse dekhkar pata karna ki dikkat kahan hai.", "Ek chhota badlaav karke dobara aazmaana.", "Teacher ya jaankaar se raay lekar sudhaarna.", "Model banane ka doosra tareeka sochna."],
    hi: ["आप विज्ञान की गतिविधि का मॉडल बना रहे हैं, पर पहली बार में वह ठीक से काम नहीं करता। आप क्या करेंगे?", "मॉडल के हिस्से देखकर पता करना कि परेशानी कहाँ है।", "एक छोटा बदलाव करके दोबारा आज़माना।", "शिक्षक या जानकार से राय लेकर सुधारना।", "मॉडल बनाने का दूसरा तरीका सोचना।"],
  },
  jq62: {
    hinglish: ["Aapko aisa topic padhna hai jo shuru mein mushkil lagta hai. Aap kaise aage badhenge?", "Topic ko chhote hisson mein baantkar ek-ek hissa samajhna.", "Examples aur karke dikhane wali activities se seekhna.", "Apne sawal likhkar teacher se poochhna.", "Jo samajh aa gaya hai, usse shuru karke dheere-dheere aage badhna."],
    hi: ["आपको ऐसा विषय पढ़ना है जो शुरू में मुश्किल लगता है। आप कैसे आगे बढ़ेंगे?", "विषय को छोटे हिस्सों में बाँटकर एक-एक हिस्सा समझना।", "उदाहरणों और करके दिखाने वाली गतिविधियों से सीखना।", "अपने सवाल लिखकर शिक्षक से पूछना।", "जो समझ आ गया है, उससे शुरू करके धीरे-धीरे आगे बढ़ना।"],
  },
  jq63: {
    hinglish: ["Teacher aapke project mein kuchh sudhaar karne ko kehte hain. Aap kya karenge?", "Sujhav samajhkar project mein kaam ke badlaav karna.", "Pehle poochhna ki sabse zaroori sudhaar kaunsa hai.", "Sujhav aur apne pehle idea ko dekhkar behtar roop banana.", "Ek-ek sujhav aazma kar dekhna ki kya farq pada."],
    hi: ["शिक्षक आपके काम में कुछ सुधार करने को कहते हैं। आप क्या करेंगे?", "सुझाव समझकर काम में उपयोगी बदलाव करना।", "पहले पूछना कि सबसे ज़रूरी सुधार कौन-सा है।", "सुझाव और अपने पहले विचार को देखकर बेहतर रूप बनाना।", "एक-एक सुझाव आज़माकर देखना कि क्या फ़र्क पड़ा।"],
  },
  jq64: {
    hinglish: ["School mein nayi activity mein hissa lene ka mauka hai, par aapne yeh pehle nahi ki. Aap kya karenge?", "Activity ke baare mein jaankar taiyaari karna.", "Dost ke saath shuru karke himmat badhaana.", "Pehle ek chhota kaam lekar anubhav lena.", "Apni pasand dekhkar activity mein apna kaam dhoondhna."],
    hi: ["स्कूल की नई गतिविधि में हिस्सा लेने का मौका है, पर आपने यह पहले नहीं की। आप क्या करेंगे?", "गतिविधि के बारे में जानकर तैयारी करना।", "दोस्त के साथ शुरू करके हिम्मत बढ़ाना।", "पहले छोटा काम लेकर अनुभव लेना।", "अपनी पसंद देखकर गतिविधि में अपना काम ढूँढ़ना।"],
  },
  jq65: {
    hinglish: ["Aapne ek iraada banaya tha, par kuchh din us par kaam nahi kar paaye. Ab kya karenge?", "Dobara shuru karne ke liye chhota aur aasaan lakshya rakhna.", "Samajhna ki kya rukavat aayi aur uska hal dhoondhna.", "Apne din ke plan mein us kaam ka samay rakhna.", "Teacher, parivaar ya dost se madad ya hausla lena."],
    hi: ["आपने एक लक्ष्य बनाया था, पर कुछ दिन उस पर काम नहीं कर पाए। अब क्या करेंगे?", "दोबारा शुरू करने के लिए छोटा और आसान लक्ष्य रखना।", "समझना कि क्या रुकावट आई और उसका हल ढूँढ़ना।", "दिन की योजना में उस काम का समय रखना।", "शिक्षक, परिवार या दोस्त से मदद या हौसला लेना।"],
  },
  jq66: {
    hinglish: ["Kisi topic ko samajhne ka pehla tareeka aapke kaam nahi aa raha. Aap kya karenge?", "Chitra ya chart dekhkar samajhne ki koshish karna.", "Asli zindagi ka example dekhna ya activity karna.", "Kisi se doosre tareeke se samjhaane ko kehna.", "Apne shabdon mein notes banana ya baat samjha kar dekhna."],
    hi: ["किसी विषय को समझने का पहला तरीका आपके काम नहीं आ रहा। आप क्या करेंगे?", "चित्र या चार्ट देखकर समझने की कोशिश करना।", "असल ज़िंदगी का उदाहरण देखना या गतिविधि करना।", "किसी से दूसरे तरीके से समझाने को कहना।", "अपने शब्दों में नोट्स बनाना या बात समझाकर देखना।"],
  },
  jq67: {
    hinglish: ["Project poora karne ki aakhri tareekh paas hai aur kuchh kaam baaki hain. Aap kya karenge?", "Baaki kaamon ki list bana kar zaroori kaam pehle chunna.", "Team ke doston mein baaki kaam dobara baantna.", "Sabse zaroori bache kaam mein khud madad karna.", "Teacher se salah lekar bache samay ke hisaab se plan badalna."],
    hi: ["काम पूरा करने की आख़िरी तारीख़ पास है और कुछ काम बाकी हैं। आप क्या करेंगे?", "बाकी कामों की सूची बनाकर ज़रूरी काम पहले चुनना।", "टीम के दोस्तों में बाकी काम दोबारा बाँटना।", "सबसे ज़रूरी बचे काम में खुद मदद करना।", "शिक्षक से सलाह लेकर बचे समय के हिसाब से योजना बदलना।"],
  },
  jq68: {
    hinglish: ["Aap kisi kaam mein aur achchha hona chahte hain aur roz aazmaane se sudhaar ho sakta hai. Aap kya karenge?", "Har din thoda samay uski practice karna.", "Practice ke baad likhna ki kitna sudhaar hua.", "Jaankaar se sahi tareeke seekhkar raay lena.", "Chhote lakshya rakhna taaki apni badhotri dekh sakun."],
    hi: ["आप किसी काम में और अच्छे होना चाहते हैं और रोज़ अभ्यास से सुधार हो सकता है। आप क्या करेंगे?", "हर दिन थोड़ा समय उसका अभ्यास करना।", "अभ्यास के बाद लिखना कि कितना सुधार हुआ।", "जानकार से सही तरीके सीखकर राय लेना।", "छोटे लक्ष्य रखना ताकि अपनी बढ़त देख सकूँ।"],
  },
  jq69: {
    hinglish: ["School ke kaam ke liye aapko naya auzaar ya saamaan mila hai, jise pehle istemal nahi kiya. Aap kya karenge?", "Uske diye gaye tareeke padhkar sahi istemal samajhna.", "Sahi aur surakshit jagah par use karke dekhna.", "Jaankaar vyakti ko use karke dikhate dekhna.", "Sochna ki usse apna kaam behtar kaise kar sakta hoon."],
    hi: ["स्कूल के काम के लिए आपको नया औज़ार या सामान मिला है, जिसे पहले इस्तेमाल नहीं किया। आप क्या करेंगे?", "दिए गए तरीके पढ़कर उसका सही इस्तेमाल समझना।", "सही और सुरक्षित जगह पर उसे इस्तेमाल करके देखना।", "जानकार व्यक्ति को उसका इस्तेमाल करके दिखाते देखना।", "सोचना कि उससे अपना काम बेहतर कैसे कर सकता हूँ।"],
  },
  jq70: {
    hinglish: ["Aapne ek kaam poora kiya hai aur usse kuchh aur seekh sakte hain. Aap kya karenge?", "Dekhna ki kya achchha hua aur kya behtar kar sakte hain.", "Kisi se raay lekar aur seekhna.", "Usi hunar se thoda mushkil kaam aazmaana.", "Jo seekha use kisi naye kaam mein aazmaana."],
    hi: ["आपने एक काम पूरा किया है और उससे कुछ और सीख सकते हैं। आप क्या करेंगे?", "देखना कि क्या अच्छा हुआ और क्या बेहतर कर सकते हैं।", "किसी से राय लेकर और सीखना।", "उसी हुनर से थोड़ा मुश्किल काम आज़माना।", "जो सीखा उसे किसी नए काम में आज़माना।"],
  },
  jq71: {
    hinglish: ["Aapko aas-paas ke paudhon, jaanwaron ya prakriti ke baare mein jaanne ka mauka milta hai. Aap kya karna pasand karenge?", "Dekhna ki prakriti mein cheezein kaise badalti hain.", "Jaankari ikatthi karke samajhna ki badlaav kyun hote hain.", "Aas-paas ki prakriti ki dikkat ka kaam ka hal dhoondhna.", "Jo dekha uske chitra banana, likhna ya batana."],
    hi: ["आपको आस-पास के पौधों, जानवरों या प्रकृति के बारे में जानने का मौका मिलता है। आप क्या करना पसंद करेंगे?", "देखना कि प्रकृति में चीज़ें कैसे बदलती हैं।", "जानकारी जुटाकर समझना कि बदलाव क्यों होते हैं।", "आस-पास की प्रकृति की परेशानी का काम का हल ढूँढ़ना।", "जो देखा उसके चित्र बनाना, लिखना या बताना।"],
  },
  jq72: {
    hinglish: ["School mein apni achchhi baatein jaanne ke liye activity chunni hai. Aapko kya karna zyada pasand hoga?", "Ginti, tarah-tarah ke nishaan aur tark ke sawal hal karna.", "Likhkar, chitra banakar ya design se ideas dikhana.", "Karke dekhne wala prayog ya model banana.", "Logon ke saath milkar kaam baantna, samjhaana ya madad karna."],
    hi: ["स्कूल में अपनी खूबियाँ जानने के लिए गतिविधि चुननी है। आपको क्या करना ज़्यादा पसंद होगा?", "गिनती, तरह-तरह के निशान और तर्क के सवाल हल करना।", "लिखकर, चित्र बनाकर या डिज़ाइन से विचार दिखाना।", "करके देखने वाला प्रयोग या मॉडल बनाना।", "लोगों के साथ काम बाँटना, समझाना या मदद करना।"],
  },
  jq73: {
    hinglish: ["Aapko apne ilaake ki ek dikkat par kaam diya gaya hai. Aap kya karna pasand karenge?", "Logon se baat karke unke anubhav samajhna.", "Jo dekha aur jo jaankari mili use likhkar milti baatein dhoondhna.", "Dikkat ka hal dikhane wala model ya tareeka banana.", "Jo pata chala use report, chart ya sabke saamne samjhana."],
    hi: ["आपको अपने इलाके की एक परेशानी पर काम दिया गया है। आप क्या करना पसंद करेंगे?", "लोगों से बात करके उनके अनुभव समझना।", "जो देखा और जानकारी मिली उसे लिखकर मिलती बातें ढूँढ़ना।", "परेशानी का हल दिखाने वाला नमूना या तरीका बनाना।", "जो पता चला उसे लिखकर, चार्ट में या सबके सामने समझाना।"],
  },
  jq74: {
    hinglish: ["School ke karyakram mein aapko ek kaam chunna hai. Kaunsa kaam aapko zyada pasand aayega?", "Karyakram ka samay aur intezaam tay karna.", "Poster ya sajawat ki cheezein banana.", "Saamaan lagana aur jagah taiyaar karna.", "Aane walon ko raasta batana aur team ka kaam milana."],
    hi: ["स्कूल के कार्यक्रम में आपको एक काम चुनना है। कौन-सा काम आपको ज़्यादा पसंद आएगा?", "कार्यक्रम का समय और इंतज़ाम तय करना।", "पोस्टर या सजावट की चीज़ें बनाना।", "सामान लगाना और जगह तैयार करना।", "आने वालों को रास्ता बताना और टीम का काम मिलाना।"],
  },
  jq75: {
    hinglish: ["Aap koi nayi baat seekh rahe hain. Use achchhi tarah jaanne ke liye kya karna madad karega?", "Uske niyam aur tark samajhna.", "Asli zindagi ka example dekhna ya chhota prayog karna.", "Us baat par charcha karke apne sawal poochhna.", "Uska chitra banana ya apne shabdon mein samjhaana."],
    hi: ["आप कोई नई बात सीख रहे हैं। उसे अच्छी तरह जानने के लिए क्या करना मदद करेगा?", "उसके नियम और तर्क समझना।", "असल ज़िंदगी का उदाहरण देखना या छोटा प्रयोग करना।", "उस बात पर चर्चा करके अपने सवाल पूछना।", "उसका चित्र बनाना या अपने शब्दों में समझाना।"],
  },
  jq76: {
    hinglish: ["Aage chalkar kisi kaam ki dikkat suljhaane ka mauka mile, to aap kaisi dikkat par kaam karna chahenge?", "Aisi dikkat jise samajhne ke liye science ka kaaran jaan-na ho.", "Aisi dikkat jiska hal naya design ya idea ho.", "Aisi dikkat jismein plan, saamaan aur hisaab ki zaroorat ho.", "Aisi dikkat jismein logon ki zaroorat samajhkar madad karni ho."],
    hi: ["आगे चलकर किसी काम की परेशानी सुलझाने का मौका मिले, तो आप कैसी परेशानी पर काम करना चाहेंगे?", "ऐसी परेशानी जिसे समझने के लिए विज्ञान का कारण जानना हो।", "ऐसी परेशानी जिसका हल नया रूप या विचार हो।", "ऐसी परेशानी जिसमें योजना, सामान और हिसाब की ज़रूरत हो।", "ऐसी परेशानी जिसमें लोगों की ज़रूरत समझकर मदद करनी हो।"],
  },
  jq77: {
    hinglish: ["Aapko apne padhai ke subjects chunne ke baare mein sochna hai. Kaunsi jaankari aapke liye zyada kaam ki hogi?", "Kaunse topics mujhe apne aap pasand aate hain.", "Kaunse subjects ke kaam mujhe pasand hain aur main achchhe se kar pata hoon.", "Har subject se aage kaunse course aur kaam judte hain.", "Teacher, parivaar ya salahkaar ki raay ke saath apni pasand dekhna."],
    hi: ["आपको पढ़ाई के विषय चुनने के बारे में सोचना है। कौन-सी जानकारी आपके लिए ज़्यादा काम की होगी?", "कौन-से विषय मुझे अपने आप पसंद आते हैं।", "कौन-से विषयों के काम मुझे पसंद हैं और मैं अच्छे से कर पाता हूँ।", "हर विषय से आगे कौन-से पाठ्यक्रम और काम जुड़ते हैं।", "शिक्षक, परिवार या सलाहकार की राय के साथ अपनी पसंद देखना।"],
  },
  jq78: {
    hinglish: ["School ke liye chhota research ka kaam karna hai. Aap kaunsa kaam chunna pasand karenge?", "Sawal banana aur uske jawaab ke liye jaankari dhoondhna.", "Jo dekha ya logon ke jawaab mile, unhe theek se rakhna.", "Model, chart ya dikhane wala samaan taiyaar karna.", "Team ke saath pata chali baaton par baat karke nateeja samjhaana."],
    hi: ["स्कूल के लिए छोटा शोध-कार्य करना है। आप कौन-सा काम चुनना पसंद करेंगे?", "सवाल बनाना और उसके जवाब के लिए जानकारी ढूँढ़ना।", "जो देखा या लोगों के जवाब मिले, उन्हें ठीक से रखना।", "मॉडल, चार्ट या दिखाने का सामान तैयार करना।", "टीम के साथ मिली बातों पर चर्चा करके नतीजा समझाना।"],
  },
  jq79: {
    hinglish: ["Aapko haath se kiya jaane wala naya kaam seekhne ka mauka hai—jaise marammat, bagwani ya kuchh banana. Aap kaise chunenge?", "Woh kaam chunna jo roz ki kisi asli dikkat mein kaam aaye.", "Woh kaam chunna jisse cheezein banana ya unka roop tay karna seekhun.", "Woh kaam chunna jisse pehle se sochkar, tareeke se kaam karna seekhun.", "Woh kaam chunna jismein doosron ki madad ya saath kaam kar sakun."],
    hi: ["आपको हाथ से किया जाने वाला नया काम सीखने का मौका है—जैसे मरम्मत, बागवानी या कुछ बनाना। आप कैसे चुनेंगे?", "वह काम चुनना जो रोज़ की किसी असली परेशानी में काम आए।", "वह काम चुनना जिससे चीज़ें बनाना या उनका रूप तय करना सीखूँ।", "वह काम चुनना जिससे पहले से सोचकर, तरीके से काम करना सीखूँ।", "वह काम चुनना जिसमें दूसरों की मदद या साथ काम कर सकूँ।"],
  },
  jq80: {
    hinglish: ["Agle kuchh mahino mein apni kisi achchhi baat ko aur behtar banana hai. Aap kis par kaam karenge?", "Tark se sochna aur dikkat ko kadam-dar-kadam suljhaana.", "Naye ideas ko design, likhne ya samjhaane mein badalna.", "Science, haath se kiye kaam ya auzaar ka hunar seekhna.", "Baat karna, team ke saath kaam aur zimmedari lena behtar karna."],
    hi: ["अगले कुछ महीनों में अपनी किसी खूबी को और बेहतर बनाना है। आप किस पर काम करेंगे?", "तर्क से सोचना और परेशानी को कदम-दर-कदम सुलझाना।", "नए विचारों को रूप देना, लिखना या समझाना।", "विज्ञान, हाथ से काम या औज़ार का हुनर सीखना।", "बात करना, टीम के साथ काम और ज़िम्मेदारी लेना बेहतर करना।"],
  },
  jq81: {
    hinglish: ["School mein aapko ek zimmedari di gayi hai jise samay par poora karna hai. Aap kaise karenge?", "Kaam ko chhote kadamon mein baantkar samay par poora karna.", "Shuru karne se pehle samajhna ki kya-kya karna hai.", "Zaroorat ho to team ke saath milkar zimmedari poori karna.", "Beech-beech mein dekhna ki kaam adhoora na rahe."],
    hi: ["स्कूल में आपको एक ज़िम्मेदारी दी गई है जिसे समय पर पूरा करना है। आप कैसे करेंगे?", "काम को छोटे कदमों में बाँटकर समय पर पूरा करना।", "शुरू करने से पहले समझना कि क्या-क्या करना है।", "ज़रूरत हो तो टीम के साथ मिलकर ज़िम्मेदारी पूरी करना।", "बीच-बीच में देखना कि काम अधूरा न रहे।"],
  },
  jq82: {
    hinglish: ["Group ke kaam mein aapko apni galti pata chalti hai, jisse team par asar ho sakta hai. Aap kya karenge?", "Galti maan kar use sudhaarne ki koshish karna.", "Team ko batakar milkar hal dhoondhna.", "Samajhna ki galti kyun hui, taaki agli baar dhyaan rakh sakun.", "Jis kaam par asar hua hai, use theek karne ka plan banana."],
    hi: ["समूह के काम में आपको अपनी गलती पता चलती है, जिससे टीम पर असर हो सकता है। आप क्या करेंगे?", "गलती मानकर उसे सुधारने की कोशिश करना।", "टीम को बताकर मिलकर हल ढूँढ़ना।", "समझना कि गलती क्यों हुई, ताकि अगली बार ध्यान रख सकूँ।", "जिस काम पर असर हुआ है, उसे ठीक करने की योजना बनाना।"],
  },
  jq83: {
    hinglish: ["Aapko school ka aisa kaam diya gaya hai jiska nateeja jaldi nahi dikhega. Aap kaam jaari kaise rakhenge?", "Kaam ko chhote lakshyon mein baantkar dekhna ki kitna hua.", "Yaad rakhna ki is kaam se mujhe kya seekhna hai.", "Roz thoda kaam karne ka samay rakhna.", "Teacher ya ghar ke kisi bade se raay aur hausla lena."],
    hi: ["आपको स्कूल का ऐसा काम दिया गया है जिसका नतीजा जल्दी नहीं दिखेगा। आप काम जारी कैसे रखेंगे?", "काम को छोटे लक्ष्यों में बाँटकर देखना कि कितना हुआ।", "याद रखना कि इस काम से मुझे क्या सीखना है।", "रोज़ थोड़ा काम करने का समय रखना।", "शिक्षक या घर के किसी बड़े से राय और हौसला लेना।"],
  },
  jq84: {
    hinglish: ["Group ke kaam mein aapke dost ko uski mehnat ka shukriya nahi mila. Aap kya karenge?", "Group ke saamne aaraam se uski madad ka zikr karna.", "Team se kehna ki sabki mehnat ko saaf taur par maana jaaye.", "Dost se poochhna ki use kis tarah madad chahiye.", "Aage ke kaam mein pehle se tay karna ki kaun kya karega."],
    hi: ["समूह के काम में आपके दोस्त को उसकी मेहनत का धन्यवाद नहीं मिला। आप क्या करेंगे?", "समूह के सामने आराम से उसकी मदद का ज़िक्र करना।", "टीम से कहना कि सबकी मेहनत को साफ़ तौर पर माना जाए।", "दोस्त से पूछना कि उसे किस तरह मदद चाहिए।", "आगे के काम में पहले से तय करना कि कौन क्या करेगा।"],
  },
  jq85: {
    hinglish: ["Padhai aur apni pasand ke kaamon ke liye samay baantna hai. Aap kya karenge?", "Apni zarooraton ke hisaab se hafte ka plan banana.", "Zaroori kaam pehle karke pasand ke kaam ke liye samay nikaalna.", "Har din ke liye poora kiya ja sakne wala chhota lakshya rakhna.", "Apna plan dekhkar zaroorat padne par badalna."],
    hi: ["पढ़ाई और अपनी पसंद के कामों के लिए समय बाँटना है। आप क्या करेंगे?", "अपनी ज़रूरतों के हिसाब से हफ़्ते की योजना बनाना।", "ज़रूरी काम पहले करके पसंद के काम के लिए समय निकालना।", "हर दिन के लिए पूरा किया जा सकने वाला छोटा लक्ष्य रखना।", "अपनी योजना देखकर ज़रूरत पड़ने पर बदलना।"],
  },
  jq86: {
    hinglish: ["Aapko naya subject pasand hai, par nahi pata ki aap usmein kaise karenge. Aap kya karenge?", "Us subject se judi chhoti activity karke dekhna.", "Uske shuru ke paath padhkar dekhna ki woh dilchasp lagte hain ya nahi.", "Teacher se poochhna ki us subject mein kya padhna aur karna hota hai.", "Apni pasand aur achchhi baatein dekhkar agla kadam chunna."],
    hi: ["आपको नया विषय पसंद है, पर पता नहीं कि आप उसमें कैसा करेंगे। आप क्या करेंगे?", "उस विषय से जुड़ी छोटी गतिविधि करके देखना।", "उसके शुरुआती पाठ पढ़कर देखना कि वे दिलचस्प लगते हैं या नहीं।", "शिक्षक से पूछना कि उस विषय में क्या पढ़ना और करना होता है।", "अपनी पसंद और खूबियाँ देखकर अगला कदम चुनना।"],
  },
  jq87: {
    hinglish: ["School ya ghar par do log ek saath aapse madad maangte hain. Aap kya karenge?", "Dono ki zaroorat samajhkar pehle zyada zaroori kaam chunna.", "Apne khaali samay ke hisaab se dono ki madad ka plan banana.", "Agar dono kaam ek saath na ho sakein, to saaf batakar doosra tareeka sujhana.", "Dono se baat karke samajhna ki kis tarah madad zyada kaam aayegi."],
    hi: ["स्कूल या घर पर दो लोग एक साथ आपसे मदद माँगते हैं। आप क्या करेंगे?", "दोनों की ज़रूरत समझकर पहले ज़्यादा ज़रूरी काम चुनना।", "अपने खाली समय के हिसाब से दोनों की मदद की योजना बनाना।", "अगर दोनों काम एक साथ न हो सकें, तो साफ़ बताकर दूसरा तरीका सुझाना।", "दोनों से बात करके समझना कि किस तरह मदद ज़्यादा काम आएगी।"],
  },
  jq88: {
    hinglish: ["Aapko pata chalta hai ki kisi kaam mein apna hunar behtar karna hai. Aap kya karenge?", "Us hunar ka niyamit abhyas karna.", "Kisi se raay lekar samajhna ki kahan sudhaar kar sakta hoon.", "Chhote kaam karke us hunar ka anubhav lena.", "Achchhe kaam ka namoona dekhna ya maargdarshak se seekhna."],
    hi: ["आपको पता चलता है कि किसी काम में अपना हुनर बेहतर करना है। आप क्या करेंगे?", "उस हुनर का नियमित अभ्यास करना।", "किसी से राय लेकर समझना कि कहाँ सुधार कर सकता हूँ।", "छोटे काम करके उस हुनर का अनुभव लेना।", "अच्छे काम का नमूना देखना या मार्गदर्शक से सीखना।"],
  },
  jq89: {
    hinglish: ["Aapke liye kisi kaam mein safal hone ka sabse achchha matlab kya hai?", "Mehnat aur plan se apna lakshya poora karna.", "Kuchh naya seekhna aur apna hunar behtar karna.", "Doosron ke saath milkar kaam ki cheez banana.", "Apne kaam ki achchhai aur zimmedari par khush hona."],
    hi: ["आपके लिए किसी काम में सफल होने का सबसे अच्छा मतलब क्या है?", "मेहनत और योजना से अपना लक्ष्य पूरा करना।", "कुछ नया सीखना और अपना हुनर बेहतर करना।", "दूसरों के साथ मिलकर काम की चीज़ बनाना।", "अपने काम की अच्छाई और ज़िम्मेदारी पर खुश होना।"],
  },
  jq90: {
    hinglish: ["Agle kuchh mahino mein poora karne ke liye naya lakshya chunna hai. Aap kya karenge?", "Aisa lakshya chunna jo mera koi zaroori hunar behtar kare.", "Aisa lakshya chunna jisse apni jaanne ki ichchha poori kar sakun.", "Aisa lakshya chunna jisse school, ghar ya ilaake mein madad ho.", "Aisa lakshya chunna jise apne samay aur milne wali cheezon se poora kar sakun."],
    hi: ["अगले कुछ महीनों में पूरा करने के लिए नया लक्ष्य चुनना है। आप क्या करेंगे?", "ऐसा लक्ष्य चुनना जो मेरा कोई ज़रूरी हुनर बेहतर करे।", "ऐसा लक्ष्य चुनना जिससे अपनी जानने की इच्छा पूरी कर सकूँ।", "ऐसा लक्ष्य चुनना जिससे स्कूल, घर या इलाके में मदद हो।", "ऐसा लक्ष्य चुनना जिसे अपने समय और मिली चीज़ों से पूरा कर सकूँ।"],
  },
  jq91: {
    hinglish: ["Jab aap koi kaam achchha karte hain, to apni khoobi kaise pehchante hain?", "Dekhna ki kaam ka kaunsa hissa mujhe apne aap achchha laga.", "Doosron ki raay se samajhna ki meri kaunsi baat kaam aayi.", "Apna kaam dekhkar samajhna ki meri khoobiyan kya hain.", "Alag-alag kaam karke apni khoobiyon ka farq dekhna."],
    hi: ["जब आप कोई काम अच्छा करते हैं, तो अपनी खूबी कैसे पहचानते हैं?", "देखना कि काम का कौन-सा हिस्सा मुझे अपने आप अच्छा लगा।", "दूसरों की राय से समझना कि मेरी कौन-सी बात काम आई।", "अपना काम देखकर समझना कि मेरी खूबियाँ क्या हैं।", "अलग-अलग काम करके अपनी खूबियों का फ़र्क देखना।"],
  },
  jq92: {
    hinglish: ["Aapko aage ke padhai ke vishay chunne hain. Aap pehle kya jaan-na chahenge?", "Kaunse topics aur activities mujhe sach mein pasand hain.", "Kaunse subjects meri sochne, naya banane ya karke seekhne ki khoobi se milte hain.", "Kaunse subjects aage padhai aur kaam ke kaunse raaste kholte hain.", "Teacher ya salahkaar se apni pasand, padhai aur raaston ke baare mein baat karna."],
    hi: ["आपको आगे की पढ़ाई के विषय चुनने हैं। आप पहले क्या जानना चाहेंगे?", "कौन-से विषय और गतिविधियाँ मुझे सच में पसंद हैं।", "कौन-से विषय मेरी सोचने, नया बनाने या करके सीखने की खूबी से मिलते हैं।", "कौन-से विषय आगे पढ़ाई और काम के कौन-से रास्ते खोलते हैं।", "शिक्षक या सलाहकार से अपनी पसंद, पढ़ाई और रास्तों के बारे में बात करना।"],
  },
  jq93: {
    hinglish: ["Class ki activity mein sabke saamne apni baat rakhni hai. Aap kaise taiyaari karenge?", "Zaroori baatein likhkar sahi kram mein rakhna.", "Pehle chhote group ke saamne bolne ka abhyas karna.", "Baat saaf karne ke liye examples ya tasveerein taiyaar karna.", "Topic samajhkar mumkin sawalon ke jawaab sochna."],
    hi: ["कक्षा की गतिविधि में सबके सामने अपनी बात रखनी है। आप कैसे तैयारी करेंगे?", "ज़रूरी बातें लिखकर सही क्रम में रखना।", "पहले छोटे समूह के सामने बोलने का अभ्यास करना।", "बात साफ़ करने के लिए उदाहरण या तस्वीरें तैयार करना।", "विषय समझकर संभावित सवालों के जवाब सोचना।"],
  },
  jq94: {
    hinglish: ["Apni kisi khoobi se doosron ki madad karne ka mauka hai. Aap kya karenge?", "Jo baat mujhe achchhi tarah samajh aati hai, woh kisi ko samjhaana.", "Group ko kaam baantne ya plan banaane mein madad karna.", "Naya ya kaam ka hal banaane mein madad karna.", "Pehle saamne wale ki zaroorat samajhkar madad karna."],
    hi: ["अपनी किसी खूबी से दूसरों की मदद करने का मौका है। आप क्या करेंगे?", "जो बात मुझे अच्छी तरह समझ आती है, वह किसी को समझाना।", "समूह को काम बाँटने या योजना बनाने में मदद करना।", "नया या काम का हल बनाने में मदद करना।", "पहले सामने वाले की ज़रूरत समझकर मदद करना।"],
  },
  jq95: {
    hinglish: ["Aapko aage ka koi kaam dilchasp lagta hai, par uske baare mein zyada nahi jaante. Ab kya karenge?", "Us kaam mein roz kya karna hota hai, yeh jaan-na.", "Us kaam ke liye kaunse subjects aur hunar chahiye, yeh pata karna.", "Us kaam ko karne wale ya raasta dikhane wale vyakti se baat karna.", "Us kaam se judi chhoti activity karke apni pasand jaan-na."],
    hi: ["आपको आगे का कोई काम दिलचस्प लगता है, पर उसके बारे में ज़्यादा नहीं जानते। अब क्या करेंगे?", "उस काम में रोज़ क्या करना होता है, यह जानना।", "उस काम के लिए कौन-से विषय और हुनर चाहिए, यह पता करना।", "वह काम करने वाले या रास्ता दिखाने वाले व्यक्ति से बात करना।", "उस काम से जुड़ी छोटी गतिविधि करके अपनी पसंद जानना।"],
  },
  jq96: {
    hinglish: ["Bade lakshya tak pahunchne ke liye naya hunar seekhna hai. Aap kaise shuru karenge?", "Hunar ki bunyaad samajhkar chhota abhyas karna.", "Seekhne ke kadamon ki list banana.", "Teacher ya maargdarshak se seekhne ke achchhe saadhan poochhna.", "Chhota kaam chunna aur use karte hue seekhna."],
    hi: ["बड़े लक्ष्य तक पहुँचने के लिए नया हुनर सीखना है। आप कैसे शुरू करेंगे?", "हुनर की बुनियाद समझकर छोटा अभ्यास करना।", "सीखने के कदमों की सूची बनाना।", "शिक्षक या मार्गदर्शक से सीखने के अच्छे साधन पूछना।", "छोटा काम चुनना और उसे करते हुए सीखना।"],
  },
  jq97: {
    hinglish: ["Zaroori faisla lena ho, to aap kaise jaanchenge ki aapka chuna raasta theek hai?", "Dekhna ki chuna raasta mere lakshya se kitna milta hai.", "Har raaste ke fayde aur dikkat dekhna.", "Sahi jaankari lena aur anubhavi logon ki salah sunna.", "Sochna ki is faisle ka mujh par aur doosron par kya asar hoga."],
    hi: ["ज़रूरी फ़ैसला लेना हो, तो आप कैसे जाँचेंगे कि चुना रास्ता ठीक है?", "देखना कि चुना रास्ता मेरे लक्ष्य से कितना मिलता है।", "हर रास्ते के फ़ायदे और दिक्कत देखना।", "सही जानकारी लेना और अनुभवी लोगों की सलाह सुनना।", "सोचना कि इस फ़ैसले का मुझ पर और दूसरों पर क्या असर होगा।"],
  },
  jq98: {
    hinglish: ["Aisa project chunna hai jisse aap kuchh naya seekh sakein. Aap kya chunenge?", "Aisa kaam jismein jaankari dhoondhkar samajhni ho.", "Aisa kaam jismein kuchh naya banana ho.", "Aisa kaam jismein plan, jaankari ya dikkat suljhaani ho.", "Aisa kaam jismein team ke saath kisi zaroorat ka hal dhoondhna ho."],
    hi: ["ऐसा काम चुनना है जिससे आप कुछ नया सीख सकें। आप क्या चुनेंगे?", "ऐसा काम जिसमें जानकारी ढूँढ़कर समझनी हो।", "ऐसा काम जिसमें कुछ नया बनाना हो।", "ऐसा काम जिसमें योजना, जानकारी या परेशानी सुलझानी हो।", "ऐसा काम जिसमें टीम के साथ किसी ज़रूरत का हल ढूँढ़ना हो।"],
  },
  jq99: {
    hinglish: ["Aapki pasand samay ke saath badal sakti hai. Aage ke apne plans ko kaise dekhenge?", "Ek raasta chunna aur naye anubhav se use behtar karte rehna.", "Alag subjects aur activities karke apni samajh badhaana.", "Samay-samay par dekhna ki meri pasand aur tarakki kaisi hai.", "Salah lekar alag raaste samajhna aur zaroorat par plan badalna."],
    hi: ["आपकी पसंद समय के साथ बदल सकती है। आगे की अपनी योजनाओं को कैसे देखेंगे?", "एक रास्ता चुनना और नए अनुभव से उसे बेहतर करते रहना।", "अलग-अलग विषय और गतिविधियाँ करके अपनी समझ बढ़ाना।", "समय-समय पर देखना कि मेरी पसंद और तरक्की कैसी है।", "सलाह लेकर अलग रास्ते समझना और ज़रूरत पर योजना बदलना।"],
  },
  jq100: {
    hinglish: ["Aptora AI se padhai ke vishay aur aage ki taiyaari mein kis tarah ki madad sabse zyada kaam aayegi?", "Apni pasand aur khoobiyon se milte subjects samajhna.", "Kaunse hunar par kaam karna hai, uska kaam ka plan paana.", "Subjects se jude aage ke courses aur kaam ke raaste dekhna.", "Apni pasand, khoobiyon aur lakshya ko jodkar kadam-dar-kadam madad paana."],
    hi: ["Aptora AI से पढ़ाई के विषय और आगे की तैयारी में किस तरह की मदद सबसे ज़्यादा काम आएगी?", "अपनी पसंद और खूबियों से मिलते विषय समझना।", "कौन-से हुनर पर काम करना है, उसकी काम की योजना पाना।", "विषयों से जुड़े आगे के पाठ्यक्रम और काम के रास्ते देखना।", "अपनी पसंद, खूबियों और लक्ष्य को जोड़कर कदम-दर-कदम मदद पाना।"],
  },
};
