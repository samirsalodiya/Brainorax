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
