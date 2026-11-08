"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { GraduateGuidebook } from "@/components/graduate-guidebook";
import { JobSeekerGuidebook } from "@/components/jobseeker-guidebook";
import { ParentsGuidebook } from "@/components/parents-guidebook";
import { ReflectionGuidebook } from "@/components/reflection-guidebook";
import { SchoolGuidebook } from "@/components/school-guidebook";
import { waitForPdfImages } from "@/lib/pdf-assets";
import { LanguageSelector } from "@/components/language-selector";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { getGuidePrice, getUserReferralCode } from "@/lib/referral";
import { waitForTranslationIdle } from "@/lib/translation-client";
import { useLanguage } from "@/components/language-context";
import type { Assessment, CareerRec, CareerReport, User } from "@/lib/types";

interface PathwayDetails {
  oneLineEssence: string;
  degreeTracks: string;
  top5Subjects: string[];
  entranceExams: string;
  jobRoles: string[];
  startingSalary: string;
  experiencedSalary: string;
  topCompanies: string[];
  year1Syllabus: string;
  year2Syllabus: string;
  year3Syllabus: string;
  year4Syllabus: string;
  actionRoadmap: {
    month1_2: string;
    month3_4: string;
    month5_6: string;
  };
}

function getCareerPathwayDetails(c: CareerRec): PathwayDetails {
  const cluster = (c.cluster || "").toLowerCase();
  const title = (c.title || "").toLowerCase();

  if (cluster.includes("healthcare") || title.includes("pcb") || title.includes("medicine") || title.includes("biotech")) {
    return {
      oneLineEssence: "मानव स्वास्थ्य, रोगों के निदान, आधुनिक चिकित्सा विज्ञान एवं जीवन रक्षक तकनीकों पर शोध व उपचार करना।",
      degreeTracks: "MBBS (5.5 Yrs) | BAMS/BHMS (5.5 Yrs) | B.Sc Biotechnology / Clinical Psychology (3-4 Yrs)",
      top5Subjects: ["Biology", "Chemistry", "Physics", "English Core", "Psychology / Biotechnology"],
      entranceExams: "NEET-UG (Target 650+ for Govt MBBS, 520+ for BAMS) | CUET-UG (Top Central Universities)",
      jobRoles: ["General Physician", "Clinical Researcher", "Biotechnologist", "Healthcare Administrator", "Diagnostic Specialist"],
      startingSalary: "₹6.0L – ₹14.0L LPA",
      experiencedSalary: "₹18.0L – ₹35.0L LPA",
      topCompanies: ["Apollo Hospitals", "Fortis Healthcare", "Max Healthcare", "Biocon", "Dr. Reddy's Laboratories"],
      year1Syllabus: "Human Anatomy, Medical Biochemistry, Physiology & Medical Ethics",
      year2Syllabus: "Pathology, Microbiology, Pharmacology & Forensic Medicine",
      year3Syllabus: "Community Health, Clinical Diagnostics, Ophthalmology & ENT",
      year4Syllabus: "General Medicine, Surgery, Pediatrics & 12-Month Rotational Internship",
      actionRoadmap: {
        month1_2: "NCERT Biology line-by-line concept mapping & daily 30-min diagram practice.",
        month3_4: "Follow 'Khan Academy India' & 'Physics Wallah NEET' for core conceptual clarity.",
        month5_6: "Complete 1 full Human Anatomy model project & solve past 5-year NEET biology questions.",
      },
    };
  } else if (cluster.includes("commerce") || title.includes("commerce") || title.includes("ca") || title.includes("finance")) {
    return {
      oneLineEssence: "वित्तीय बाजारों, कंपनियों के खातों, निवेश रणनीति, टैक्स ऑडिटिंग और कॉर्पोरेट वैल्यूएशन का प्रबंधन करना।",
      degreeTracks: "B.Com (Hons) (3 Yrs) | BBA Finance (3 Yrs) | CA (Chartered Accountancy) | IPMAT (IIM 5 Yrs)",
      top5Subjects: ["Accountancy", "Business Studies", "Economics", "Applied Mathematics", "English Core"],
      entranceExams: "CUET-UG (Target 780+/800 for SRCC/Hindu) | CA Foundation (250+ Marks) | IPMAT (IIM Indore)",
      jobRoles: ["Investment Banking Analyst", "Chartered Accountant", "Risk Advisory Consultant", "Equity Research Associate", "Financial Controller"],
      startingSalary: "₹5.5L – ₹15.0L LPA",
      experiencedSalary: "₹16.0L – ₹32.0L LPA",
      topCompanies: ["Deloitte", "PwC", "Ernst & Young (EY)", "KPMG", "Goldman Sachs", "HDFC Bank"],
      year1Syllabus: "Financial Accounting, Microeconomics, Business Laws & Quantitative Methods",
      year2Syllabus: "Corporate Accounting, Direct Tax & GST, Macroeconomics & Costing",
      year3Syllabus: "Financial Management, Auditing & Assurance, Corporate Governance",
      year4Syllabus: "Strategic Financial Management, Mergers & Acquisitions & Portfolio Analysis",
      actionRoadmap: {
        month1_2: "Master Microsoft Excel & basic spreadsheet financial functions (30 min daily).",
        month3_4: "Follow 'CA Rachana Ranade' & 'Pranjal Kamra' for practical stock market & finance basics.",
        month5_6: "Build a mock 5-company financial analysis report & register for CA Foundation / CUET prep.",
      },
    };
  } else if (cluster.includes("arts") || title.includes("humanities") || title.includes("law") || title.includes("policy")) {
    return {
      oneLineEssence: "संवैधानिक कानून, सार्वजनिक नीति, कॉर्पोरेट लीगल कॉन्ट्रैक्ट्स, मानवाधिकार एवं अंतर्राष्ट्रीय संबंधों का विश्लेषण।",
      degreeTracks: "BA LLB (5 Yrs Integrated via CLAT) | BA Political Science & Economics (3-4 Yrs) | Master of Public Policy",
      top5Subjects: ["Legal Studies", "Political Science", "Economics", "History", "English Core"],
      entranceExams: "CLAT (All India Rank < 500 for Top NLUs) | AILET (NLU Delhi) | CUET-UG (DU/JNU)",
      jobRoles: ["Corporate Legal Counsel", "Cyber Law Specialist", "Policy Analyst", "Judicial Officer", "M&A Legal Advisor"],
      startingSalary: "₹7.5L – ₹16.0L LPA",
      experiencedSalary: "₹18.0L – ₹38.0L LPA",
      topCompanies: ["Shardul Amarchand Mangaldas", "Khaitan & Co", "AZB & Partners", "Trilegal", "UN Agencies", "NITI Aayog"],
      year1Syllabus: "Constitutional Law, Legal Methods, Law of Torts & Political Theory",
      year2Syllabus: "Criminal Law (BNS), Contract Law, Family Law & Macroeconomics",
      year3Syllabus: "Corporate Law, Public International Law, Administrative Law & Moot Courts",
      year4Syllabus: "Intellectual Property Rights (IPR), Cyber Law, Taxation & High Court Internships",
      actionRoadmap: {
        month1_2: "Read 'The Hindu' editorial daily (30 min) to build critical reading comprehension for CLAT.",
        month3_4: "Follow 'Finology Legal' & 'StudyIQ IAS' on YouTube for landmark Supreme Court judgments.",
        month5_6: "Participate in 1 inter-school debate / Youth Parliament & solve 10 CLAT mock passages.",
      },
    };
  } else if (cluster.includes("creative") || title.includes("design") || title.includes("animation")) {
    return {
      oneLineEssence: "डिजिटल ऐप्स, वेबसाइट्स, गेमिंग, ब्रांड आइडेंटिटी और यूजर एक्सपीरियंस (UI/UX) के लिए विजुअल डिजाइन तैयार करना।",
      degreeTracks: "B.Des (Bachelor of Design - 4 Yrs) | B.Voc Digital Media | B.Sc Animation & VFX (3 Yrs)",
      top5Subjects: ["Fine Arts / Painting", "English Core", "Computer Applications", "Psychology", "Design"],
      entranceExams: "UCEED (IIT Bombay/Delhi) | NID DAT (NID Ahmedabad) | NIFT (Design) | Portfolio Review",
      jobRoles: ["UI/UX Product Designer", "Brand Identity Specialist", "Motion Graphics Animator", "Visual Experience Lead", "Game Asset Designer"],
      startingSalary: "₹5.0L – ₹12.0L LPA",
      experiencedSalary: "₹15.0L – ₹28.0L LPA",
      topCompanies: ["Google", "CRED", "Swiggy", "Zomato", "Microsoft India", "Razorpay", "Ogilvy"],
      year1Syllabus: "Design Fundamentals, Drawing & Visualization, Color Psychology & Typography",
      year2Syllabus: "User Interface (UI) Design, User Research (UX), Wireframing & Figma Mastery",
      year3Syllabus: "Interaction Design, Design Systems, Mobile App Prototyping & Motion Graphics",
      year4Syllabus: "Industry Capstone Client Projects, Portfolio Building & Graduate Design Showcase",
      actionRoadmap: {
        month1_2: "Spend 30 minutes daily learning Figma & Canva (Free UI design tools).",
        month3_4: "Follow 'Flux Academy' & 'Ansh Mehra' on YouTube for practical UI/UX case studies.",
        month5_6: "Redesign 1 existing mobile app (e.g. IRCTC or BookMyShow) and publish a Behance portfolio.",
      },
    };
  } else {
    // Technology / Engineering / PCM Track
    return {
      oneLineEssence: "सॉफ्टवेयर इंजीनियरिंग, आर्टिफिशियल इंटेलिजेंस, क्लाउड कंप्यूटिंग एवं एल्गोरिदम के जरिए तकनीकी समस्याओं का समाधान।",
      degreeTracks: "B.Tech Computer Science & AI (4 Yrs) | BCA + MCA (Software Systems) | B.Sc Data Science (3-4 Yrs)",
      top5Subjects: ["Physics", "Mathematics", "Chemistry", "Computer Science (Python)", "English Core"],
      entranceExams: "JEE Main (Target 98.5+ Percentile for Top NITs/IIITs) | JEE Advanced (IITs) | BITSAT (Score 290+)",
      jobRoles: ["Generative AI Engineer", "Full Stack Software Developer", "Cloud Solutions Architect", "Data Scientist", "Cybersecurity Analyst"],
      startingSalary: "₹7.5L – ₹18.0L LPA",
      experiencedSalary: "₹20.0L – ₹45.0L LPA",
      topCompanies: ["Microsoft", "Google", "Amazon", "Adobe", "TCS Digital", "Flipkart", "NVIDIA"],
      year1Syllabus: "Engineering Mathematics (Calculus), Python Programming, Engineering Physics & CAD",
      year2Syllabus: "Data Structures & Algorithms (DSA), Object Oriented Programming, DBMS & SQL",
      year3Syllabus: "Artificial Intelligence, Operating Systems, Computer Networks & Cloud Computing",
      year4Syllabus: "Deep Learning & Neural Architectures, Major Industry Capstone & Campus Placements",
      actionRoadmap: {
        month1_2: "Learn basic Python coding on Replit or LeetCode Beginner (30 min daily).",
        month3_4: "Follow 'CodeWithHarry' & 'freeCodeCamp' on YouTube for foundational data structures.",
        month5_6: "Build 1 working web application or calculator tool & solve past 5-year JEE Main maths problems.",
      },
    };
  }
}

// One-tap English PDF download (mobile + desktop). Capture each .pdf-page as
// an image and build an A4 PDF in the browser.
// No window.open after await → no popup blocking on mobile.
function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

async function downloadGuidePdf(lang: string, userName: string) {
  const safeName = (userName || "Student").replace(/\s+/g, "_");
  const filename = `BrainOrax_Career_Guide_${safeName}_${lang}.pdf`;
  const pages = Array.from(document.querySelectorAll<HTMLElement>(".booklet-container .pdf-page, .graduate-guide-page, .parents-guide-page"));

  try {
    if (!pages.length) throw new Error("no pages");
    // The selected school-guide language is rendered directly from its
    // English/Hinglish content, so do not let an external page translator
    // mutate the generated booklet while the PDF is being captured.
    await waitForTranslationIdle("en", pages);
    await Promise.all(pages.map((page) => waitForPdfImages(page)));
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas-pro"),
      import("jspdf"),
    ]);
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const scale = isMobile ? 1.3 : 2; // keep memory low on phones
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i], {
        scale,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        windowWidth: Math.max(900, pages[i].scrollWidth),
      });
      const imgH = (canvas.height * pageW) / canvas.width;
      const img = canvas.toDataURL("image/jpeg", 0.85);
      // Tall pages are split across multiple A4 sheets
      let y = 0;
      let first = true;
      while (y < imgH - 0.5) {
        if (i > 0 || !first) pdf.addPage();
        pdf.addImage(img, "JPEG", 0, -y, pageW, imgH);
        y += pageH;
        first = false;
      }
      canvas.width = canvas.height = 0; // free memory
    }

    triggerBlobDownload(pdf.output("blob"), filename);
    return;
  } catch (err) {
    console.error("Client PDF failed, falling back to server PDF", err);
  }

  // Print preview uses the same translated booklet DOM as the visible page.
  window.print();
}

function GuidebookUnlockPrompt({ name, role, category, description }: { name: string; role: User["role"]; category: string; description: string }) {
  return <AppShell name={name} role={role}><main className="mx-auto max-w-2xl px-4 py-12"><section className="rounded-3xl border border-indigo-200 bg-white p-7 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{category}</p><h1 className="mt-3 text-3xl font-black">Your category guidebook</h1><p className="mt-3 text-sm leading-6">{description}</p><ul className="mt-5 list-disc space-y-2 pl-5 text-sm"><li>Content connected to the themes and selected answers in your completed assessment</li><li>Practical worksheets and next-step planning</li><li>Downloadable PDF in English</li></ul><Link href="/pay?kind=guide" className="btn-primary mt-7 inline-flex px-6 py-3 text-sm font-extrabold">Unlock Guidebook · ₹{getGuidePrice()} →</Link><p className="mt-3 text-xs text-slate-500">Your assessment result remains free. This purchase is only for the guidebook.</p></section></main></AppShell>;
}

export default function GuidePage() {
  const router = useRouter();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    api<{ user: User | null; assessment?: Assessment }>("/api/me?view=guide")
      .then((d) => {
        if (d.user) {
          setDbUser(d.user);
          if (d.assessment) {
            setAssessment(d.assessment);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Language context — English is primary, translate only when user picks another language
  const { lang } = useLanguage();

  async function handlePrintOrPdf(outputLanguage: string = lang) {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadGuidePdf(outputLanguage, dbUser?.name || "Student");
    } finally {
      setDownloading(false);
    }
  }

  const sampleUser: User = {
    id: "demo-sample-01",
    phone: "9876543210",
    name: dbUser?.name || "Aarav Sharma",
    classGrade: dbUser?.classGrade || "10",
    role: "student",
    referralCode: "DEMO100",
    walletBalance: 0,
    referralCount: 0,
    pendingReferrals: 0,
    createdAt: new Date().toISOString(),
  };

  const sampleReport: CareerReport = {
    mindsetScore: 84,
    aptitudeScore: 88,
    interestScores: { technical: 92, analytical: 88, creative: 82 },
    personalityScores: { leadership: 85, diligence: 90 },
    miScores: [
      { key: "logical", label: "Logical-Mathematical", labelHi: "तार्किक-गणितीय", value: 92, band: "dominant" },
      { key: "spatial", label: "Visual-Spatial", labelHi: "दृश्य-स्थानिक", value: 85, band: "high" },
      { key: "linguistic", label: "Verbal-Linguistic", labelHi: "मौखिक-भाषाई", value: 78, band: "high" },
    ],
    learningStyle: [
      { key: "visual", label: "Visual Learner", labelHi: "विजुअल अधिगम", value: 88, band: "dominant" },
    ],
    streamScores: [
      { key: "science_pcm", label: "Science (PCM)", labelHi: "साइंस (PCM)", value: 92, band: "dominant" },
      { key: "commerce_maths", label: "Commerce with Applied Maths", labelHi: "कॉमर्स विथ मैथ्स", value: 86, band: "high" },
    ],
    topCareers: [
      {
        title: "Software & AI Engineer",
        titleHi: "सॉफ्टवेयर और एआई इंजीनियर",
        cluster: "technology",
        match: 94,
        reason: "High logical aptitude, algorithmic thinking and structured problem solving.",
        reasonHi: "उच्च तार्किक क्षमता और व्यवस्थित समस्या समाधान।",
        subjects: ["Maths", "Physics", "Computer Science"],
        subjectsHi: ["गणित", "भौतिकी", "कंप्यूटर"],
        learn: ["Python", "Algorithms", "Prompt Engineering"],
        learnHi: ["पायथन", "डेटा संरचना", "प्रॉम्प्ट इंजीनियरिंग"],
        jobs: ["AI Engineer", "Software Dev", "Cloud Architect"],
        jobsHi: ["एआई इंजीनियर", "सॉफ्टवेयर डेवलपर", "क्लाउड आर्किटेक्ट"],
        roadmap: ["Class 11: Master Calculus & Physics", "Class 12: JEE Main & Python Projects"],
        roadmapHi: ["कक्षा 11: कैलकुलस और भौतिकी में महारत", "कक्षा 12: जेईई मेन और पायथन प्रोजेक्ट"],
      },
      {
        title: "Data Analytics & Quant Specialist",
        titleHi: "डेटा एनालिटिक्स और क्वांट विशेषज्ञ",
        cluster: "commerce",
        match: 88,
        reason: "Strong analytical curiosity, numerical intuition and financial pattern recognition.",
        reasonHi: "गहन विश्लेषणात्मक जिज्ञासा और वित्तीय पैटर्न पहचान।",
        subjects: ["Economics", "Maths", "Accounts"],
        subjectsHi: ["अर्थशास्त्र", "गणित", "अकाउंट्स"],
        learn: ["Advanced Excel", "Statistics", "Financial Modeling"],
        learnHi: ["एडवांस्ड एक्सेल", "सांख्यिकी", "वित्तीय मॉडलिंग"],
        jobs: ["Data Analyst", "Financial Modeler", "Risk Analyst"],
        jobsHi: ["डेटा विश्लेषक", "फाइनेंशियल मॉडलर", "जोखिम विश्लेषक"],
        roadmap: ["Class 11: Applied Maths & Statistics", "Class 12: CUET-UG & Financial Excel"],
        roadmapHi: ["कक्षा 11: एप्लाइड मैथ्स और सांख्यिकी", "कक्षा 12: सीयूईटी-यूजी और वित्तीय एक्सेल"],
      },
      {
        title: "Strategic UI/UX & Product Designer",
        titleHi: "स्ट्रेटेजिक यूआई/यूएक्स और प्रोडक्ट डिजाइनर",
        cluster: "creative",
        match: 82,
        reason: "Excellent visual thinking, user empathy and creative problem solving.",
        reasonHi: "उत्कृष्ट दृश्य सोच, मानवीय सहानुभूति और रचनात्मक समाधान।",
        subjects: ["Fine Arts", "Psychology", "Design Thinking"],
        subjectsHi: ["ललित कला", "मनोविज्ञान", "डिजाइन थिंकिंग"],
        learn: ["Figma", "Canva", "Design Systems"],
        learnHi: ["फिग्मा", "कैनवा", "डिजाइन सिस्टम"],
        jobs: ["UI Designer", "Product Lead", "UX Researcher"],
        jobsHi: ["यूआई डिजाइनर", "प्रोडक्ट लीड", "यूएक्स शोधकर्ता"],
        roadmap: ["Class 11: Daily Sketching & Figma UI Basics", "Class 12: UCEED/NID Preparation & Design Portfolio"],
        roadmapHi: ["कक्षा 11: दैनिक स्केचिंग और फिग्मा बेसिक्स", "कक्षा 12: यूसीईईडी/एनआईडी तैयारी और पोर्टफोलियो"],
      },
    ],
    roadmap: [
      "Month 1-2: Strengthen core analytical fundamentals and explore stream options.",
      "Month 3-4: Build hands-on project portfolio and review target entrance syllabus.",
      "Month 5-6: Solve past 5-year competitive exam papers and lock college targets.",
    ],
    roadmapHi: [
      "महीना 1-2: बुनियादी विश्लेषणात्मक अवधारणाओं को मजबूत करें।",
      "महीना 3-4: व्यावहारिक प्रोजेक्ट बनाएं और प्रवेश परीक्षा सिलेबस समझें।",
      "महीना 5-6: पिछले 5 वर्षों के प्रश्नपत्र हल करें और लक्ष्य तय करें।",
    ],
    summary: "Your natural aptitude profile demonstrates remarkable strength in logical-mathematical analysis, creative abstraction and strategic decision velocity.",
    summaryHi: "आपकी प्राकृतिक क्षमता प्रोफाइल तार्किक-गणितीय विश्लेषण, रचनात्मक सोच और रणनीतिक निर्णय लेने की गति में असाधारण मजबूती दर्शाती है।",
    strengths: [
      "Algorithmic Problem Decomposition",
      "Quantitative & Data Pattern Recognition",
      "Creative Design & Systems Thinking",
      "Goal-Oriented Execution Discipline",
    ],
    strengthsHi: [
      "समस्याओं का व्यवस्थित तार्किक विश्लेषण",
      "संख्यात्मक व डेटा पैटर्न पहचान",
      "रचनात्मक डिजाइन व सिस्टम सोच",
      "लक्ष्य-उन्मुख कार्य निष्पादन",
    ],
    disclaimer: "This report is generated via Brainorax AI Cognitive Architecture for educational advisory guidance only.",
    disclaimerHi: "यह रिपोर्ट केवल शैक्षिक मार्गदर्शन हेतु ब्रैनोरैक्स एआई प्रणाली द्वारा तैयार की गई है।",
  };

  const hasCompletedGuide = Boolean(dbUser && assessment?.report);
  const isSchoolAssessment = assessment?.track === "junior" || assessment?.track === "senior";

  // If initial load in progress, show clean header and smooth card skeleton
  if (loading) {
    return (
      <div className="min-h-screen aptora-grid pb-24">
        <header className="sticky top-0 z-40 glass border-b border-indigo-100/60 dark:border-indigo-900/50">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5">
            <Logo size="responsive" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
            </div>
          </div>
        </header>
        <div className="p-8 max-w-md mx-auto text-center space-y-3 mt-12 glass rounded-3xl border border-indigo-100 dark:border-indigo-950">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Career Guidance Hub Loading…
          </h2>
          <p className="text-xs text-slate-500">Checking your assessment status</p>
        </div>
      </div>
    );
  }

  if (dbUser && assessment?.track === "graduate" && assessment.report?.graduateProfile) {
    if (assessment.guideUnlocked) return (
      <GraduateGuidebook
        user={dbUser}
        assessment={assessment}
        lang={lang}
        onDownload={handlePrintOrPdf}
        downloading={downloading}
      />
    );
    return <GuidebookUnlockPrompt name={dbUser.name} role={dbUser.role} category="After Graduate" description="A role-research, practical-skills, work-evidence and application-planning workbook connected to your assessment themes." />;
  }

  if (dbUser && assessment?.track === "jobseeker" && assessment.report?.jobSeekerProfile) {
    if (assessment.guideUnlocked) {
      return <JobSeekerGuidebook user={dbUser} assessment={assessment} profile={assessment.report.jobSeekerProfile} lang={lang} onDownload={handlePrintOrPdf} downloading={downloading} />;
    }
    return <AppShell name={dbUser.name} role={dbUser.role}><main className="mx-auto max-w-2xl px-4 py-12"><section className="rounded-3xl border border-indigo-200 bg-white p-7 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Job Seeker Career Discovery</p><h1 className="mt-3 text-3xl font-black">Your job-search guidebook</h1><p className="mt-3 text-sm leading-6">A practical companion to your free result, with worksheets for role research, skill practice, truthful resume examples, vacancy verification, application tracking and interview preparation.</p><ul className="mt-5 list-disc space-y-2 pl-5 text-sm"><li>Personalized priorities connected to your selected answers</li><li>Seven-day job-search starter plan</li><li>Downloadable PDF in English</li></ul><Link href="/pay?kind=guide" className="btn-primary mt-7 inline-flex px-6 py-3 text-sm font-extrabold">Unlock Guidebook · ₹{getGuidePrice()} →</Link><p className="mt-3 text-xs text-slate-500">Your assessment result remains free. This purchase is only for the guidebook.</p></section></main></AppShell>;
  }

  if (dbUser && assessment?.track === "parents" && assessment.report?.parentsProfile) {
    if (assessment.guideUnlocked) return <ParentsGuidebook name={dbUser.name} role={dbUser.role} profile={assessment.report.parentsProfile} onDownload={handlePrintOrPdf} downloading={downloading} />;
    return <AppShell name={dbUser.name} role={dbUser.role}><main className="mx-auto max-w-2xl px-4 py-12"><section className="rounded-3xl border border-indigo-200 bg-white p-7 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white"><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Parents Family Guidance</p><h1 className="mt-3 text-3xl font-black">Your family conversation guidebook</h1><p className="mt-3 text-sm leading-6">A practical guide connected to your six-module reflection, with supportive conversation prompts, a four-week family plan, and a printable English PDF.</p><ul className="mt-5 list-disc space-y-2 pl-5 text-sm"><li>Answer-based module themes and reflection prompts</li><li>Low-pressure family conversations about learning, wellbeing, online safety and career exploration</li><li>Downloadable guidebook PDF</li></ul><Link href="/pay?kind=guide" className="btn-primary mt-7 inline-flex px-6 py-3 text-sm font-extrabold">Unlock Guidebook · ₹{getGuidePrice()} →</Link><p className="mt-3 text-xs text-slate-500">Your assessment result remains free. This purchase is only for the guidebook.</p></section></main></AppShell>;
  }

  if (dbUser && assessment?.track === "workingprofessional" && assessment.report?.workingProfessionalProfile) {
    if (assessment.guideUnlocked) return <ReflectionGuidebook user={dbUser} profile={assessment.report.workingProfessionalProfile} category="workingprofessional" onDownload={handlePrintOrPdf} downloading={downloading} />;
    return <GuidebookUnlockPrompt name={dbUser.name} role={dbUser.role} category="Working Professionals" description="A personalized reflection workbook for career satisfaction, workplace communication, skills growth, priorities and a practical 30-day experiment plan." />;
  }

  if (dbUser && assessment?.track === "businessowner" && assessment.report?.businessOwnerProfile) {
    if (assessment.guideUnlocked) return <ReflectionGuidebook user={dbUser} profile={assessment.report.businessOwnerProfile} category="businessowner" onDownload={handlePrintOrPdf} downloading={downloading} />;
    return <GuidebookUnlockPrompt name={dbUser.name} role={dbUser.role} category="Business Owners" description="A personalized workbook to turn your business-owner reflection themes into small, reviewable actions for leadership, operations, relationships and future planning." />;
  }

  // School assessments (Classes 9–12) use the 15-page school guide below.
  // Keep the complete personalized guide behind the same paid guidebook
  // entitlement as the other tracks; assessment completion alone is not access.
  if (dbUser && isSchoolAssessment && assessment?.report && !assessment.guideUnlocked) {
    return <GuidebookUnlockPrompt name={dbUser.name} role={dbUser.role} category={`Class ${dbUser.classGrade}`} description="Your personalized 15-page school career guidebook is a separate purchase from your free assessment result. It includes stream-planning worksheets, entrance-exam research prompts and a practical study roadmap." />;
  }

  if (dbUser && isSchoolAssessment && assessment?.report && assessment.guideUnlocked) {
    return <SchoolGuidebook name={dbUser.name} institutionName={dbUser.schoolName} classGrade={dbUser.classGrade} assessmentId={assessment.id} role={dbUser.role} report={assessment.report} assessment={assessment} user={dbUser} onDownload={handlePrintOrPdf} downloading={downloading} />;
  }

  // Keep the unauthenticated booklet sample short and English-only. It is a
  // preview, not a free copy of the complete paid school guidebook.
  if (showSample) {
    return <SchoolGuidebook name={sampleUser.name} classGrade={sampleUser.classGrade} role={sampleUser.role} report={sampleReport} onDownload={handlePrintOrPdf} downloading={downloading} previewOnly onBack={() => setShowSample(false)} />;
  }

  // If logged-in user visits guide without completing test, show AppShell + steps
  if (!hasCompletedGuide && !showSample && dbUser) {
    return (
      <AppShell name={dbUser.name} role={dbUser.role}>
        <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider bg-indigo-500/10 text-indigo-700 dark:text-cyan-300 border border-indigo-500/20">
              <span>📘</span> 15-Page Career Guidance Blueprint
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 dark:text-white leading-tight">
              Aapki Personalized Career Booklet Kaise Milegi?
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
              Test poora karo aur apna personalized 15-page career roadmap unlock karo!
            </p>
          </div>
          <div className="pt-2 space-y-3">
            <Link href="/assessment" className="btn-primary w-full py-3.5 px-6 text-sm font-extrabold shadow-lg flex items-center justify-center gap-2 cursor-pointer text-center">
              <span>🚀</span> Continue Your Assessment →
            </Link>
            <button onClick={() => setShowSample(true)} className="glass w-full py-3 px-6 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer transition-all border border-indigo-200/80 dark:border-indigo-900">
              <span>👁️</span> Sample Booklet Preview Dekhein
            </button>
          </div>
        </main>
      </AppShell>
    );
  }

  // If user hasn't completed test and isn't viewing sample demo, show the 3 Natural Steps View!
  if (!hasCompletedGuide && !showSample) {
    return (
      <div className="min-h-screen aptora-grid pb-28">
        {/* Top Header with ThemeToggle and Language Selector */}
        <header className="sticky top-0 z-40 glass border-b border-indigo-100/60 dark:border-indigo-900/50">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5">
            <Logo size="responsive" />
            <div className="flex items-center gap-2">
              <LanguageSelector compact shared />
              <ThemeToggle />
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-cyan-400"
              >
                Login
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
          {/* Hero Header */}
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider bg-indigo-500/10 text-indigo-700 dark:text-cyan-300 border border-indigo-500/20">
              <span>📘</span> 15-Page Career Guidance Blueprint
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white leading-tight">
              Aapki Personalized Career Booklet Kaise Milegi?
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
              Aapka 15-page ka personal career roadmap aapke Mind-Capture test aur result ke baad naturally generate hota hai. Yeh bilkul aasan 3 steps me milta hai:
            </p>
          </div>

          {/* 3 Natural Steps Cards (Native App Style) */}
          <div className="space-y-3.5">
            {/* Step 1 */}
            <div className="glass rounded-2xl p-4 sm:p-5 border border-indigo-100 dark:border-indigo-950/60 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-emerald-500/20">
                1
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-heading">
                    Free Account Register / Login
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    ⏱️ 30 Second
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Apna naam aur class (Class 9, 10, 11 ya 12) select karke apna student account banayein. Bilkul instant aur simple.
                </p>
                <div className="mt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  ✓ Bilkul Free &amp; Zero Delay
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="glass rounded-2xl p-4 sm:p-5 border border-indigo-100 dark:border-indigo-950/60 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-indigo-500/20">
                2
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-heading">
                    100 Questions Ka Mind-Capture Test De
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 border border-indigo-500/20">
                    ⚡ 10 Free Questions Trial
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Aapke natural thoughts, logic, creative problem-solving aur subject interest ke 100 questions ke answers de. AI aapke brain ka real aptitude profile analyze karega.
                </p>
                <div className="mt-2 text-[11px] font-bold text-indigo-600 dark:text-cyan-400">
                  ✓ Pehle 10 Questions Bina Kisi Commitment Ke Free
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="glass rounded-2xl p-4 sm:p-5 border border-indigo-100 dark:border-indigo-950/60 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-purple-500/20">
                3
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-heading">
                    Result ke Baad Apni Full Booklet Download Karein
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                    📥 Direct PDF Download
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Test submit hote hi aapka result report generate hota hai aur aapki personalized 15-Page Career Roadmap Booklet PDF download ke liye ready ho jati hai!
                </p>
                <div className="mt-2 text-[11px] font-bold text-purple-600 dark:text-purple-400">
                  ✓ Print-Ready 15-Page A4 Format
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 space-y-3">
            <Link
              href="/assessment"
              className="btn-primary w-full py-3.5 px-6 text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer text-center"
            >
              <span>🚀</span> Start Free Test Now (10 Free Questions) →
            </Link>

            <button
              onClick={() => setShowSample(true)}
              className="glass w-full py-3 px-6 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-indigo-400 flex items-center justify-center gap-2 cursor-pointer transition-all border border-indigo-200/80 dark:border-indigo-900"
            >
              <span>👁️</span> Sample Career Booklet Preview Dekhein (15 Pages Demo)
            </button>
          </div>

          {/* What's Inside the 15-Page Booklet Preview Grid */}
          <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 font-heading text-center">
              Aapki 15-Page Booklet Me Kya-Kya Milega?
            </h4>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 text-left">
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">🪪</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">Student Cover Page</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Aapka Mindset Archetype Tag</p>
              </div>
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">📊</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">5-Skill Radar Graph</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Mindler-style 5 core abilities</p>
              </div>
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">🎯</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">Top 3 Career Roadmaps</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Job roles &amp; 2026 Salary Packages</p>
              </div>
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">🗺️</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">6-Month Action Plan</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Month-by-month study roadmap</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Active user & report binding for the full 15-Page Booklet
  const user = hasCompletedGuide && dbUser ? dbUser : sampleUser;
  const r = (hasCompletedGuide && assessment?.report) ? assessment.report : sampleReport;
  const refCode = getUserReferralCode(user);
  const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const c1 = r.topCareers[0] || { title: "Software & AI Engineer", cluster: "technology", match: 94, reason: "High logical aptitude and structured thinking.", subjects: ["Maths", "Physics", "CS"], learn: ["Python", "Algorithms"], jobs: ["AI Engineer", "Software Dev"] };
  const c1Details = getCareerPathwayDetails(c1);

  const c2 = r.topCareers[1] || { title: "Data Analytics & Quant Specialist", cluster: "commerce", match: 88, reason: "Strong analytical curiosity and patterns.", subjects: ["Economics", "Maths", "Accounts"], learn: ["Excel", "Statistics"], jobs: ["Data Analyst", "Financial Modeler"] };
  const c2Details = getCareerPathwayDetails(c2);

  const c3 = r.topCareers[2] || { title: "Strategic UI/UX & Product Designer", cluster: "creative", match: 82, reason: "Excellent visual thinking and empathy.", subjects: ["Fine Arts", "Psychology", "Design"], learn: ["Figma", "Canva"], jobs: ["UI Designer", "Product Lead"] };
  const c3Details = getCareerPathwayDetails(c3);

  // 5-skill profile — REAL scores from user assessment data (English primary, translate via language selector)
  const skills5 = (() => {
    const mi = r.miScores || [];
    const ls = r.learningStyle || [];
    const gs = (keys: string[]) => {
      const m = mi.find((x: { key?: string; value: number }) =>
        keys.some(k => (x.key || "").toLowerCase().includes(k))
      );
      return m ? Math.min(100, m.value) : 75;
    };
    const gl = (keys: string[]) => {
      const m = ls.find((x: { key?: string; value: number }) =>
        keys.some(k => (x.key || "").toLowerCase().includes(k))
      );
      return m ? Math.min(100, m.value) : 72;
    };
    return [
      { name: "Creative & Design Thinking",            score: gs(["spatial", "musical", "creative"]),      desc: "Excels in visual imagination and out-of-the-box ideas" },
      { name: "Logical & Analytical Reasoning",        score: gs(["logical", "mathematical"]),              desc: "Systematic analysis, logic and data-driven decisions" },
      { name: "Observation & Spatial Acuity",          score: gs(["naturalist", "bodily", "spatial"]),      desc: "Ability to spot fine details and recognize patterns quickly" },
      { name: "Problem Solving & Decision Velocity",   score: gl(["kinesthetic", "reading", "active"]),     desc: "Finding practical solutions calmly under pressure" },
      { name: "Positive Emotional & Leadership Mindset", score: gs(["interpersonal", "intrapersonal"]),    desc: "Strength in teamwork, communication and positivity" },
    ];
  })();

  return (
    <AppShell name={user.name} role={user.role}>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 10mm 10mm 10mm;
          }
          body {
            background: #ffffff !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .booklet-container {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .pdf-page {
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            background: #ffffff !important;
            color: #0f172a !important;
            padding: 0 !important;
            margin: 0 0 20mm 0 !important;
            box-shadow: none !important;
            border: none !important;
            min-height: auto !important;
          }
          .pdf-page:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
        }

        .pdf-page {
          background: #ffffff;
          color: #0f172a;
          padding: 32px 36px;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.08);
          margin-bottom: 32px;
          min-height: 297mm;
          position: relative;
          box-sizing: border-box;
        }
      `}</style>

      {/* Top Controller Bar */}
      <div className="no-print mb-8 glass rounded-3xl p-5 border border-indigo-200 dark:border-indigo-900/50 shadow-xl max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20">
              ★ Brainorax Official 15-Page Career Bible
            </span>
            {showSample && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                Sample Demo Mode
              </span>
            )}
          </div>
          <h1 className="text-xl md:text-2xl font-black font-heading text-slate-900 dark:text-white mt-1">
            Complete Career Guide &amp; Decision Playbook (Class {user.classGrade})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            15 High-Impact Pages · Tailored for {user.name} · Print Ready (A4 Format)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {showSample && (
            <button
              onClick={() => setShowSample(false)}
              className="glass px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-xl hover:border-indigo-400 cursor-pointer transition-all border border-indigo-200 dark:border-indigo-900"
            >
              ← Wapas Steps Par Jayein
            </button>
          )}
          <ThemeToggle />
          <button
            onClick={() => handlePrintOrPdf()}
            disabled={downloading}
            className="btn-primary px-5 sm:px-6 py-2.5 text-xs md:text-sm font-black shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-wait"
          >
            {downloading ? (
              <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating PDF…</>
            ) : (
              <><span>📥</span> Download 15-Page PDF</>
            )}
          </button>
        </div>
      </div>

      {/* Main 15-Page Booklet Root */}
      <div className="booklet-container max-w-4xl mx-auto space-y-8">

        {/* ========================================================================= */}
        {/* PAGE 1: HERO COVER & IDENTITY CARD                                       */}
        {/* ========================================================================= */}
        <div id="page-1" className="pdf-page flex flex-col justify-between">
          <div className="space-y-6">
            {/* Top Corporate Strip */}
            <div className="flex items-center justify-between border-b-2 border-indigo-600 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-700 to-cyan-500 flex items-center justify-center font-black text-white text-2xl shadow-md">
                  B
                </div>
                <div>
                  <h2 className="text-xl font-black font-heading text-slate-900 tracking-wider">
                    BRAINORAX AI
                  </h2>
                  <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest font-mono">
                    A product by Zodark Digital · Career Intelligence System
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] font-mono text-slate-500">
                <p className="font-bold text-slate-900">DOC: BAX-2026-GUIDE</p>
                <p>Issue Date: {dateStr}</p>
              </div>
            </div>

            {/* Giant Hero Banner */}
            <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white p-8 text-center space-y-4 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
              <span className="px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-cyan-400 text-slate-950 shadow-sm inline-block">
                OFFICIAL CAREER PLANNING BIBLE
              </span>

              <h1 className="text-3xl md:text-4xl font-black font-heading text-white leading-tight">
                PERSONALIZED 2-YEAR ROADMAP &amp; STREAM DECISION PLAYBOOK
              </h1>

              <p className="text-sm text-indigo-200 max-w-xl mx-auto leading-relaxed">
                A scientific, unbiased action guide designed for high school students and parents to navigate Stream Selection, Entrance Cutoffs, High-Paying Careers &amp; Plan B Safety Nets.
              </p>

              {/* Mindset Tag Badge */}
              <div className="pt-2">
                <div className="inline-block rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Aapka Natural Mindset Archetype</p>
                  <p className="text-2xl font-black text-cyan-300 font-heading">🌟 CREATIVE STRATEGIC LEADER</p>
                </div>
              </div>
            </div>

            {/* Student Identity Card */}
            <div className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/50 p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="font-mono text-[10px] text-slate-500 uppercase block">Candidate Name:</span>
                <span className="font-black text-base text-slate-900">{user.name}</span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-slate-500 uppercase block">Academic Stage:</span>
                <span className="font-bold text-sm text-indigo-700">Class {user.classGrade} Stream Lab</span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-slate-500 uppercase block">Mobile Registration:</span>
                <span className="font-bold text-sm text-slate-900">+91 {user.phone}</span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-slate-500 uppercase block">Student Referral Code:</span>
                <span className="font-black text-sm text-indigo-900 bg-white px-2 py-0.5 rounded border border-indigo-300">{refCode}</span>
              </div>
            </div>

            {/* Assessment Highlights */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 font-heading">
                100-Question Assessment Snapshot
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-4 rounded-xl border border-slate-200">
                {r.summary || "Student displays strong natural curiosity, balanced analytical thinking, and high creative decision velocity. Well-aligned with modern multi-disciplinary careers combining technology, design, and strategic management."}
              </p>
            </div>
          </div>

          {/* Page Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · A Product by Zodark Digital (www.zodark.in)</span>
            <span className="font-bold text-slate-900">Page 1 of 15 · Cover Page</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 2: 5-SKILL PSYCHOMETRIC RADAR & SCORE CARD                           */}
        {/* ========================================================================= */}
        <div id="page-2" className="pdf-page flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b-2 border-slate-900 pb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                  SECTION A · PERSONAL PSYCHOMETRIC PROFILE
                </span>
                <h2 className="text-2xl font-black font-heading text-slate-900">
                  Aapka 5-Core Cognitive Skills Matrix (Mindler Benchmark)
                </h2>
              </div>
              <span className="text-xs font-mono bg-slate-900 text-white px-3 py-1 rounded-full font-bold">
                RIASEC Aligned
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              यह स्कोर कोई पारंपरिक स्कूल परीक्षा के अंक नहीं हैं, बल्कि यह दर्शाते हैं कि आपका मस्तिष्क समस्याओं को हल करते समय किस तरह की सोच का स्वाभाविक रूप से उपयोग करता है:
            </p>

            {/* 5-Skill Visual Bars */}
            <div className="space-y-4">
              {skills5.map((sk) => (
                <div key={sk.name} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{sk.name}</h4>
                      <p className="text-[11px] text-slate-600">{sk.desc}</p>
                    </div>
                    <span className="text-lg font-black text-indigo-700 font-mono">{sk.score}/100</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-400"
                      style={{ width: `${sk.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Key Psychological Takeaway */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1.5">
              <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider flex items-center gap-1.5 font-heading">
                💡 Expert Psychologist Note On Your Scores
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed font-medium">
                आपके स्कोर से स्पष्ट है कि आपका <b>Observation &amp; Creative Ideation</b> सबसे मजबूत पिलर है। आपको ऐसे करियर चुनने चाहिए जहां रटने वाले दोहराव (repetitive rote work) के बजाय लगातार नए आइडियाज, विजुअल प्रॉब्लम सॉल्विंग और प्रैक्टिकल इनोवेशन की गुंजाइश हो।
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Cognitive Science &amp; Assessment Wing</span>
            <span className="font-bold text-slate-900">Page 2 of 15 · 5-Skill Radar Matrix</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 3: TOP CAREER #1 FULL-PAGE DEEP DIVE                                 */}
        {/* ========================================================================= */}
        <div id="page-3" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                  PRIMARY CAREER MATCH #1 · 1-PAGE COMPLETE BLUEPRINT
                </span>
                <h2 className="text-2xl font-black font-heading text-slate-900">
                  #1 {c1.title}
                </h2>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-mono font-black text-xs border border-emerald-300">
                {c1.match}% Fitment Rating
              </span>
            </div>

            {/* 1-Line Plain Hindi Essence */}
            <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
              <p className="text-xs font-bold text-indigo-950">
                📌 काम क्या होता है? (In Plain Words):{" "}
                <span className="font-medium text-slate-800">{c1Details.oneLineEssence}</span>
              </p>
            </div>

            {/* Course & 5 Subjects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">Graduation Degree &amp; Duration:</span>
                <p className="font-bold text-slate-900 text-xs">{c1Details.degreeTracks}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">11वीं-12वीं में 5 मुख्य विषय:</span>
                <p className="font-bold text-indigo-700 text-xs">{c1Details.top5Subjects.join(", ")}</p>
              </div>
            </div>

            {/* Salary Package Box */}
            <div className="rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-2 border-emerald-400 p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900 font-mono">2026 Starting Package (India):</span>
                <p className="text-2xl font-black font-heading text-emerald-800">{c1Details.startingSalary}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">3-Year Growth Package:</span>
                <p className="text-base font-black text-slate-900">{c1Details.experiencedSalary}</p>
              </div>
            </div>

            {/* Job Roles & Top Companies */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Graduation Ke Baad Job Roles:</span>
                <ul className="space-y-1 text-slate-700 font-semibold">
                  {c1Details.jobRoles.map((j) => (
                    <li key={j} className="flex items-center gap-1.5">
                      <span className="text-emerald-500">✓</span> {j}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Top Hiring Companies In India:</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c1Details.topCompanies.map((comp) => (
                    <span key={comp} className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-bold text-slate-800">
                      🏢 {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 4-Year College Curriculum Roadmap */}
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2 text-xs">
              <span className="font-mono text-[10px] font-black text-indigo-900 uppercase tracking-wider block">
                🗺️ 4-Year Degree Syllabus Roadmap:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-white p-2 rounded-xl border border-indigo-100">
                  <p className="font-bold text-indigo-950">Year 1:</p>
                  <p className="text-slate-600">{c1Details.year1Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-indigo-100">
                  <p className="font-bold text-indigo-950">Year 2:</p>
                  <p className="text-slate-600">{c1Details.year2Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-indigo-100">
                  <p className="font-bold text-indigo-950">Year 3:</p>
                  <p className="text-slate-600">{c1Details.year3Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-indigo-100">
                  <p className="font-bold text-indigo-950">Year 4:</p>
                  <p className="text-slate-600">{c1Details.year4Syllabus}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Primary Career Specialization</span>
            <span className="font-bold text-slate-900">Page 3 of 15 · Career #1 Details</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 4: TOP CAREER #2 FULL-PAGE DEEP DIVE                                 */}
        {/* ========================================================================= */}
        <div id="page-4" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-extrabold text-purple-700 uppercase tracking-widest">
                  SECONDARY CAREER MATCH #2 · 1-PAGE COMPLETE BLUEPRINT
                </span>
                <h2 className="text-2xl font-black font-heading text-slate-900">
                  #2 {c2.title}
                </h2>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-purple-100 text-purple-900 font-mono font-black text-xs border border-purple-300">
                {c2.match}% Fitment Rating
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
              <p className="text-xs font-bold text-purple-950">
                📌 काम क्या होता है? (In Plain Words):{" "}
                <span className="font-medium text-slate-800">{c2Details.oneLineEssence}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">Graduation Degree &amp; Duration:</span>
                <p className="font-bold text-slate-900 text-xs">{c2Details.degreeTracks}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">11वीं-12वीं में 5 मुख्य विषय:</span>
                <p className="font-bold text-purple-700 text-xs">{c2Details.top5Subjects.join(", ")}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 border-2 border-purple-400 p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-900 font-mono">2026 Starting Package (India):</span>
                <p className="text-2xl font-black font-heading text-purple-900">{c2Details.startingSalary}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">3-Year Growth Package:</span>
                <p className="text-base font-black text-slate-900">{c2Details.experiencedSalary}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Graduation Ke Baad Job Roles:</span>
                <ul className="space-y-1 text-slate-700 font-semibold">
                  {c2Details.jobRoles.map((j) => (
                    <li key={j} className="flex items-center gap-1.5">
                      <span className="text-purple-600">✓</span> {j}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Top Hiring Companies In India:</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c2Details.topCompanies.map((comp) => (
                    <span key={comp} className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-bold text-slate-800">
                      🏢 {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2 text-xs">
              <span className="font-mono text-[10px] font-black text-purple-900 uppercase tracking-wider block">
                🗺️ 4-Year Degree Syllabus Roadmap:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-white p-2 rounded-xl border border-purple-100">
                  <p className="font-bold text-purple-950">Year 1:</p>
                  <p className="text-slate-600">{c2Details.year1Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-purple-100">
                  <p className="font-bold text-purple-950">Year 2:</p>
                  <p className="text-slate-600">{c2Details.year2Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-purple-100">
                  <p className="font-bold text-purple-950">Year 3:</p>
                  <p className="text-slate-600">{c2Details.year3Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-purple-100">
                  <p className="font-bold text-purple-950">Year 4:</p>
                  <p className="text-slate-600">{c2Details.year4Syllabus}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Secondary Career Specialization</span>
            <span className="font-bold text-slate-900">Page 4 of 15 · Career #2 Details</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 5: TOP CAREER #3 FULL-PAGE DEEP DIVE                                 */}
        {/* ========================================================================= */}
        <div id="page-5" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-extrabold text-amber-700 uppercase tracking-widest">
                  TERTIARY CAREER MATCH #3 · 1-PAGE COMPLETE BLUEPRINT
                </span>
                <h2 className="text-2xl font-black font-heading text-slate-900">
                  #3 {c3.title}
                </h2>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 font-mono font-black text-xs border border-amber-300">
                {c3.match}% Fitment Rating
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
              <p className="text-xs font-bold text-amber-950">
                📌 काम क्या होता है? (In Plain Words):{" "}
                <span className="font-medium text-slate-800">{c3Details.oneLineEssence}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">Graduation Degree &amp; Duration:</span>
                <p className="font-bold text-slate-900 text-xs">{c3Details.degreeTracks}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">11वीं-12वीं में 5 मुख्य विषय:</span>
                <p className="font-bold text-amber-800 text-xs">{c3Details.top5Subjects.join(", ")}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border-2 border-amber-400 p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 font-mono">2026 Starting Package (India):</span>
                <p className="text-2xl font-black font-heading text-amber-900">{c3Details.startingSalary}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">3-Year Growth Package:</span>
                <p className="text-base font-black text-slate-900">{c3Details.experiencedSalary}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Graduation Ke Baad Job Roles:</span>
                <ul className="space-y-1 text-slate-700 font-semibold">
                  {c3Details.jobRoles.map((j) => (
                    <li key={j} className="flex items-center gap-1.5">
                      <span className="text-amber-600">✓</span> {j}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Top Hiring Companies In India:</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c3Details.topCompanies.map((comp) => (
                    <span key={comp} className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-bold text-slate-800">
                      🏢 {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2 text-xs">
              <span className="font-mono text-[10px] font-black text-amber-900 uppercase tracking-wider block">
                🗺️ 4-Year Degree Syllabus Roadmap:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-white p-2 rounded-xl border border-amber-100">
                  <p className="font-bold text-amber-950">Year 1:</p>
                  <p className="text-slate-600">{c3Details.year1Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-amber-100">
                  <p className="font-bold text-amber-950">Year 2:</p>
                  <p className="text-slate-600">{c3Details.year2Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-amber-100">
                  <p className="font-bold text-amber-950">Year 3:</p>
                  <p className="text-slate-600">{c3Details.year3Syllabus}</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-amber-100">
                  <p className="font-bold text-amber-950">Year 4:</p>
                  <p className="text-slate-600">{c3Details.year4Syllabus}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Tertiary Career Specialization</span>
            <span className="font-bold text-slate-900">Page 5 of 15 · Career #3 Details</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 6: IMMEDIATE 6-MONTH ACTION ROADMAP                                   */}
        {/* ========================================================================= */}
        <div id="page-6" className="pdf-page flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                SECTION B · ACTIONABLE EXECUTION ROADMAP
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                Agle 6 Mahine Kya Karein? (Actionable Steps)
              </h2>
              <p className="text-xs text-slate-500">Mindler ya kisi aur report me yeh nahi milta — direct practical targets for {user.name}.</p>
            </div>

            {/* 3 Phases of 60 Days Each */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-600 text-white font-mono">
                    MONTH 1 &amp; 2 (PHASE 1): FOUNDATION &amp; FREE TOOLS
                  </span>
                  <span className="text-xs font-bold text-indigo-700">Daily 30 Mins</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">टूल्स और बेसिक्स पर पकड़ बनाएं:</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {c1Details.actionRoadmap.month1_2}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-600 text-white font-mono">
                    MONTH 3 &amp; 4 (PHASE 2): CURATED YOUTUBE MENTORSHIP
                  </span>
                  <span className="text-xs font-bold text-purple-700">Weekend 2 Hours</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">सर्वश्रेष्ठ यूट्यूब चैनल्स से सीखें:</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {c1Details.actionRoadmap.month3_4}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-600 text-white font-mono">
                    MONTH 5 &amp; 6 (PHASE 3): REAL PORTFOLIO &amp; MOCK EXAMS
                  </span>
                  <span className="text-xs font-bold text-emerald-700">Project Milestone</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">पहला मिनी-प्रोजेक्ट व परीक्षा तैयारी:</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {c1Details.actionRoadmap.month5_6}
                </p>
              </div>
            </div>

            {/* Weekly Habit Tracker Grid */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-cyan-300 font-heading">
                ⚡ 4 Golden Micro-Habits For Every School Student:
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-cyan-400 font-bold block mb-0.5">1. Daily 15-Min Reading:</span>
                  <p className="text-slate-300 text-[11px]">The Hindu or Mint articles to sharpen verbal reasoning.</p>
                </div>
                <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-cyan-400 font-bold block mb-0.5">2. Math / Aptitude Puzzles:</span>
                  <p className="text-slate-300 text-[11px]">Solve 5 logic puzzles weekly on Chess/Sudoku/Brilliant.</p>
                </div>
                <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-cyan-400 font-bold block mb-0.5">3. Zero-Backlog Rule:</span>
                  <p className="text-slate-300 text-[11px]">Clear school homework on Friday; weekend only revision.</p>
                </div>
                <div className="bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-cyan-400 font-bold block mb-0.5">4. One Domain Video:</span>
                  <p className="text-slate-300 text-[11px]">Watch 1 podcast per week on your target career field.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Practical Action Architecture</span>
            <span className="font-bold text-slate-900">Page 6 of 15 · 6-Month Roadmap</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 7: PARENT ADVISORY LETTER (PURE HINDI)                               */}
        {/* ========================================================================= */}
        <div id="page-7" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-indigo-700 pb-3 text-center space-y-1">
              <span className="px-3.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-black text-xs uppercase font-heading">
                अभिभावक परामर्श विशेषांक (Parent Advisory)
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                आदरणीय माता-पिता जी, आपके बच्चे के नाम यह खुला पत्र
              </h2>
              <p className="text-xs text-slate-600">विद्यार्थी: {user.name} · कक्षा: {user.classGrade}</p>
            </div>

            <div className="space-y-4 text-xs md:text-sm text-slate-800 leading-relaxed">
              <p>
                <b>नमस्ते,</b><br />
                हर माता-पिता का एक ही सपना होता है — उनका बच्चा जीवन में सफल हो, सुरक्षित रहे और आत्मनिर्भर बने। लेकिन अक्सर 10वीं और 12वीं की दहलीज पर आकर कई परिवार केवल सामाजिक दबाव (Peer Pressure) या पड़ोसियों को देखकर ऐसे फैसले ले लेते हैं जो बच्चे के स्वाभाविक हुनर के विपरीत होते हैं।
              </p>

              {/* Box 1: Bacche Ki Khubi */}
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
                <h4 className="font-black text-indigo-950 text-sm">🌟 आपके बच्चे में क्या खास प्रतिभा है?</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  इस 100-प्रश्नों के वैज्ञानिक टेस्ट से साफ निकला है कि <b>{user.name}</b> में <b>{skills5[0].name}</b> और <b>{skills5[1].name}</b> बहुत स्वाभाविक है। यह बच्चा किसी बात को सिर्फ रटने के बजाय उसके पीछे का कारण समझना पसंद करता है। अगर इसे सही मार्गदर्शन मिले, तो यह अपने चुने हुए क्षेत्र में टॉप 5% में पहुंच सकता है।
                </p>
              </div>

              {/* Box 2: 3 Savdhaniyan */}
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <h4 className="font-black text-rose-950 text-sm">⚠️ 3 गलतियाँ जिनसे हर माता-पिता को बचना चाहिए:</h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  <li className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0">1.</span>
                    <span><b>तुलना करने से बचें:</b> &quot;शर्मा जी के बेटे ने साइंस ली है तो तुम्हें भी लेनी होगी&quot; — हर बच्चे का दिमाग अलग वायरिंग से बना होता है।</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0">2.</span>
                    <span><b>सिर्फ एक परीक्षा पर सारा भविष्य न टिकाएं:</b> सिर्फ IIT या MBBS ही दुनिया का अंत नहीं है। आज कॉर्पोरेट लॉ, AI डेटा साइंस और डिजाइन में करोड़ों के पैकेज हैं।</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0">3.</span>
                    <span><b>शुरुआती 6 महीने धैर्य रखें:</b> 11वीं में सिलेबस 3 गुना बढ़ जाता है, पहले कुछ टेस्ट में नंबर कम आ सकते हैं। बच्चे का हौसला न तोड़ें।</span>
                  </li>
                </ul>
              </div>

              {/* Box 3: Hamari Sifarish */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <h4 className="font-black text-emerald-950 text-sm">🎯 हमारी निष्पक्ष सिफारिश:</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  बच्चे के लिए प्राथमिक रूप से <b>{c1.title}</b> या <b>{c2.title}</b> की दिशा सबसे बेहतरीन है। इसके साथ 11वीं में सुझाए गए 5 विषयों को ही प्राथमिकता दें और बच्चे को सप्ताह में 30 मिनट प्रैक्टिकल सीखने का अवसर दें।
                </p>
              </div>
            </div>

            {/* Parent Sign Box */}
            <div className="p-4 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">माता-पिता के हस्ताक्षर व सहमति:</p>
                <p className="text-[10px] text-slate-500">बच्चे की रुचि के अनुसार करियर निर्णय लेने का संकल्प</p>
              </div>
              <div className="w-36 h-8 border-b-2 border-slate-400"></div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Parent Guidance &amp; Family Counselling Cell</span>
            <span className="font-bold text-slate-900">Page 7 of 15 · Parent Letter</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 8: STREAM SELECTION DECISION MATRIX                                  */}
        {/* ========================================================================= */}
        <div id="page-8" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                SECTION C · STRATEGIC DECISION PLAYBOOK
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                The Ultimate Stream Selection Decision Matrix (10th to 11th)
              </h2>
              <p className="text-xs text-slate-600">PCM vs PCB vs PCMB vs Commerce vs Humanities: यथार्थवादी तुलना</p>
            </div>

            <div className="space-y-3 text-xs">
              {/* Stream Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="p-3 font-heading uppercase">Stream</th>
                      <th className="p-3 font-heading uppercase">किसके लिए उपयुक्त?</th>
                      <th className="p-3 font-heading uppercase">मुख्य करियर रास्ते</th>
                      <th className="p-3 font-heading uppercase">कठिनाई स्तर</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-indigo-900">Science PCM</td>
                      <td className="p-3 text-slate-700">मजबूत गणितीय तर्क, टेक्नोलॉजी, कोडिंग व रिसर्च में रुचि</td>
                      <td className="p-3 text-slate-700">Engineering, Architecture, NDA, Data Science, Pilot</td>
                      <td className="p-3 font-bold text-rose-600">कठिन (उच्च संकल्प)</td>
                    </tr>
                    <tr className="bg-slate-50">
                      <td className="p-3 font-bold text-cyan-900">Science PCB</td>
                      <td className="p-3 text-slate-700">जीव विज्ञान, चिकित्सा, पशु चिकित्सा व डायग्नोस्टिक्स में रुचि</td>
                      <td className="p-3 text-slate-700">MBBS, BDS, BAMS, Biotech, Genetics, Forensic</td>
                      <td className="p-3 font-bold text-rose-600">कठिन (गहन अध्ययन)</td>
                    </tr>
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-purple-900">Commerce With Math</td>
                      <td className="p-3 text-slate-700">फाइनेंस, स्टॉक मार्केट, इकोनॉमिक्स व कॉर्पोरेट बिजनेस में रुचि</td>
                      <td className="p-3 text-slate-700">CA, CFA, Investment Banking, IIM IPMAT, B.Com Hons</td>
                      <td className="p-3 font-bold text-amber-600">मध्यम-कठिन</td>
                    </tr>
                    <tr className="bg-slate-50">
                      <td className="p-3 font-bold text-slate-800">Commerce Without Math</td>
                      <td className="p-3 text-slate-700">थ्योरी बिजनेस, एकाउंट्स व जनरल मैनेजमेंट (गणित से परहेज)</td>
                      <td className="p-3 text-slate-700">BBA, Corporate Secretary (CS), Law, Marketing</td>
                      <td className="p-3 font-bold text-emerald-600">मध्यम</td>
                    </tr>
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-amber-900">Humanities / Arts</td>
                      <td className="p-3 text-slate-700">भाषा, कानून, राजनीति, समाजशास्त्र, क्रिएटिव डिजाइन में रुचि</td>
                      <td className="p-3 text-slate-700">Corporate Law (CLAT), UI/UX Design, UPSC, Journalism</td>
                      <td className="p-3 font-bold text-emerald-600">मध्यम (विश्लेषणात्मक)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 5 Blunders */}
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <h4 className="font-black text-rose-950 uppercase tracking-wider text-xs font-heading">
                  🛑 5 सबसे बड़ी गलतियाँ जो 90% छात्र 10वीं के बाद करते हैं:
                </h4>
                <ul className="space-y-1 text-slate-700 text-[11px] list-disc list-inside">
                  <li><b>दस्तों के पीछे भागना:</b> बेस्ट फ्रेंड ने साइंस ली तो मैं भी ले लूं — यह 6 महीने में फेलियर का कारण बनता है।</li>
                  <li><b>बिना सोचे PCMB लेना:</b> Maths और Bio दोनों साथ लेना 95% छात्रों के लिए भारी मानसिक बर्नआउट बन जाता है।</li>
                  <li><b>आर्ट्स को कमजोर समझना:</b> आज कॉर्पोरेट लॉयर्स (NLUs) B.Tech इंजीनियरों से दुगुना पैकेज पा रहे हैं।</li>
                  <li><b>कमजोर गणित के बावजूद Maths खींचना:</b> बोर्ड का कुल प्रतिशत (Aggregate) खराब हो जाता है।</li>
                  <li><b>सब्जेक्ट कॉम्बिनेशन चेक न करना:</b> बाद में पता चलता है कि कॉलेज एडमिशन के लिए कोई खास विषय अनिवार्य था।</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Academic Stream Selection Matrix</span>
            <span className="font-bold text-slate-900">Page 8 of 15 · Stream Decision Matrix</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 9: MASTER ENTRANCE EXAMS DIRECTORY                                   */}
        {/* ========================================================================= */}
        <div id="page-9" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                NATIONAL COMPETITIVE EXAMS PLAYBOOK
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                Master Entrance Exams Directory (Beyond JEE &amp; NEET)
              </h2>
              <p className="text-xs text-slate-600">भारत की टॉप 12 राष्ट्रीय प्रवेश परीक्षाएं, टाइमलाइन व सेफ स्कोर</p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 text-xs shadow-sm">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2.5 font-heading">Exam</th>
                    <th className="p-2.5 font-heading">Target Colleges</th>
                    <th className="p-2.5 font-heading">Stream Eligible</th>
                    <th className="p-2.5 font-heading">Form Month</th>
                    <th className="p-2.5 font-heading">Safe Target Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="bg-white">
                    <td className="p-2.5 font-bold text-indigo-900">CUET-UG</td>
                    <td className="p-2.5">DU, BHU, JNU, Jamia (250+ Univs)</td>
                    <td className="p-2.5 font-semibold">Any Stream</td>
                    <td className="p-2.5 font-mono">Feb - Mar</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">750+ / 800</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2.5 font-bold text-indigo-900">IPMAT</td>
                    <td className="p-2.5">IIM Indore, Rohtak, Ranchi (5-Yr MBA)</td>
                    <td className="p-2.5 font-semibold">Any Stream</td>
                    <td className="p-2.5 font-mono">Feb - Apr</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">Cutoff clears in QA/VA</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2.5 font-bold text-indigo-900">CLAT</td>
                    <td className="p-2.5">26 National Law Universities (NLUs)</td>
                    <td className="p-2.5 font-semibold">Any Stream</td>
                    <td className="p-2.5 font-mono">Jul - Oct</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">AIR &lt; 800 (Score 85+)</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2.5 font-bold text-indigo-900">UCEED / NID</td>
                    <td className="p-2.5">IIT Bombay, NID Ahmedabad (B.Des)</td>
                    <td className="p-2.5 font-semibold">Any Stream</td>
                    <td className="p-2.5 font-mono">Oct - Nov</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">Rank &lt; 500</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2.5 font-bold text-indigo-900">NDA / NA</td>
                    <td className="p-2.5">National Defence Academy (Army/Navy/Air)</td>
                    <td className="p-2.5 font-semibold">PCM (Navy/Air) / Any (Army)</td>
                    <td className="p-2.5 font-mono">Dec &amp; May</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">360+ / 900 + SSB</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2.5 font-bold text-indigo-900">CA Foundation</td>
                    <td className="p-2.5">ICAI Chartered Accountancy</td>
                    <td className="p-2.5 font-semibold">Any (Comm/Sci)</td>
                    <td className="p-2.5 font-mono">Twice a Year</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">200+ / 400 (50% agg)</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2.5 font-bold text-indigo-900">JEE Main</td>
                    <td className="p-2.5">NITs, IIITs, DTU, Top Govt Engg</td>
                    <td className="p-2.5 font-semibold">Science PCM</td>
                    <td className="p-2.5 font-mono">Nov - Dec</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">98.5+ Percentile</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2.5 font-bold text-indigo-900">NEET-UG</td>
                    <td className="p-2.5">AIIMS, Govt Medical Colleges (MBBS)</td>
                    <td className="p-2.5 font-semibold">Science PCB</td>
                    <td className="p-2.5 font-mono">Feb - Mar</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">640+ / 720 (Govt)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Strategic Exam Tip */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
              <h4 className="text-xs font-black text-indigo-950 uppercase font-heading">
                💡 Golden Advice for Class 11 &amp; 12:
              </h4>
              <p className="text-xs text-indigo-900 leading-relaxed font-medium">
                हमेशा अपने प्राथमिक लक्ष्य (Primary Goal) के साथ कम से कम 2 अन्य राष्ट्रीय परीक्षाओं (जैसे JEE के साथ CUET और IPMAT) का फॉर्म जरूर भरें। इससे छात्र पर अनुचित मानसिक दबाव नहीं बनता और करियर सुरक्षित रहता है।
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · National Entrance Exams Playbook</span>
            <span className="font-bold text-slate-900">Page 9 of 15 · Entrance Directory</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 10: THE PLAN B & PLAN C SAFETY NET                                   */}
        {/* ========================================================================= */}
        <div id="page-10" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-emerald-700 uppercase tracking-widest">
                MENTAL WELLNESS &amp; RESILIENCE ARCHITECTURE
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                The &quot;Plan B &amp; Plan C&quot; Safety Net (डिप्रेशन से 100% बचाव)
              </h2>
              <p className="text-xs text-slate-600">अगर JEE या NEET में कटऑफ न निकले, तो जीवन खत्म नहीं होता — उच्च वेतन वाले वैकल्पिक रास्ते</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1">
              <h4 className="text-xs font-black text-amber-950 uppercase font-heading">
                कड़वा यथार्थ: 98% छात्र JEE और NEET में रह जाते हैं
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed">
                हर साल 25 लाख छात्र NEET और 14 लाख छात्र JEE देते हैं, लेकिन सरकारी सीटें केवल 2% होती हैं। एक समझदार परिवार वह है जिसके पास पहले दिन से ही मजबूत बैकअप प्लान (Plan B &amp; C) तैयार हो।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Science PCB Backup */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-600 text-white font-mono">
                  MEDICAL / PCB BACKUPS
                </span>
                <h4 className="font-bold text-slate-900">अगर MBBS न मिले तो:</h4>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  <li>• <b>B.Sc Clinical Psychology:</b> भारत में मेंटल हेल्थ प्रोफेशनल्स की भारी कमी है (₹8L–₹16L).</li>
                  <li>• <b>Biotechnology &amp; Genetics:</b> फार्मा और वैक्सीन रिसर्च (₹6L–₹14L).</li>
                  <li>• <b>BAMS / BHMS (Ayush):</b> वेलनेस व सरकारी मेडिकल अफसर (₹7L–₹15L).</li>
                  <li>• <b>Forensic Science &amp; Cyber Forensics:</b> जांच एजेंसियों में डायरेक्ट मांग.</li>
                </ul>
              </div>

              {/* Science PCM Backup */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-600 text-white font-mono">
                  ENGINEERING / PCM BACKUPS
                </span>
                <h4 className="font-bold text-slate-900">अगर IIT/NIT न मिले तो:</h4>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  <li>• <b>BCA + MCA Integrated:</b> टॉप IT कंपनियों में B.Tech के बराबर पैकेज (₹7L–₹18L).</li>
                  <li>• <b>B.Sc Data Science:</b> IIT मद्रास ऑनलाइन डिग्री + लोकल कॉलेज (हाई ROI).</li>
                  <li>• <b>Merchant Navy (DNS/B.Sc Nautical):</b> 22 साल की उम्र में टैक्स-फ्री डॉलर सैलरी (₹12L+).</li>
                  <li>• <b>Top State Govt Colleges:</b> CET के जरिए कम फीस में बेहतरीन प्लेसमेंट.</li>
                </ul>
              </div>

              {/* Commerce & Arts Backup */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-600 text-white font-mono">
                  COMMERCE &amp; ARTS BACKUPS
                </span>
                <h4 className="font-bold text-slate-900">अगर SRCC या NLU न मिले तो:</h4>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  <li>• <b>BBA Finance + CFA Level 1:</b> 21 साल की उम्र में ग्लोबल इन्वेस्टमेंट बैंक.</li>
                  <li>• <b>Corporate Law via Private NLUs:</b> सिम्बायोसिस, जिंदल या NMIMS.</li>
                  <li>• <b>Product &amp; UI/UX Design:</b> जीरो कोडिंग, केवल यूजर मनोविज्ञान पर ₹8L–₹16L.</li>
                  <li>• <b>Applied Economics &amp; Analytics:</b> फिनटेक कंपनियों में भारी मांग.</li>
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 font-medium">
              ✅ <b>निष्कर्ष:</b> किसी भी परीक्षा में असफल होना छात्र की विफलता नहीं है। सही बैकअप प्लान के साथ छात्र बिना ड्रॉप लिए अपने समय और आत्मविश्वास दोनों की रक्षा कर सकता है।
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Student Mental Safety Net</span>
            <span className="font-bold text-slate-900">Page 10 of 15 · Plan B &amp; C Playbook</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 11: SCHOOL VS DUMMY SCHOOL VS COACHING REALITY                       */}
        {/* ========================================================================= */}
        <div id="page-11" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                ACADEMIC LOGISTICS &amp; TIME ARCHITECTURE
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                School vs Dummy School vs Coaching Reality &amp; Backlog Guide
              </h2>
              <p className="text-xs text-slate-600">डमी स्कूल का सच, 11वीं का बैकलॉग रोकने का 5-पॉइंट फॉर्मूला, और 4-घंटे का डेली टाइम-टेबल</p>
            </div>

            {/* Dummy School Reality */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <span className="font-black text-rose-950 text-xs uppercase font-heading">
                  ⚠️ डमी स्कूल (Dummy School) के खतरे:
                </span>
                <p className="text-slate-700 text-[11px] leading-relaxed">
                  अधिकतर छात्र सोचते हैं कि स्कूल छोड़कर दिनभर कोचिंग में पढ़ने से रैंक आ जाएगी। वास्तविकता यह है कि 80% छात्र अकेले कमरे में दिनभर बैठकर <b>सोशल मीडिया डिप्रेशन, अनुशासनहीनता (indiscipline) और आइसोलेशन</b> का शिकार हो जाते हैं। केवल अत्यधिक आत्म-नियंत्रित (self-disciplined) छात्रों को ही डमी चुनना चाहिए।
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <span className="font-black text-emerald-950 text-xs uppercase font-heading">
                  ✅ रेगुलर स्कूल + हाइब्रिड मॉडल का फायदा:
                </span>
                <p className="text-slate-700 text-[11px] leading-relaxed">
                  रेगुलर स्कूल में साथियों के साथ सामाजिक संवाद (social sanity), स्कूल के फिक्स घंटे और शाम को 3-4 घंटे की एकाग्र पढ़ाई ज्यादा टिकाऊ (sustainable) होती है। बोर्ड परीक्षा में 75% उपस्थिति का कोई डर नहीं रहता।
                </p>
              </div>
            </div>

            {/* 11th Backlog Prevention Formula */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2 text-xs">
              <h4 className="font-black text-indigo-950 uppercase text-xs font-heading">
                📌 11वीं का बैकलॉग (Backlog) रोकने का 5-पॉइंट अचूक फॉर्मूला:
              </h4>
              <ul className="space-y-1 text-slate-800 text-[11px]">
                <li><b>1. वीकेंड क्लियरेंस:</b> हफ्ते में जो भी टॉपिक समझ न आए, शनिवार को बिना नया पढ़े पहले उसे पूरा करें।</li>
                <li><b>2. 3-सोर्स लिमिट:</b> 10 तरह की किताबें न खरीदें — सिर्फ NCERT + 1 रेफरेंस बुक + कोचिंग मॉड्यूल पर टिके रहें।</li>
                <li><b>3. 20-Minute Daily Revision:</b> अगले दिन की क्लास से पहले पिछली क्लास के 3 पेज नोट्स सिर्फ 20 मिनट पढ़ें।</li>
                <li><b>4. शॉर्ट नोट्स (Short Notes):</b> हर चैप्टर खत्म होते ही 2 पन्नों में फॉर्मूला और मुख्य थ्योरम लिख लें।</li>
                <li><b>5. संडे नो-न्यू स्टडी:</b> रविवार केवल मॉक टेस्ट और रिवीज़न के लिए आरक्षित रखें।</li>
              </ul>
            </div>

            {/* Practical Daily Timetable */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 text-xs">
              <span className="text-cyan-400 font-bold uppercase text-[10px] tracking-wider font-mono">
                📅 4-HOUR BALANCED DAILY STUDY ROUTINE (AFTER SCHOOL):
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="p-2 bg-slate-800 rounded-xl border border-slate-700">
                  <p className="font-bold text-amber-300">Slot 1 (5:30 - 7:00 PM)</p>
                  <p className="text-slate-300 text-[10px]">कठिन विषय (Maths/Physics/Accounts) न्यूमेरिकल प्रैक्टिस</p>
                </div>
                <div className="p-2 bg-slate-800 rounded-xl border border-slate-700">
                  <p className="font-bold text-amber-300">Slot 2 (7:30 - 9:00 PM)</p>
                  <p className="text-slate-300 text-[10px]">थ्योरी व कॉन्सेप्ट (Bio/Chem/Eco/Pol Sci) नोट्स मेकिंग</p>
                </div>
                <div className="p-2 bg-slate-800 rounded-xl border border-slate-700">
                  <p className="font-bold text-amber-300">Slot 3 (9:30 - 10:30 PM)</p>
                  <p className="text-slate-300 text-[10px]">स्कूल होमवर्क + पिछले दिन का 20 मिनट रिवीज़न</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Academic Routine &amp; Time Mastery</span>
            <span className="font-bold text-slate-900">Page 11 of 15 · School vs Coaching Reality</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 12: 2026-2030 FUTURE SKILLS & SALARY REALITY CHECK                   */}
        {/* ========================================================================= */}
        <div id="page-12" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-cyan-700 uppercase tracking-widest">
                MARKET INTELLIGENCE &amp; FUTURE SALARIES
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                2026–2030 Future Skills &amp; Salary Reality Check
              </h2>
              <p className="text-xs text-slate-600">औसत पैकेज बनाम 1 करोड़ के झांसे का कड़वा सच + 4 अनिवार्य कॉलेज स्किल्स</p>
            </div>

            {/* Average vs Highest CTC Reality */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1.5 text-xs">
              <h4 className="font-black text-indigo-950 uppercase text-xs font-heading">
                📊 कॉलेज पैम्फलेट्स का गणित: Average vs Highest Package का सच
              </h4>
              <p className="text-slate-700 leading-relaxed text-[11px]">
                प्राइवेट कॉलेज विज्ञापनों में &quot;₹1.2 Crore International Package&quot; दिखाते हैं जो 5,000 छात्रों में से सिर्फ 1 को मिलता है (और उसमें भी टैक्स कटने के बाद हाथ में आधा ही आता है)। असली पैमाना कॉलेज का <b>औसत (Average) पैकेज</b> और <b>मीडियन (Median) प्लेसमेंट</b> होता है। भारत में टियर-1 का औसत पैकेज ₹14L–₹22L और टियर-2 का औसत ₹4.5L–₹7.5L होता है।
              </p>
            </div>

            {/* 4 Mandatory College Skills */}
            <div className="space-y-2 text-xs">
              <h4 className="font-black text-slate-900 uppercase text-xs font-heading">
                🚀 4 अनिवार्य स्किल्स जो हर कॉलेज छात्र को सीखनी ही पड़ेंगी (No Matter What Stream):
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">1. AI Tools &amp; Prompt Engineering:</span>
                  <p className="text-slate-600 text-[11px]">ChatGPT, Claude और Midjourney से अपने काम की स्पीड 5 गुना तेज करना। AI से डरने वाले नहीं, AI इस्तेमाल करने वाले आगे बढ़ेंगे।</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">2. Public Speaking &amp; Business Communication:</span>
                  <p className="text-slate-600 text-[11px]">कॉर्पोरेट ईमेल लिखना, प्रेजेंटेशन देना और अंग्रेजी में आत्मविश्वास के साथ अपनी बात रखना। यह अकेली स्किल 50% सैलरी हाइक दिलाती है।</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">3. Spreadsheets &amp; Data Analysis (Excel / SQL):</span>
                  <p className="text-slate-600 text-[11px]">चाहे आप डॉक्टर हों, वकील हों या मार्केटर — डेटा देखकर सही फैसला लेना 2026 की सबसे प्रीमियम मांग है।</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">4. LinkedIn &amp; Personal Branding:</span>
                  <p className="text-slate-600 text-[11px]">कॉलेज के दूसरे साल से ही अपने प्रोजेक्ट्स और काम को ऑनलाइन शेयर करना। आज 70% अच्छी नौकरियां बिना रिज्यूमे, डायरेक्ट प्रोफाइल से मिलती हैं।</p>
                </div>
              </div>
            </div>

            {/* Outdated Degrees Warning */}
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1">
              <span className="font-bold uppercase text-[10px] tracking-wider">⚠️ चेतावनी: किन पुरानी डिग्रियों की मांग घट रही है?</span>
              <p className="text-[11px] leading-relaxed text-slate-700">
                पारंपरिक जेनेरिक B.A/B.Sc जिसमें कोई प्रैक्टिकल स्किल नहीं है, या वो इंजीनियरिंग कॉलेज जिनमें कोई लैब या प्लेसमेंट रिकॉर्ड नहीं है, वहां सिर्फ डिग्री के लिए 4 साल गंवाने से बचें। डिग्री के साथ प्रैक्टिकल पोर्टफोलियो अनिवार्य है।
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Industry Analytics &amp; Future Skills Cell</span>
            <span className="font-bold text-slate-900">Page 12 of 15 · Salary Reality Check</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 13: 2-YEAR MONTH-BY-MONTH ACTION CHECKLIST (POSTER)                  */}
        {/* ========================================================================= */}
        <div id="page-13" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-amber-700 uppercase tracking-widest">
                STUDY TABLE POSTER · 2-YEAR MASTER CHECKLIST
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                2-Year Month-by-Month Action Checklist (11th &amp; 12th)
              </h2>
              <p className="text-xs text-slate-600">इस पेज को प्रिंट करके छात्र अपनी स्टडी टेबल के सामने दीवार पर चिपकाएं</p>
            </div>

            {/* 4 Quarter Pillars */}
            <div className="space-y-3 text-xs">
              {/* Pillar 1 */}
              <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-700 text-white font-mono">
                  CLASS 11 · MONTH 1 TO 6 (FOUNDATION &amp; HABIT FORMATION)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>⬜ <b>Month 1-2:</b> स्कूल के 5 मुख्य विषयों के NCERT बेसिक कॉन्सेप्ट्स को बिना बैकलॉग के पूरा करना।</li>
                  <li>⬜ <b>Month 3-4:</b> हर चैप्टर के फॉर्मूला शॉर्ट-नोट्स बनाना और हफ्ते में 15 घंटे सेल्फ-स्टडी फिक्स करना।</li>
                  <li>⬜ <b>Month 5-6:</b> पहले हाफ-ईयरली एग्जाम का एनालिसिस और कमजोर चैप्टर्स की अलग से री-स्टडी।</li>
                </ul>
              </div>

              {/* Pillar 2 */}
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-700 text-white font-mono">
                  CLASS 11 · MONTH 7 TO 12 (BACKLOG CLEARANCE &amp; COMPETITIVE SEED)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>⬜ <b>Month 7-8:</b> 11वीं के कठिन चैप्टर्स का रिवीजन + 1 कॉम्पिटिटिव बुक सॉल्व करना शुरू करना।</li>
                  <li>⬜ <b>Month 9-10:</b> 11वीं के फाइनल बोर्ड्स पर 100% फोकस ताकि 11वीं का कोई टॉपिक कमजोर न रहे।</li>
                  <li>⬜ <b>Month 11-12:</b> 11वीं खत्म होते ही 15 दिन का ब्रेक + 12वीं के पहले 2 चैप्टर्स की एडवांस रीडिंग।</li>
                </ul>
              </div>

              {/* Pillar 3 */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-700 text-white font-mono">
                  CLASS 12 · MONTH 1 TO 6 (80% SYLLABUS FINISH &amp; MOCKS)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>⬜ <b>Month 1-3:</b> 12वीं का 50% सिलेबस खत्म करना; स्कूल प्रैक्टिकल्स को समय पर सबमिट करना।</li>
                  <li>⬜ <b>Month 4-6:</b> अक्टूबर तक 12वीं का पूरा बोर्ड सिलेबस खत्म कर लेना ताकि आगे केवल रिवीजन रहे।</li>
                </ul>
              </div>

              {/* Pillar 4 */}
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-700 text-white font-mono">
                  CLASS 12 · MONTH 7 TO 12 (PRE-BOARDS, PYQs &amp; ENTRANCE SPRINTS)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>⬜ <b>Month 7-8:</b> पिछले 10 साल के प्रीवियस ईयर पेपर्स (PYQs) 3 घंटे का टाइमर लगाकर हल करना।</li>
                  <li>⬜ <b>Month 9-10:</b> बोर्ड एग्जाम्स में 85%+ स्कोर सुनिश्चित करना + एंट्रेंस एग्जाम फॉर्म्स की समय पर फाइलिंग।</li>
                  <li>⬜ <b>Month 11-12:</b> CUET / JEE / NEET / CLAT / NID के फाइनल मॉक टेस्ट्स और शांत दिमाग से एग्ज़ाम।</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · 2-Year Execution Action Plan</span>
            <span className="font-bold text-slate-900">Page 13 of 15 · Action Checklist</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 14: PARENT COLLEGE BUDGET & ROI GUIDE                                */}
        {/* ========================================================================= */}
        <div id="page-14" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                FAMILY FINANCIAL PLANNING &amp; SCHOLARSHIPS
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                Parent College Budget &amp; ROI Guide (सरकारी vs प्राइवेट)
              </h2>
              <p className="text-xs text-slate-600">4 साल की पढ़ाई, हॉस्टल खर्च, एजुकेशन लोन (विद्यालक्ष्मी) और सरकारी स्कॉलरशिप्स</p>
            </div>

            {/* Govt vs Private Cost Comparison Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 text-xs shadow-sm">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2.5 font-heading">कॉलेज का प्रकार</th>
                    <th className="p-2.5 font-heading">4-साल की कुल फीस</th>
                    <th className="p-2.5 font-heading">हॉस्टल व रहने का खर्च</th>
                    <th className="p-2.5 font-heading">औसत प्लेसमेंट (CTC)</th>
                    <th className="p-2.5 font-heading">ROI रिकवरी समय</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="bg-emerald-50/50">
                    <td className="p-2.5 font-bold text-emerald-950">टॉप सरकारी (IIT/NIT/DU/NLU)</td>
                    <td className="p-2.5 font-mono font-bold">₹2.5L – ₹8.0L</td>
                    <td className="p-2.5 font-mono">₹2.0L – ₹4.0L</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-700">₹12.0L – ₹22.0L</td>
                    <td className="p-2.5 font-bold text-emerald-800">मात्र 6 से 12 महीने</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2.5 font-bold text-indigo-950">टियर-1 प्राइवेट (BITS/Manipal/Symbiosis)</td>
                    <td className="p-2.5 font-mono font-bold">₹16.0L – ₹24.0L</td>
                    <td className="p-2.5 font-mono">₹5.0L – ₹8.0L</td>
                    <td className="p-2.5 font-mono font-bold text-indigo-700">₹10.0L – ₹16.0L</td>
                    <td className="p-2.5 text-slate-700 font-semibold">2 से 3 साल</td>
                  </tr>
                  <tr className="bg-rose-50/50">
                    <td className="p-2.5 font-bold text-rose-950">लोकल प्राइवेट कॉलेज (बिना ब्रांड)</td>
                    <td className="p-2.5 font-mono font-bold">₹6.0L – ₹12.0L</td>
                    <td className="p-2.5 font-mono">₹3.0L – ₹5.0L</td>
                    <td className="p-2.5 font-mono font-bold text-rose-700">₹3.0L – ₹4.5L</td>
                    <td className="p-2.5 font-bold text-rose-800">4 से 6 साल (खराब ROI)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Education Loan Portal Guide */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-indigo-950 uppercase font-heading text-xs">
                  🏦 Vidya Lakshmi Portal (Govt of India Education Loan):
                </span>
                <span className="font-bold text-indigo-700 text-[11px]">www.vidyalakshmi.co.in</span>
              </div>
              <p className="text-slate-700 leading-relaxed text-[11px]">
                भारत सरकार के नियम अनुसार <b>₹7.5 लाख तक के शिक्षा ऋण पर किसी भी तरह की गारंटी (Collateral Security) की आवश्यकता नहीं होती</b>। यदि परिवार की वार्षिक आय ₹4.5 लाख से कम है, तो &quot;CSIS स्कीम&quot; के तहत पढ़ाई की अवधि के दौरान ब्याज पर 100% सब्सिडी (Subsidy) मिलती है।
              </p>
            </div>

            {/* Scholarships Grid */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <span className="font-black text-slate-900 uppercase text-xs font-heading">
                🎓 3 प्रमुख सरकारी व राष्ट्रीय स्कॉलरशिप्स:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <p className="font-bold text-indigo-900">National Scholarship Portal (NSP):</p>
                  <p className="text-slate-600">scholarships.gov.in — मेरिट व वर्ग अनुसार कॉलेज ट्यूशन फीस में ₹20,000 से ₹50,000 प्रति वर्ष।</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <p className="font-bold text-indigo-900">PM-USP Higher Education Scheme:</p>
                  <p className="text-slate-600">12वीं बोर्ड में टॉप 20th परसेंटाइल आने वाले मेधावी छात्रों को कॉलेज के लिए सालाना ₹12,000–₹20,000।</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <p className="font-bold text-indigo-900">State Govt Fee Waivers:</p>
                  <p className="text-slate-600">महाराष्ट्र, यूपी, दिल्ली, बंगाल आदि राज्यों में सरकारी कॉलेज में कम आय वाले छात्रों की 50-100% फीस छूट।</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · Family Financial Planning Wing</span>
            <span className="font-bold text-slate-900">Page 14 of 15 · College Budget &amp; Loan Guide</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 15: REFERRAL CLUB, STATUTORY SEAL & CONTACT                          */}
        {/* ========================================================================= */}
        <div id="page-15" className="pdf-page flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b-2 border-slate-900 pb-3 text-center space-y-1">
              <span className="px-3.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-xs uppercase font-heading">
                🎁 Brainorax Student Club &amp; Verification
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                Apne Doston Ko Share Karein &amp; Payout Kamaein
              </h2>
              <p className="text-xs text-slate-600">Refer &amp; Earn ₹9 Per Referred Account · UPI payout at 10 verified referrals</p>
            </div>

            {/* Big Referral Banner */}
            <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-950 to-slate-950 text-white p-6 text-center space-y-3 shadow-xl">
              <p className="text-xs font-bold text-amber-300 uppercase tracking-widest font-mono">Aapka Unique Referral Code</p>
              <div className="inline-block bg-white text-slate-950 font-black text-3xl font-mono px-8 py-3 rounded-2xl shadow-lg border-2 border-amber-400">
                {refCode}
              </div>
              <p className="text-xs text-indigo-200 max-w-md mx-auto">
                नया यूज़र आपके कोड से रजिस्टर करे, या मौजूदा यूज़र paid Guidebook/Combo खरीदते समय कोड लगाए, तो हर referred account पर एक बार <b>₹9</b> reward मिलेगा।
              </p>
              <div className="pt-2 flex items-center justify-center gap-4 text-xs font-bold text-cyan-300">
                <span>3 Friends = ₹27</span>
                <span>•</span>
                <span>10 unique referrals पर UPI payout request unlock</span>
                <span>•</span>
                <span>Unlimited Referrals</span>
              </div>
            </div>

            {/* Official Digital Seal & QR Code Simulation */}
            <div className="p-6 rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-left text-xs">
                <span className="font-mono text-[10px] font-black uppercase text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">
                  ASSESSMENT SUMMARY
                </span>
                <h4 className="text-sm font-black text-slate-900">Personalized guidance summary</h4>
                <p className="text-[11px] text-slate-500">
                  Prepared for: <b>{user.name}</b> (Class {user.classGrade}) · Based on responses submitted on Brainorax
                </p>
              </div>

              {/* Verified Badge Graphic */}
              <div className="w-24 h-24 rounded-2xl bg-white border-2 border-indigo-500 flex flex-col items-center justify-center text-center p-2 shadow-md shrink-0">
                <span className="text-2xl">🛡️</span>
                <span className="text-[9px] font-black text-indigo-900 uppercase font-mono mt-1">BRAINORAX</span>
                <span className="text-[8px] font-bold text-slate-500">GUIDANCE</span>
              </div>
            </div>

            {/* Statutory Disclaimer & Support */}
            <div className="space-y-2 text-[11px] text-slate-500 text-center leading-relaxed">
              <p>
                <b>Guidance note:</b> This booklet contains exploratory career suggestions based on assessment responses. It is not a psychological diagnosis or final verdict. Check current salary and admission information with official sources, as figures and cutoffs can change.
              </p>
              <p>
                Corporate Division: <b>Brainorax — A product by Zodark Digital</b> (<a href="https://www.zodark.in" target="_blank" rel="noopener noreferrer" className="underline font-bold text-indigo-600">www.zodark.in</a>).<br />
                Support &amp; Student Inquiries: <span className="font-bold text-slate-700">support@brainorax.com</span>
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI · End of Official Publication · © 2026</span>
            <span className="font-bold text-slate-900">Page 15 of 15 · Certification</span>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
