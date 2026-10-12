import type { Question, QuestionCategory, QuestionOption, Track } from "./types";

function opt(
  id: string,
  text: string,
  textHi: string,
  scores: Record<string, number>,
  textHinglish?: string
): QuestionOption {
  return { id, text, textHi, textHinglish: textHinglish || text, scores };
}

function q(
  id: string,
  questionText: string,
  questionTextHi: string,
  category: QuestionCategory,
  options: QuestionOption[],
  track: Track = "senior",
  questionTextHinglish?: string
): Question {
  return {
    id,
    track,
    questionText,
    questionTextHi,
    questionTextHinglish: questionTextHinglish || questionText,
    category,
    options,
  };
}

const L4 = (
  high: Record<string, number>,
  mid: Record<string, number> = {},
  low: Record<string, number> = {}
): QuestionOption[] => [
  opt("a", "Strongly Yes / Always", "हमेशा / पूरी तरह हाँ", high, "Hamesha / Strongly yes"),
  opt("b", "Mostly Yes", "ज्यादातर हाँ", Object.keys(mid).length ? mid : scale(high, 0.7), "Mostly yes"),
  opt("c", "Sometimes", "कभी-कभी", Object.keys(low).length ? low : scale(high, 0.35), "Kabhi-kabhi"),
  opt("d", "Almost Never", "लगभग कभी नहीं", scale(high, 0.1), "Almost never"),
];

function scale(src: Record<string, number>, f: number) {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(src)) out[k] = Math.round(v * f * 10) / 10;
  return out;
}

const MCQ = (
  correct: string,
  a: string,
  b: string,
  c: string,
  d: string,
  key: string
): QuestionOption[] => {
  const map = [a, b, c, d];
  const ids = ["a", "b", "c", "d"] as const;
  return ids.map((id, i) =>
    opt(
      id,
      map[i],
      map[i],
      map[i] === correct ? { [key]: 4 } : { [key]: 0.4 }
    )
  );
};

export const QUESTIONS: Question[] = [
  q("m01", "When I fail a test, I believe I can improve with practice.", "टेस्ट में फेल होने पर भी मुझे लगता है अभ्यास से सुधार हो सकता है।", "mindset", L4({ growth: 4, grit: 2 })),
  q("m02", "I enjoy problems that take time to solve.", "मुझे ऐसे सवाल पसंद हैं जिनमें समय लगता है।", "mindset", L4({ grit: 4, curiosity: 2 })),
  q("m03", "If a subject is hard, I still try instead of skipping it.", "विषय कठिन हो तो भी मैं छोड़ता नहीं, कोशिश करता हूँ।", "mindset", L4({ grit: 4, growth: 2 })),
  q("m04", "Feedback — even tough feedback — helps me grow.", "कड़ी फीडबैक भी मुझे आगे बढ़ाती है।", "mindset", L4({ growth: 4 })),
  q("m05", "I get curious when I don't know something.", "जब मुझे कुछ नहीं आता, मुझे और जानने की इच्छा होती है।", "mindset", L4({ curiosity: 4, growth: 2 })),
  q("m06", "I can wait for long-term goals instead of quick rewards.", "मैं जल्दी इनाम से ज़्यादा लंबे लक्ष्य का इंतज़ार कर सकता हूँ।", "mindset", L4({ grit: 4 })),
  q("m07", "I like learning new skills even if I look beginner at first.", "शुरुआत में नौसिखिया लगूँ, तब भी नई स्किल सीखना पसंद है।", "mindset", L4({ growth: 4, curiosity: 2 })),
  q("m08", "When classmates do better, I use it as fuel, not as shame.", "दोस्त बेहतर करें तो शर्म नहीं, ऊर्जा मिलती है।", "mindset", L4({ growth: 4 })),
  q("m09", "I finish what I start, even when it gets boring.", "बोर हो जाए तब भी मैं काम पूरा करता हूँ।", "mindset", L4({ grit: 4 })),
  q("m10", "I ask 'why' a lot in class and at home.", "क्लास और घर पर मैं अक्सर 'क्यों' पूछता हूँ।", "mindset", L4({ curiosity: 4 })),
  q("m11", "A low mark means I need a new strategy, not that I am 'dumb'.", "कम मार्क्स मतलब नई रणनीति, ये नहीं कि मैं कमज़ोर हूँ।", "mindset", L4({ growth: 4 })),
  q("m12", "I can study even when I don't feel like it.", "मन न हो तब भी मैं पढ़ सकता हूँ।", "mindset", L4({ grit: 4 })),
  q("m13", "I enjoy watching how things work — machines, apps, people.", "मुझे यह देखना पसंद है चीज़ें कैसे काम करती हैं।", "mindset", L4({ curiosity: 4, investigative: 1 })),
  q("m14", "I bounce back after embarrassment in class.", "क्लास में शर्मिंदगी के बाद मैं वापस उठता हूँ।", "mindset", L4({ growth: 3, grit: 3 })),
  q("m15", "I set small daily targets for studies.", "पढ़ाई के छोटे रोज़ाना लक्ष्य मैं रखता हूँ।", "mindset", L4({ grit: 4, conventional: 1 })),
  q("m16", "I like experiments more than only memorising.", "रटने से ज़्यादा प्रयोग करना पसंद है।", "mindset", L4({ curiosity: 4, investigative: 2 })),
  q("m17", "I believe talent grows with hours of practice.", "मुझे लगता है टैलेंट अभ्यास के घंटों से बढ़ता है।", "mindset", L4({ growth: 4 })),
  q("m18", "I can say no to phone when a goal matters.", "लक्ष्य हो तो फोन को ना कह सकता हूँ।", "mindset", L4({ grit: 4 })),
  q("m19", "I like collecting random facts and connecting them.", "अनगिनत फैक्ट इकट्ठा कर उन्हें जोड़ना पसंद है।", "mindset", L4({ curiosity: 4 })),
  q("m20", "I stay calm and re-plan when plans fail.", "योजना फेल हो तो शांत रहकर नई योजना बनाता हूँ।", "mindset", L4({ growth: 3, grit: 3 })),

  q("l01", "Find the odd one: 2, 3, 5, 7, 9, 11", "विषम ज्ञात करें: 2, 3, 5, 7, 9, 11", "aptitude_logical", MCQ("9", "3", "9", "11", "7", "logical")),
  q("l02", "If CAT = 24 and DOG = 26, then BAT = ?", "अगर CAT = 24 और DOG = 26, तो BAT = ?", "aptitude_logical", MCQ("23", "21", "23", "25", "27", "logical")),
  q("l03", "Complete: 2, 6, 12, 20, 30, ?", "पूरा करें: 2, 6, 12, 20, 30, ?", "aptitude_logical", MCQ("42", "40", "42", "36", "48", "logical")),
  q("l04", "All roses are flowers. Some flowers fade. So:", "सभी गुलाब फूल हैं। कुछ फूल मुरझाते हैं। अतः:", "aptitude_logical", MCQ("Cannot say if roses fade", "All roses fade", "No rose fades", "Cannot say if roses fade", "Some roses are not flowers", "logical")),
  q("l05", "If SOUTH is coded as 5-letter reverse THUOS, NORTH becomes?", "अगर SOUTH = THUOS, तो NORTH?", "aptitude_logical", MCQ("HTRON", "HTRON", "NROTH", "THRON", "NORTH", "logical")),
  q("l06", "A is taller than B. C is shorter than B. Who is tallest?", "A, B से लंबा। C, B से छोटा। सबसे लंबा?", "aptitude_logical", MCQ("A", "A", "B", "C", "Cannot say", "logical")),
  q("l07", "Next in shapes logic: circle, square, circle, square, circle, ?", "आकृति क्रम: वृत्त, वर्ग, वृत्त, वर्ग, वृत्त, ?", "aptitude_logical", MCQ("square", "triangle", "square", "circle", "hexagon", "logical")),
  q("l08", "If 1=3, 2=3, 3=5, 4=4, 5=4, then 6=?", "1=3, 2=3, 3=5, 4=4, 5=4, तो 6=?", "aptitude_logical", MCQ("3", "3", "5", "6", "4", "logical")),
  q("l09", "Which does not belong: Mercury, Venus, Mars, Pluto, Earth", "कौन नहीं जुड़ता: Mercury, Venus, Mars, Pluto, Earth", "aptitude_logical", MCQ("Pluto", "Mars", "Venus", "Pluto", "Earth", "logical")),
  q("l10", "Mirror of 2:15 on a clock looks closest to?", "घड़ी में 2:15 का मिरर सबसे करीब?", "aptitude_logical", MCQ("9:45", "9:45", "10:45", "3:15", "8:45", "logical")),
  q("l11", "If all bloops are razzies and some razzies are lazzies:", "सभी bloops razzies हैं, कुछ razzies lazzies हैं:", "aptitude_logical", MCQ("Some bloops may be lazzies", "All bloops are lazzies", "No bloops are lazzies", "Some bloops may be lazzies", "All lazzies are bloops", "logical")),
  q("l12", "Series: 5, 10, 20, 40, ?", "श्रृंखला: 5, 10, 20, 40, ?", "aptitude_logical", MCQ("80", "60", "70", "80", "90", "logical")),
  q("l13", "Ravi is the brother of Amit. Amit is the father of Neha. Ravi is Neha's?", "रवि अमित का भाई है। अमित नेहा का पिता है। रवि नेहा का?", "aptitude_logical", MCQ("Uncle", "Father", "Uncle", "Brother", "Cousin", "logical")),
  q("l14", "If + means ×, and × means +, then 4 + 3 × 2 = ?", "अगर + मतलब × और × मतलब +, तो 4 + 3 × 2 = ?", "aptitude_logical", MCQ("14", "10", "14", "11", "24", "logical")),
  q("l15", "Find analogy: Book : Read :: Fork : ?", "समानता: Book : Read :: Fork : ?", "aptitude_logical", MCQ("Eat", "Cut", "Eat", "Draw", "Write", "logical")),
  q("l16", "Which number is the odd one: 16, 25, 36, 49, 64, 81, 99", "विषम संख्या: 16, 25, 36, 49, 64, 81, 99", "aptitude_logical", MCQ("99", "49", "81", "99", "25", "logical")),
  q("l17", "If today is Wednesday, after 61 days it will be?", "आज बुधवार है, 61 दिन बाद?", "aptitude_logical", MCQ("Saturday", "Friday", "Saturday", "Sunday", "Monday", "logical")),
  q("l18", "Arrange: 1. Seed 2. Plant 3. Flower 4. Fruit", "क्रम: 1. बीज 2. पौधा 3. फूल 4. फल", "aptitude_logical", MCQ("1-2-3-4", "1-2-3-4", "2-1-3-4", "1-3-2-4", "4-3-2-1", "logical")),
  q("l19", "A cube has how many edges?", "घन में कितनी किनारे (edges) होते हैं?", "aptitude_logical", MCQ("12", "8", "12", "6", "16", "logical")),
  q("l20", "If in a code, PAPER is 50, then PEN is?", "कोड में PAPER = 50, तो PEN?", "aptitude_logical", MCQ("35", "35", "33", "40", "38", "logical")),

  q("n01", "15% of 240 is?", "240 का 15%?", "aptitude_numerical", MCQ("36", "24", "36", "30", "42", "numerical")),
  q("n02", "A train covers 180 km in 3 hours. Speed?", "ट्रेन 180 किमी 3 घंटे में। गति?", "aptitude_numerical", MCQ("60 km/h", "30 km/h", "90 km/h", "60 km/h", "45 km/h", "numerical")),
  q("n03", "Simple interest on 2000 at 10% for 2 years?", "2000 पर 10% से 2 वर्ष साधारण ब्याज?", "aptitude_numerical", MCQ("400", "200", "400", "420", "440", "numerical")),
  q("n04", "Average of 8, 12, 16, 24 is?", "8, 12, 16, 24 का औसत?", "aptitude_numerical", MCQ("15", "14", "16", "15", "18", "numerical")),
  q("n05", "If 3x = 27, x = ?", "अगर 3x = 27, x = ?", "aptitude_numerical", MCQ("9", "6", "9", "8", "7", "numerical")),
  q("n06", "Ratio 2:3 equals which of these?", "अनुपात 2:3 इनमें से?", "aptitude_numerical", MCQ("8:12", "4:8", "8:12", "6:12", "3:2", "numerical")),
  q("n07", "A shop gives 20% off on 500. You pay?", "500 पर 20% छूट। आप देते हैं?", "aptitude_numerical", MCQ("400", "400", "450", "380", "420", "numerical")),
  q("n08", "LCM of 4 and 6 is?", "4 और 6 का लघुत्तम समापवर्त्य?", "aptitude_numerical", MCQ("12", "10", "24", "12", "8", "numerical")),
  q("n09", "Area of rectangle 8 × 5 is?", "आयत 8 × 5 का क्षेत्रफल?", "aptitude_numerical", MCQ("40", "26", "40", "13", "45", "numerical")),
  q("n10", "0.25 as a fraction is?", "0.25 भिन्न में?", "aptitude_numerical", MCQ("1/4", "1/5", "1/4", "1/2", "2/5", "numerical")),
  q("n11", "If 5 pens cost 60, 8 pens cost?", "5 पेन 60 के, 8 पेन?", "aptitude_numerical", MCQ("96", "80", "96", "100", "90", "numerical")),
  q("n12", "Square root of 144 is?", "144 का वर्गमूल?", "aptitude_numerical", MCQ("12", "14", "11", "12", "16", "numerical")),
  q("n13", "A tank is 3/4 full. If capacity is 80L, water is?", "टैंक 3/4 भरा, क्षमता 80L, पानी?", "aptitude_numerical", MCQ("60 L", "50 L", "70 L", "60 L", "40 L", "numerical")),
  q("n14", "Profit if CP=200 and SP=230?", "क्रय 200, विक्रय 230, लाभ?", "aptitude_numerical", MCQ("30", "20", "30", "15", "40", "numerical")),
  q("n15", "How many minutes in 2.5 hours?", "2.5 घंटे में मिनट?", "aptitude_numerical", MCQ("150", "120", "150", "180", "90", "numerical")),
  q("n16", "If 2^x = 16, x = ?", "अगर 2^x = 16, x = ?", "aptitude_numerical", MCQ("4", "3", "5", "4", "8", "numerical")),
  q("n17", "Perimeter of square side 9 is?", "वर्ग भुजा 9, परिमाप?", "aptitude_numerical", MCQ("36", "18", "81", "36", "27", "numerical")),
  q("n18", "A class of 40 has 18 girls. Boys %?", "40 में 18 लड़कियाँ। लड़कों का %?", "aptitude_numerical", MCQ("55%", "45%", "55%", "60%", "50%", "numerical")),
  q("n19", "Work: A does a job in 10 days. In 4 days A finishes?", "A 10 दिन में काम। 4 दिन में?", "aptitude_numerical", MCQ("2/5", "1/4", "2/5", "4/10", "3/5", "numerical")),
  q("n20", "If 12% of a number is 36, the number is?", "संख्या का 12% = 36, संख्या?", "aptitude_numerical", MCQ("300", "250", "320", "300", "280", "numerical")),

  q("i01", "I like taking things apart to see inside.", "चीज़ें खोलकर अंदर देखना पसंद है।", "interest", L4({ realistic: 4, investigative: 2 })),
  q("i02", "I enjoy science videos and experiments.", "साइंस वीडियो और प्रयोग पसंद हैं।", "interest", L4({ investigative: 4 })),
  q("i03", "I like drawing, music, or making reels.", "ड्रॉइंग, संगीत या रील्स बनाना पसंद है।", "interest", L4({ artistic: 4 })),
  q("i04", "I feel good when I help a friend understand a topic.", "दोस्त को टॉपिक समझाऊँ तो अच्छा लगता है।", "interest", L4({ social: 4 })),
  q("i05", "I like leading group projects.", "ग्रुप प्रोजेक्ट लीड करना पसंद है।", "interest", L4({ enterprising: 4 })),
  q("i06", "I like neat notes, lists and organised folders.", "साफ नोट्स, लिस्ट और फोल्डर पसंद हैं।", "interest", L4({ conventional: 4 })),
  q("i07", "Building with tools / DIY / sports practice excites me.", "औजार, DIY या खेल अभ्यास उत्साहित करता है।", "interest", L4({ realistic: 4 })),
  q("i08", "I can spend hours researching a random question.", "एक रैंडम सवाल पर घंटों रिसर्च कर सकता हूँ।", "interest", L4({ investigative: 4, curiosity: 2 })),
  q("i09", "I notice colours, design and how apps look.", "रंग, डिज़ाइन और ऐप्स का लुक ध्यान जाता है।", "interest", L4({ artistic: 4 })),
  q("i10", "I volunteer or like community events.", "स्वयंसेवा या कम्युनिटी इवेंट पसंद हैं।", "interest", L4({ social: 4 })),
  q("i11", "Selling an idea or debating feels natural.", "आइडिया बेचना या डिबेट नैचुरल लगता है।", "interest", L4({ enterprising: 4, linguistic: 1 })),
  q("i12", "Spreadsheets, marks tables, accounts interest me.", "स्प्रेडशीट, मार्क्स टेबल, अकाउंट्स में रुचि है।", "interest", L4({ conventional: 4, numerical: 1 })),
  q("i13", "I prefer outdoor / lab / workshop over only theory.", "केवल थ्योरी से ज्यादा लैब/वर्कशॉप पसंद।", "interest", L4({ realistic: 4 })),
  q("i14", "I want to know how AI / space / medicine really works.", "AI, स्पेस, मेडिसिन कैसे काम करते हैं जानना है।", "interest", L4({ investigative: 4 })),
  q("i15", "Writing stories or captions is fun for me.", "कहानी या कैप्शन लिखना मज़ेदार है।", "interest", L4({ artistic: 3, linguistic: 3 })),
  q("i16", "I like mentoring juniors.", "जूनियर्स को मेंटर करना पसंद है।", "interest", L4({ social: 4 })),
  q("i17", "I daydream about starting my own thing.", "अपना कुछ शुरू करने का ख्याल आता है।", "interest", L4({ enterprising: 4 })),
  q("i18", "Rules and checklists make me feel safe.", "नियम और चेकलिस्ट से सुकून मिलता है।", "interest", L4({ conventional: 4 })),
  q("i19", "Coding or logic puzzles pull me in.", "कोडिंग या लॉजिक पज़ल खींच लेते हैं।", "interest", L4({ investigative: 3, logical: 2 })),
  q("i20", "Performing on stage or camera feels exciting.", "स्टेज या कैमरा पर आना रोमांचक लगता है।", "interest", L4({ artistic: 3, enterprising: 2 })),

  q("p01", "In a new group I speak up early.", "नए ग्रुप में मैं जल्दी बोलता हूँ।", "personality", L4({ enterprising: 4, social: 2 })),
  q("p02", "I prefer a plan over last-minute chaos.", "आखिरी पल की अफरा-तफरी से प्लान बेहतर है।", "personality", L4({ conventional: 4, grit: 2 })),
  q("p03", "People say I am a good listener.", "लोग कहते हैं मैं अच्छा सुनता हूँ।", "personality", L4({ social: 4 })),
  q("p04", "I take charge when nobody else does.", "कोई न ले तो मैं जिम्मेदारी लेता हूँ।", "personality", L4({ enterprising: 4, grit: 2 })),
  q("p05", "I notice small details others miss.", "छोटी डिटेल जो और न देखें, मैं देखता हूँ।", "personality", L4({ conventional: 3, investigative: 2 })),
  q("p06", "I stay optimistic after a bad day.", "खराब दिन के बाद भी आशा रहता हूँ।", "personality", L4({ growth: 4 })),
  q("p07", "I like working alone on deep tasks.", "गहरे काम अकेले करना पसंद है।", "personality", L4({ investigative: 3 })),
  q("p08", "I adapt quickly when timetable changes.", "टाइमटेबल बदले तो जल्दी ढल जाता हूँ।", "personality", L4({ growth: 3 })),
  q("p09", "Competition makes me sharper.", "प्रतियोगिता मुझे तेज करती है।", "personality", L4({ enterprising: 3, grit: 3 })),
  q("p10", "I remember how people feel, not just facts.", "तथ्य नहीं, लोगों की भावना याद रहती है।", "personality", L4({ social: 4 })),
  q("p11", "I keep promises even if inconvenient.", "असुविधा हो तब भी वादे निभाता हूँ।", "personality", L4({ grit: 4, conventional: 2 })),
  q("p12", "I enjoy presenting in morning assembly.", "प्रार्थना सभा में प्रस्तुति पसंद है।", "personality", L4({ enterprising: 3, linguistic: 2 })),
  q("p13", "Messy desks stress me out.", "गंदा डेस्क तनाव देता है।", "personality", L4({ conventional: 4 })),
  q("p14", "I ask for help when stuck, not hide.", "अटकूँ तो छुपाता नहीं, मदद माँगता हूँ।", "personality", L4({ growth: 3, social: 2 })),
  q("p15", "I think in pictures more than words.", "शब्दों से ज़्यादा तस्वीरों में सोचता हूँ।", "personality", L4({ artistic: 4 })),
  q("p16", "Deadlines actually help me focus.", "डेडलाइन से फोकस बढ़ता है।", "personality", L4({ conventional: 3, grit: 2 })),
  q("p17", "I like being known as reliable.", "भरोसेमंद कहलाना पसंद है।", "personality", L4({ grit: 3, conventional: 2 })),
  q("p18", "I try to understand both sides of an argument.", "बहस के दोनों पक्ष समझने की कोशिश।", "personality", L4({ social: 3, investigative: 2 })),
  q("p19", "I get energy from people more than from silence.", "शांति से ज़्यादा लोगों से ऊर्जा मिलती है।", "personality", L4({ social: 4, enterprising: 2 })),
  q("p20", "I would rather build something new than copy a template.", "टेम्पलेट कॉपी से नया बनाना बेहतर लगता है।", "personality", L4({ artistic: 2, enterprising: 3, curiosity: 2 })),
];

const JUNIOR_MINDSET: Array<[string, string, string, string, Record<string, number>]> = [
  ["j-m01", "What would you choose on Sunday — extra tuition or your own experiment?", "रविवार को क्या चुनेंगे — एक्स्ट्रा ट्यूशन या खुद का प्रयोग?", "Sunday ko tu kya choose karega — extra tuition ya khud experiment?", { curiosity: 4, growth: 2 }],
  ["j-m02", "When thinking about Class 10 boards, do you make a plan or panic?", "10वीं बोर्ड के बारे में सोचकर आप प्लान बनाते हैं या घबराते हैं?", "Class 10 board ke baare mein sochke tu plan banata hai ya panic?", { grit: 4, growth: 2 }],
  ["j-m03", "If a science project fails, will you try again next week?", "यदि कोई साइंस प्रोजेक्ट विफल हो जाता है, तो क्या आप अगले सप्ताह पुनः प्रयास करेंगे?", "Agar science project fail ho jaye, next week dubara try karega?", { growth: 4, grit: 3 }],
  ["j-m04", "If parents suggest PCM but you like drawing, will you talk honestly?", "यदि माता-पिता PCM कहें और आपको ड्राइंग पसंद हो, तो क्या आप ईमानदारी से बात करेंगे?", "Parents PCM bolenge aur tujhe drawing pasand ho — tu honestly baat karega?", { growth: 3, artistic: 2 }],
  ["j-m05", "If you don't understand a new chapter, do you search it on YouTube yourself?", "यदि कोई नया अध्याय समझ में न आए, तो क्या आप स्वयं YouTube पर खोजते हैं?", "Naya chapter samajh na aaye to YouTube pe khud dhoondta hai?", { curiosity: 4, growth: 2 }],
  ["j-m06", "Can you turn off your mobile for 1 hour to complete your study targets?", "क्या आप पढ़ाई का लक्ष्य पूरा करने के लिए 1 घंटे के लिए मोबाइल बंद रख सकते हैं?", "Mobile 1 ghanta band karke padhai ka target poora karta hai?", { grit: 4 }],
  ["j-m07", "When friends score 95%, do you ask for tips or compare and worry?", "जब दोस्त 95% लाते हैं, तो क्या आप उनसे टिप्स मांगते हैं या तुलना करके चिंता करते हैं?", "Dost 95 laaye, tu unse tips maangta hai ya compare karke soota hai?", { growth: 4 }],
  ["j-m08", "Does running a stall in the school exhibition sound exciting to you?", "क्या स्कूल प्रदर्शनी में स्टॉल लगाना आपको रोमांचक लगता है?", "School exhibition mein stall lena exciting lagta hai?", { enterprising: 3, curiosity: 2 }],
  ["j-m09", "When you make a mistake, do you ask the teacher or hide it?", "जब आपसे कोई गलती होती है, तो क्या आप शिक्षक से पूछते हैं या उसे छुपाते हैं?", "Galti hone par teacher se poochta hai, chhupata nahi?", { growth: 4, social: 1 }],
  ["j-m10", "Does thinking about Class 11 subjects feel important right now?", "क्या 11वीं कक्षा के विषयों के बारे में सोचना अभी से महत्वपूर्ण लगता है?", "Class 11 subject sochna abhi se zaroori lagta hai?", { grit: 3, conventional: 2 }],
  ["j-m11", "Do you learn a boring chapter by turning it into a game or chart?", "क्या आप किसी नीरस अध्याय को खेल या चार्ट बनाकर सीखते हैं?", "Boring chapter ko game / chart bana ke seekhta hai?", { curiosity: 3, artistic: 2 }],
  ["j-m12", "Can you maintain a target of 25 minutes of daily revision?", "क्या आप रोजाना 25 मिनट के पुनरीक्षण का छोटा लक्ष्य रख सकते हैं?", "Roz 25 minute revision ka chhota target rakh pata hai?", { grit: 4, conventional: 1 }],
  ["j-m13", "If marks are low, do you change strategy instead of self-labeling?", "यदि अंक कम आते हैं, तो क्या आप खुद पर ठप्पा लगाने की जगह रणनीति बदलते हैं?", "Agar marks kam aaye to strategy badalta hai, label nahi?", { growth: 4 }],
  ["j-m14", "If a lab or field trip gets cancelled, do you stop studying in anger?", "यदि लैब या फील्ड ट्रिप रद्द हो जाती है, तो क्या आप गुस्से में पढ़ाई छोड़ देते हैं?", "Lab / field trip cancel ho to gusse mein padhai chhod deta hai?", { grit: 1 }],
  ["j-m15", "Thinking of a future career, do you complete today's homework better?", "भविष्य के करियर के बारे में सोचकर क्या आप आज का गृहकार्य बेहतर करते हैं?", "Future job sochke aaj ka homework better karta hai?", { grit: 3, growth: 2 }],
  ["j-m16", "Do you feel shy asking questions or raising your hand in doubt class?", "क्या आपको डाउट क्लास में हाथ उठाने या प्रश्न पूछने में शर्म आती है?", "Doubt class mein haath uthane mein sharm aati hai?", { social: 1 }],
  ["j-m17", "If two subjects are tough together, do you create a proper timetable?", "यदि दो विषय एक साथ कठिन हों, तो क्या आप उचित समय सारणी बनाते हैं?", "Do subjects ek saath tough hon to time-table banata hai?", { conventional: 3, grit: 3 }],
  ["j-m18", "Do you try a new skill like coding, art, or accounts on weekends?", "क्या आप सप्ताहांत में कोडिंग, कला या अकाउंट्स जैसी नई कौशल आजमाते हैं?", "Nayi skill (coding/art/accounts) weekend pe try karta hai?", { curiosity: 4 }],
  ["j-m19", "Does the fear of failure stop you from even starting a task?", "क्या असफलता का डर आपको शुरुआत करने से रोकता है?", "Fail hone ka dar tujhe start hi nahi karne deta?", { growth: 1 }],
  ["j-m20", "Do you track your Class 9-10 learning journey in notes or a diary?", "क्या आप अपनी 9वीं-10वीं कक्षा की यात्रा को डायरी या नोट्स में ट्रैक करते हैं?", "Apni Class 9-10 journey ko diary / notes mein track karta hai?", { conventional: 3, grit: 2 }],
];

const JUNIOR_INTEREST: Array<[string, string, string, string, Record<string, number>]> = [
  ["j-i01", "Which excites you more — drawing a biology diagram or an accounts table?", "आपको किसमें अधिक मज़ा आता है — बायॉलोजी डायग्राम या अकाउंट्स टेबल?", "Biology diagram banana ya accounts ka table — kya zyada maza?", { investigative: 3, realistic: 2 }],
  ["j-i02", "Do you enjoy making posters or reels for school fests?", "क्या आपको स्कूल उत्सव के लिए पोस्टर या रील्स बनाना पसंद है?", "School fest ke liye poster / reel banana pasand hai?", { artistic: 4 }],
  ["j-i03", "Do you feel good when explaining mathematics to a friend?", "क्या दोस्त को गणित समझाने में आपको अच्छा लगता है?", "Dost ko maths samjhana achha lagta hai?", { social: 4, numerical: 1 }],
  ["j-i04", "Are you interested in managing home budgets or shop accounts?", "क्या आपको घर के बजट या दुकान के हिसाब-किताब में रुचि है?", "Ghar ka budget / shop ke hisaab mein interest hai?", { conventional: 4, numerical: 2 }],
  ["j-i05", "Would dismantling a robot or science kit be your ideal weekend plan?", "क्या रोबोट या साइंस किट खोलकर देखना आपका वीकेंड प्लान हो सकता है?", "Robot / science kit kholna weekend plan ho sakta hai?", { realistic: 4, investigative: 2 }],
  ["j-i06", "Do you like watching news about economy, business, and market trends?", "क्या आपको समाचारों में अर्थव्यवस्था और व्यापार की कहानियां सुनना पसंद है?", "News mein economy / business stories sunna pasand?", { enterprising: 3, conventional: 2 }],
  ["j-i07", "Do historical stories or civics debates attract your attention?", "क्या इतिहास की कहानियां या नागरिक शास्त्र की बहस आपको आकर्षित करती हैं?", "Itihaas ki kahani ya civics debate tujhe kheenchti hai?", { linguistic: 3, social: 2 }],
  ["j-i08", "Do you find hospital procedures or first-aid demos interesting?", "क्या आपको प्राथमिक चिकित्सा प्रदर्शन देखना दिलचस्प लगता है?", "Hospital / first-aid demo dekhna interesting lagta hai?", { social: 3, investigative: 2 }],
  ["j-i09", "Do you enjoy designing school magazine covers using Canva or sketches?", "क्या आपको स्कूल पत्रिका का कवर डिजाइन करना पसंद है?", "Canva / sketch se school magazine cover banana?", { artistic: 4 }],
  ["j-i10", "Do you daydream about running your own small business or online store?", "क्या आपको अपना छोटा व्यवसाय या स्टॉल चलाने का विचार आता है?", "Apna lemonade / online stall chalane ka khayal aata hai?", { enterprising: 4 }],
  ["j-i11", "Do you spend extra time on maps, globes, or environmental projects?", "क्या आप नक्शे, ग्लोब या पर्यावरण परियोजनाओं पर अतिरिक्त समय बिताते हैं?", "Map, globe, paryavaran project mein time nikalta hai?", { realistic: 2, investigative: 3 }],
  ["j-i12", "Do you enjoy discovering patterns in numbers like cricket stats or scores?", "क्या आपको आंकड़ों से पैटर्न खोजना (जैसे क्रिकेट आंकड़े) मजेदार लगता है?", "Numbers se pattern nikalna (marks, cricket stats) maza?", { numerical: 3, conventional: 2 }],
  ["j-i13", "Have you tried or wished to try speech or anchoring on stage?", "क्या आपने मंच पर भाषण या एंकरिंग करने का प्रयास किया है?", "Stage pe speech / anchoring try kiya hai ya karna hai?", { enterprising: 3, linguistic: 3 }],
  ["j-i14", "Is experimenting with Scratch or Python on computer exciting to you?", "क्या कंप्यूटर पर कोडिंग करना आपको रोमांचक लगता है?", "Computer pe Scratch / Python try karna exciting?", { investigative: 4, logical: 2 }],
  ["j-i15", "Do you enjoy building or repairing things by hand in workshop or kitchen?", "क्या आपको कार्यशाला या रसोई में हाथों से चीजें बनाना पसंद है?", "Kitchen / workshop mein haath se banana pasand?", { realistic: 4 }],
  ["j-i16", "Do you like understanding people's feelings and helping them out?", "क्या आपको लोगों की भावनाओं को समझकर उनकी मदद करना पसंद है?", "Logon ki feelings samajhkar unhe help karna?", { social: 4 }],
  ["j-i17", "Do you notice fashion trends, interior design, or product looks?", "क्या आप फैशन, इंटीरियर या उत्पादों के डिजाइन पर ध्यान देते हैं?", "Fashion, interior, ya product look notice karta hai?", { artistic: 4 }],
  ["j-i18", "Does organizing rules, files, and certificates give you peace of mind?", "क्या फाइलों, नियमों और प्रमाणपत्रों को व्यवस्थित रखने से शांति मिलती है?", "Rules, files, certificates organise karna sukoon?", { conventional: 4 }],
  ["j-i19", "Do 'how things work' questions about space, AI, or medicine excite you?", "क्या अंतरिक्ष, एआई या चिकित्सा के काम करने के तरीके आपको आकर्षित करते हैं?", "Space, virus, AI jaise 'kaise kaam karta hai' sawaal?", { investigative: 4, curiosity: 2 }],
  ["j-i20", "Would you explore both diploma/skill courses alongside full degrees?", "क्या आप डिग्री के साथ-साथ डिप्लोमा या कौशल पाठ्यक्रमों की खोज करेंगे?", "Diploma / skill course vs full degree — dono explore karega?", { realistic: 2, enterprising: 2 }],
];

const JUNIOR_PERSONALITY: Array<[string, string, string, string, Record<string, number>]> = [
  ["j-p01", "Do you naturally take leadership roles in group projects?", "क्या आप समूह परियोजनाओं में स्वाभाविक रूप से नेतृत्व करते हैं?", "Group project mein tu naturally lead leta hai?", { enterprising: 4, social: 2 }],
  ["j-p02", "Is creating a study timetable essential for you before exams?", "क्या परीक्षाओं से पहले अध्ययन समय-सारणी बनाना आपके लिए आवश्यक है?", "Exam se pehle planner / timetable banana zaroori?", { conventional: 4, grit: 2 }],
  ["j-p03", "When friends are upset, do you listen to them first?", "जब दोस्त परेशान होते हैं, तो क्या आप पहले उनकी बात सुनते हैं?", "Dost dukhi hon to tu pehle sunta hai?", { social: 4 }],
  ["j-p04", "If your school or section changes, do you make new friends quickly?", "यदि आपका स्कूल बदलता है, तो क्या आप जल्दी दोस्त बना लेते हैं?", "Naya section / school change ho to jaldi dost bana leta hai?", { social: 3, enterprising: 2 }],
  ["j-p05", "Are your notebook margins, headings, and color pens always neat?", "क्या आपकी कॉपी के हेडिंग, मार्जिन और पेन हमेशा व्यवस्थित रहते हैं?", "Copy ke margins, headings, colour pens — sab neat?", { conventional: 4 }],
  ["j-p06", "Does competing in quizzes or olympiads make you sharper?", "क्या क्विज़ या ओलंपियाड की प्रतियोगिताएं आपको और तेज़ बनाती हैं?", "Competition (quiz/olympiad) tujhe tez karti hai?", { enterprising: 3, grit: 3 }],
  ["j-p07", "Do you prefer working alone on deep study tasks over group study?", "क्या आप समूह अध्ययन की तुलना में अकेले पढ़ाई करना पसंद करते हैं?", "Deep homework akela karna crowd se better?", { investigative: 3 }],
  ["j-p08", "If your schedule changes suddenly, do you adapt easily?", "यदि आपकी समय-सारणी अचानक बदलती है, तो क्या आप आसानी से ढल जाते हैं?", "Time-table sudden change ho to tu adjust ho jata hai?", { growth: 3 }],
  ["j-p09", "Do you keep your promises even if it becomes inconvenient?", "क्या आप परेशानी होने पर भी अपने वादे पूरे करते हैं?", "Promise kiya homework share — inconvenient ho tab bhi?", { grit: 4, conventional: 2 }],
  ["j-p10", "Do you remember information through visual images rather than text?", "क्या आपको पाठ की तुलना में चित्रों के माध्यम से जानकारी याद रहती है?", "Tujhe pictures se yaad rehta hai, sirf text se nahi?", { artistic: 3 }],
  ["j-p11", "Would you enjoy becoming a class monitor or house captain?", "क्या आपको क्लास मॉनिटर या हाउस कैप्टन बनना पसंद आएगा?", "Class monitor / house captain banana pasand aayega?", { enterprising: 4 }],
  ["j-p12", "Does a messy desk or disorganized room cause you stress?", "क्या अव्यवस्थित मेज या कमरा आपको तनाव देता है?", "Ganda bag / desk stress deta hai?", { conventional: 4 }],
  ["j-p13", "When stuck on a difficult problem, do you ask for help instead of hiding?", "अटकने पर क्या आप छुपाने के बजाय मदद मांगते हैं?", "Atka ho to help maangta hai, chhupata nahi?", { growth: 3, social: 2 }],
  ["j-p14", "Have you learned to listen to both sides of an argument before deciding?", "क्या आप किसी निर्णय से पहले दोनों पक्षों को सुनना पसंद करते हैं?", "Logon ki baat dono taraf se sunna seekha hai?", { social: 3, investigative: 2 }],
  ["j-p15", "Do upcoming deadlines actually increase your focus and productivity?", "क्या आने वाली समय-सीमा वास्तव में आपके ध्यान को बढ़ाती है?", "Deadlines aane se focus badhta hai?", { grit: 3, conventional: 2 }],
  ["j-p16", "Would you rather build a unique new project than copy an existing template?", "क्या आप किसी पुराने टेम्पलेट की नकल करने के बजाय नया विचार बनाएंगे?", "Naya idea copy se zyada khud banana better?", { artistic: 2, enterprising: 3, curiosity: 2 }],
  ["j-p17", "Is being recognized as a reliable person important to you?", "क्या भरोसेमंद व्यक्ति के रूप में पहचाना जाना आपके लिए महत्वपूर्ण है?", "Bharosemand kehlaana tujhe important hai?", { grit: 3, conventional: 2 }],
  ["j-p18", "Do you get more energy from interacting with people than from silence?", "क्या आपको अकेले रहने की तुलना में लोगों के साथ रहने से ऊर्जा मिलती है?", "Logon ke saath energy aati hai, silence se kam?", { social: 4, enterprising: 2 }],
  ["j-p19", "After a bad day, do you maintain optimism that tomorrow will be better?", "किसी बुरे दिन के बाद भी क्या आप सकारात्मक रहते हैं?", "Kharaab din ke baad bhi kal better hoga maanta hai?", { growth: 4 }],
  ["j-p20", "Do you notice small details like formulas, dates, and units that others miss?", "क्या आप उन छोटी बारीकियों पर ध्यान देते हैं जिन्हें अन्य लोग छोड़ देते हैं?", "Chhoti details (unit, date, formula) notice karta hai?", { conventional: 3, investigative: 2 }],
];

function juniorMcq(): Question[] {
  const rows: Array<[string, string, string, string, string, string, string, string]> = [
    ["j-l01", "Odd one: leaf, root, engine, stem", "विषम: पत्ती, जड़, इंजन, तना", "engine", "leaf", "root", "engine", "stem"],
    ["j-l02", "If 2, 4, 8, 16 then next?", "2, 4, 8, 16 अगला?", "32", "24", "32", "20", "18"],
    ["j-l03", "All squares are rectangles. A square is?", "सभी वर्ग आयत हैं। वर्ग है?", "a rectangle", "a circle", "a triangle", "a rectangle", "none"],
    ["j-l04", "Mirror of CAT is?", "CAT का मिरर?", "TAC", "ACT", "TAC", "TCA", "CTA"],
    ["j-l05", "Ravi taller than Meera, Meera taller than Ali. Tallest?", "रवि>मीरा>अली, सबसे लंबा?", "Ravi", "Ravi", "Meera", "Ali", "Same"],
    ["j-l06", "Which does not belong: Hindi, Maths, Cricket, Science", "विषम: हिंदी, मैथ्स, क्रिकेट, साइंस", "Cricket", "Hindi", "Maths", "Cricket", "Science"],
    ["j-l07", "Book:Read :: Ball:?", "Book:Read :: Ball:?", "Play", "Write", "Play", "Draw", "Cook"],
    ["j-l08", "Series: 3, 6, 9, 12, ?", "श्रृंखला: 3,6,9,12,?", "15", "14", "16", "15", "18"],
    ["j-l09", "If today is Monday, after 10 days?", "आज सोमवार, 10 दिन बाद?", "Thursday", "Wednesday", "Thursday", "Friday", "Tuesday"],
    ["j-l10", "A cube has how many faces?", "घन के फलक?", "6", "4", "8", "6", "12"],
    ["j-l11", "Odd: 2, 3, 5, 9, 11", "विषम: 2,3,5,9,11", "9", "3", "9", "11", "5"],
    ["j-l12", "Water:Thirst :: Food:?", "Water:Thirst :: Food:?", "Hunger", "Sleep", "Hunger", "Play", "Air"],
    ["j-l13", "If RED=3 letters, GREEN has?", "RED=3, GREEN?", "5", "4", "6", "5", "7"],
    ["j-l14", "Arrange: seed, plant, flower", "क्रम: बीज, पौधा, फूल", "seed-plant-flower", "flower-seed-plant", "plant-seed-flower", "seed-plant-flower", "seed-flower-plant"],
    ["j-l15", "Which is a planet: Sun, Moon, Mars, Star", "ग्रह कौन: सूरज, चाँद, मंगल, तारा", "Mars", "Sun", "Moon", "Mars", "Star"],
    ["j-l16", "If + means add 1 extra always, 4+3 closest idea is extra care — pick 8 as coded 4+3+1", "कोड +1: 4+3?", "8", "7", "8", "6", "9"],
    ["j-l17", "North opposite is?", "उत्तर के विपरीत?", "South", "East", "West", "South", "North"],
    ["j-l18", "Find analogy: Doctor:Hospital :: Teacher:?", "डॉक्टर:हॉस्पिटल :: टीचर:?", "School", "Market", "School", "Station", "Farm"],
    ["j-l19", "How many sides does a pentagon have?", "पंचभुज की भुजाएँ?", "5", "4", "6", "5", "8"],
    ["j-l20", "If all birds fly, sparrow is a bird so sparrow?", "सभी पक्षी उड़ते, गौरैया पक्षी तो?", "flies", "swims", "flies", "drives", "none"],
    ["j-n01", "10% of 250?", "250 का 10%?", "25", "20", "25", "30", "15"],
    ["j-n02", "A shop has 12 pens, you buy 3. Left?", "12 पेन, 3 खरीदे, बचे?", "9", "8", "9", "15", "3"],
    ["j-n03", "Average of 10, 20, 30?", "10,20,30 औसत?", "20", "15", "20", "25", "30"],
    ["j-n04", "If 5 ice-creams = 50, 1 costs?", "5 आइसक्रीम=50, एक?", "10", "5", "10", "15", "8"],
    ["j-n05", "Half of 84?", "84 का आधा?", "42", "40", "44", "42", "48"],
    ["j-n06", "Perimeter of square side 6?", "वर्ग भुजा 6, परिमाप?", "24", "12", "36", "24", "18"],
    ["j-n07", "15 minutes is what fraction of 1 hour?", "15 मिनट 1 घंटे का भिन्न?", "1/4", "1/3", "1/4", "1/2", "1/5"],
    ["j-n08", "3x=21, x?", "3x=21, x?", "7", "6", "8", "7", "9"],
    ["j-n09", "20% off on 200 you pay?", "200 पर 20% छूट, दोगे?", "160", "180", "160", "140", "120"],
    ["j-n10", "LCM of 3 and 5?", "3 और 5 का LCM?", "15", "8", "15", "30", "10"],
    ["j-n11", "Speed 40 km in 2 hours?", "40 किमी 2 घंटे, गति?", "20 km/h", "10 km/h", "80 km/h", "20 km/h", "40 km/h"],
    ["j-n12", "Square of 9?", "9 का वर्ग?", "81", "18", "27", "81", "72"],
    ["j-n13", "Ratio 1:2 same as?", "अनुपात 1:2 बराबर?", "4:8", "2:2", "3:5", "4:8", "1:3"],
    ["j-n14", "0.5 as fraction?", "0.5 भिन्न?", "1/2", "1/3", "1/4", "1/2", "2/5"],
    ["j-n15", "Area of rectangle 7x3?", "आयत 7x3 क्षेत्रफल?", "21", "10", "21", "14", "24"],
    ["j-n16", "If CP=100 SP=120 profit?", "क्रय 100 विक्रय 120 लाभ?", "20", "10", "20", "220", "12"],
    ["j-n17", "Minutes in 1.5 hours?", "1.5 घंटे में मिनट?", "90", "60", "90", "120", "75"],
    ["j-n18", "Class 40, 16 girls, boys %?", "40 में 16 लड़कियाँ, लड़के %?", "60%", "40%", "50%", "60%", "16%"],
    ["j-n19", "2^3 = ?", "2^3 = ?", "8", "6", "9", "8", "5"],
    ["j-n20", "12% of 50?", "50 का 12%?", "6", "5", "12", "6", "8"],
  ];
  return rows.map(([id, en, hi, correct, a, b, c, d]) => {
    const cat: QuestionCategory = id.includes("-n") ? "aptitude_numerical" : "aptitude_logical";
    const key = cat === "aptitude_numerical" ? "numerical" : "logical";
    const map = [a, b, c, d];
    return q(
      id,
      en,
      hi,
      cat,
      (["a", "b", "c", "d"] as const).map((oid, i) =>
        opt(oid, map[i], map[i], map[i] === correct ? { [key]: 4 } : { [key]: 0.4 })
      ),
      "junior"
    );
  });
}

export const JUNIOR_QUESTIONS: Question[] = [
  ...JUNIOR_MINDSET.map(([id, en, hi, hinglish, scores]) => q(id, en, hi, "mindset", L4(scores), "junior", hinglish)),
  ...juniorMcq(),
  ...JUNIOR_INTEREST.map(([id, en, hi, hinglish, scores]) => q(id, en, hi, "interest", L4(scores), "junior", hinglish)),
  ...JUNIOR_PERSONALITY.map(([id, en, hi, hinglish, scores]) => q(id, en, hi, "personality", L4(scores), "junior", hinglish)),
];

export const ALL_QUESTIONS: Question[] = [...QUESTIONS, ...JUNIOR_QUESTIONS];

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
