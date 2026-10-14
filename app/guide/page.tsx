"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { LanguageSelector } from "@/components/language-selector";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import { getUserReferralCode } from "@/lib/referral";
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
      oneLineEssence: "à¤®à¤¾à¤¨à¤µ à¤¸à¥à¤µà¤¾à¤¸à¥à¤¥à¥à¤¯, à¤°à¥‹à¤—à¥‹à¤‚ à¤•à¥‡ à¤¨à¤¿à¤¦à¤¾à¤¨, à¤†à¤§à¥à¤¨à¤¿à¤• à¤šà¤¿à¤•à¤¿à¤¤à¥à¤¸à¤¾ à¤µà¤¿à¤œà¥à¤žà¤¾à¤¨ à¤à¤µà¤‚ à¤œà¥€à¤µà¤¨ à¤°à¤•à¥à¤·à¤• à¤¤à¤•à¤¨à¥€à¤•à¥‹à¤‚ à¤ªà¤° à¤¶à¥‹à¤§ à¤µ à¤‰à¤ªà¤šà¤¾à¤° à¤•à¤°à¤¨à¤¾à¥¤",
      degreeTracks: "MBBS (5.5 Yrs) | BAMS/BHMS (5.5 Yrs) | B.Sc Biotechnology / Clinical Psychology (3-4 Yrs)",
      top5Subjects: ["Biology", "Chemistry", "Physics", "English Core", "Psychology / Biotechnology"],
      entranceExams: "NEET-UG (Target 650+ for Govt MBBS, 520+ for BAMS) | CUET-UG (Top Central Universities)",
      jobRoles: ["General Physician", "Clinical Researcher", "Biotechnologist", "Healthcare Administrator", "Diagnostic Specialist"],
      startingSalary: "â‚¹6.0L â€“ â‚¹14.0L LPA",
      experiencedSalary: "â‚¹18.0L â€“ â‚¹35.0L LPA",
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
      oneLineEssence: "à¤µà¤¿à¤¤à¥à¤¤à¥€à¤¯ à¤¬à¤¾à¤œà¤¾à¤°à¥‹à¤‚, à¤•à¤‚à¤ªà¤¨à¤¿à¤¯à¥‹à¤‚ à¤•à¥‡ à¤–à¤¾à¤¤à¥‹à¤‚, à¤¨à¤¿à¤µà¥‡à¤¶ à¤°à¤£à¤¨à¥€à¤¤à¤¿, à¤Ÿà¥ˆà¤•à¥à¤¸ à¤‘à¤¡à¤¿à¤Ÿà¤¿à¤‚à¤— à¤”à¤° à¤•à¥‰à¤°à¥à¤ªà¥‹à¤°à¥‡à¤Ÿ à¤µà¥ˆà¤²à¥à¤¯à¥‚à¤à¤¶à¤¨ à¤•à¤¾ à¤ªà¥à¤°à¤¬à¤‚à¤§à¤¨ à¤•à¤°à¤¨à¤¾à¥¤",
      degreeTracks: "B.Com (Hons) (3 Yrs) | BBA Finance (3 Yrs) | CA (Chartered Accountancy) | IPMAT (IIM 5 Yrs)",
      top5Subjects: ["Accountancy", "Business Studies", "Economics", "Applied Mathematics", "English Core"],
      entranceExams: "CUET-UG (Target 780+/800 for SRCC/Hindu) | CA Foundation (250+ Marks) | IPMAT (IIM Indore)",
      jobRoles: ["Investment Banking Analyst", "Chartered Accountant", "Risk Advisory Consultant", "Equity Research Associate", "Financial Controller"],
      startingSalary: "â‚¹5.5L â€“ â‚¹15.0L LPA",
      experiencedSalary: "â‚¹16.0L â€“ â‚¹32.0L LPA",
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
      oneLineEssence: "à¤¸à¤‚à¤µà¥ˆà¤§à¤¾à¤¨à¤¿à¤• à¤•à¤¾à¤¨à¥‚à¤¨, à¤¸à¤¾à¤°à¥à¤µà¤œà¤¨à¤¿à¤• à¤¨à¥€à¤¤à¤¿, à¤•à¥‰à¤°à¥à¤ªà¥‹à¤°à¥‡à¤Ÿ à¤²à¥€à¤—à¤² à¤•à¥‰à¤¨à¥à¤Ÿà¥à¤°à¥ˆà¤•à¥à¤Ÿà¥à¤¸, à¤®à¤¾à¤¨à¤µà¤¾à¤§à¤¿à¤•à¤¾à¤° à¤à¤µà¤‚ à¤…à¤‚à¤¤à¤°à¥à¤°à¤¾à¤·à¥à¤Ÿà¥à¤°à¥€à¤¯ à¤¸à¤‚à¤¬à¤‚à¤§à¥‹à¤‚ à¤•à¤¾ à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤£à¥¤",
      degreeTracks: "BA LLB (5 Yrs Integrated via CLAT) | BA Political Science & Economics (3-4 Yrs) | Master of Public Policy",
      top5Subjects: ["Legal Studies", "Political Science", "Economics", "History", "English Core"],
      entranceExams: "CLAT (All India Rank < 500 for Top NLUs) | AILET (NLU Delhi) | CUET-UG (DU/JNU)",
      jobRoles: ["Corporate Legal Counsel", "Cyber Law Specialist", "Policy Analyst", "Judicial Officer", "M&A Legal Advisor"],
      startingSalary: "â‚¹7.5L â€“ â‚¹16.0L LPA",
      experiencedSalary: "â‚¹18.0L â€“ â‚¹38.0L LPA",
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
      oneLineEssence: "à¤¡à¤¿à¤œà¤¿à¤Ÿà¤² à¤à¤ªà¥à¤¸, à¤µà¥‡à¤¬à¤¸à¤¾à¤‡à¤Ÿà¥à¤¸, à¤—à¥‡à¤®à¤¿à¤‚à¤—, à¤¬à¥à¤°à¤¾à¤‚à¤¡ à¤†à¤‡à¤¡à¥‡à¤‚à¤Ÿà¤¿à¤Ÿà¥€ à¤”à¤° à¤¯à¥‚à¤œà¤° à¤à¤•à¥à¤¸à¤ªà¥€à¤°à¤¿à¤¯à¤‚à¤¸ (UI/UX) à¤•à¥‡ à¤²à¤¿à¤ à¤µà¤¿à¤œà¥à¤…à¤² à¤¡à¤¿à¤œà¤¾à¤‡à¤¨ à¤¤à¥ˆà¤¯à¤¾à¤° à¤•à¤°à¤¨à¤¾à¥¤",
      degreeTracks: "B.Des (Bachelor of Design - 4 Yrs) | B.Voc Digital Media | B.Sc Animation & VFX (3 Yrs)",
      top5Subjects: ["Fine Arts / Painting", "English Core", "Computer Applications", "Psychology", "Design"],
      entranceExams: "UCEED (IIT Bombay/Delhi) | NID DAT (NID Ahmedabad) | NIFT (Design) | Portfolio Review",
      jobRoles: ["UI/UX Product Designer", "Brand Identity Specialist", "Motion Graphics Animator", "Visual Experience Lead", "Game Asset Designer"],
      startingSalary: "â‚¹5.0L â€“ â‚¹12.0L LPA",
      experiencedSalary: "â‚¹15.0L â€“ â‚¹28.0L LPA",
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
      oneLineEssence: "à¤¸à¥‰à¤«à¥à¤Ÿà¤µà¥‡à¤¯à¤° à¤‡à¤‚à¤œà¥€à¤¨à¤¿à¤¯à¤°à¤¿à¤‚à¤—, à¤†à¤°à¥à¤Ÿà¤¿à¤«à¤¿à¤¶à¤¿à¤¯à¤² à¤‡à¤‚à¤Ÿà¥‡à¤²à¤¿à¤œà¥‡à¤‚à¤¸, à¤•à¥à¤²à¤¾à¤‰à¤¡ à¤•à¤‚à¤ªà¥à¤¯à¥‚à¤Ÿà¤¿à¤‚à¤— à¤à¤µà¤‚ à¤à¤²à¥à¤—à¥‹à¤°à¤¿à¤¦à¤® à¤•à¥‡ à¤œà¤°à¤¿à¤ à¤¤à¤•à¤¨à¥€à¤•à¥€ à¤¸à¤®à¤¸à¥à¤¯à¤¾à¤“à¤‚ à¤•à¤¾ à¤¸à¤®à¤¾à¤§à¤¾à¤¨à¥¤",
      degreeTracks: "B.Tech Computer Science & AI (4 Yrs) | BCA + MCA (Software Systems) | B.Sc Data Science (3-4 Yrs)",
      top5Subjects: ["Physics", "Mathematics", "Chemistry", "Computer Science (Python)", "English Core"],
      entranceExams: "JEE Main (Target 98.5+ Percentile for Top NITs/IIITs) | JEE Advanced (IITs) | BITSAT (Score 290+)",
      jobRoles: ["Generative AI Engineer", "Full Stack Software Developer", "Cloud Solutions Architect", "Data Scientist", "Cybersecurity Analyst"],
      startingSalary: "â‚¹7.5L â€“ â‚¹18.0L LPA",
      experiencedSalary: "â‚¹20.0L â€“ â‚¹45.0L LPA",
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

// Mobile-safe PDF download (works on iOS/Android)
async function downloadGuidePdf(lang: string, userName: string) {
  try {
    const safeName = userName.replace(/\s+/g, "_") || "Student";
    const res = await fetch(`/api/pdf?lang=${lang}`);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.open(blobUrl, "_blank");
    } else {
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `BrainOrax_Career_Guide_${safeName}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  } catch {
    window.print(); // fallback
  }
}

export default function GuidePage() {
  const router = useRouter();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    api<{ user: User | null; assessment?: Assessment }>("/api/me")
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

  const { lang } = useLanguage();
  const isHindi = lang !== "en";

  function handlePrintOrPdf() {
    downloadGuidePdf(lang, dbUser?.name || "Student");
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
      { key: "logical", label: "Logical-Mathematical", labelHi: "à¤¤à¤¾à¤°à¥à¤•à¤¿à¤•-à¤—à¤£à¤¿à¤¤à¥€à¤¯", value: 92, band: "dominant" },
      { key: "spatial", label: "Visual-Spatial", labelHi: "à¤¦à¥ƒà¤¶à¥à¤¯-à¤¸à¥à¤¥à¤¾à¤¨à¤¿à¤•", value: 85, band: "high" },
      { key: "linguistic", label: "Verbal-Linguistic", labelHi: "à¤®à¥Œà¤–à¤¿à¤•-à¤­à¤¾à¤·à¤¾à¤ˆ", value: 78, band: "high" },
    ],
    learningStyle: [
      { key: "visual", label: "Visual Learner", labelHi: "à¤µà¤¿à¤œà¥à¤…à¤² à¤…à¤§à¤¿à¤—à¤®", value: 88, band: "dominant" },
    ],
    streamScores: [
      { key: "science_pcm", label: "Science (PCM)", labelHi: "à¤¸à¤¾à¤‡à¤‚à¤¸ (PCM)", value: 92, band: "dominant" },
      { key: "commerce_maths", label: "Commerce with Applied Maths", labelHi: "à¤•à¥‰à¤®à¤°à¥à¤¸ à¤µà¤¿à¤¥ à¤®à¥ˆà¤¥à¥à¤¸", value: 86, band: "high" },
    ],
    topCareers: [
      {
        title: "Software & AI Engineer",
        titleHi: "à¤¸à¥‰à¤«à¥à¤Ÿà¤µà¥‡à¤¯à¤° à¤”à¤° à¤à¤†à¤ˆ à¤‡à¤‚à¤œà¥€à¤¨à¤¿à¤¯à¤°",
        cluster: "technology",
        match: 94,
        reason: "High logical aptitude, algorithmic thinking and structured problem solving.",
        reasonHi: "à¤‰à¤šà¥à¤š à¤¤à¤¾à¤°à¥à¤•à¤¿à¤• à¤•à¥à¤·à¤®à¤¤à¤¾ à¤”à¤° à¤µà¥à¤¯à¤µà¤¸à¥à¤¥à¤¿à¤¤ à¤¸à¤®à¤¸à¥à¤¯à¤¾ à¤¸à¤®à¤¾à¤§à¤¾à¤¨à¥¤",
        subjects: ["Maths", "Physics", "Computer Science"],
        subjectsHi: ["à¤—à¤£à¤¿à¤¤", "à¤­à¥Œà¤¤à¤¿à¤•à¥€", "à¤•à¤‚à¤ªà¥à¤¯à¥‚à¤Ÿà¤°"],
        learn: ["Python", "Algorithms", "Prompt Engineering"],
        learnHi: ["à¤ªà¤¾à¤¯à¤¥à¤¨", "à¤¡à¥‡à¤Ÿà¤¾ à¤¸à¤‚à¤°à¤šà¤¨à¤¾", "à¤ªà¥à¤°à¥‰à¤®à¥à¤ªà¥à¤Ÿ à¤‡à¤‚à¤œà¥€à¤¨à¤¿à¤¯à¤°à¤¿à¤‚à¤—"],
        jobs: ["AI Engineer", "Software Dev", "Cloud Architect"],
        jobsHi: ["à¤à¤†à¤ˆ à¤‡à¤‚à¤œà¥€à¤¨à¤¿à¤¯à¤°", "à¤¸à¥‰à¤«à¥à¤Ÿà¤µà¥‡à¤¯à¤° à¤¡à¥‡à¤µà¤²à¤ªà¤°", "à¤•à¥à¤²à¤¾à¤‰à¤¡ à¤†à¤°à¥à¤•à¤¿à¤Ÿà¥‡à¤•à¥à¤Ÿ"],
        roadmap: ["Class 11: Master Calculus & Physics", "Class 12: JEE Main & Python Projects"],
        roadmapHi: ["à¤•à¤•à¥à¤·à¤¾ 11: à¤•à¥ˆà¤²à¤•à¥à¤²à¤¸ à¤”à¤° à¤­à¥Œà¤¤à¤¿à¤•à¥€ à¤®à¥‡à¤‚ à¤®à¤¹à¤¾à¤°à¤¤", "à¤•à¤•à¥à¤·à¤¾ 12: à¤œà¥‡à¤ˆà¤ˆ à¤®à¥‡à¤¨ à¤”à¤° à¤ªà¤¾à¤¯à¤¥à¤¨ à¤ªà¥à¤°à¥‹à¤œà¥‡à¤•à¥à¤Ÿ"],
      },
      {
        title: "Data Analytics & Quant Specialist",
        titleHi: "à¤¡à¥‡à¤Ÿà¤¾ à¤à¤¨à¤¾à¤²à¤¿à¤Ÿà¤¿à¤•à¥à¤¸ à¤”à¤° à¤•à¥à¤µà¤¾à¤‚à¤Ÿ à¤µà¤¿à¤¶à¥‡à¤·à¤œà¥à¤ž",
        cluster: "commerce",
        match: 88,
        reason: "Strong analytical curiosity, numerical intuition and financial pattern recognition.",
        reasonHi: "à¤—à¤¹à¤¨ à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤£à¤¾à¤¤à¥à¤®à¤• à¤œà¤¿à¤œà¥à¤žà¤¾à¤¸à¤¾ à¤”à¤° à¤µà¤¿à¤¤à¥à¤¤à¥€à¤¯ à¤ªà¥ˆà¤Ÿà¤°à¥à¤¨ à¤ªà¤¹à¤šà¤¾à¤¨à¥¤",
        subjects: ["Economics", "Maths", "Accounts"],
        subjectsHi: ["à¤…à¤°à¥à¤¥à¤¶à¤¾à¤¸à¥à¤¤à¥à¤°", "à¤—à¤£à¤¿à¤¤", "à¤…à¤•à¤¾à¤‰à¤‚à¤Ÿà¥à¤¸"],
        learn: ["Advanced Excel", "Statistics", "Financial Modeling"],
        learnHi: ["à¤à¤¡à¤µà¤¾à¤‚à¤¸à¥à¤¡ à¤à¤•à¥à¤¸à¥‡à¤²", "à¤¸à¤¾à¤‚à¤–à¥à¤¯à¤¿à¤•à¥€", "à¤µà¤¿à¤¤à¥à¤¤à¥€à¤¯ à¤®à¥‰à¤¡à¤²à¤¿à¤‚à¤—"],
        jobs: ["Data Analyst", "Financial Modeler", "Risk Analyst"],
        jobsHi: ["à¤¡à¥‡à¤Ÿà¤¾ à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤•", "à¤«à¤¾à¤‡à¤¨à¥‡à¤‚à¤¶à¤¿à¤¯à¤² à¤®à¥‰à¤¡à¤²à¤°", "à¤œà¥‹à¤–à¤¿à¤® à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤•"],
        roadmap: ["Class 11: Applied Maths & Statistics", "Class 12: CUET-UG & Financial Excel"],
        roadmapHi: ["à¤•à¤•à¥à¤·à¤¾ 11: à¤à¤ªà¥à¤²à¤¾à¤‡à¤¡ à¤®à¥ˆà¤¥à¥à¤¸ à¤”à¤° à¤¸à¤¾à¤‚à¤–à¥à¤¯à¤¿à¤•à¥€", "à¤•à¤•à¥à¤·à¤¾ 12: à¤¸à¥€à¤¯à¥‚à¤ˆà¤Ÿà¥€-à¤¯à¥‚à¤œà¥€ à¤”à¤° à¤µà¤¿à¤¤à¥à¤¤à¥€à¤¯ à¤à¤•à¥à¤¸à¥‡à¤²"],
      },
      {
        title: "Strategic UI/UX & Product Designer",
        titleHi: "à¤¸à¥à¤Ÿà¥à¤°à¥‡à¤Ÿà¥‡à¤œà¤¿à¤• à¤¯à¥‚à¤†à¤ˆ/à¤¯à¥‚à¤à¤•à¥à¤¸ à¤”à¤° à¤ªà¥à¤°à¥‹à¤¡à¤•à¥à¤Ÿ à¤¡à¤¿à¤œà¤¾à¤‡à¤¨à¤°",
        cluster: "creative",
        match: 82,
        reason: "Excellent visual thinking, user empathy and creative problem solving.",
        reasonHi: "à¤‰à¤¤à¥à¤•à¥ƒà¤·à¥à¤Ÿ à¤¦à¥ƒà¤¶à¥à¤¯ à¤¸à¥‹à¤š, à¤®à¤¾à¤¨à¤µà¥€à¤¯ à¤¸à¤¹à¤¾à¤¨à¥à¤­à¥‚à¤¤à¤¿ à¤”à¤° à¤°à¤šà¤¨à¤¾à¤¤à¥à¤®à¤• à¤¸à¤®à¤¾à¤§à¤¾à¤¨à¥¤",
        subjects: ["Fine Arts", "Psychology", "Design Thinking"],
        subjectsHi: ["à¤²à¤²à¤¿à¤¤ à¤•à¤²à¤¾", "à¤®à¤¨à¥‹à¤µà¤¿à¤œà¥à¤žà¤¾à¤¨", "à¤¡à¤¿à¤œà¤¾à¤‡à¤¨ à¤¥à¤¿à¤‚à¤•à¤¿à¤‚à¤—"],
        learn: ["Figma", "Canva", "Design Systems"],
        learnHi: ["à¤«à¤¿à¤—à¥à¤®à¤¾", "à¤•à¥ˆà¤¨à¤µà¤¾", "à¤¡à¤¿à¤œà¤¾à¤‡à¤¨ à¤¸à¤¿à¤¸à¥à¤Ÿà¤®"],
        jobs: ["UI Designer", "Product Lead", "UX Researcher"],
        jobsHi: ["à¤¯à¥‚à¤†à¤ˆ à¤¡à¤¿à¤œà¤¾à¤‡à¤¨à¤°", "à¤ªà¥à¤°à¥‹à¤¡à¤•à¥à¤Ÿ à¤²à¥€à¤¡", "à¤¯à¥‚à¤à¤•à¥à¤¸ à¤¶à¥‹à¤§à¤•à¤°à¥à¤¤à¤¾"],
        roadmap: ["Class 11: Daily Sketching & Figma UI Basics", "Class 12: UCEED/NID Preparation & Design Portfolio"],
        roadmapHi: ["à¤•à¤•à¥à¤·à¤¾ 11: à¤¦à¥ˆà¤¨à¤¿à¤• à¤¸à¥à¤•à¥‡à¤šà¤¿à¤‚à¤— à¤”à¤° à¤«à¤¿à¤—à¥à¤®à¤¾ à¤¬à¥‡à¤¸à¤¿à¤•à¥à¤¸", "à¤•à¤•à¥à¤·à¤¾ 12: à¤¯à¥‚à¤¸à¥€à¤ˆà¤ˆà¤¡à¥€/à¤à¤¨à¤†à¤ˆà¤¡à¥€ à¤¤à¥ˆà¤¯à¤¾à¤°à¥€ à¤”à¤° à¤ªà¥‹à¤°à¥à¤Ÿà¤«à¥‹à¤²à¤¿à¤¯à¥‹"],
      },
    ],
    roadmap: [
      "Month 1-2: Strengthen core analytical fundamentals and explore stream options.",
      "Month 3-4: Build hands-on project portfolio and review target entrance syllabus.",
      "Month 5-6: Solve past 5-year competitive exam papers and lock college targets.",
    ],
    roadmapHi: [
      "à¤®à¤¹à¥€à¤¨à¤¾ 1-2: à¤¬à¥à¤¨à¤¿à¤¯à¤¾à¤¦à¥€ à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤£à¤¾à¤¤à¥à¤®à¤• à¤…à¤µà¤§à¤¾à¤°à¤£à¤¾à¤“à¤‚ à¤•à¥‹ à¤®à¤œà¤¬à¥‚à¤¤ à¤•à¤°à¥‡à¤‚à¥¤",
      "à¤®à¤¹à¥€à¤¨à¤¾ 3-4: à¤µà¥à¤¯à¤¾à¤µà¤¹à¤¾à¤°à¤¿à¤• à¤ªà¥à¤°à¥‹à¤œà¥‡à¤•à¥à¤Ÿ à¤¬à¤¨à¤¾à¤à¤‚ à¤”à¤° à¤ªà¥à¤°à¤µà¥‡à¤¶ à¤ªà¤°à¥€à¤•à¥à¤·à¤¾ à¤¸à¤¿à¤²à¥‡à¤¬à¤¸ à¤¸à¤®à¤à¥‡à¤‚à¥¤",
      "à¤®à¤¹à¥€à¤¨à¤¾ 5-6: à¤ªà¤¿à¤›à¤²à¥‡ 5 à¤µà¤°à¥à¤·à¥‹à¤‚ à¤•à¥‡ à¤ªà¥à¤°à¤¶à¥à¤¨à¤ªà¤¤à¥à¤° à¤¹à¤² à¤•à¤°à¥‡à¤‚ à¤”à¤° à¤²à¤•à¥à¤·à¥à¤¯ à¤¤à¤¯ à¤•à¤°à¥‡à¤‚à¥¤",
    ],
    summary: "Your natural aptitude profile demonstrates remarkable strength in logical-mathematical analysis, creative abstraction and strategic decision velocity.",
    summaryHi: "à¤†à¤ªà¤•à¥€ à¤ªà¥à¤°à¤¾à¤•à¥ƒà¤¤à¤¿à¤• à¤•à¥à¤·à¤®à¤¤à¤¾ à¤ªà¥à¤°à¥‹à¤«à¤¾à¤‡à¤² à¤¤à¤¾à¤°à¥à¤•à¤¿à¤•-à¤—à¤£à¤¿à¤¤à¥€à¤¯ à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤£, à¤°à¤šà¤¨à¤¾à¤¤à¥à¤®à¤• à¤¸à¥‹à¤š à¤”à¤° à¤°à¤£à¤¨à¥€à¤¤à¤¿à¤• à¤¨à¤¿à¤°à¥à¤£à¤¯ à¤²à¥‡à¤¨à¥‡ à¤•à¥€ à¤—à¤¤à¤¿ à¤®à¥‡à¤‚ à¤…à¤¸à¤¾à¤§à¤¾à¤°à¤£ à¤®à¤œà¤¬à¥‚à¤¤à¥€ à¤¦à¤°à¥à¤¶à¤¾à¤¤à¥€ à¤¹à¥ˆà¥¤",
    strengths: [
      "Algorithmic Problem Decomposition",
      "Quantitative & Data Pattern Recognition",
      "Creative Design & Systems Thinking",
      "Goal-Oriented Execution Discipline",
    ],
    strengthsHi: [
      "à¤¸à¤®à¤¸à¥à¤¯à¤¾à¤“à¤‚ à¤•à¤¾ à¤µà¥à¤¯à¤µà¤¸à¥à¤¥à¤¿à¤¤ à¤¤à¤¾à¤°à¥à¤•à¤¿à¤• à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤£",
      "à¤¸à¤‚à¤–à¥à¤¯à¤¾à¤¤à¥à¤®à¤• à¤µ à¤¡à¥‡à¤Ÿà¤¾ à¤ªà¥ˆà¤Ÿà¤°à¥à¤¨ à¤ªà¤¹à¤šà¤¾à¤¨",
      "à¤°à¤šà¤¨à¤¾à¤¤à¥à¤®à¤• à¤¡à¤¿à¤œà¤¾à¤‡à¤¨ à¤µ à¤¸à¤¿à¤¸à¥à¤Ÿà¤® à¤¸à¥‹à¤š",
      "à¤²à¤•à¥à¤·à¥à¤¯-à¤‰à¤¨à¥à¤®à¥à¤– à¤•à¤¾à¤°à¥à¤¯ à¤¨à¤¿à¤·à¥à¤ªà¤¾à¤¦à¤¨",
    ],
    disclaimer: "This report is generated via Brainorax AI Cognitive Architecture for educational advisory guidance only.",
    disclaimerHi: "à¤¯à¤¹ à¤°à¤¿à¤ªà¥‹à¤°à¥à¤Ÿ à¤•à¥‡à¤µà¤² à¤¶à¥ˆà¤•à¥à¤·à¤¿à¤• à¤®à¤¾à¤°à¥à¤—à¤¦à¤°à¥à¤¶à¤¨ à¤¹à¥‡à¤¤à¥ à¤¬à¥à¤°à¥ˆà¤¨à¥‹à¤°à¥ˆà¤•à¥à¤¸ à¤à¤†à¤ˆ à¤ªà¥à¤°à¤£à¤¾à¤²à¥€ à¤¦à¥à¤µà¤¾à¤°à¤¾ à¤¤à¥ˆà¤¯à¤¾à¤° à¤•à¥€ à¤—à¤ˆ à¤¹à¥ˆà¥¤",
  };

  const hasCompletedGuide = Boolean(dbUser && assessment?.report);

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
            Career Guidance Hub Loadingâ€¦
          </h2>
          <p className="text-xs text-slate-500">Checking your assessment status</p>
        </div>
      </div>
    );
  }

  // If logged-in user visits guide without completing test, show AppShell + steps
  if (!hasCompletedGuide && !showSample && dbUser) {
    return (
      <AppShell name={dbUser.name} role={dbUser.role}>
        <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider bg-indigo-500/10 text-indigo-700 dark:text-cyan-300 border border-indigo-500/20">
              <span>ðŸ“˜</span> 15-Page Career Guidance Blueprint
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
              <span>ðŸš€</span> Continue Your Assessment â†’
            </Link>
            <button onClick={() => setShowSample(true)} className="glass w-full py-3 px-6 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer transition-all border border-indigo-200/80 dark:border-indigo-900">
              <span>ðŸ‘ï¸</span> Sample Booklet Preview Dekhein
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
              <LanguageSelector compact />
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
              <span>ðŸ“˜</span> 15-Page Career Guidance Blueprint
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
                    â±ï¸ 30 Second
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Apna naam aur class (Class 9, 10, 11 ya 12) select karke apna student account banayein. Bilkul instant aur simple.
                </p>
                <div className="mt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  âœ“ Bilkul Free &amp; Zero Delay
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
                    âš¡ 10 Free Questions Trial
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Aapke natural thoughts, logic, creative problem-solving aur subject interest ke 100 questions ke answers de. AI aapke brain ka real aptitude profile analyze karega.
                </p>
                <div className="mt-2 text-[11px] font-bold text-indigo-600 dark:text-cyan-400">
                  âœ“ Pehle 10 Questions Bina Kisi Commitment Ke Free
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
                    ðŸ“¥ Direct PDF Download
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Test submit hote hi aapka result report generate hota hai aur aapki personalized 15-Page Career Roadmap Booklet PDF download ke liye ready ho jati hai!
                </p>
                <div className="mt-2 text-[11px] font-bold text-purple-600 dark:text-purple-400">
                  âœ“ Print-Ready 15-Page A4 Format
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
              <span>ðŸš€</span> Start Free Test Now (10 Free Questions) â†’
            </Link>

            <button
              onClick={() => setShowSample(true)}
              className="glass w-full py-3 px-6 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-indigo-400 flex items-center justify-center gap-2 cursor-pointer transition-all border border-indigo-200/80 dark:border-indigo-900"
            >
              <span>ðŸ‘ï¸</span> Sample Career Booklet Preview Dekhein (15 Pages Demo)
            </button>
          </div>

          {/* What's Inside the 15-Page Booklet Preview Grid */}
          <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 font-heading text-center">
              Aapki 15-Page Booklet Me Kya-Kya Milega?
            </h4>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 text-left">
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">ðŸªª</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">Student Cover Page</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Aapka Mindset Archetype Tag</p>
              </div>
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">ðŸ“Š</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">5-Skill Radar Graph</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Mindler-style 5 core abilities</p>
              </div>
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">ðŸŽ¯</span>
                <p className="font-extrabold text-xs text-slate-900 dark:text-white mt-1">Top 3 Career Roadmaps</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Job roles &amp; 2026 Salary Packages</p>
              </div>
              <div className="glass rounded-xl p-3 border border-indigo-100 dark:border-indigo-950">
                <span className="text-base">ðŸ—ºï¸</span>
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


  // Student 5-skill benchmark profile - REAL scores from user assessment
  const skills5 = (() => {
    const mi = r.miScores || [];
    const ls = r.learningStyle || [];
    const gs = (keys: string[]) => { const m = mi.find((x: {key?: string; value: number}) => keys.some(k => (x.key||"").toLowerCase().includes(k))); return m ? Math.min(100, m.value) : 75; };
    const gl = (keys: string[]) => { const m = ls.find((x: {key?: string; value: number}) => keys.some(k => (x.key||"").toLowerCase().includes(k))); return m ? Math.min(100, m.value) : 72; };
    return [
      { name: isHindi ? "रचनात्मक सोच" : "Creative & Design Thinking", score: gs(["spatial","musical","creative"]), desc: isHindi ? "नया सोचने, विजुअल इमेजिनेशन और आउट-ऑफ-द-बॉक्स आइडियाज में श्रेष्ठ" : "Excels in visual imagination and out-of-the-box ideas" },
      { name: isHindi ? "तार्किक विश्लेषण" : "Logical & Analytical Reasoning", score: gs(["logical","mathematical"]), desc: isHindi ? "समस्याओं का व्यवस्थित विश्लेषण, तर्क और डेटा आधारित निर्णय" : "Systematic analysis, logic and data-driven decisions" },
      { name: isHindi ? "निरीक्षण क्षमता" : "Observation & Spatial Acuity", score: gs(["naturalist","bodily","spatial"]), desc: isHindi ? "सूक्ष्म विवरणों को पकड़ने और पैटर्न को जल्दी पहचानने की क्षमता" : "Ability to spot fine details and recognize patterns" },
      { name: isHindi ? "समस्या समाधान" : "Problem Solving & Decision Velocity", score: gl(["kinesthetic","reading","active"]), desc: isHindi ? "कठिन परिस्थितियों में घबराए बिना व्यावहारिक समाधान खोजना" : "Finding practical solutions calmly under pressure" },
      { name: isHindi ? "नेतृत्व मानसिकता" : "Positive Emotional & Leadership Mindset", score: gs(["interpersonal","intrapersonal"]), desc: isHindi ? "टीम के साथ मिलकर काम करने, संवाद और सकारात्मक रहने की ताकत" : "Strength in teamwork, communication and positivity" },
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
              â˜… Brainorax Official 15-Page Career Bible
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
            15 High-Impact Pages Â· Tailored for {user.name} Â· Print Ready (A4 Format)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {showSample && (
            <button
              onClick={() => setShowSample(false)}
              className="glass px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-xl hover:border-indigo-400 cursor-pointer transition-all border border-indigo-200 dark:border-indigo-900"
            >
              â† Wapas Steps Par Jayein
            </button>
          )}
          <ThemeToggle />
          <button
            onClick={handlePrintOrPdf}
            className="btn-primary px-5 sm:px-6 py-2.5 text-xs md:text-sm font-black shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer"
          >
            <span>ðŸ“¥</span> Download / Print 15-Page PDF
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
                    A product by Zodark Digital Â· Career Intelligence System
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
                  <p className="text-2xl font-black text-cyan-300 font-heading">ðŸŒŸ CREATIVE STRATEGIC LEADER</p>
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
                100-Question Scientific Psychometric Assessment Snapshot
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-4 rounded-xl border border-slate-200">
                {r.summary || "Student displays strong natural curiosity, balanced analytical thinking, and high creative decision velocity. Well-aligned with modern multi-disciplinary careers combining technology, design, and strategic management."}
              </p>
            </div>
          </div>

          {/* Page Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· A Product by Zodark Digital (www.zodark.in)</span>
            <span className="font-bold text-slate-900">Page 1 of 15 Â· Cover Page</span>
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
                  SECTION A Â· PERSONAL PSYCHOMETRIC PROFILE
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
              à¤¯à¤¹ à¤¸à¥à¤•à¥‹à¤° à¤•à¥‹à¤ˆ à¤ªà¤¾à¤°à¤‚à¤ªà¤°à¤¿à¤• à¤¸à¥à¤•à¥‚à¤² à¤ªà¤°à¥€à¤•à¥à¤·à¤¾ à¤•à¥‡ à¤…à¤‚à¤• à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆà¤‚, à¤¬à¤²à¥à¤•à¤¿ à¤¯à¤¹ à¤¦à¤°à¥à¤¶à¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚ à¤•à¤¿ à¤†à¤ªà¤•à¤¾ à¤®à¤¸à¥à¤¤à¤¿à¤·à¥à¤• à¤¸à¤®à¤¸à¥à¤¯à¤¾à¤“à¤‚ à¤•à¥‹ à¤¹à¤² à¤•à¤°à¤¤à¥‡ à¤¸à¤®à¤¯ à¤•à¤¿à¤¸ à¤¤à¤°à¤¹ à¤•à¥€ à¤¸à¥‹à¤š à¤•à¤¾ à¤¸à¥à¤µà¤¾à¤­à¤¾à¤µà¤¿à¤• à¤°à¥‚à¤ª à¤¸à¥‡ à¤‰à¤ªà¤¯à¥‹à¤— à¤•à¤°à¤¤à¤¾ à¤¹à¥ˆ:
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
                ðŸ’¡ Expert Psychologist Note On Your Scores
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed font-medium">
                à¤†à¤ªà¤•à¥‡ à¤¸à¥à¤•à¥‹à¤° à¤¸à¥‡ à¤¸à¥à¤ªà¤·à¥à¤Ÿ à¤¹à¥ˆ à¤•à¤¿ à¤†à¤ªà¤•à¤¾ <b>Observation &amp; Creative Ideation</b> à¤¸à¤¬à¤¸à¥‡ à¤®à¤œà¤¬à¥‚à¤¤ à¤ªà¤¿à¤²à¤° à¤¹à¥ˆà¥¤ à¤†à¤ªà¤•à¥‹ à¤à¤¸à¥‡ à¤•à¤°à¤¿à¤¯à¤° à¤šà¥à¤¨à¤¨à¥‡ à¤šà¤¾à¤¹à¤¿à¤ à¤œà¤¹à¤¾à¤‚ à¤°à¤Ÿà¤¨à¥‡ à¤µà¤¾à¤²à¥‡ à¤¦à¥‹à¤¹à¤°à¤¾à¤µ (repetitive rote work) à¤•à¥‡ à¤¬à¤œà¤¾à¤¯ à¤²à¤—à¤¾à¤¤à¤¾à¤° à¤¨à¤ à¤†à¤‡à¤¡à¤¿à¤¯à¤¾à¤œ, à¤µà¤¿à¤œà¥à¤…à¤² à¤ªà¥à¤°à¥‰à¤¬à¥à¤²à¤® à¤¸à¥‰à¤²à¥à¤µà¤¿à¤‚à¤— à¤”à¤° à¤ªà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤¿à¤•à¤² à¤‡à¤¨à¥‹à¤µà¥‡à¤¶à¤¨ à¤•à¥€ à¤—à¥à¤‚à¤œà¤¾à¤‡à¤¶ à¤¹à¥‹à¥¤
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Cognitive Science &amp; Assessment Wing</span>
            <span className="font-bold text-slate-900">Page 2 of 15 Â· 5-Skill Radar Matrix</span>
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
                  PRIMARY CAREER MATCH #1 Â· 1-PAGE COMPLETE BLUEPRINT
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
                ðŸ“Œ à¤•à¤¾à¤® à¤•à¥à¤¯à¤¾ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ? (In Plain Words):{" "}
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
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">11à¤µà¥€à¤‚-12à¤µà¥€à¤‚ à¤®à¥‡à¤‚ 5 à¤®à¥à¤–à¥à¤¯ à¤µà¤¿à¤·à¤¯:</span>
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
                      <span className="text-emerald-500">âœ“</span> {j}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Top Hiring Companies In India:</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c1Details.topCompanies.map((comp) => (
                    <span key={comp} className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-bold text-slate-800">
                      ðŸ¢ {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 4-Year College Curriculum Roadmap */}
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2 text-xs">
              <span className="font-mono text-[10px] font-black text-indigo-900 uppercase tracking-wider block">
                ðŸ—ºï¸ 4-Year Degree Syllabus Roadmap:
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
            <span>Brainorax AI Â· Primary Career Specialization</span>
            <span className="font-bold text-slate-900">Page 3 of 15 Â· Career #1 Details</span>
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
                  SECONDARY CAREER MATCH #2 Â· 1-PAGE COMPLETE BLUEPRINT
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
                ðŸ“Œ à¤•à¤¾à¤® à¤•à¥à¤¯à¤¾ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ? (In Plain Words):{" "}
                <span className="font-medium text-slate-800">{c2Details.oneLineEssence}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">Graduation Degree &amp; Duration:</span>
                <p className="font-bold text-slate-900 text-xs">{c2Details.degreeTracks}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">11à¤µà¥€à¤‚-12à¤µà¥€à¤‚ à¤®à¥‡à¤‚ 5 à¤®à¥à¤–à¥à¤¯ à¤µà¤¿à¤·à¤¯:</span>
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
                      <span className="text-purple-600">âœ“</span> {j}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Top Hiring Companies In India:</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c2Details.topCompanies.map((comp) => (
                    <span key={comp} className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-bold text-slate-800">
                      ðŸ¢ {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2 text-xs">
              <span className="font-mono text-[10px] font-black text-purple-900 uppercase tracking-wider block">
                ðŸ—ºï¸ 4-Year Degree Syllabus Roadmap:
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
            <span>Brainorax AI Â· Secondary Career Specialization</span>
            <span className="font-bold text-slate-900">Page 4 of 15 Â· Career #2 Details</span>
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
                  TERTIARY CAREER MATCH #3 Â· 1-PAGE COMPLETE BLUEPRINT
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
                ðŸ“Œ à¤•à¤¾à¤® à¤•à¥à¤¯à¤¾ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ? (In Plain Words):{" "}
                <span className="font-medium text-slate-800">{c3Details.oneLineEssence}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">Graduation Degree &amp; Duration:</span>
                <p className="font-bold text-slate-900 text-xs">{c3Details.degreeTracks}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-mono text-[10px] font-black text-slate-500 uppercase block">11à¤µà¥€à¤‚-12à¤µà¥€à¤‚ à¤®à¥‡à¤‚ 5 à¤®à¥à¤–à¥à¤¯ à¤µà¤¿à¤·à¤¯:</span>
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
                      <span className="text-amber-600">âœ“</span> {j}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="font-mono text-[10px] font-black text-slate-900 uppercase block">Top Hiring Companies In India:</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {c3Details.topCompanies.map((comp) => (
                    <span key={comp} className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-[11px] font-bold text-slate-800">
                      ðŸ¢ {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2 text-xs">
              <span className="font-mono text-[10px] font-black text-amber-900 uppercase tracking-wider block">
                ðŸ—ºï¸ 4-Year Degree Syllabus Roadmap:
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
            <span>Brainorax AI Â· Tertiary Career Specialization</span>
            <span className="font-bold text-slate-900">Page 5 of 15 Â· Career #3 Details</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 6: IMMEDIATE 6-MONTH ACTION ROADMAP                                   */}
        {/* ========================================================================= */}
        <div id="page-6" className="pdf-page flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                SECTION B Â· ACTIONABLE EXECUTION ROADMAP
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                Agle 6 Mahine Kya Karein? (Actionable Steps)
              </h2>
              <p className="text-xs text-slate-500">Mindler ya kisi aur report me yeh nahi milta â€” direct practical targets for {user.name}.</p>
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
                <h4 className="text-sm font-bold text-slate-900">à¤Ÿà¥‚à¤²à¥à¤¸ à¤”à¤° à¤¬à¥‡à¤¸à¤¿à¤•à¥à¤¸ à¤ªà¤° à¤ªà¤•à¤¡à¤¼ à¤¬à¤¨à¤¾à¤à¤‚:</h4>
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
                <h4 className="text-sm font-bold text-slate-900">à¤¸à¤°à¥à¤µà¤¶à¥à¤°à¥‡à¤·à¥à¤  à¤¯à¥‚à¤Ÿà¥à¤¯à¥‚à¤¬ à¤šà¥ˆà¤¨à¤²à¥à¤¸ à¤¸à¥‡ à¤¸à¥€à¤–à¥‡à¤‚:</h4>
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
                <h4 className="text-sm font-bold text-slate-900">à¤ªà¤¹à¤²à¤¾ à¤®à¤¿à¤¨à¥€-à¤ªà¥à¤°à¥‹à¤œà¥‡à¤•à¥à¤Ÿ à¤µ à¤ªà¤°à¥€à¤•à¥à¤·à¤¾ à¤¤à¥ˆà¤¯à¤¾à¤°à¥€:</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {c1Details.actionRoadmap.month5_6}
                </p>
              </div>
            </div>

            {/* Weekly Habit Tracker Grid */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-cyan-300 font-heading">
                âš¡ 4 Golden Micro-Habits For Every School Student:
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
            <span>Brainorax AI Â· Practical Action Architecture</span>
            <span className="font-bold text-slate-900">Page 6 of 15 Â· 6-Month Roadmap</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 7: PARENT ADVISORY LETTER (PURE HINDI)                               */}
        {/* ========================================================================= */}
        <div id="page-7" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-indigo-700 pb-3 text-center space-y-1">
              <span className="px-3.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-black text-xs uppercase font-heading">
                à¤…à¤­à¤¿à¤­à¤¾à¤µà¤• à¤ªà¤°à¤¾à¤®à¤°à¥à¤¶ à¤µà¤¿à¤¶à¥‡à¤·à¤¾à¤‚à¤• (Parent Advisory)
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                à¤†à¤¦à¤°à¤£à¥€à¤¯ à¤®à¤¾à¤¤à¤¾-à¤ªà¤¿à¤¤à¤¾ à¤œà¥€, à¤†à¤ªà¤•à¥‡ à¤¬à¤šà¥à¤šà¥‡ à¤•à¥‡ à¤¨à¤¾à¤® à¤¯à¤¹ à¤–à¥à¤²à¤¾ à¤ªà¤¤à¥à¤°
              </h2>
              <p className="text-xs text-slate-600">à¤µà¤¿à¤¦à¥à¤¯à¤¾à¤°à¥à¤¥à¥€: {user.name} Â· à¤•à¤•à¥à¤·à¤¾: {user.classGrade}</p>
            </div>

            <div className="space-y-4 text-xs md:text-sm text-slate-800 leading-relaxed">
              <p>
                <b>à¤¨à¤®à¤¸à¥à¤¤à¥‡,</b><br />
                à¤¹à¤° à¤®à¤¾à¤¤à¤¾-à¤ªà¤¿à¤¤à¤¾ à¤•à¤¾ à¤à¤• à¤¹à¥€ à¤¸à¤ªà¤¨à¤¾ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ â€” à¤‰à¤¨à¤•à¤¾ à¤¬à¤šà¥à¤šà¤¾ à¤œà¥€à¤µà¤¨ à¤®à¥‡à¤‚ à¤¸à¤«à¤² à¤¹à¥‹, à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤°à¤¹à¥‡ à¤”à¤° à¤†à¤¤à¥à¤®à¤¨à¤¿à¤°à¥à¤­à¤° à¤¬à¤¨à¥‡à¥¤ à¤²à¥‡à¤•à¤¿à¤¨ à¤…à¤•à¥à¤¸à¤° 10à¤µà¥€à¤‚ à¤”à¤° 12à¤µà¥€à¤‚ à¤•à¥€ à¤¦à¤¹à¤²à¥€à¤œ à¤ªà¤° à¤†à¤•à¤° à¤•à¤ˆ à¤ªà¤°à¤¿à¤µà¤¾à¤° à¤•à¥‡à¤µà¤² à¤¸à¤¾à¤®à¤¾à¤œà¤¿à¤• à¤¦à¤¬à¤¾à¤µ (Peer Pressure) à¤¯à¤¾ à¤ªà¤¡à¤¼à¥‹à¤¸à¤¿à¤¯à¥‹à¤‚ à¤•à¥‹ à¤¦à¥‡à¤–à¤•à¤° à¤à¤¸à¥‡ à¤«à¥ˆà¤¸à¤²à¥‡ à¤²à¥‡ à¤²à¥‡à¤¤à¥‡ à¤¹à¥ˆà¤‚ à¤œà¥‹ à¤¬à¤šà¥à¤šà¥‡ à¤•à¥‡ à¤¸à¥à¤µà¤¾à¤­à¤¾à¤µà¤¿à¤• à¤¹à¥à¤¨à¤° à¤•à¥‡ à¤µà¤¿à¤ªà¤°à¥€à¤¤ à¤¹à¥‹à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤
              </p>

              {/* Box 1: Bacche Ki Khubi */}
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
                <h4 className="font-black text-indigo-950 text-sm">ðŸŒŸ à¤†à¤ªà¤•à¥‡ à¤¬à¤šà¥à¤šà¥‡ à¤®à¥‡à¤‚ à¤•à¥à¤¯à¤¾ à¤–à¤¾à¤¸ à¤ªà¥à¤°à¤¤à¤¿à¤­à¤¾ à¤¹à¥ˆ?</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  à¤‡à¤¸ 100-à¤ªà¥à¤°à¤¶à¥à¤¨à¥‹à¤‚ à¤•à¥‡ à¤µà¥ˆà¤œà¥à¤žà¤¾à¤¨à¤¿à¤• à¤Ÿà¥‡à¤¸à¥à¤Ÿ à¤¸à¥‡ à¤¸à¤¾à¤« à¤¨à¤¿à¤•à¤²à¤¾ à¤¹à¥ˆ à¤•à¤¿ <b>{user.name}</b> à¤®à¥‡à¤‚ <b>{skills5[0].name}</b> à¤”à¤° <b>{skills5[1].name}</b> à¤¬à¤¹à¥à¤¤ à¤¸à¥à¤µà¤¾à¤­à¤¾à¤µà¤¿à¤• à¤¹à¥ˆà¥¤ à¤¯à¤¹ à¤¬à¤šà¥à¤šà¤¾ à¤•à¤¿à¤¸à¥€ à¤¬à¤¾à¤¤ à¤•à¥‹ à¤¸à¤¿à¤°à¥à¤« à¤°à¤Ÿà¤¨à¥‡ à¤•à¥‡ à¤¬à¤œà¤¾à¤¯ à¤‰à¤¸à¤•à¥‡ à¤ªà¥€à¤›à¥‡ à¤•à¤¾ à¤•à¤¾à¤°à¤£ à¤¸à¤®à¤à¤¨à¤¾ à¤ªà¤¸à¤‚à¤¦ à¤•à¤°à¤¤à¤¾ à¤¹à¥ˆà¥¤ à¤…à¤—à¤° à¤‡à¤¸à¥‡ à¤¸à¤¹à¥€ à¤®à¤¾à¤°à¥à¤—à¤¦à¤°à¥à¤¶à¤¨ à¤®à¤¿à¤²à¥‡, à¤¤à¥‹ à¤¯à¤¹ à¤…à¤ªà¤¨à¥‡ à¤šà¥à¤¨à¥‡ à¤¹à¥à¤ à¤•à¥à¤·à¥‡à¤¤à¥à¤° à¤®à¥‡à¤‚ à¤Ÿà¥‰à¤ª 5% à¤®à¥‡à¤‚ à¤ªà¤¹à¥à¤‚à¤š à¤¸à¤•à¤¤à¤¾ à¤¹à¥ˆà¥¤
                </p>
              </div>

              {/* Box 2: 3 Savdhaniyan */}
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <h4 className="font-black text-rose-950 text-sm">âš ï¸ 3 à¤—à¤²à¤¤à¤¿à¤¯à¤¾à¤ à¤œà¤¿à¤¨à¤¸à¥‡ à¤¹à¤° à¤®à¤¾à¤¤à¤¾-à¤ªà¤¿à¤¤à¤¾ à¤•à¥‹ à¤¬à¤šà¤¨à¤¾ à¤šà¤¾à¤¹à¤¿à¤:</h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  <li className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0">1.</span>
                    <span><b>à¤¤à¥à¤²à¤¨à¤¾ à¤•à¤°à¤¨à¥‡ à¤¸à¥‡ à¤¬à¤šà¥‡à¤‚:</b> &quot;à¤¶à¤°à¥à¤®à¤¾ à¤œà¥€ à¤•à¥‡ à¤¬à¥‡à¤Ÿà¥‡ à¤¨à¥‡ à¤¸à¤¾à¤‡à¤‚à¤¸ à¤²à¥€ à¤¹à¥ˆ à¤¤à¥‹ à¤¤à¥à¤®à¥à¤¹à¥‡à¤‚ à¤­à¥€ à¤²à¥‡à¤¨à¥€ à¤¹à¥‹à¤—à¥€&quot; â€” à¤¹à¤° à¤¬à¤šà¥à¤šà¥‡ à¤•à¤¾ à¤¦à¤¿à¤®à¤¾à¤— à¤…à¤²à¤— à¤µà¤¾à¤¯à¤°à¤¿à¤‚à¤— à¤¸à¥‡ à¤¬à¤¨à¤¾ à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆà¥¤</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0">2.</span>
                    <span><b>à¤¸à¤¿à¤°à¥à¤« à¤à¤• à¤ªà¤°à¥€à¤•à¥à¤·à¤¾ à¤ªà¤° à¤¸à¤¾à¤°à¤¾ à¤­à¤µà¤¿à¤·à¥à¤¯ à¤¨ à¤Ÿà¤¿à¤•à¤¾à¤à¤‚:</b> à¤¸à¤¿à¤°à¥à¤« IIT à¤¯à¤¾ MBBS à¤¹à¥€ à¤¦à¥à¤¨à¤¿à¤¯à¤¾ à¤•à¤¾ à¤…à¤‚à¤¤ à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆà¥¤ à¤†à¤œ à¤•à¥‰à¤°à¥à¤ªà¥‹à¤°à¥‡à¤Ÿ à¤²à¥‰, AI à¤¡à¥‡à¤Ÿà¤¾ à¤¸à¤¾à¤‡à¤‚à¤¸ à¤”à¤° à¤¡à¤¿à¤œà¤¾à¤‡à¤¨ à¤®à¥‡à¤‚ à¤•à¤°à¥‹à¤¡à¤¼à¥‹à¤‚ à¤•à¥‡ à¤ªà¥ˆà¤•à¥‡à¤œ à¤¹à¥ˆà¤‚à¥¤</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0">3.</span>
                    <span><b>à¤¶à¥à¤°à¥à¤†à¤¤à¥€ 6 à¤®à¤¹à¥€à¤¨à¥‡ à¤§à¥ˆà¤°à¥à¤¯ à¤°à¤–à¥‡à¤‚:</b> 11à¤µà¥€à¤‚ à¤®à¥‡à¤‚ à¤¸à¤¿à¤²à¥‡à¤¬à¤¸ 3 à¤—à¥à¤¨à¤¾ à¤¬à¤¢à¤¼ à¤œà¤¾à¤¤à¤¾ à¤¹à¥ˆ, à¤ªà¤¹à¤²à¥‡ à¤•à¥à¤› à¤Ÿà¥‡à¤¸à¥à¤Ÿ à¤®à¥‡à¤‚ à¤¨à¤‚à¤¬à¤° à¤•à¤® à¤† à¤¸à¤•à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤ à¤¬à¤šà¥à¤šà¥‡ à¤•à¤¾ à¤¹à¥Œà¤¸à¤²à¤¾ à¤¨ à¤¤à¥‹à¤¡à¤¼à¥‡à¤‚à¥¤</span>
                  </li>
                </ul>
              </div>

              {/* Box 3: Hamari Sifarish */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <h4 className="font-black text-emerald-950 text-sm">ðŸŽ¯ à¤¹à¤®à¤¾à¤°à¥€ à¤¨à¤¿à¤·à¥à¤ªà¤•à¥à¤· à¤¸à¤¿à¤«à¤¾à¤°à¤¿à¤¶:</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  à¤¬à¤šà¥à¤šà¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤ªà¥à¤°à¤¾à¤¥à¤®à¤¿à¤• à¤°à¥‚à¤ª à¤¸à¥‡ <b>{c1.title}</b> à¤¯à¤¾ <b>{c2.title}</b> à¤•à¥€ à¤¦à¤¿à¤¶à¤¾ à¤¸à¤¬à¤¸à¥‡ à¤¬à¥‡à¤¹à¤¤à¤°à¥€à¤¨ à¤¹à¥ˆà¥¤ à¤‡à¤¸à¤•à¥‡ à¤¸à¤¾à¤¥ 11à¤µà¥€à¤‚ à¤®à¥‡à¤‚ à¤¸à¥à¤à¤¾à¤ à¤—à¤ 5 à¤µà¤¿à¤·à¤¯à¥‹à¤‚ à¤•à¥‹ à¤¹à¥€ à¤ªà¥à¤°à¤¾à¤¥à¤®à¤¿à¤•à¤¤à¤¾ à¤¦à¥‡à¤‚ à¤”à¤° à¤¬à¤šà¥à¤šà¥‡ à¤•à¥‹ à¤¸à¤ªà¥à¤¤à¤¾à¤¹ à¤®à¥‡à¤‚ 30 à¤®à¤¿à¤¨à¤Ÿ à¤ªà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤¿à¤•à¤² à¤¸à¥€à¤–à¤¨à¥‡ à¤•à¤¾ à¤…à¤µà¤¸à¤° à¤¦à¥‡à¤‚à¥¤
                </p>
              </div>
            </div>

            {/* Parent Sign Box */}
            <div className="p-4 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">à¤®à¤¾à¤¤à¤¾-à¤ªà¤¿à¤¤à¤¾ à¤•à¥‡ à¤¹à¤¸à¥à¤¤à¤¾à¤•à¥à¤·à¤° à¤µ à¤¸à¤¹à¤®à¤¤à¤¿:</p>
                <p className="text-[10px] text-slate-500">à¤¬à¤šà¥à¤šà¥‡ à¤•à¥€ à¤°à¥à¤šà¤¿ à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° à¤•à¤°à¤¿à¤¯à¤° à¤¨à¤¿à¤°à¥à¤£à¤¯ à¤²à¥‡à¤¨à¥‡ à¤•à¤¾ à¤¸à¤‚à¤•à¤²à¥à¤ª</p>
              </div>
              <div className="w-36 h-8 border-b-2 border-slate-400"></div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Parent Guidance &amp; Family Counselling Cell</span>
            <span className="font-bold text-slate-900">Page 7 of 15 Â· Parent Letter</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 8: STREAM SELECTION DECISION MATRIX                                  */}
        {/* ========================================================================= */}
        <div id="page-8" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                SECTION C Â· STRATEGIC DECISION PLAYBOOK
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                The Ultimate Stream Selection Decision Matrix (10th to 11th)
              </h2>
              <p className="text-xs text-slate-600">PCM vs PCB vs PCMB vs Commerce vs Humanities: à¤¯à¤¥à¤¾à¤°à¥à¤¥à¤µà¤¾à¤¦à¥€ à¤¤à¥à¤²à¤¨à¤¾</p>
            </div>

            <div className="space-y-3 text-xs">
              {/* Stream Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="p-3 font-heading uppercase">Stream</th>
                      <th className="p-3 font-heading uppercase">à¤•à¤¿à¤¸à¤•à¥‡ à¤²à¤¿à¤ à¤‰à¤ªà¤¯à¥à¤•à¥à¤¤?</th>
                      <th className="p-3 font-heading uppercase">à¤®à¥à¤–à¥à¤¯ à¤•à¤°à¤¿à¤¯à¤° à¤°à¤¾à¤¸à¥à¤¤à¥‡</th>
                      <th className="p-3 font-heading uppercase">à¤•à¤ à¤¿à¤¨à¤¾à¤ˆ à¤¸à¥à¤¤à¤°</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-indigo-900">Science PCM</td>
                      <td className="p-3 text-slate-700">à¤®à¤œà¤¬à¥‚à¤¤ à¤—à¤£à¤¿à¤¤à¥€à¤¯ à¤¤à¤°à¥à¤•, à¤Ÿà¥‡à¤•à¥à¤¨à¥‹à¤²à¥‰à¤œà¥€, à¤•à¥‹à¤¡à¤¿à¤‚à¤— à¤µ à¤°à¤¿à¤¸à¤°à¥à¤š à¤®à¥‡à¤‚ à¤°à¥à¤šà¤¿</td>
                      <td className="p-3 text-slate-700">Engineering, Architecture, NDA, Data Science, Pilot</td>
                      <td className="p-3 font-bold text-rose-600">à¤•à¤ à¤¿à¤¨ (à¤‰à¤šà¥à¤š à¤¸à¤‚à¤•à¤²à¥à¤ª)</td>
                    </tr>
                    <tr className="bg-slate-50">
                      <td className="p-3 font-bold text-cyan-900">Science PCB</td>
                      <td className="p-3 text-slate-700">à¤œà¥€à¤µ à¤µà¤¿à¤œà¥à¤žà¤¾à¤¨, à¤šà¤¿à¤•à¤¿à¤¤à¥à¤¸à¤¾, à¤ªà¤¶à¥ à¤šà¤¿à¤•à¤¿à¤¤à¥à¤¸à¤¾ à¤µ à¤¡à¤¾à¤¯à¤—à¥à¤¨à¥‹à¤¸à¥à¤Ÿà¤¿à¤•à¥à¤¸ à¤®à¥‡à¤‚ à¤°à¥à¤šà¤¿</td>
                      <td className="p-3 text-slate-700">MBBS, BDS, BAMS, Biotech, Genetics, Forensic</td>
                      <td className="p-3 font-bold text-rose-600">à¤•à¤ à¤¿à¤¨ (à¤—à¤¹à¤¨ à¤…à¤§à¥à¤¯à¤¯à¤¨)</td>
                    </tr>
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-purple-900">Commerce With Math</td>
                      <td className="p-3 text-slate-700">à¤«à¤¾à¤‡à¤¨à¥‡à¤‚à¤¸, à¤¸à¥à¤Ÿà¥‰à¤• à¤®à¤¾à¤°à¥à¤•à¥‡à¤Ÿ, à¤‡à¤•à¥‹à¤¨à¥‰à¤®à¤¿à¤•à¥à¤¸ à¤µ à¤•à¥‰à¤°à¥à¤ªà¥‹à¤°à¥‡à¤Ÿ à¤¬à¤¿à¤œà¤¨à¥‡à¤¸ à¤®à¥‡à¤‚ à¤°à¥à¤šà¤¿</td>
                      <td className="p-3 text-slate-700">CA, CFA, Investment Banking, IIM IPMAT, B.Com Hons</td>
                      <td className="p-3 font-bold text-amber-600">à¤®à¤§à¥à¤¯à¤®-à¤•à¤ à¤¿à¤¨</td>
                    </tr>
                    <tr className="bg-slate-50">
                      <td className="p-3 font-bold text-slate-800">Commerce Without Math</td>
                      <td className="p-3 text-slate-700">à¤¥à¥à¤¯à¥‹à¤°à¥€ à¤¬à¤¿à¤œà¤¨à¥‡à¤¸, à¤à¤•à¤¾à¤‰à¤‚à¤Ÿà¥à¤¸ à¤µ à¤œà¤¨à¤°à¤² à¤®à¥ˆà¤¨à¥‡à¤œà¤®à¥‡à¤‚à¤Ÿ (à¤—à¤£à¤¿à¤¤ à¤¸à¥‡ à¤ªà¤°à¤¹à¥‡à¤œ)</td>
                      <td className="p-3 text-slate-700">BBA, Corporate Secretary (CS), Law, Marketing</td>
                      <td className="p-3 font-bold text-emerald-600">à¤®à¤§à¥à¤¯à¤®</td>
                    </tr>
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-amber-900">Humanities / Arts</td>
                      <td className="p-3 text-slate-700">à¤­à¤¾à¤·à¤¾, à¤•à¤¾à¤¨à¥‚à¤¨, à¤°à¤¾à¤œà¤¨à¥€à¤¤à¤¿, à¤¸à¤®à¤¾à¤œà¤¶à¤¾à¤¸à¥à¤¤à¥à¤°, à¤•à¥à¤°à¤¿à¤à¤Ÿà¤¿à¤µ à¤¡à¤¿à¤œà¤¾à¤‡à¤¨ à¤®à¥‡à¤‚ à¤°à¥à¤šà¤¿</td>
                      <td className="p-3 text-slate-700">Corporate Law (CLAT), UI/UX Design, UPSC, Journalism</td>
                      <td className="p-3 font-bold text-emerald-600">à¤®à¤§à¥à¤¯à¤® (à¤µà¤¿à¤¶à¥à¤²à¥‡à¤·à¤£à¤¾à¤¤à¥à¤®à¤•)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 5 Blunders */}
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <h4 className="font-black text-rose-950 uppercase tracking-wider text-xs font-heading">
                  ðŸ›‘ 5 à¤¸à¤¬à¤¸à¥‡ à¤¬à¤¡à¤¼à¥€ à¤—à¤²à¤¤à¤¿à¤¯à¤¾à¤ à¤œà¥‹ 90% à¤›à¤¾à¤¤à¥à¤° 10à¤µà¥€à¤‚ à¤•à¥‡ à¤¬à¤¾à¤¦ à¤•à¤°à¤¤à¥‡ à¤¹à¥ˆà¤‚:
                </h4>
                <ul className="space-y-1 text-slate-700 text-[11px] list-disc list-inside">
                  <li><b>à¤¦à¤¸à¥à¤¤à¥‹à¤‚ à¤•à¥‡ à¤ªà¥€à¤›à¥‡ à¤­à¤¾à¤—à¤¨à¤¾:</b> à¤¬à¥‡à¤¸à¥à¤Ÿ à¤«à¥à¤°à¥‡à¤‚à¤¡ à¤¨à¥‡ à¤¸à¤¾à¤‡à¤‚à¤¸ à¤²à¥€ à¤¤à¥‹ à¤®à¥ˆà¤‚ à¤­à¥€ à¤²à¥‡ à¤²à¥‚à¤‚ â€” à¤¯à¤¹ 6 à¤®à¤¹à¥€à¤¨à¥‡ à¤®à¥‡à¤‚ à¤«à¥‡à¤²à¤¿à¤¯à¤° à¤•à¤¾ à¤•à¤¾à¤°à¤£ à¤¬à¤¨à¤¤à¤¾ à¤¹à¥ˆà¥¤</li>
                  <li><b>à¤¬à¤¿à¤¨à¤¾ à¤¸à¥‹à¤šà¥‡ PCMB à¤²à¥‡à¤¨à¤¾:</b> Maths à¤”à¤° Bio à¤¦à¥‹à¤¨à¥‹à¤‚ à¤¸à¤¾à¤¥ à¤²à¥‡à¤¨à¤¾ 95% à¤›à¤¾à¤¤à¥à¤°à¥‹à¤‚ à¤•à¥‡ à¤²à¤¿à¤ à¤­à¤¾à¤°à¥€ à¤®à¤¾à¤¨à¤¸à¤¿à¤• à¤¬à¤°à¥à¤¨à¤†à¤‰à¤Ÿ à¤¬à¤¨ à¤œà¤¾à¤¤à¤¾ à¤¹à¥ˆà¥¤</li>
                  <li><b>à¤†à¤°à¥à¤Ÿà¥à¤¸ à¤•à¥‹ à¤•à¤®à¤œà¥‹à¤° à¤¸à¤®à¤à¤¨à¤¾:</b> à¤†à¤œ à¤•à¥‰à¤°à¥à¤ªà¥‹à¤°à¥‡à¤Ÿ à¤²à¥‰à¤¯à¤°à¥à¤¸ (NLUs) B.Tech à¤‡à¤‚à¤œà¥€à¤¨à¤¿à¤¯à¤°à¥‹à¤‚ à¤¸à¥‡ à¤¦à¥à¤—à¥à¤¨à¤¾ à¤ªà¥ˆà¤•à¥‡à¤œ à¤ªà¤¾ à¤°à¤¹à¥‡ à¤¹à¥ˆà¤‚à¥¤</li>
                  <li><b>à¤•à¤®à¤œà¥‹à¤° à¤—à¤£à¤¿à¤¤ à¤•à¥‡ à¤¬à¤¾à¤µà¤œà¥‚à¤¦ Maths à¤–à¥€à¤‚à¤šà¤¨à¤¾:</b> à¤¬à¥‹à¤°à¥à¤¡ à¤•à¤¾ à¤•à¥à¤² à¤ªà¥à¤°à¤¤à¤¿à¤¶à¤¤ (Aggregate) à¤–à¤°à¤¾à¤¬ à¤¹à¥‹ à¤œà¤¾à¤¤à¤¾ à¤¹à¥ˆà¥¤</li>
                  <li><b>à¤¸à¤¬à¥à¤œà¥‡à¤•à¥à¤Ÿ à¤•à¥‰à¤®à¥à¤¬à¤¿à¤¨à¥‡à¤¶à¤¨ à¤šà¥‡à¤• à¤¨ à¤•à¤°à¤¨à¤¾:</b> à¤¬à¤¾à¤¦ à¤®à¥‡à¤‚ à¤ªà¤¤à¤¾ à¤šà¤²à¤¤à¤¾ à¤¹à¥ˆ à¤•à¤¿ à¤•à¥‰à¤²à¥‡à¤œ à¤à¤¡à¤®à¤¿à¤¶à¤¨ à¤•à¥‡ à¤²à¤¿à¤ à¤•à¥‹à¤ˆ à¤–à¤¾à¤¸ à¤µà¤¿à¤·à¤¯ à¤…à¤¨à¤¿à¤µà¤¾à¤°à¥à¤¯ à¤¥à¤¾à¥¤</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Academic Stream Selection Matrix</span>
            <span className="font-bold text-slate-900">Page 8 of 15 Â· Stream Decision Matrix</span>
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
              <p className="text-xs text-slate-600">à¤­à¤¾à¤°à¤¤ à¤•à¥€ à¤Ÿà¥‰à¤ª 12 à¤°à¤¾à¤·à¥à¤Ÿà¥à¤°à¥€à¤¯ à¤ªà¥à¤°à¤µà¥‡à¤¶ à¤ªà¤°à¥€à¤•à¥à¤·à¤¾à¤à¤‚, à¤Ÿà¤¾à¤‡à¤®à¤²à¤¾à¤‡à¤¨ à¤µ à¤¸à¥‡à¤« à¤¸à¥à¤•à¥‹à¤°</p>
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
                ðŸ’¡ Golden Advice for Class 11 &amp; 12:
              </h4>
              <p className="text-xs text-indigo-900 leading-relaxed font-medium">
                à¤¹à¤®à¥‡à¤¶à¤¾ à¤…à¤ªà¤¨à¥‡ à¤ªà¥à¤°à¤¾à¤¥à¤®à¤¿à¤• à¤²à¤•à¥à¤·à¥à¤¯ (Primary Goal) à¤•à¥‡ à¤¸à¤¾à¤¥ à¤•à¤® à¤¸à¥‡ à¤•à¤® 2 à¤…à¤¨à¥à¤¯ à¤°à¤¾à¤·à¥à¤Ÿà¥à¤°à¥€à¤¯ à¤ªà¤°à¥€à¤•à¥à¤·à¤¾à¤“à¤‚ (à¤œà¥ˆà¤¸à¥‡ JEE à¤•à¥‡ à¤¸à¤¾à¤¥ CUET à¤”à¤° IPMAT) à¤•à¤¾ à¤«à¥‰à¤°à¥à¤® à¤œà¤°à¥‚à¤° à¤­à¤°à¥‡à¤‚à¥¤ à¤‡à¤¸à¤¸à¥‡ à¤›à¤¾à¤¤à¥à¤° à¤ªà¤° à¤…à¤¨à¥à¤šà¤¿à¤¤ à¤®à¤¾à¤¨à¤¸à¤¿à¤• à¤¦à¤¬à¤¾à¤µ à¤¨à¤¹à¥€à¤‚ à¤¬à¤¨à¤¤à¤¾ à¤”à¤° à¤•à¤°à¤¿à¤¯à¤° à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤°à¤¹à¤¤à¤¾ à¤¹à¥ˆà¥¤
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· National Entrance Exams Playbook</span>
            <span className="font-bold text-slate-900">Page 9 of 15 Â· Entrance Directory</span>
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
                The &quot;Plan B &amp; Plan C&quot; Safety Net (à¤¡à¤¿à¤ªà¥à¤°à¥‡à¤¶à¤¨ à¤¸à¥‡ 100% à¤¬à¤šà¤¾à¤µ)
              </h2>
              <p className="text-xs text-slate-600">à¤…à¤—à¤° JEE à¤¯à¤¾ NEET à¤®à¥‡à¤‚ à¤•à¤Ÿà¤‘à¤« à¤¨ à¤¨à¤¿à¤•à¤²à¥‡, à¤¤à¥‹ à¤œà¥€à¤µà¤¨ à¤–à¤¤à¥à¤® à¤¨à¤¹à¥€à¤‚ à¤¹à¥‹à¤¤à¤¾ â€” à¤‰à¤šà¥à¤š à¤µà¥‡à¤¤à¤¨ à¤µà¤¾à¤²à¥‡ à¤µà¥ˆà¤•à¤²à¥à¤ªà¤¿à¤• à¤°à¤¾à¤¸à¥à¤¤à¥‡</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1">
              <h4 className="text-xs font-black text-amber-950 uppercase font-heading">
                à¤•à¤¡à¤¼à¤µà¤¾ à¤¯à¤¥à¤¾à¤°à¥à¤¥: 98% à¤›à¤¾à¤¤à¥à¤° JEE à¤”à¤° NEET à¤®à¥‡à¤‚ à¤°à¤¹ à¤œà¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed">
                à¤¹à¤° à¤¸à¤¾à¤² 25 à¤²à¤¾à¤– à¤›à¤¾à¤¤à¥à¤° NEET à¤”à¤° 14 à¤²à¤¾à¤– à¤›à¤¾à¤¤à¥à¤° JEE à¤¦à¥‡à¤¤à¥‡ à¤¹à¥ˆà¤‚, à¤²à¥‡à¤•à¤¿à¤¨ à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤¸à¥€à¤Ÿà¥‡à¤‚ à¤•à¥‡à¤µà¤² 2% à¤¹à¥‹à¤¤à¥€ à¤¹à¥ˆà¤‚à¥¤ à¤à¤• à¤¸à¤®à¤à¤¦à¤¾à¤° à¤ªà¤°à¤¿à¤µà¤¾à¤° à¤µà¤¹ à¤¹à¥ˆ à¤œà¤¿à¤¸à¤•à¥‡ à¤ªà¤¾à¤¸ à¤ªà¤¹à¤²à¥‡ à¤¦à¤¿à¤¨ à¤¸à¥‡ à¤¹à¥€ à¤®à¤œà¤¬à¥‚à¤¤ à¤¬à¥ˆà¤•à¤…à¤ª à¤ªà¥à¤²à¤¾à¤¨ (Plan B &amp; C) à¤¤à¥ˆà¤¯à¤¾à¤° à¤¹à¥‹à¥¤
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Science PCB Backup */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-600 text-white font-mono">
                  MEDICAL / PCB BACKUPS
                </span>
                <h4 className="font-bold text-slate-900">à¤…à¤—à¤° MBBS à¤¨ à¤®à¤¿à¤²à¥‡ à¤¤à¥‹:</h4>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  <li>â€¢ <b>B.Sc Clinical Psychology:</b> à¤­à¤¾à¤°à¤¤ à¤®à¥‡à¤‚ à¤®à¥‡à¤‚à¤Ÿà¤² à¤¹à¥‡à¤²à¥à¤¥ à¤ªà¥à¤°à¥‹à¤«à¥‡à¤¶à¤¨à¤²à¥à¤¸ à¤•à¥€ à¤­à¤¾à¤°à¥€ à¤•à¤®à¥€ à¤¹à¥ˆ (â‚¹8Lâ€“â‚¹16L).</li>
                  <li>â€¢ <b>Biotechnology &amp; Genetics:</b> à¤«à¤¾à¤°à¥à¤®à¤¾ à¤”à¤° à¤µà¥ˆà¤•à¥à¤¸à¥€à¤¨ à¤°à¤¿à¤¸à¤°à¥à¤š (â‚¹6Lâ€“â‚¹14L).</li>
                  <li>â€¢ <b>BAMS / BHMS (Ayush):</b> à¤µà¥‡à¤²à¤¨à¥‡à¤¸ à¤µ à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤…à¤«à¤¸à¤° (â‚¹7Lâ€“â‚¹15L).</li>
                  <li>â€¢ <b>Forensic Science &amp; Cyber Forensics:</b> à¤œà¤¾à¤‚à¤š à¤à¤œà¥‡à¤‚à¤¸à¤¿à¤¯à¥‹à¤‚ à¤®à¥‡à¤‚ à¤¡à¤¾à¤¯à¤°à¥‡à¤•à¥à¤Ÿ à¤®à¤¾à¤‚à¤—.</li>
                </ul>
              </div>

              {/* Science PCM Backup */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-600 text-white font-mono">
                  ENGINEERING / PCM BACKUPS
                </span>
                <h4 className="font-bold text-slate-900">à¤…à¤—à¤° IIT/NIT à¤¨ à¤®à¤¿à¤²à¥‡ à¤¤à¥‹:</h4>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  <li>â€¢ <b>BCA + MCA Integrated:</b> à¤Ÿà¥‰à¤ª IT à¤•à¤‚à¤ªà¤¨à¤¿à¤¯à¥‹à¤‚ à¤®à¥‡à¤‚ B.Tech à¤•à¥‡ à¤¬à¤°à¤¾à¤¬à¤° à¤ªà¥ˆà¤•à¥‡à¤œ (â‚¹7Lâ€“â‚¹18L).</li>
                  <li>â€¢ <b>B.Sc Data Science:</b> IIT à¤®à¤¦à¥à¤°à¤¾à¤¸ à¤‘à¤¨à¤²à¤¾à¤‡à¤¨ à¤¡à¤¿à¤—à¥à¤°à¥€ + à¤²à¥‹à¤•à¤² à¤•à¥‰à¤²à¥‡à¤œ (à¤¹à¤¾à¤ˆ ROI).</li>
                  <li>â€¢ <b>Merchant Navy (DNS/B.Sc Nautical):</b> 22 à¤¸à¤¾à¤² à¤•à¥€ à¤‰à¤®à¥à¤° à¤®à¥‡à¤‚ à¤Ÿà¥ˆà¤•à¥à¤¸-à¤«à¥à¤°à¥€ à¤¡à¥‰à¤²à¤° à¤¸à¥ˆà¤²à¤°à¥€ (â‚¹12L+).</li>
                  <li>â€¢ <b>Top State Govt Colleges:</b> CET à¤•à¥‡ à¤œà¤°à¤¿à¤ à¤•à¤® à¤«à¥€à¤¸ à¤®à¥‡à¤‚ à¤¬à¥‡à¤¹à¤¤à¤°à¥€à¤¨ à¤ªà¥à¤²à¥‡à¤¸à¤®à¥‡à¤‚à¤Ÿ.</li>
                </ul>
              </div>

              {/* Commerce & Arts Backup */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-600 text-white font-mono">
                  COMMERCE &amp; ARTS BACKUPS
                </span>
                <h4 className="font-bold text-slate-900">à¤…à¤—à¤° SRCC à¤¯à¤¾ NLU à¤¨ à¤®à¤¿à¤²à¥‡ à¤¤à¥‹:</h4>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  <li>â€¢ <b>BBA Finance + CFA Level 1:</b> 21 à¤¸à¤¾à¤² à¤•à¥€ à¤‰à¤®à¥à¤° à¤®à¥‡à¤‚ à¤—à¥à¤²à¥‹à¤¬à¤² à¤‡à¤¨à¥à¤µà¥‡à¤¸à¥à¤Ÿà¤®à¥‡à¤‚à¤Ÿ à¤¬à¥ˆà¤‚à¤•.</li>
                  <li>â€¢ <b>Corporate Law via Private NLUs:</b> à¤¸à¤¿à¤®à¥à¤¬à¤¾à¤¯à¥‹à¤¸à¤¿à¤¸, à¤œà¤¿à¤‚à¤¦à¤² à¤¯à¤¾ NMIMS.</li>
                  <li>â€¢ <b>Product &amp; UI/UX Design:</b> à¤œà¥€à¤°à¥‹ à¤•à¥‹à¤¡à¤¿à¤‚à¤—, à¤•à¥‡à¤µà¤² à¤¯à¥‚à¤œà¤° à¤®à¤¨à¥‹à¤µà¤¿à¤œà¥à¤žà¤¾à¤¨ à¤ªà¤° â‚¹8Lâ€“â‚¹16L.</li>
                  <li>â€¢ <b>Applied Economics &amp; Analytics:</b> à¤«à¤¿à¤¨à¤Ÿà¥‡à¤• à¤•à¤‚à¤ªà¤¨à¤¿à¤¯à¥‹à¤‚ à¤®à¥‡à¤‚ à¤­à¤¾à¤°à¥€ à¤®à¤¾à¤‚à¤—.</li>
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 font-medium">
              âœ… <b>à¤¨à¤¿à¤·à¥à¤•à¤°à¥à¤·:</b> à¤•à¤¿à¤¸à¥€ à¤­à¥€ à¤ªà¤°à¥€à¤•à¥à¤·à¤¾ à¤®à¥‡à¤‚ à¤…à¤¸à¤«à¤² à¤¹à¥‹à¤¨à¤¾ à¤›à¤¾à¤¤à¥à¤° à¤•à¥€ à¤µà¤¿à¤«à¤²à¤¤à¤¾ à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆà¥¤ à¤¸à¤¹à¥€ à¤¬à¥ˆà¤•à¤…à¤ª à¤ªà¥à¤²à¤¾à¤¨ à¤•à¥‡ à¤¸à¤¾à¤¥ à¤›à¤¾à¤¤à¥à¤° à¤¬à¤¿à¤¨à¤¾ à¤¡à¥à¤°à¥‰à¤ª à¤²à¤¿à¤ à¤…à¤ªà¤¨à¥‡ à¤¸à¤®à¤¯ à¤”à¤° à¤†à¤¤à¥à¤®à¤µà¤¿à¤¶à¥à¤µà¤¾à¤¸ à¤¦à¥‹à¤¨à¥‹à¤‚ à¤•à¥€ à¤°à¤•à¥à¤·à¤¾ à¤•à¤° à¤¸à¤•à¤¤à¤¾ à¤¹à¥ˆà¥¤
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Student Mental Safety Net</span>
            <span className="font-bold text-slate-900">Page 10 of 15 Â· Plan B &amp; C Playbook</span>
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
              <p className="text-xs text-slate-600">à¤¡à¤®à¥€ à¤¸à¥à¤•à¥‚à¤² à¤•à¤¾ à¤¸à¤š, 11à¤µà¥€à¤‚ à¤•à¤¾ à¤¬à¥ˆà¤•à¤²à¥‰à¤— à¤°à¥‹à¤•à¤¨à¥‡ à¤•à¤¾ 5-à¤ªà¥‰à¤‡à¤‚à¤Ÿ à¤«à¥‰à¤°à¥à¤®à¥‚à¤²à¤¾, à¤”à¤° 4-à¤˜à¤‚à¤Ÿà¥‡ à¤•à¤¾ à¤¡à¥‡à¤²à¥€ à¤Ÿà¤¾à¤‡à¤®-à¤Ÿà¥‡à¤¬à¤²</p>
            </div>

            {/* Dummy School Reality */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <span className="font-black text-rose-950 text-xs uppercase font-heading">
                  âš ï¸ à¤¡à¤®à¥€ à¤¸à¥à¤•à¥‚à¤² (Dummy School) à¤•à¥‡ à¤–à¤¤à¤°à¥‡:
                </span>
                <p className="text-slate-700 text-[11px] leading-relaxed">
                  à¤…à¤§à¤¿à¤•à¤¤à¤° à¤›à¤¾à¤¤à¥à¤° à¤¸à¥‹à¤šà¤¤à¥‡ à¤¹à¥ˆà¤‚ à¤•à¤¿ à¤¸à¥à¤•à¥‚à¤² à¤›à¥‹à¤¡à¤¼à¤•à¤° à¤¦à¤¿à¤¨à¤­à¤° à¤•à¥‹à¤šà¤¿à¤‚à¤— à¤®à¥‡à¤‚ à¤ªà¤¢à¤¼à¤¨à¥‡ à¤¸à¥‡ à¤°à¥ˆà¤‚à¤• à¤† à¤œà¤¾à¤à¤—à¥€à¥¤ à¤µà¤¾à¤¸à¥à¤¤à¤µà¤¿à¤•à¤¤à¤¾ à¤¯à¤¹ à¤¹à¥ˆ à¤•à¤¿ 80% à¤›à¤¾à¤¤à¥à¤° à¤…à¤•à¥‡à¤²à¥‡ à¤•à¤®à¤°à¥‡ à¤®à¥‡à¤‚ à¤¦à¤¿à¤¨à¤­à¤° à¤¬à¥ˆà¤ à¤•à¤° <b>à¤¸à¥‹à¤¶à¤² à¤®à¥€à¤¡à¤¿à¤¯à¤¾ à¤¡à¤¿à¤ªà¥à¤°à¥‡à¤¶à¤¨, à¤…à¤¨à¥à¤¶à¤¾à¤¸à¤¨à¤¹à¥€à¤¨à¤¤à¤¾ (indiscipline) à¤”à¤° à¤†à¤‡à¤¸à¥‹à¤²à¥‡à¤¶à¤¨</b> à¤•à¤¾ à¤¶à¤¿à¤•à¤¾à¤° à¤¹à¥‹ à¤œà¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤ à¤•à¥‡à¤µà¤² à¤…à¤¤à¥à¤¯à¤§à¤¿à¤• à¤†à¤¤à¥à¤®-à¤¨à¤¿à¤¯à¤‚à¤¤à¥à¤°à¤¿à¤¤ (self-disciplined) à¤›à¤¾à¤¤à¥à¤°à¥‹à¤‚ à¤•à¥‹ à¤¹à¥€ à¤¡à¤®à¥€ à¤šà¥à¤¨à¤¨à¤¾ à¤šà¤¾à¤¹à¤¿à¤à¥¤
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <span className="font-black text-emerald-950 text-xs uppercase font-heading">
                  âœ… à¤°à¥‡à¤—à¥à¤²à¤° à¤¸à¥à¤•à¥‚à¤² + à¤¹à¤¾à¤‡à¤¬à¥à¤°à¤¿à¤¡ à¤®à¥‰à¤¡à¤² à¤•à¤¾ à¤«à¤¾à¤¯à¤¦à¤¾:
                </span>
                <p className="text-slate-700 text-[11px] leading-relaxed">
                  à¤°à¥‡à¤—à¥à¤²à¤° à¤¸à¥à¤•à¥‚à¤² à¤®à¥‡à¤‚ à¤¸à¤¾à¤¥à¤¿à¤¯à¥‹à¤‚ à¤•à¥‡ à¤¸à¤¾à¤¥ à¤¸à¤¾à¤®à¤¾à¤œà¤¿à¤• à¤¸à¤‚à¤µà¤¾à¤¦ (social sanity), à¤¸à¥à¤•à¥‚à¤² à¤•à¥‡ à¤«à¤¿à¤•à¥à¤¸ à¤˜à¤‚à¤Ÿà¥‡ à¤”à¤° à¤¶à¤¾à¤® à¤•à¥‹ 3-4 à¤˜à¤‚à¤Ÿà¥‡ à¤•à¥€ à¤à¤•à¤¾à¤—à¥à¤° à¤ªà¤¢à¤¼à¤¾à¤ˆ à¤œà¥à¤¯à¤¾à¤¦à¤¾ à¤Ÿà¤¿à¤•à¤¾à¤Š (sustainable) à¤¹à¥‹à¤¤à¥€ à¤¹à¥ˆà¥¤ à¤¬à¥‹à¤°à¥à¤¡ à¤ªà¤°à¥€à¤•à¥à¤·à¤¾ à¤®à¥‡à¤‚ 75% à¤‰à¤ªà¤¸à¥à¤¥à¤¿à¤¤à¤¿ à¤•à¤¾ à¤•à¥‹à¤ˆ à¤¡à¤° à¤¨à¤¹à¥€à¤‚ à¤°à¤¹à¤¤à¤¾à¥¤
                </p>
              </div>
            </div>

            {/* 11th Backlog Prevention Formula */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2 text-xs">
              <h4 className="font-black text-indigo-950 uppercase text-xs font-heading">
                ðŸ“Œ 11à¤µà¥€à¤‚ à¤•à¤¾ à¤¬à¥ˆà¤•à¤²à¥‰à¤— (Backlog) à¤°à¥‹à¤•à¤¨à¥‡ à¤•à¤¾ 5-à¤ªà¥‰à¤‡à¤‚à¤Ÿ à¤…à¤šà¥‚à¤• à¤«à¥‰à¤°à¥à¤®à¥‚à¤²à¤¾:
              </h4>
              <ul className="space-y-1 text-slate-800 text-[11px]">
                <li><b>1. à¤µà¥€à¤•à¥‡à¤‚à¤¡ à¤•à¥à¤²à¤¿à¤¯à¤°à¥‡à¤‚à¤¸:</b> à¤¹à¤«à¥à¤¤à¥‡ à¤®à¥‡à¤‚ à¤œà¥‹ à¤­à¥€ à¤Ÿà¥‰à¤ªà¤¿à¤• à¤¸à¤®à¤ à¤¨ à¤†à¤, à¤¶à¤¨à¤¿à¤µà¤¾à¤° à¤•à¥‹ à¤¬à¤¿à¤¨à¤¾ à¤¨à¤¯à¤¾ à¤ªà¤¢à¤¼à¥‡ à¤ªà¤¹à¤²à¥‡ à¤‰à¤¸à¥‡ à¤ªà¥‚à¤°à¤¾ à¤•à¤°à¥‡à¤‚à¥¤</li>
                <li><b>2. 3-à¤¸à¥‹à¤°à¥à¤¸ à¤²à¤¿à¤®à¤¿à¤Ÿ:</b> 10 à¤¤à¤°à¤¹ à¤•à¥€ à¤•à¤¿à¤¤à¤¾à¤¬à¥‡à¤‚ à¤¨ à¤–à¤°à¥€à¤¦à¥‡à¤‚ â€” à¤¸à¤¿à¤°à¥à¤« NCERT + 1 à¤°à¥‡à¤«à¤°à¥‡à¤‚à¤¸ à¤¬à¥à¤• + à¤•à¥‹à¤šà¤¿à¤‚à¤— à¤®à¥‰à¤¡à¥à¤¯à¥‚à¤² à¤ªà¤° à¤Ÿà¤¿à¤•à¥‡ à¤°à¤¹à¥‡à¤‚à¥¤</li>
                <li><b>3. 20-Minute Daily Revision:</b> à¤…à¤—à¤²à¥‡ à¤¦à¤¿à¤¨ à¤•à¥€ à¤•à¥à¤²à¤¾à¤¸ à¤¸à¥‡ à¤ªà¤¹à¤²à¥‡ à¤ªà¤¿à¤›à¤²à¥€ à¤•à¥à¤²à¤¾à¤¸ à¤•à¥‡ 3 à¤ªà¥‡à¤œ à¤¨à¥‹à¤Ÿà¥à¤¸ à¤¸à¤¿à¤°à¥à¤« 20 à¤®à¤¿à¤¨à¤Ÿ à¤ªà¤¢à¤¼à¥‡à¤‚à¥¤</li>
                <li><b>4. à¤¶à¥‰à¤°à¥à¤Ÿ à¤¨à¥‹à¤Ÿà¥à¤¸ (Short Notes):</b> à¤¹à¤° à¤šà¥ˆà¤ªà¥à¤Ÿà¤° à¤–à¤¤à¥à¤® à¤¹à¥‹à¤¤à¥‡ à¤¹à¥€ 2 à¤ªà¤¨à¥à¤¨à¥‹à¤‚ à¤®à¥‡à¤‚ à¤«à¥‰à¤°à¥à¤®à¥‚à¤²à¤¾ à¤”à¤° à¤®à¥à¤–à¥à¤¯ à¤¥à¥à¤¯à¥‹à¤°à¤® à¤²à¤¿à¤– à¤²à¥‡à¤‚à¥¤</li>
                <li><b>5. à¤¸à¤‚à¤¡à¥‡ à¤¨à¥‹-à¤¨à¥à¤¯à¥‚ à¤¸à¥à¤Ÿà¤¡à¥€:</b> à¤°à¤µà¤¿à¤µà¤¾à¤° à¤•à¥‡à¤µà¤² à¤®à¥‰à¤• à¤Ÿà¥‡à¤¸à¥à¤Ÿ à¤”à¤° à¤°à¤¿à¤µà¥€à¤œà¤¼à¤¨ à¤•à¥‡ à¤²à¤¿à¤ à¤†à¤°à¤•à¥à¤·à¤¿à¤¤ à¤°à¤–à¥‡à¤‚à¥¤</li>
              </ul>
            </div>

            {/* Practical Daily Timetable */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 text-xs">
              <span className="text-cyan-400 font-bold uppercase text-[10px] tracking-wider font-mono">
                ðŸ“… 4-HOUR BALANCED DAILY STUDY ROUTINE (AFTER SCHOOL):
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="p-2 bg-slate-800 rounded-xl border border-slate-700">
                  <p className="font-bold text-amber-300">Slot 1 (5:30 - 7:00 PM)</p>
                  <p className="text-slate-300 text-[10px]">à¤•à¤ à¤¿à¤¨ à¤µà¤¿à¤·à¤¯ (Maths/Physics/Accounts) à¤¨à¥à¤¯à¥‚à¤®à¥‡à¤°à¤¿à¤•à¤² à¤ªà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤¿à¤¸</p>
                </div>
                <div className="p-2 bg-slate-800 rounded-xl border border-slate-700">
                  <p className="font-bold text-amber-300">Slot 2 (7:30 - 9:00 PM)</p>
                  <p className="text-slate-300 text-[10px]">à¤¥à¥à¤¯à¥‹à¤°à¥€ à¤µ à¤•à¥‰à¤¨à¥à¤¸à¥‡à¤ªà¥à¤Ÿ (Bio/Chem/Eco/Pol Sci) à¤¨à¥‹à¤Ÿà¥à¤¸ à¤®à¥‡à¤•à¤¿à¤‚à¤—</p>
                </div>
                <div className="p-2 bg-slate-800 rounded-xl border border-slate-700">
                  <p className="font-bold text-amber-300">Slot 3 (9:30 - 10:30 PM)</p>
                  <p className="text-slate-300 text-[10px]">à¤¸à¥à¤•à¥‚à¤² à¤¹à¥‹à¤®à¤µà¤°à¥à¤• + à¤ªà¤¿à¤›à¤²à¥‡ à¤¦à¤¿à¤¨ à¤•à¤¾ 20 à¤®à¤¿à¤¨à¤Ÿ à¤°à¤¿à¤µà¥€à¤œà¤¼à¤¨</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Academic Routine &amp; Time Mastery</span>
            <span className="font-bold text-slate-900">Page 11 of 15 Â· School vs Coaching Reality</span>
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
                2026â€“2030 Future Skills &amp; Salary Reality Check
              </h2>
              <p className="text-xs text-slate-600">à¤”à¤¸à¤¤ à¤ªà¥ˆà¤•à¥‡à¤œ à¤¬à¤¨à¤¾à¤® 1 à¤•à¤°à¥‹à¤¡à¤¼ à¤•à¥‡ à¤à¤¾à¤‚à¤¸à¥‡ à¤•à¤¾ à¤•à¤¡à¤¼à¤µà¤¾ à¤¸à¤š + 4 à¤…à¤¨à¤¿à¤µà¤¾à¤°à¥à¤¯ à¤•à¥‰à¤²à¥‡à¤œ à¤¸à¥à¤•à¤¿à¤²à¥à¤¸</p>
            </div>

            {/* Average vs Highest CTC Reality */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1.5 text-xs">
              <h4 className="font-black text-indigo-950 uppercase text-xs font-heading">
                ðŸ“Š à¤•à¥‰à¤²à¥‡à¤œ à¤ªà¥ˆà¤®à¥à¤«à¤²à¥‡à¤Ÿà¥à¤¸ à¤•à¤¾ à¤—à¤£à¤¿à¤¤: Average vs Highest Package à¤•à¤¾ à¤¸à¤š
              </h4>
              <p className="text-slate-700 leading-relaxed text-[11px]">
                à¤ªà¥à¤°à¤¾à¤‡à¤µà¥‡à¤Ÿ à¤•à¥‰à¤²à¥‡à¤œ à¤µà¤¿à¤œà¥à¤žà¤¾à¤ªà¤¨à¥‹à¤‚ à¤®à¥‡à¤‚ &quot;â‚¹1.2 Crore International Package&quot; à¤¦à¤¿à¤–à¤¾à¤¤à¥‡ à¤¹à¥ˆà¤‚ à¤œà¥‹ 5,000 à¤›à¤¾à¤¤à¥à¤°à¥‹à¤‚ à¤®à¥‡à¤‚ à¤¸à¥‡ à¤¸à¤¿à¤°à¥à¤« 1 à¤•à¥‹ à¤®à¤¿à¤²à¤¤à¤¾ à¤¹à¥ˆ (à¤”à¤° à¤‰à¤¸à¤®à¥‡à¤‚ à¤­à¥€ à¤Ÿà¥ˆà¤•à¥à¤¸ à¤•à¤Ÿà¤¨à¥‡ à¤•à¥‡ à¤¬à¤¾à¤¦ à¤¹à¤¾à¤¥ à¤®à¥‡à¤‚ à¤†à¤§à¤¾ à¤¹à¥€ à¤†à¤¤à¤¾ à¤¹à¥ˆ)à¥¤ à¤…à¤¸à¤²à¥€ à¤ªà¥ˆà¤®à¤¾à¤¨à¤¾ à¤•à¥‰à¤²à¥‡à¤œ à¤•à¤¾ <b>à¤”à¤¸à¤¤ (Average) à¤ªà¥ˆà¤•à¥‡à¤œ</b> à¤”à¤° <b>à¤®à¥€à¤¡à¤¿à¤¯à¤¨ (Median) à¤ªà¥à¤²à¥‡à¤¸à¤®à¥‡à¤‚à¤Ÿ</b> à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆà¥¤ à¤­à¤¾à¤°à¤¤ à¤®à¥‡à¤‚ à¤Ÿà¤¿à¤¯à¤°-1 à¤•à¤¾ à¤”à¤¸à¤¤ à¤ªà¥ˆà¤•à¥‡à¤œ â‚¹14Lâ€“â‚¹22L à¤”à¤° à¤Ÿà¤¿à¤¯à¤°-2 à¤•à¤¾ à¤”à¤¸à¤¤ â‚¹4.5Lâ€“â‚¹7.5L à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆà¥¤
              </p>
            </div>

            {/* 4 Mandatory College Skills */}
            <div className="space-y-2 text-xs">
              <h4 className="font-black text-slate-900 uppercase text-xs font-heading">
                ðŸš€ 4 à¤…à¤¨à¤¿à¤µà¤¾à¤°à¥à¤¯ à¤¸à¥à¤•à¤¿à¤²à¥à¤¸ à¤œà¥‹ à¤¹à¤° à¤•à¥‰à¤²à¥‡à¤œ à¤›à¤¾à¤¤à¥à¤° à¤•à¥‹ à¤¸à¥€à¤–à¤¨à¥€ à¤¹à¥€ à¤ªà¤¡à¤¼à¥‡à¤‚à¤—à¥€ (No Matter What Stream):
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">1. AI Tools &amp; Prompt Engineering:</span>
                  <p className="text-slate-600 text-[11px]">ChatGPT, Claude à¤”à¤° Midjourney à¤¸à¥‡ à¤…à¤ªà¤¨à¥‡ à¤•à¤¾à¤® à¤•à¥€ à¤¸à¥à¤ªà¥€à¤¡ 5 à¤—à¥à¤¨à¤¾ à¤¤à¥‡à¤œ à¤•à¤°à¤¨à¤¾à¥¤ AI à¤¸à¥‡ à¤¡à¤°à¤¨à¥‡ à¤µà¤¾à¤²à¥‡ à¤¨à¤¹à¥€à¤‚, AI à¤‡à¤¸à¥à¤¤à¥‡à¤®à¤¾à¤² à¤•à¤°à¤¨à¥‡ à¤µà¤¾à¤²à¥‡ à¤†à¤—à¥‡ à¤¬à¤¢à¤¼à¥‡à¤‚à¤—à¥‡à¥¤</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">2. Public Speaking &amp; Business Communication:</span>
                  <p className="text-slate-600 text-[11px]">à¤•à¥‰à¤°à¥à¤ªà¥‹à¤°à¥‡à¤Ÿ à¤ˆà¤®à¥‡à¤² à¤²à¤¿à¤–à¤¨à¤¾, à¤ªà¥à¤°à¥‡à¤œà¥‡à¤‚à¤Ÿà¥‡à¤¶à¤¨ à¤¦à¥‡à¤¨à¤¾ à¤”à¤° à¤…à¤‚à¤—à¥à¤°à¥‡à¤œà¥€ à¤®à¥‡à¤‚ à¤†à¤¤à¥à¤®à¤µà¤¿à¤¶à¥à¤µà¤¾à¤¸ à¤•à¥‡ à¤¸à¤¾à¤¥ à¤…à¤ªà¤¨à¥€ à¤¬à¤¾à¤¤ à¤°à¤–à¤¨à¤¾à¥¤ à¤¯à¤¹ à¤…à¤•à¥‡à¤²à¥€ à¤¸à¥à¤•à¤¿à¤² 50% à¤¸à¥ˆà¤²à¤°à¥€ à¤¹à¤¾à¤‡à¤• à¤¦à¤¿à¤²à¤¾à¤¤à¥€ à¤¹à¥ˆà¥¤</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">3. Spreadsheets &amp; Data Analysis (Excel / SQL):</span>
                  <p className="text-slate-600 text-[11px]">à¤šà¤¾à¤¹à¥‡ à¤†à¤ª à¤¡à¥‰à¤•à¥à¤Ÿà¤° à¤¹à¥‹à¤‚, à¤µà¤•à¥€à¤² à¤¹à¥‹à¤‚ à¤¯à¤¾ à¤®à¤¾à¤°à¥à¤•à¥‡à¤Ÿà¤° â€” à¤¡à¥‡à¤Ÿà¤¾ à¤¦à¥‡à¤–à¤•à¤° à¤¸à¤¹à¥€ à¤«à¥ˆà¤¸à¤²à¤¾ à¤²à¥‡à¤¨à¤¾ 2026 à¤•à¥€ à¤¸à¤¬à¤¸à¥‡ à¤ªà¥à¤°à¥€à¤®à¤¿à¤¯à¤® à¤®à¤¾à¤‚à¤— à¤¹à¥ˆà¥¤</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="font-black text-indigo-700 text-xs">4. LinkedIn &amp; Personal Branding:</span>
                  <p className="text-slate-600 text-[11px]">à¤•à¥‰à¤²à¥‡à¤œ à¤•à¥‡ à¤¦à¥‚à¤¸à¤°à¥‡ à¤¸à¤¾à¤² à¤¸à¥‡ à¤¹à¥€ à¤…à¤ªà¤¨à¥‡ à¤ªà¥à¤°à¥‹à¤œà¥‡à¤•à¥à¤Ÿà¥à¤¸ à¤”à¤° à¤•à¤¾à¤® à¤•à¥‹ à¤‘à¤¨à¤²à¤¾à¤‡à¤¨ à¤¶à¥‡à¤¯à¤° à¤•à¤°à¤¨à¤¾à¥¤ à¤†à¤œ 70% à¤…à¤šà¥à¤›à¥€ à¤¨à¥Œà¤•à¤°à¤¿à¤¯à¤¾à¤‚ à¤¬à¤¿à¤¨à¤¾ à¤°à¤¿à¤œà¥à¤¯à¥‚à¤®à¥‡, à¤¡à¤¾à¤¯à¤°à¥‡à¤•à¥à¤Ÿ à¤ªà¥à¤°à¥‹à¤«à¤¾à¤‡à¤² à¤¸à¥‡ à¤®à¤¿à¤²à¤¤à¥€ à¤¹à¥ˆà¤‚à¥¤</p>
                </div>
              </div>
            </div>

            {/* Outdated Degrees Warning */}
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1">
              <span className="font-bold uppercase text-[10px] tracking-wider">âš ï¸ à¤šà¥‡à¤¤à¤¾à¤µà¤¨à¥€: à¤•à¤¿à¤¨ à¤ªà¥à¤°à¤¾à¤¨à¥€ à¤¡à¤¿à¤—à¥à¤°à¤¿à¤¯à¥‹à¤‚ à¤•à¥€ à¤®à¤¾à¤‚à¤— à¤˜à¤Ÿ à¤°à¤¹à¥€ à¤¹à¥ˆ?</span>
              <p className="text-[11px] leading-relaxed text-slate-700">
                à¤ªà¤¾à¤°à¤‚à¤ªà¤°à¤¿à¤• à¤œà¥‡à¤¨à¥‡à¤°à¤¿à¤• B.A/B.Sc à¤œà¤¿à¤¸à¤®à¥‡à¤‚ à¤•à¥‹à¤ˆ à¤ªà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤¿à¤•à¤² à¤¸à¥à¤•à¤¿à¤² à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆ, à¤¯à¤¾ à¤µà¥‹ à¤‡à¤‚à¤œà¥€à¤¨à¤¿à¤¯à¤°à¤¿à¤‚à¤— à¤•à¥‰à¤²à¥‡à¤œ à¤œà¤¿à¤¨à¤®à¥‡à¤‚ à¤•à¥‹à¤ˆ à¤²à¥ˆà¤¬ à¤¯à¤¾ à¤ªà¥à¤²à¥‡à¤¸à¤®à¥‡à¤‚à¤Ÿ à¤°à¤¿à¤•à¥‰à¤°à¥à¤¡ à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆ, à¤µà¤¹à¤¾à¤‚ à¤¸à¤¿à¤°à¥à¤« à¤¡à¤¿à¤—à¥à¤°à¥€ à¤•à¥‡ à¤²à¤¿à¤ 4 à¤¸à¤¾à¤² à¤—à¤‚à¤µà¤¾à¤¨à¥‡ à¤¸à¥‡ à¤¬à¤šà¥‡à¤‚à¥¤ à¤¡à¤¿à¤—à¥à¤°à¥€ à¤•à¥‡ à¤¸à¤¾à¤¥ à¤ªà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤¿à¤•à¤² à¤ªà¥‹à¤°à¥à¤Ÿà¤«à¥‹à¤²à¤¿à¤¯à¥‹ à¤…à¤¨à¤¿à¤µà¤¾à¤°à¥à¤¯ à¤¹à¥ˆà¥¤
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Industry Analytics &amp; Future Skills Cell</span>
            <span className="font-bold text-slate-900">Page 12 of 15 Â· Salary Reality Check</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 13: 2-YEAR MONTH-BY-MONTH ACTION CHECKLIST (POSTER)                  */}
        {/* ========================================================================= */}
        <div id="page-13" className="pdf-page flex flex-col justify-between">
          <div className="space-y-5">
            <div className="border-b-2 border-slate-900 pb-2">
              <span className="text-xs font-mono font-extrabold text-amber-700 uppercase tracking-widest">
                STUDY TABLE POSTER Â· 2-YEAR MASTER CHECKLIST
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                2-Year Month-by-Month Action Checklist (11th &amp; 12th)
              </h2>
              <p className="text-xs text-slate-600">à¤‡à¤¸ à¤ªà¥‡à¤œ à¤•à¥‹ à¤ªà¥à¤°à¤¿à¤‚à¤Ÿ à¤•à¤°à¤•à¥‡ à¤›à¤¾à¤¤à¥à¤° à¤…à¤ªà¤¨à¥€ à¤¸à¥à¤Ÿà¤¡à¥€ à¤Ÿà¥‡à¤¬à¤² à¤•à¥‡ à¤¸à¤¾à¤®à¤¨à¥‡ à¤¦à¥€à¤µà¤¾à¤° à¤ªà¤° à¤šà¤¿à¤ªà¤•à¤¾à¤à¤‚</p>
            </div>

            {/* 4 Quarter Pillars */}
            <div className="space-y-3 text-xs">
              {/* Pillar 1 */}
              <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-700 text-white font-mono">
                  CLASS 11 Â· MONTH 1 TO 6 (FOUNDATION &amp; HABIT FORMATION)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>â¬œ <b>Month 1-2:</b> à¤¸à¥à¤•à¥‚à¤² à¤•à¥‡ 5 à¤®à¥à¤–à¥à¤¯ à¤µà¤¿à¤·à¤¯à¥‹à¤‚ à¤•à¥‡ NCERT à¤¬à¥‡à¤¸à¤¿à¤• à¤•à¥‰à¤¨à¥à¤¸à¥‡à¤ªà¥à¤Ÿà¥à¤¸ à¤•à¥‹ à¤¬à¤¿à¤¨à¤¾ à¤¬à¥ˆà¤•à¤²à¥‰à¤— à¤•à¥‡ à¤ªà¥‚à¤°à¤¾ à¤•à¤°à¤¨à¤¾à¥¤</li>
                  <li>â¬œ <b>Month 3-4:</b> à¤¹à¤° à¤šà¥ˆà¤ªà¥à¤Ÿà¤° à¤•à¥‡ à¤«à¥‰à¤°à¥à¤®à¥‚à¤²à¤¾ à¤¶à¥‰à¤°à¥à¤Ÿ-à¤¨à¥‹à¤Ÿà¥à¤¸ à¤¬à¤¨à¤¾à¤¨à¤¾ à¤”à¤° à¤¹à¤«à¥à¤¤à¥‡ à¤®à¥‡à¤‚ 15 à¤˜à¤‚à¤Ÿà¥‡ à¤¸à¥‡à¤²à¥à¤«-à¤¸à¥à¤Ÿà¤¡à¥€ à¤«à¤¿à¤•à¥à¤¸ à¤•à¤°à¤¨à¤¾à¥¤</li>
                  <li>â¬œ <b>Month 5-6:</b> à¤ªà¤¹à¤²à¥‡ à¤¹à¤¾à¤«-à¤ˆà¤¯à¤°à¤²à¥€ à¤à¤—à¥à¤œà¤¾à¤® à¤•à¤¾ à¤à¤¨à¤¾à¤²à¤¿à¤¸à¤¿à¤¸ à¤”à¤° à¤•à¤®à¤œà¥‹à¤° à¤šà¥ˆà¤ªà¥à¤Ÿà¤°à¥à¤¸ à¤•à¥€ à¤…à¤²à¤— à¤¸à¥‡ à¤°à¥€-à¤¸à¥à¤Ÿà¤¡à¥€à¥¤</li>
                </ul>
              </div>

              {/* Pillar 2 */}
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-700 text-white font-mono">
                  CLASS 11 Â· MONTH 7 TO 12 (BACKLOG CLEARANCE &amp; COMPETITIVE SEED)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>â¬œ <b>Month 7-8:</b> 11à¤µà¥€à¤‚ à¤•à¥‡ à¤•à¤ à¤¿à¤¨ à¤šà¥ˆà¤ªà¥à¤Ÿà¤°à¥à¤¸ à¤•à¤¾ à¤°à¤¿à¤µà¥€à¤œà¤¨ + 1 à¤•à¥‰à¤®à¥à¤ªà¤¿à¤Ÿà¤¿à¤Ÿà¤¿à¤µ à¤¬à¥à¤• à¤¸à¥‰à¤²à¥à¤µ à¤•à¤°à¤¨à¤¾ à¤¶à¥à¤°à¥‚ à¤•à¤°à¤¨à¤¾à¥¤</li>
                  <li>â¬œ <b>Month 9-10:</b> 11à¤µà¥€à¤‚ à¤•à¥‡ à¤«à¤¾à¤‡à¤¨à¤² à¤¬à¥‹à¤°à¥à¤¡à¥à¤¸ à¤ªà¤° 100% à¤«à¥‹à¤•à¤¸ à¤¤à¤¾à¤•à¤¿ 11à¤µà¥€à¤‚ à¤•à¤¾ à¤•à¥‹à¤ˆ à¤Ÿà¥‰à¤ªà¤¿à¤• à¤•à¤®à¤œà¥‹à¤° à¤¨ à¤°à¤¹à¥‡à¥¤</li>
                  <li>â¬œ <b>Month 11-12:</b> 11à¤µà¥€à¤‚ à¤–à¤¤à¥à¤® à¤¹à¥‹à¤¤à¥‡ à¤¹à¥€ 15 à¤¦à¤¿à¤¨ à¤•à¤¾ à¤¬à¥à¤°à¥‡à¤• + 12à¤µà¥€à¤‚ à¤•à¥‡ à¤ªà¤¹à¤²à¥‡ 2 à¤šà¥ˆà¤ªà¥à¤Ÿà¤°à¥à¤¸ à¤•à¥€ à¤à¤¡à¤µà¤¾à¤‚à¤¸ à¤°à¥€à¤¡à¤¿à¤‚à¤—à¥¤</li>
                </ul>
              </div>

              {/* Pillar 3 */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-700 text-white font-mono">
                  CLASS 12 Â· MONTH 1 TO 6 (80% SYLLABUS FINISH &amp; MOCKS)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>â¬œ <b>Month 1-3:</b> 12à¤µà¥€à¤‚ à¤•à¤¾ 50% à¤¸à¤¿à¤²à¥‡à¤¬à¤¸ à¤–à¤¤à¥à¤® à¤•à¤°à¤¨à¤¾; à¤¸à¥à¤•à¥‚à¤² à¤ªà¥à¤°à¥ˆà¤•à¥à¤Ÿà¤¿à¤•à¤²à¥à¤¸ à¤•à¥‹ à¤¸à¤®à¤¯ à¤ªà¤° à¤¸à¤¬à¤®à¤¿à¤Ÿ à¤•à¤°à¤¨à¤¾à¥¤</li>
                  <li>â¬œ <b>Month 4-6:</b> à¤…à¤•à¥à¤Ÿà¥‚à¤¬à¤° à¤¤à¤• 12à¤µà¥€à¤‚ à¤•à¤¾ à¤ªà¥‚à¤°à¤¾ à¤¬à¥‹à¤°à¥à¤¡ à¤¸à¤¿à¤²à¥‡à¤¬à¤¸ à¤–à¤¤à¥à¤® à¤•à¤° à¤²à¥‡à¤¨à¤¾ à¤¤à¤¾à¤•à¤¿ à¤†à¤—à¥‡ à¤•à¥‡à¤µà¤² à¤°à¤¿à¤µà¥€à¤œà¤¨ à¤°à¤¹à¥‡à¥¤</li>
                </ul>
              </div>

              {/* Pillar 4 */}
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-700 text-white font-mono">
                  CLASS 12 Â· MONTH 7 TO 12 (PRE-BOARDS, PYQs &amp; ENTRANCE SPRINTS)
                </span>
                <ul className="space-y-1 text-slate-700 text-[11px] pt-1">
                  <li>â¬œ <b>Month 7-8:</b> à¤ªà¤¿à¤›à¤²à¥‡ 10 à¤¸à¤¾à¤² à¤•à¥‡ à¤ªà¥à¤°à¥€à¤µà¤¿à¤¯à¤¸ à¤ˆà¤¯à¤° à¤ªà¥‡à¤ªà¤°à¥à¤¸ (PYQs) 3 à¤˜à¤‚à¤Ÿà¥‡ à¤•à¤¾ à¤Ÿà¤¾à¤‡à¤®à¤° à¤²à¤—à¤¾à¤•à¤° à¤¹à¤² à¤•à¤°à¤¨à¤¾à¥¤</li>
                  <li>â¬œ <b>Month 9-10:</b> à¤¬à¥‹à¤°à¥à¤¡ à¤à¤—à¥à¤œà¤¾à¤®à¥à¤¸ à¤®à¥‡à¤‚ 85%+ à¤¸à¥à¤•à¥‹à¤° à¤¸à¥à¤¨à¤¿à¤¶à¥à¤šà¤¿à¤¤ à¤•à¤°à¤¨à¤¾ + à¤à¤‚à¤Ÿà¥à¤°à¥‡à¤‚à¤¸ à¤à¤—à¥à¤œà¤¾à¤® à¤«à¥‰à¤°à¥à¤®à¥à¤¸ à¤•à¥€ à¤¸à¤®à¤¯ à¤ªà¤° à¤«à¤¾à¤‡à¤²à¤¿à¤‚à¤—à¥¤</li>
                  <li>â¬œ <b>Month 11-12:</b> CUET / JEE / NEET / CLAT / NID à¤•à¥‡ à¤«à¤¾à¤‡à¤¨à¤² à¤®à¥‰à¤• à¤Ÿà¥‡à¤¸à¥à¤Ÿà¥à¤¸ à¤”à¤° à¤¶à¤¾à¤‚à¤¤ à¤¦à¤¿à¤®à¤¾à¤— à¤¸à¥‡ à¤à¤—à¥à¤œà¤¼à¤¾à¤®à¥¤</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· 2-Year Execution Action Plan</span>
            <span className="font-bold text-slate-900">Page 13 of 15 Â· Action Checklist</span>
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
                Parent College Budget &amp; ROI Guide (à¤¸à¤°à¤•à¤¾à¤°à¥€ vs à¤ªà¥à¤°à¤¾à¤‡à¤µà¥‡à¤Ÿ)
              </h2>
              <p className="text-xs text-slate-600">4 à¤¸à¤¾à¤² à¤•à¥€ à¤ªà¤¢à¤¼à¤¾à¤ˆ, à¤¹à¥‰à¤¸à¥à¤Ÿà¤² à¤–à¤°à¥à¤š, à¤à¤œà¥à¤•à¥‡à¤¶à¤¨ à¤²à¥‹à¤¨ (à¤µà¤¿à¤¦à¥à¤¯à¤¾à¤²à¤•à¥à¤·à¥à¤®à¥€) à¤”à¤° à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤¸à¥à¤•à¥‰à¤²à¤°à¤¶à¤¿à¤ªà¥à¤¸</p>
            </div>

            {/* Govt vs Private Cost Comparison Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 text-xs shadow-sm">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2.5 font-heading">à¤•à¥‰à¤²à¥‡à¤œ à¤•à¤¾ à¤ªà¥à¤°à¤•à¤¾à¤°</th>
                    <th className="p-2.5 font-heading">4-à¤¸à¤¾à¤² à¤•à¥€ à¤•à¥à¤² à¤«à¥€à¤¸</th>
                    <th className="p-2.5 font-heading">à¤¹à¥‰à¤¸à¥à¤Ÿà¤² à¤µ à¤°à¤¹à¤¨à¥‡ à¤•à¤¾ à¤–à¤°à¥à¤š</th>
                    <th className="p-2.5 font-heading">à¤”à¤¸à¤¤ à¤ªà¥à¤²à¥‡à¤¸à¤®à¥‡à¤‚à¤Ÿ (CTC)</th>
                    <th className="p-2.5 font-heading">ROI à¤°à¤¿à¤•à¤µà¤°à¥€ à¤¸à¤®à¤¯</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="bg-emerald-50/50">
                    <td className="p-2.5 font-bold text-emerald-950">à¤Ÿà¥‰à¤ª à¤¸à¤°à¤•à¤¾à¤°à¥€ (IIT/NIT/DU/NLU)</td>
                    <td className="p-2.5 font-mono font-bold">â‚¹2.5L â€“ â‚¹8.0L</td>
                    <td className="p-2.5 font-mono">â‚¹2.0L â€“ â‚¹4.0L</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-700">â‚¹12.0L â€“ â‚¹22.0L</td>
                    <td className="p-2.5 font-bold text-emerald-800">à¤®à¤¾à¤¤à¥à¤° 6 à¤¸à¥‡ 12 à¤®à¤¹à¥€à¤¨à¥‡</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2.5 font-bold text-indigo-950">à¤Ÿà¤¿à¤¯à¤°-1 à¤ªà¥à¤°à¤¾à¤‡à¤µà¥‡à¤Ÿ (BITS/Manipal/Symbiosis)</td>
                    <td className="p-2.5 font-mono font-bold">â‚¹16.0L â€“ â‚¹24.0L</td>
                    <td className="p-2.5 font-mono">â‚¹5.0L â€“ â‚¹8.0L</td>
                    <td className="p-2.5 font-mono font-bold text-indigo-700">â‚¹10.0L â€“ â‚¹16.0L</td>
                    <td className="p-2.5 text-slate-700 font-semibold">2 à¤¸à¥‡ 3 à¤¸à¤¾à¤²</td>
                  </tr>
                  <tr className="bg-rose-50/50">
                    <td className="p-2.5 font-bold text-rose-950">à¤²à¥‹à¤•à¤² à¤ªà¥à¤°à¤¾à¤‡à¤µà¥‡à¤Ÿ à¤•à¥‰à¤²à¥‡à¤œ (à¤¬à¤¿à¤¨à¤¾ à¤¬à¥à¤°à¤¾à¤‚à¤¡)</td>
                    <td className="p-2.5 font-mono font-bold">â‚¹6.0L â€“ â‚¹12.0L</td>
                    <td className="p-2.5 font-mono">â‚¹3.0L â€“ â‚¹5.0L</td>
                    <td className="p-2.5 font-mono font-bold text-rose-700">â‚¹3.0L â€“ â‚¹4.5L</td>
                    <td className="p-2.5 font-bold text-rose-800">4 à¤¸à¥‡ 6 à¤¸à¤¾à¤² (à¤–à¤°à¤¾à¤¬ ROI)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Education Loan Portal Guide */}
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-indigo-950 uppercase font-heading text-xs">
                  ðŸ¦ Vidya Lakshmi Portal (Govt of India Education Loan):
                </span>
                <span className="font-bold text-indigo-700 text-[11px]">www.vidyalakshmi.co.in</span>
              </div>
              <p className="text-slate-700 leading-relaxed text-[11px]">
                à¤­à¤¾à¤°à¤¤ à¤¸à¤°à¤•à¤¾à¤° à¤•à¥‡ à¤¨à¤¿à¤¯à¤® à¤…à¤¨à¥à¤¸à¤¾à¤° <b>â‚¹7.5 à¤²à¤¾à¤– à¤¤à¤• à¤•à¥‡ à¤¶à¤¿à¤•à¥à¤·à¤¾ à¤‹à¤£ à¤ªà¤° à¤•à¤¿à¤¸à¥€ à¤­à¥€ à¤¤à¤°à¤¹ à¤•à¥€ à¤—à¤¾à¤°à¤‚à¤Ÿà¥€ (Collateral Security) à¤•à¥€ à¤†à¤µà¤¶à¥à¤¯à¤•à¤¤à¤¾ à¤¨à¤¹à¥€à¤‚ à¤¹à¥‹à¤¤à¥€</b>à¥¤ à¤¯à¤¦à¤¿ à¤ªà¤°à¤¿à¤µà¤¾à¤° à¤•à¥€ à¤µà¤¾à¤°à¥à¤·à¤¿à¤• à¤†à¤¯ â‚¹4.5 à¤²à¤¾à¤– à¤¸à¥‡ à¤•à¤® à¤¹à¥ˆ, à¤¤à¥‹ &quot;CSIS à¤¸à¥à¤•à¥€à¤®&quot; à¤•à¥‡ à¤¤à¤¹à¤¤ à¤ªà¤¢à¤¼à¤¾à¤ˆ à¤•à¥€ à¤…à¤µà¤§à¤¿ à¤•à¥‡ à¤¦à¥Œà¤°à¤¾à¤¨ à¤¬à¥à¤¯à¤¾à¤œ à¤ªà¤° 100% à¤¸à¤¬à¥à¤¸à¤¿à¤¡à¥€ (Subsidy) à¤®à¤¿à¤²à¤¤à¥€ à¤¹à¥ˆà¥¤
              </p>
            </div>

            {/* Scholarships Grid */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <span className="font-black text-slate-900 uppercase text-xs font-heading">
                ðŸŽ“ 3 à¤ªà¥à¤°à¤®à¥à¤– à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤µ à¤°à¤¾à¤·à¥à¤Ÿà¥à¤°à¥€à¤¯ à¤¸à¥à¤•à¥‰à¤²à¤°à¤¶à¤¿à¤ªà¥à¤¸:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <p className="font-bold text-indigo-900">National Scholarship Portal (NSP):</p>
                  <p className="text-slate-600">scholarships.gov.in â€” à¤®à¥‡à¤°à¤¿à¤Ÿ à¤µ à¤µà¤°à¥à¤— à¤…à¤¨à¥à¤¸à¤¾à¤° à¤•à¥‰à¤²à¥‡à¤œ à¤Ÿà¥à¤¯à¥‚à¤¶à¤¨ à¤«à¥€à¤¸ à¤®à¥‡à¤‚ â‚¹20,000 à¤¸à¥‡ â‚¹50,000 à¤ªà¥à¤°à¤¤à¤¿ à¤µà¤°à¥à¤·à¥¤</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <p className="font-bold text-indigo-900">PM-USP Higher Education Scheme:</p>
                  <p className="text-slate-600">12à¤µà¥€à¤‚ à¤¬à¥‹à¤°à¥à¤¡ à¤®à¥‡à¤‚ à¤Ÿà¥‰à¤ª 20th à¤ªà¤°à¤¸à¥‡à¤‚à¤Ÿà¤¾à¤‡à¤² à¤†à¤¨à¥‡ à¤µà¤¾à¤²à¥‡ à¤®à¥‡à¤§à¤¾à¤µà¥€ à¤›à¤¾à¤¤à¥à¤°à¥‹à¤‚ à¤•à¥‹ à¤•à¥‰à¤²à¥‡à¤œ à¤•à¥‡ à¤²à¤¿à¤ à¤¸à¤¾à¤²à¤¾à¤¨à¤¾ â‚¹12,000â€“â‚¹20,000à¥¤</p>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <p className="font-bold text-indigo-900">State Govt Fee Waivers:</p>
                  <p className="text-slate-600">à¤®à¤¹à¤¾à¤°à¤¾à¤·à¥à¤Ÿà¥à¤°, à¤¯à¥‚à¤ªà¥€, à¤¦à¤¿à¤²à¥à¤²à¥€, à¤¬à¤‚à¤—à¤¾à¤² à¤†à¤¦à¤¿ à¤°à¤¾à¤œà¥à¤¯à¥‹à¤‚ à¤®à¥‡à¤‚ à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤•à¥‰à¤²à¥‡à¤œ à¤®à¥‡à¤‚ à¤•à¤® à¤†à¤¯ à¤µà¤¾à¤²à¥‡ à¤›à¤¾à¤¤à¥à¤°à¥‹à¤‚ à¤•à¥€ 50-100% à¤«à¥€à¤¸ à¤›à¥‚à¤Ÿà¥¤</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· Family Financial Planning Wing</span>
            <span className="font-bold text-slate-900">Page 14 of 15 Â· College Budget &amp; Loan Guide</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 15: REFERRAL CLUB, STATUTORY SEAL & CONTACT                          */}
        {/* ========================================================================= */}
        <div id="page-15" className="pdf-page flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b-2 border-slate-900 pb-3 text-center space-y-1">
              <span className="px-3.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-xs uppercase font-heading">
                ðŸŽ Brainorax Student Club &amp; Verification
              </span>
              <h2 className="text-2xl font-black font-heading text-slate-900">
                Apne Doston Ko Share Karein &amp; Payout Kamaein
              </h2>
              <p className="text-xs text-slate-600">Refer &amp; Earn â‚¹9 Per Paid Referral Â· Direct UPI at 10 Referrals (â‚¹90)</p>
            </div>

            {/* Big Referral Banner */}
            <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-950 to-slate-950 text-white p-6 text-center space-y-3 shadow-xl">
              <p className="text-xs font-bold text-amber-300 uppercase tracking-widest font-mono">Aapka Unique Referral Code</p>
              <div className="inline-block bg-white text-slate-950 font-black text-3xl font-mono px-8 py-3 rounded-2xl shadow-lg border-2 border-amber-400">
                {refCode}
              </div>
              <p className="text-xs text-indigo-200 max-w-md mx-auto">
                à¤œà¤¬ à¤­à¥€ à¤†à¤ªà¤•à¤¾ à¤•à¥‹à¤ˆ à¤¦à¥‹à¤¸à¥à¤¤ à¤†à¤ªà¤•à¥‡ à¤•à¥‹à¤¡ à¤¸à¥‡ 100-Question Test à¤¯à¤¾ Career Guide Book à¤…à¤¨à¤²à¥‰à¤• à¤•à¤°à¥‡à¤—à¤¾, à¤†à¤ªà¤•à¥‡ Brainorax Wallet à¤®à¥‡à¤‚ à¤¤à¥à¤°à¤‚à¤¤ <b>â‚¹9</b> à¤•à¥à¤°à¥‡à¤¡à¤¿à¤Ÿ à¤¹à¥‹à¤‚à¤—à¥‡à¥¤
              </p>
              <div className="pt-2 flex items-center justify-center gap-4 text-xs font-bold text-cyan-300">
                <span>3 Friends = â‚¹27</span>
                <span>â€¢</span>
                <span>10 Friends = â‚¹90 (Direct Bank/UPI)</span>
                <span>â€¢</span>
                <span>Unlimited Referrals</span>
              </div>
            </div>

            {/* Official Digital Seal & QR Code Simulation */}
            <div className="p-6 rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-left text-xs">
                <span className="font-mono text-[10px] font-black uppercase text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">
                  DIGITAL RECORD AUTHENTICITY
                </span>
                <h4 className="text-sm font-black text-slate-900">Official Psychometric Certificate ID:</h4>
                <p className="font-mono text-[11px] text-slate-600">HASH: BAX-{user.id.slice(0, 8).toUpperCase()}-2026-VAL</p>
                <p className="text-[11px] text-slate-500">
                  Issued to: <b>{user.name}</b> (Class {user.classGrade}) Â· Verified via Brainorax Engine
                </p>
              </div>

              {/* Verified Badge Graphic */}
              <div className="w-24 h-24 rounded-2xl bg-white border-2 border-indigo-500 flex flex-col items-center justify-center text-center p-2 shadow-md shrink-0">
                <span className="text-2xl">ðŸ›¡ï¸</span>
                <span className="text-[9px] font-black text-indigo-900 uppercase font-mono mt-1">VERIFIED</span>
                <span className="text-[8px] font-bold text-slate-500">NEP 2020</span>
              </div>
            </div>

            {/* Statutory Disclaimer & Support */}
            <div className="space-y-2 text-[11px] text-slate-500 text-center leading-relaxed">
              <p>
                <b>*Statutory Guidance Notice:</b> This booklet provides scientific and psychometric career recommendations based on RIASEC &amp; Multiple Intelligence models to assist decision-making. It is not an irreversible verdict. Salary figures and cutoff estimates are based on 2026 industry approximations.
              </p>
              <p>
                Corporate Division: <b>Brainorax â€” A product by Zodark Digital</b> (<a href="https://www.zodark.in" target="_blank" rel="noopener noreferrer" className="underline font-bold text-indigo-600">www.zodark.in</a>).<br />
                Support &amp; Student Inquiries: <span className="font-bold text-slate-700">support@brainorax.in</span>
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Brainorax AI Â· End of Official Publication Â· Â© 2026</span>
            <span className="font-bold text-slate-900">Page 15 of 15 Â· Certification</span>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
