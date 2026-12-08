export type UpcomingTest = {
  name: string;
  hi: string;
  hinglish: string;
  purpose: string;
  purposeHi: string;
  purposeHinglish: string;
  icon: string;
  categories: Array<{ en: string; hi: string; hinglish: string }>;
  extra?: { en: string; hi: string; hinglish: string };
};

export const upcomingTests: UpcomingTest[] = [
  {
    name: "Digital IQ & Cyber Safety", hi: "डिजिटल IQ और साइबर सुरक्षा", hinglish: "Digital IQ aur Cyber Safety",
    purpose: "Assess students’ digital understanding, online safety awareness and ability to recognize cyber risks.", purposeHi: "विद्यार्थियों की डिजिटल समझ, ऑनलाइन सुरक्षा की जानकारी और साइबर जोखिम पहचानने की क्षमता का आकलन करना।", purposeHinglish: "Students ki digital samajh, online safety awareness aur cyber risks ko pehchanne ki ability ka assessment.", icon: "🛡️",
    categories: [
      { en: "Cybersecurity Fundamentals", hi: "साइबर सुरक्षा की मूल बातें", hinglish: "Cyber suraksha ki buniyadi baatein" }, { en: "Privacy & Data Protection", hi: "गोपनीयता और डेटा सुरक्षा", hinglish: "Privacy aur data protection" }, { en: "Phishing & Online Fraud", hi: "फिशिंग और ऑनलाइन धोखाधड़ी", hinglish: "Phishing aur online fraud" }, { en: "Social Media Intelligence", hi: "सोशल मीडिया की समझ", hinglish: "Social media ki samajh" }, { en: "AI, Deepfake & Misinformation", hi: "AI, डीपफेक और गलत जानकारी", hinglish: "AI, deepfake aur galat jaankari" }, { en: "Digital Footprint & Online Ethics", hi: "डिजिटल फुटप्रिंट और ऑनलाइन नैतिकता", hinglish: "Digital footprint aur online ethics" },
    ],
  },
  {
    name: "AI IQ & AI Readiness", hi: "AI IQ और AI के लिए तैयारी", hinglish: "AI IQ aur AI Readiness",
    purpose: "Assess students’ understanding of AI, responsible use of AI tools and readiness for an AI-enabled future.", purposeHi: "विद्यार्थियों की AI की समझ, AI टूल्स के जिम्मेदार उपयोग और AI-आधारित भविष्य के लिए तैयारी का आकलन करना।", purposeHinglish: "Students ki AI samajh, AI tools ke responsible use aur AI-enabled future ke liye readiness ka assessment.", icon: "🤖",
    categories: [
      { en: "AI Fundamentals & Understanding", hi: "AI की मूल बातें और समझ", hinglish: "AI ki buniyadi baatein aur samajh" }, { en: "Generative AI & AI Tools", hi: "Generative AI और AI टूल्स", hinglish: "Generative AI aur AI tools" }, { en: "AI Prompting & Communication", hi: "AI प्रॉम्प्टिंग और संवाद", hinglish: "AI prompting aur communication" }, { en: "AI Logic & Problem Solving", hi: "AI लॉजिक और समस्या समाधान", hinglish: "AI logic aur problem solving" }, { en: "AI Ethics, Bias & Responsibility", hi: "AI नैतिकता, पक्षपात और जिम्मेदारी", hinglish: "AI ethics, bias aur responsibility" }, { en: "AI Applications & Future Readiness", hi: "AI के उपयोग और भविष्य की तैयारी", hinglish: "AI applications aur future readiness" },
    ],
  },
  {
    name: "Financial IQ & Money Intelligence", hi: "Financial IQ और धन प्रबंधन की समझ", hinglish: "Financial IQ aur money management",
    purpose: "Assess students’ money management, savings awareness and financial decision-making.", purposeHi: "विद्यार्थियों की धन प्रबंधन, बचत की समझ और वित्तीय निर्णय लेने की क्षमता का आकलन करना।", purposeHinglish: "Students ke money management, savings awareness aur financial decisions lene ki ability ka assessment.", icon: "💰",
    categories: [
      { en: "Money & Financial Fundamentals", hi: "पैसे और वित्त की मूल बातें", hinglish: "Paise aur finance ki buniyadi baatein" }, { en: "Budgeting & Expense Management", hi: "बजट और खर्च का प्रबंधन", hinglish: "Budget aur kharch ka management" }, { en: "Saving & Financial Planning", hi: "बचत और वित्तीय योजना", hinglish: "Bachat aur financial planning" }, { en: "Banking & Digital Payments", hi: "बैंकिंग और डिजिटल भुगतान", hinglish: "Banking aur digital payments" }, { en: "Investment & Risk Awareness", hi: "निवेश और जोखिम की समझ", hinglish: "Investment aur risk awareness" }, { en: "Financial Scams & Smart Decisions", hi: "वित्तीय धोखाधड़ी और समझदारी भरे निर्णय", hinglish: "Financial scams aur smart decisions" },
    ],
  },
  {
    name: "Critical Thinking & Logical Intelligence", hi: "Critical Thinking और तार्किक बुद्धिमत्ता", hinglish: "Critical Thinking aur Logical Intelligence",
    purpose: "Assess students’ reasoning, analytical thinking and problem-solving ability.", purposeHi: "विद्यार्थियों की तर्कशक्ति, विश्लेषणात्मक सोच और समस्या समाधान की क्षमता का आकलन करना।", purposeHinglish: "Students ki reasoning, analytical thinking aur problem-solving ability ka assessment.", icon: "🧠",
    categories: [
      { en: "Logical Reasoning", hi: "तार्किक विचार", hinglish: "Logical reasoning" }, { en: "Analytical Thinking", hi: "विश्लेषणात्मक सोच", hinglish: "Analytical thinking" }, { en: "Pattern Recognition", hi: "पैटर्न की पहचान", hinglish: "Patterns ko pehchanna" }, { en: "Problem Solving", hi: "समस्या समाधान", hinglish: "Problem solving" }, { en: "Decision Making", hi: "निर्णय लेना", hinglish: "Decision making" }, { en: "Evidence & Critical Evaluation", hi: "तथ्य और आलोचनात्मक मूल्यांकन", hinglish: "Evidence aur critical evaluation" },
    ],
  },
  {
    name: "Communication & Social Intelligence", hi: "Communication और Social Intelligence", hinglish: "Communication aur Social Intelligence",
    purpose: "Assess students’ communication, listening, interpersonal skills and social understanding.", purposeHi: "विद्यार्थियों के संवाद, सुनने की क्षमता, आपसी व्यवहार और सामाजिक समझ का आकलन करना।", purposeHinglish: "Students ki communication, listening, interpersonal skills aur social understanding ka assessment.", icon: "🗣️",
    categories: [
      { en: "Verbal Communication", hi: "मौखिक संवाद", hinglish: "Verbal communication" }, { en: "Active Listening", hi: "ध्यान से सुनना", hinglish: "Dhyan se sunna" }, { en: "Non-Verbal Communication", hi: "बिना शब्दों का संवाद", hinglish: "Non-verbal communication" }, { en: "Teamwork & Collaboration", hi: "टीमवर्क और सहयोग", hinglish: "Teamwork aur collaboration" }, { en: "Conflict Resolution", hi: "मतभेदों का समाधान", hinglish: "Matbhed suljhana" }, { en: "Social Awareness & Relationships", hi: "सामाजिक समझ और रिश्ते", hinglish: "Social awareness aur relationships" },
    ],
  },
  {
    name: "Emotional Intelligence (EQ)", hi: "Emotional Intelligence (EQ)", hinglish: "Emotional Intelligence (EQ)",
    purpose: "Assess students’ emotional understanding, self-awareness and ability to manage emotions.", purposeHi: "विद्यार्थियों की भावनात्मक समझ, आत्म-जागरूकता और भावनाओं को संभालने की क्षमता का आकलन करना।", purposeHinglish: "Students ki emotional understanding, self-awareness aur emotions manage karne ki ability ka assessment.", icon: "💜",
    categories: [
      { en: "Self-Awareness", hi: "आत्म-जागरूकता", hinglish: "Self-awareness" }, { en: "Emotional Regulation", hi: "भावनाओं पर नियंत्रण", hinglish: "Emotions ko manage karna" }, { en: "Empathy & Understanding Others", hi: "सहानुभूति और दूसरों को समझना", hinglish: "Empathy aur dusron ko samajhna" }, { en: "Stress & Pressure Management", hi: "तनाव और दबाव का प्रबंधन", hinglish: "Stress aur pressure management" }, { en: "Relationship Management", hi: "रिश्तों का प्रबंधन", hinglish: "Relationships ko manage karna" }, { en: "Motivation & Emotional Resilience", hi: "प्रेरणा और भावनात्मक मजबूती", hinglish: "Motivation aur emotional resilience" },
    ],
  },
  {
    name: "Entrepreneurial Mindset IQ", hi: "Entrepreneurial Mindset IQ", hinglish: "Entrepreneurial Mindset IQ",
    purpose: "Assess students’ initiative, innovation, opportunity recognition and entrepreneurial thinking.", purposeHi: "विद्यार्थियों की पहल करने, नए विचार लाने, अवसर पहचानने और उद्यमी सोच का आकलन करना।", purposeHinglish: "Students ki initiative, innovation, opportunities pehchanne aur entrepreneurial thinking ka assessment.", icon: "💡",
    categories: [
      { en: "Opportunity Recognition", hi: "अवसरों की पहचान", hinglish: "Opportunities pehchanna" }, { en: "Creative Business Thinking", hi: "रचनात्मक व्यावसायिक सोच", hinglish: "Creative business thinking" }, { en: "Innovation & Idea Development", hi: "नवाचार और विचारों का विकास", hinglish: "Innovation aur ideas develop karna" }, { en: "Risk Taking & Decision Making", hi: "जोखिम लेना और निर्णय करना", hinglish: "Risk lena aur decisions karna" }, { en: "Leadership & Initiative", hi: "नेतृत्व और पहल", hinglish: "Leadership aur initiative" }, { en: "Resource Management & Execution", hi: "संसाधनों का प्रबंधन और क्रियान्वयन", hinglish: "Resources ka management aur execution" },
    ],
  },
  {
    name: "Media IQ & Information Intelligence", hi: "Media IQ और सूचना की समझ", hinglish: "Media IQ aur information intelligence",
    purpose: "Assess students’ ability to understand, verify and evaluate information and identify misinformation.", purposeHi: "विद्यार्थियों की जानकारी समझने, उसकी पुष्टि करने, मूल्यांकन करने और गलत जानकारी पहचानने की क्षमता का आकलन करना।", purposeHinglish: "Students ki information samajhne, verify karne, evaluate karne aur misinformation pehchanne ki ability ka assessment.", icon: "📰",
    categories: [
      { en: "Media Literacy Fundamentals", hi: "मीडिया साक्षरता की मूल बातें", hinglish: "Media literacy ki buniyadi baatein" }, { en: "Fake News & Fact Checking", hi: "फेक न्यूज़ और तथ्य-जांच", hinglish: "Fake news aur fact checking" }, { en: "Information Verification", hi: "जानकारी की पुष्टि", hinglish: "Information verify karna" }, { en: "Advertising & Media Influence", hi: "विज्ञापन और मीडिया का प्रभाव", hinglish: "Advertising aur media ka asar" }, { en: "News & Source Evaluation", hi: "समाचार और स्रोत का मूल्यांकन", hinglish: "News aur sources evaluate karna" }, { en: "Responsible Information Sharing", hi: "जिम्मेदारी से जानकारी साझा करना", hinglish: "Information responsibly share karna" },
    ],
  },
  {
    name: "Creative Intelligence & Innovation", hi: "Creative Intelligence और Innovation", hinglish: "Creative Intelligence aur Innovation",
    purpose: "Assess students’ imagination, originality, creative problem-solving and innovation ability.", purposeHi: "विद्यार्थियों की कल्पनाशक्ति, मौलिकता, रचनात्मक समस्या समाधान और नवाचार की क्षमता का आकलन करना।", purposeHinglish: "Students ki imagination, originality, creative problem-solving aur innovation ability ka assessment.", icon: "🎨",
    categories: [
      { en: "Imagination & Original Thinking", hi: "कल्पनाशक्ति और मौलिक सोच", hinglish: "Imagination aur original thinking" }, { en: "Creative Problem Solving", hi: "रचनात्मक समस्या समाधान", hinglish: "Creative problem solving" }, { en: "Idea Generation", hi: "नए विचार उत्पन्न करना", hinglish: "Ideas generate karna" }, { en: "Design & Visual Thinking", hi: "डिज़ाइन और दृश्य सोच", hinglish: "Design aur visual thinking" }, { en: "Adaptability & Experimentation", hi: "अनुकूलन और प्रयोग", hinglish: "Adaptability aur experimentation" }, { en: "Innovation & Creative Application", hi: "नवाचार और रचनात्मक उपयोग", hinglish: "Innovation aur creative application" },
    ],
  },
  {
    name: "Productivity & Self-Management IQ", hi: "Productivity और Self-Management IQ", hinglish: "Productivity aur Self-Management IQ",
    purpose: "Assess students’ time management, discipline, focus and personal organization skills.", purposeHi: "विद्यार्थियों के समय प्रबंधन, अनुशासन, एकाग्रता और स्वयं को व्यवस्थित रखने की क्षमता का आकलन करना।", purposeHinglish: "Students ke time management, discipline, focus aur apne kaam ko organize karne ki ability ka assessment.", icon: "⏱️",
    categories: [
      { en: "Time Management", hi: "समय प्रबंधन", hinglish: "Time management" }, { en: "Goal Setting & Planning", hi: "लक्ष्य तय करना और योजना बनाना", hinglish: "Goals set karna aur planning" }, { en: "Focus & Concentration", hi: "ध्यान और एकाग्रता", hinglish: "Focus aur concentration" }, { en: "Discipline & Consistency", hi: "अनुशासन और निरंतरता", hinglish: "Discipline aur consistency" }, { en: "Prioritization & Organization", hi: "प्राथमिकता और व्यवस्था", hinglish: "Priority set karna aur organization" }, { en: "Self-Motivation & Accountability", hi: "आत्म-प्रेरणा और जवाबदेही", hinglish: "Self-motivation aur accountability" },
    ],
  },
  {
    name: "Law IQ & Legal Awareness", hi: "Law IQ और कानूनी जागरूकता", hinglish: "Law IQ aur legal awareness",
    purpose: "Assess students’ basic legal knowledge, constitutional awareness, citizens’ rights and legal responsibilities.", purposeHi: "विद्यार्थियों के बुनियादी कानूनी ज्ञान, संविधान की समझ, नागरिक अधिकारों और कानूनी जिम्मेदारियों का आकलन करना।", purposeHinglish: "Students ke basic legal knowledge, Constitution ki samajh, citizens' rights aur legal responsibilities ka assessment.", icon: "⚖️",
    categories: [
      { en: "Indian Constitution & Fundamental Rights", hi: "भारतीय संविधान और मौलिक अधिकार", hinglish: "Indian Constitution aur fundamental rights" }, { en: "Fundamental Duties & Civic Responsibilities", hi: "मौलिक कर्तव्य और नागरिक जिम्मेदारियां", hinglish: "Fundamental duties aur civic responsibilities" }, { en: "Basic Criminal Law & Legal Awareness", hi: "आपराधिक कानून की मूल बातें और कानूनी जानकारी", hinglish: "Criminal law ki basics aur legal awareness" }, { en: "Cyber Law & Digital Rights", hi: "साइबर कानून और डिजिटल अधिकार", hinglish: "Cyber law aur digital rights" }, { en: "Consumer Rights & Protection", hi: "उपभोक्ता अधिकार और संरक्षण", hinglish: "Consumer rights aur protection" }, { en: "Child Rights, Safety & Legal Help", hi: "बच्चों के अधिकार, सुरक्षा और कानूनी सहायता", hinglish: "Child rights, safety aur legal help" },
    ],
    extra: { en: "Questions will be based on Indian laws and current legal provisions, using age-appropriate practical scenarios. This assessment is for awareness, not professional legal advice.", hi: "प्रश्न भारतीय कानूनों और वर्तमान कानूनी प्रावधानों पर आधारित होंगे तथा विद्यार्थियों की उम्र के अनुसार व्यावहारिक उदाहरणों का उपयोग करेंगे। यह जागरूकता के लिए है, पेशेवर कानूनी सलाह नहीं।", hinglish: "Questions Indian laws aur current legal provisions par based honge, aur students ki age ke mutabik practical examples use karenge. Yeh awareness ke liye hai, professional legal advice nahi." },
  },
  {
    name: "Environmental & Sustainability IQ", hi: "Environmental और Sustainability IQ", hinglish: "Environmental aur Sustainability IQ",
    purpose: "Assess students’ environmental awareness, sustainability understanding and responsible decision-making.", purposeHi: "विद्यार्थियों की पर्यावरण संबंधी जागरूकता, सतत विकास की समझ और जिम्मेदारी से निर्णय लेने की क्षमता का आकलन करना।", purposeHinglish: "Students ki environmental awareness, sustainability ki samajh aur responsible decisions lene ki ability ka assessment.", icon: "🌱",
    categories: [
      { en: "Environmental Awareness", hi: "पर्यावरण जागरूकता", hinglish: "Environmental awareness" }, { en: "Climate Change & Global Warming", hi: "जलवायु परिवर्तन और ग्लोबल वार्मिंग", hinglish: "Climate change aur global warming" }, { en: "Natural Resources & Conservation", hi: "प्राकृतिक संसाधन और संरक्षण", hinglish: "Natural resources aur conservation" }, { en: "Waste Management & Recycling", hi: "कचरा प्रबंधन और रीसाइक्लिंग", hinglish: "Waste management aur recycling" }, { en: "Renewable Energy & Sustainability", hi: "नवीकरणीय ऊर्जा और सतत विकास", hinglish: "Renewable energy aur sustainability" }, { en: "Environmental Responsibility & Action", hi: "पर्यावरणीय जिम्मेदारी और कार्य", hinglish: "Environmental responsibility aur action" },
    ],
  },
];
