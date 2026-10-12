import { ALL_QUESTIONS } from "../lib/questions";
import { computeReport } from "../lib/report";
import type { Assessment, CareerRec } from "../lib/types";

console.log("==========================================================================");
console.log("READ-ONLY PDF CONTENT AUDIT & TEXT VERIFICATION");
console.log("==========================================================================");

function getCareerPathwayDetails(c: CareerRec) {
  const cluster = (c.cluster || "").toLowerCase();
  const title = (c.title || "").toLowerCase();

  let degreeTracks = "";
  let entranceExams = "";
  let salaryRange = "";
  let year1Syllabus = "";
  let year2Syllabus = "";
  let year3Syllabus = "";
  let year4Syllabus = "";

  if (cluster.includes("healthcare") || title.includes("pcb") || title.includes("medicine")) {
    degreeTracks = "Govt MBBS (5.5 Yrs) | BAMS/BHMS (5.5 Yrs) | B.Sc Biotech/Nursing (3-4 Yrs) | Abroad MBBS";
    entranceExams = "• NEET-UG: Target Score 650+ for Govt MBBS | Target 520+ for BAMS/BHMS (Estimates)\n• AIIMS & State Counselling: Target Rank < 5000 for Top Govt Medical Institutes (Estimates)";
    salaryRange = "RS 5.8 LPA - RS 14.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Human Anatomy, Physiology, Biochemistry & Medical Ethics";
    year2Syllabus = "Pathology, Pharmacology, Microbiology & Forensic Medicine";
    year3Syllabus = "Community Medicine, Ophthalmology, ENT & Clinical Rotation";
    year4Syllabus = "General Medicine, Surgery, Pediatrics & 1-Year Internship";
  } else if (cluster.includes("commerce") || title.includes("commerce") || title.includes("ca")) {
    degreeTracks = "B.Com (Hons) (3 Yrs) | BBA Finance (3 Yrs) | CA (Chartered Accountancy) | CMA / CS";
    entranceExams = "• CUET-UG: Target Score 780+/800 for Top DU Colleges (SRCC, Hindu, Hansraj) (Estimates)\n• CA Foundation: Target 250+ Marks | IPMAT: Target IIM Indore 5-Year Integrated Program (Estimates)";
    salaryRange = "RS 5.5 LPA - RS 15.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Financial Accounting, Microeconomics, Business Law & Statistics";
    year2Syllabus = "Corporate Accounting, Income Tax, Macroeconomics & Costing";
    year3Syllabus = "Financial Management, Auditing, Corporate Governance & GST";
    year4Syllabus = "Advanced Financial Reporting, Investment Analysis & Valuation";
  } else if (cluster.includes("arts") || title.includes("humanities") || title.includes("law")) {
    degreeTracks = "BA LLB (5 Yrs Integrated) | BA Pol Sci/Econ (3-4 Yrs) | BJMC Journalism (3 Yrs)";
    entranceExams = "• CLAT / AILET: Target All India Rank < 500 for Top National Law Universities (NLUs) (Estimates)\n• CUET-UG: Target 750+ Score for Top Central Universities & Public Policy Programs (Estimates)";
    salaryRange = "RS 4.8 LPA - RS 12.5 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Constitutional Law, Political Theory, Legal Methods & Microeconomics";
    year2Syllabus = "Law of Torts, Criminal Law (IPC), Macroeconomics & Sociology";
    year3Syllabus = "Corporate Law, Public International Law, Administrative Law & Moots";
    year4Syllabus = "Jurisprudence, Intellectual Property Rights & Legal Internship";
  } else if (cluster.includes("creative") || title.includes("design")) {
    degreeTracks = "B.Des Communication/UI/UX (4 Yrs) | B.FA Visual Arts (4 Yrs) | B.Sc Animation (3 Yrs)";
    entranceExams = "• NID DAT / NIFT / UCEED: Target Rank < 500 for NID Ahmedabad & Top NIFT Campuses (Estimates)\n• Portfolio Review: Studio test, 3D modeling, & design aptitude evaluation";
    salaryRange = "RS 5.0 LPA - RS 14.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Design Fundamentals, Drawing & Visualization, Color Theory & Materials";
    year2Syllabus = "UI/UX Design, Typography, Graphic Design & Digital Illustration";
    year3Syllabus = "Interaction Design, Motion Graphics, User Research & Design Systems";
    year4Syllabus = "Industry Client Projects, Portfolio Development & Capstone Showcase";
  } else if (cluster.includes("diploma") || title.includes("diploma") || title.includes("technician")) {
    degreeTracks = "Polytechnic Diploma in Engg (3 Yrs - Lateral B.Tech Entry) | ITI Trade Certifications (1-2 Yrs)";
    entranceExams = "• State Polytechnic Entrance (JEECUP/DTE): Target Rank < 2000 for Govt Polytechnics (Estimates)\n• Skill Assessment: Practical workshop demonstration & technical aptitude test";
    salaryRange = "RS 3.8 LPA - RS 8.5 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Applied Science, Workshop Technology, Engineering Drawing & Basic Electrical";
    year2Syllabus = "CAD Drafting, Manufacturing Processes, Electronics & Maintenance";
    year3Syllabus = "Industrial Automation, CNC Operation, Quality Control & 6-Month Apprenticeship";
    year4Syllabus = "Lateral B.Tech Direct 2nd Year Entry / Advanced Technician Certification";
  } else if (cluster.includes("business") || title.includes("entrepreneur")) {
    degreeTracks = "BBA Entrepreneurship (3 Yrs) | B.Com Startup Mgmt (3 Yrs) | IPMAT IIM (5 Yrs)";
    entranceExams = "• IPMAT / CUET-UG: Target Score for Top Business Schools & IIM Integrated Programs (Estimates)\n• Business Plan Pitch: Mini startup project validation & case study solving";
    salaryRange = "RS 6.0 LPA - RS 16.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Principles of Management, Business Economics, Financial Accounting & Marketing";
    year2Syllabus = "Marketing Management, Operations, Supply Chain & Entrepreneurial Finance";
    year3Syllabus = "Venture Creation, Business Model Canvas, Pitching & Investor Funding";
    year4Syllabus = "Incubation Support, Real Market Venture Execution & Business Scaling";
  } else if (cluster.includes("technology") || title.includes("software") || title.includes("ai")) {
    degreeTracks = "B.Tech AI & Data Science / IT (4 Yrs) | BCA Software Dev (3 Yrs) | B.Sc Computer Science (3-4 Yrs)";
    entranceExams = "• JEE Main: Target Score 98.5+ Percentile for Top NITs/IIITs CS/AI (Estimates)\n• State CET / BITSAT: Target Score 290+ for BITS Pilani CS/AI Track (Estimates)";
    salaryRange = "RS 7.0 LPA - RS 20.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Programming in Python/C++, Discrete Mathematics, CAD & Data Structures Intro";
    year2Syllabus = "Object Oriented Programming, DBMS & SQL, Data Structures & Algorithms";
    year3Syllabus = "AI & Neural Networks, Operating Systems, Web & Cloud Systems, Summer Internship";
    year4Syllabus = "Machine Learning Engineering, System Architecture, Capstone AI Project & Campus Placement";
  } else {
    degreeTracks = "B.Tech Engineering (4 Yrs) | B.Sc Physics/Maths Hons (3-4 Yrs) | BS-MS Dual (5 Yrs)";
    entranceExams = "• JEE Main: Target Score 98.5+ Percentile for Top NITs & IIITs across India (Estimates)\n• JEE Advanced: Target All India Rank < 5000 for Premium IIT Degree seats (Estimates)";
    salaryRange = "RS 6.5 LPA - RS 18.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Engineering Physics, Applied Calculus, Computer Programming, CAD Graphics";
    year2Syllabus = "Thermodynamics, Differential Equations, Circuit Theory & Materials Science";
    year3Syllabus = "Numerical Methods, Core Engineering Electives, Lab Systems & Summer Internship";
    year4Syllabus = "Advanced Engineering Design, Major Capstone Project & Campus Placements";
  }

  return { degreeTracks, entranceExams, salaryRange, year1Syllabus, year2Syllabus, year3Syllabus, year4Syllabus };
}

const seniorQuestions = ALL_QUESTIONS.filter((q) => q.track === "senior");

// Profile A: Creative
const answersA: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.artistic || 0) * 2 + (opt.scores.social || 0) * 2 + (opt.scores.linguistic || 0) * 1.5 + (opt.scores.growth || 0);
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersA[q.id] = bestOpt;
});
const reportA = computeReport({
  id: "test_a", userId: "user_a", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersA, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}, ALL_QUESTIONS);

// Profile B: Technical
const answersB: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.logical || 0) * 3 + (opt.scores.numerical || 0) * 3 + (opt.scores.investigative || 0) * 2 + (opt.scores.realistic || 0);
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersB[q.id] = bestOpt;
});
const reportB = computeReport({
  id: "test_b", userId: "user_b", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersB, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}, ALL_QUESTIONS);

// Profile C: Commerce
const answersC: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.conventional || 0) * 3 + (opt.scores.enterprising || 0) * 3 + (opt.scores.numerical || 0) * 2;
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersC[q.id] = bestOpt;
});
const reportC = computeReport({
  id: "test_c", userId: "user_c", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersC, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}, ALL_QUESTIONS);

const profiles = [
  { name: "Profile A (Creative)", report: reportA },
  { name: "Profile B (Technical)", report: reportB },
  { name: "Profile C (Commerce)", report: reportC },
];

profiles.forEach(({ name, report }) => {
  console.log(`\n==========================================================================`);
  console.log(`BOOKLET CONTENT AUDIT: ${name.toUpperCase()}`);
  console.log(`==========================================================================`);

  console.log("\n--- PAGE 1: OVERVIEW & INTELLIGENCE PROFILE ---");
  console.log(`Executive Summary: ${report.summary}`);
  console.log("Strengths          :", report.strengths.join(" | "));

  const c1 = report.topCareers[0];
  const d1 = getCareerPathwayDetails(c1);

  console.log("\n--- PAGE 2: PRIMARY CATEGORY DEEP DIVE (#1 RECOMMENDATION) ---");
  console.log(`Primary Title      : #${1} ${c1.title} (${c1.match}% Match Rating)`);
  console.log(`Reason             : ${c1.reason}`);
  console.log(`Recommended Subjects: ${c1.subjects.join(", ")}`);
  console.log(`Degree Tracks      : ${d1.degreeTracks}`);
  console.log(`Entrance Cutoffs   : ${d1.entranceExams.replace(/\n/g, " / ")}`);
  console.log(`Salary Range       : ${d1.salaryRange}`);
  console.log(`Year 1 Syllabus    : ${d1.year1Syllabus}`);
  console.log(`Year 2 Syllabus    : ${d1.year2Syllabus}`);
  console.log(`Year 3 Syllabus    : ${d1.year3Syllabus}`);
  console.log(`Year 4 Syllabus    : ${d1.year4Syllabus}`);

  console.log("\n--- PAGE 3: SECONDARY/TERTIARY CATEGORIES & ACTION PLAN ---");
  report.topCareers.slice(1).forEach((c, idx) => {
    const d = getCareerPathwayDetails(c);
    console.log(`Category #${idx + 2}        : #${idx + 2} ${c.title} (${c.match}% Match)`);
    console.log(`  Subjects         : ${c.subjects.join(", ")}`);
    console.log(`  Degree Tracks    : ${d.degreeTracks}`);
  });
  console.log("Action Plan        :", report.roadmap.join(" -> "));
});

console.log("\n==========================================================================");
console.log("READ-ONLY PDF CONTENT AUDIT COMPLETE");
console.log("==========================================================================");
