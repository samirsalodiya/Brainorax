import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { getUserReferralCode } from "@/lib/referral";
import type { CareerRec } from "@/lib/types";
import jsPDF from "jspdf";

function cleanText(text: string): string {
  if (!text) return "";
  // Keep all characters including Hindi/Unicode — only remove PDF control chars
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
}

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
    // Science / PCM Track
    degreeTracks = "B.Tech Engineering (4 Yrs) | B.Sc Physics/Maths Hons (3-4 Yrs) | BS-MS Dual (5 Yrs)";
    entranceExams = "• JEE Main: Target Score 98.5+ Percentile for Top NITs & IIITs across India (Estimates)\n• JEE Advanced: Target All India Rank < 5000 for Premium IIT Degree seats (Estimates)";
    salaryRange = "RS 6.5 LPA - RS 18.0 LPA* [Indicative 2026 Industry Benchmark]";
    year1Syllabus = "Engineering Physics, Applied Calculus, Computer Programming, CAD Graphics";
    year2Syllabus = "Thermodynamics, Differential Equations, Circuit Theory & Materials Science";
    year3Syllabus = "Numerical Methods, Core Engineering Electives, Lab Systems & Summer Internship";
    year4Syllabus = "Advanced Engineering Design, Major Capstone Project & Campus Placements";
  }

  return {
    degreeTracks,
    entranceExams,
    salaryRange,
    year1Syllabus,
    year2Syllabus,
    year3Syllabus,
    year4Syllabus,
  };
}

export async function GET(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const isResultOnly = searchParams.get("kind") === "result";
  const lang = searchParams.get("lang") || "en";
  const isHindi = lang !== "en";

  const data = await withDb((db) => {
    const user = db.users.find((u) => u.id === sessionUser.id) || sessionUser;
    const assessment = [...db.assessments].reverse().find((a) => a.userId === sessionUser.id);
    return { user, assessment };
  });

  if (!data.user || !data.assessment?.report) {
    return new NextResponse("No report found", { status: 404 });
  }
  if (data.assessment.track === "parents" || data.assessment.track === "jobseeker") {
    return new NextResponse("This report is no longer available", { status: 404 });
  }

  const user = data.user;
  const r = data.assessment.report;
  const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const refCode = getUserReferralCode(user);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // =========================================================================
  // OPTION A: 1-PAGE FREE ASSESSMENT RESULT PDF (kind=result)
  // =========================================================================
  if (isResultOnly) {
    // Header Logo & Branding
    pdf.setFillColor(15, 23, 42); // Slate 900
    pdf.roundedRect(14, 10, 12, 12, 2.5, 2.5, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("A", 17.8, 18.2);

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text("BRAINORAX", 30, 16);

    pdf.setTextColor(79, 70, 229); // Indigo 600
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("FREE ASSESSMENT TEST RESULT SUMMARY", 30, 21);

    pdf.setTextColor(100, 116, 139);
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.text("Official Support: admin@brainorax.com  |  www.brainorax.com", 14, 27);

    // Right Header Student Box
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(120, 10, 76, 19, 2, 2, "FD");

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text(`STUDENT: ${cleanText(user.name).toUpperCase()}`, 123, 15);

    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(51, 65, 85);
    pdf.text(`Class ${user.classGrade}${user.schoolName ? ` · ${user.schoolName}` : ""}`, 123, 19);
    pdf.text(`Mobile: +91 ${user.phone}`, 123, 22.5);
    pdf.text(`Ref Code: ${refCode}  |  Date: ${dateStr}`, 123, 26);

    // Divider Line
    pdf.setDrawColor(15, 23, 42);
    pdf.setLineWidth(0.6);
    pdf.line(14, 31, 196, 31);

    // Score Transparency & Meaning Banner
    pdf.setFillColor(238, 242, 255);
    pdf.setDrawColor(199, 210, 254);
    pdf.roundedRect(14, 34, 182, 15, 2, 2, "FD");

    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("[NOTE] SCORE TRANSPARENCY & ASSESSMENT MEANING:", 17, 39);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(30, 27, 75);
    pdf.text("Scores reflect your current learning preferences and interest patterns from your 100-question response.", 17, 43.5);
    pdf.text("They are designed for self-discovery and exploration, not as rigid ability caps or fixed labels.", 17, 47);

    // Multiple Intelligence Profile
    let ry = 53;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "bold");
    pdf.text("MULTIPLE INTELLIGENCE PROFILE", 14, ry);

    ry += 5;
    r.miScores.forEach((mi) => {
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(51, 65, 85);
      pdf.text(cleanText(mi.label), 14, ry + 3.5);

      pdf.setFillColor(241, 245, 249);
      pdf.roundedRect(56, ry, 124, 5, 1.5, 1.5, "F");

      const fillW = Math.max(10, (mi.value / 100) * 124);
      pdf.setFillColor(79, 70, 229);
      pdf.roundedRect(56, ry, fillW, 5, 1.5, 1.5, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(7);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${mi.value}`, 56 + fillW - 7, ry + 3.5);

      ry += 6.5;
    });

    // Stream Selection Breakdown
    ry += 2;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "bold");
    pdf.text("STREAM SELECTION BREAKDOWN", 14, ry);

    ry += 5;
    const streamColors = [[16, 185, 129], [79, 70, 229], [245, 158, 11], [236, 72, 153]];
    let cx = 14;
    r.streamScores.forEach((st, idx) => {
      const rgb = streamColors[idx % streamColors.length];
      const barH = Math.max(6, (st.value / 100) * 16);
      const barY = ry + 22 - barH;

      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(cx, ry, 40, 30, 2.5, 2.5, "FD");

      pdf.setFillColor(rgb[0], rgb[1], rgb[2]);
      pdf.roundedRect(cx + 13, barY, 14, barH, 1.5, 1.5, "F");

      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(8.5);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${st.value}`, cx + 20, barY - 2, { align: "center" });

      pdf.setFontSize(8);
      pdf.text(cleanText(st.label), cx + 20, ry + 26, { align: "center" });

      cx += 47;
    });

    // Top 3 Recommendations Overview
    ry += 35;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "bold");
    pdf.text("TOP 3 CAREER & STREAM RECOMMENDATIONS OVERVIEW", 14, ry);

    ry += 5;
    r.topCareers.forEach((c, idx) => {
      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(203, 213, 225);
      pdf.roundedRect(14, ry, 182, 18, 2, 2, "FD");

      pdf.setTextColor(79, 70, 229);
      pdf.setFontSize(8.5);
      pdf.setFont("helvetica", "bold");
      pdf.text(`#${idx + 1} ${cleanText(c.title)} (${c.match}% Match)`, 18, ry + 5);

      pdf.setFontSize(7.5);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(51, 65, 85);
      pdf.text(`• Why this appeared: ${cleanText(c.reason)}`, 18, ry + 9.5);
      pdf.text(`• What to explore next: Try 1 hands-on mini project & review Class 11 core subject requirements.`, 18, ry + 14);

      ry += 21;
    });

    // Upgrade Banner to Rs 30 Career Guide Booklet (Festive 50% OFF)
    pdf.setFillColor(15, 23, 42);
    pdf.roundedRect(14, ry, 182, 22, 3, 3, "F");

    pdf.setTextColor(103, 232, 249); // Cyan 300
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text("[FESTIVE 50% OFF] UNLOCK YOUR FULL RS 30 CAREER GUIDE BOOKLET (WAS RS 60)!", 18, ry + 6);

    pdf.setTextColor(241, 245, 249);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "normal");
    pdf.text("Get complete Class 11-12 Subject Combinations, 4-Year Year-by-Year Semester Syllabus Roadmaps,", 18, ry + 11);
    pdf.text("College Entrance Exam Cutoffs (JEE/NEET/CUET/CLAT), 2026 Expected LPA Salary Packages, and 30-Day Action Plan!", 18, ry + 15);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(250, 204, 21); // Amber 400
    pdf.text("Festive Deal: Upgrade now for just Rs 30 on Brainorax Platform (www.brainorax.in/guide)", 18, ry + 19);

    ry += 26;
    // Preserved Disclaimer & Footer
    pdf.setFillColor(254, 252, 232);
    pdf.setDrawColor(254, 240, 138);
    pdf.roundedRect(14, ry, 182, 12, 2, 2, "FD");
    pdf.setTextColor(113, 63, 18);
    pdf.setFontSize(7);
    pdf.setFont("helvetica", "bold");
    pdf.text("This is for guidance purpose only. Brainorax does not lock your stream, college or job. Top 3 are recommendations.", 18, ry + 5);
    pdf.text("Full subject-to-job guide is a separate Rs 30 PDF (Festive 50% OFF, was Rs 60).", 18, ry + 9);

    ry += 15;
    pdf.setDrawColor(203, 213, 225);
    pdf.line(14, ry, 196, ry);
    ry += 4;
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "mono");
    pdf.setTextColor(100, 116, 139);
    pdf.text("BRAINORAX ASSESSMENT RESULT", 14, ry);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 23, 42);
    pdf.text("Assessment Result Record", 196, ry, { align: "right" });

    const pdfArrayBuffer = pdf.output("arraybuffer");
    const safeName = cleanText(user.name).replace(/\s+/g, "_") || "Student";
    return new NextResponse(pdfArrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="BrainOrax_Result_${safeName}.pdf"`,
      },
    });
  }

  // =========================================================================
  // OPTION B: 3-PAGE FULL RS 20 CAREER GUIDE BOOKLET PDF (kind=guide / default)
  // =========================================================================
  
  // Top Left Branding & Logo Badge
  pdf.setFillColor(15, 23, 42); // Slate 900
  pdf.roundedRect(14, 12, 12, 12, 2.5, 2.5, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text("A", 17.8, 20.2);

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.text("BRAINORAX", 30, 18);

  pdf.setTextColor(79, 70, 229); // Indigo 600
  pdf.setFontSize(8.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("PSYCHOMETRIC & CAREER INTELLIGENCE SYSTEM", 30, 23);

  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.text("Official Support: admin@brainorax.com  |  www.brainorax.com", 14, 30);

  // Right Header Credentials Box (Width 76mm, Height 20mm)
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.roundedRect(120, 12, 76, 20, 2, 2, "FD");

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(9.5);
  pdf.setFont("helvetica", "bold");
  pdf.text(`STUDENT: ${cleanText(user.name).toUpperCase()}`, 123, 17);

  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(51, 65, 85);
  pdf.text(`Class ${user.classGrade}${user.schoolName ? ` · ${user.schoolName}` : ""}`, 123, 21.5);
  pdf.text(`Mobile: +91 ${user.phone}`, 123, 25.5);
  pdf.text(`Ref Code: ${refCode}  |  Date: ${dateStr}`, 123, 29.5);

  // Header Divider Line
  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(0.6);
  pdf.line(14, 34, 196, 34);

  // Executive Assessment Summary Box
  pdf.setFontSize(8.5);
  pdf.setFont("helvetica", "normal");
  const splitSummary = pdf.splitTextToSize(cleanText(r.summary), 174);
  const summaryBoxH = Math.max(16, 8 + splitSummary.length * 4.2);

  pdf.setFillColor(15, 23, 42);
  pdf.roundedRect(14, 36, 182, summaryBoxH, 2.5, 2.5, "F");
  pdf.setTextColor(103, 232, 249); // Cyan 300
  pdf.setFontSize(8.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("EXECUTIVE ASSESSMENT SUMMARY", 18, 41);

  pdf.setTextColor(241, 245, 249);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.text(splitSummary, 18, 45.5);

  // Score Transparency Note
  let p1y = 36 + summaryBoxH + 4;
  pdf.setFillColor(238, 242, 255);
  pdf.setDrawColor(199, 210, 254);
  pdf.roundedRect(14, p1y, 182, 10, 2, 2, "FD");

  pdf.setTextColor(49, 46, 129);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "bold");
  pdf.text("[NOTE] SCORE MEANING & SELF-DISCOVERY GUIDE:", 17, p1y + 4);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.setTextColor(30, 27, 75);
  pdf.text("Scores reflect current learning preferences & interest patterns from 100 questions. They are for self-discovery, not ability caps.", 17, p1y + 7.5);

  // Multiple Intelligence Profile
  p1y += 14;
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "bold");
  pdf.text("MULTIPLE INTELLIGENCE PROFILE", 14, p1y);

  p1y += 5;
  r.miScores.forEach((mi) => {
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(51, 65, 85);
    pdf.text(cleanText(mi.label), 14, p1y + 3.5);

    // Bar background
    pdf.setFillColor(241, 245, 249);
    pdf.roundedRect(56, p1y, 124, 5, 1.5, 1.5, "F");

    // Bar fill
    const fillW = Math.max(10, (mi.value / 100) * 124);
    pdf.setFillColor(79, 70, 229);
    pdf.roundedRect(56, p1y, fillW, 5, 1.5, 1.5, "F");

    // Value text inside bar
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(7);
    pdf.setFont("helvetica", "bold");
    pdf.text(`${mi.value}`, 56 + fillW - 7, p1y + 3.5);

    p1y += 6.5;
  });

  // Stream Selection Breakdown Section
  p1y += 2;
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "bold");
  pdf.text("STREAM SELECTION BREAKDOWN", 14, p1y);

  p1y += 5;
  const streamColors = [
    [16, 185, 129], // Emerald
    [79, 70, 229],  // Indigo
    [245, 158, 11], // Amber
    [236, 72, 153], // Pink
  ];

  let cardX = 14;
  r.streamScores.forEach((st, idx) => {
    const rgb = streamColors[idx % streamColors.length];
    const cardH = 34;
    const cardW = 40;
    const barH = Math.max(6, (st.value / 100) * 18);
    const barY = p1y + 24 - barH;

    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(cardX, p1y, cardW, cardH, 2.5, 2.5, "FD");

    pdf.setFillColor(rgb[0], rgb[1], rgb[2]);
    pdf.roundedRect(cardX + 13, barY, 14, barH, 1.5, 1.5, "F");

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text(`${st.value}`, cardX + 20, barY - 2, { align: "center" });

    pdf.setFontSize(8);
    pdf.text(cleanText(st.label), cardX + 20, p1y + 30, { align: "center" });

    cardX += 47;
  });

  // ==========================================
  // PAGE 2: Category #1 Primary Recommendation Deep-Dive
  // ==========================================
  pdf.addPage();
  let p2y = 14;

  if (r.topCareers[0]) {
    const c1 = r.topCareers[0];
    const c1Details = getCareerPathwayDetails(c1);

    pdf.setTextColor(79, 70, 229);
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text("CATEGORY #1 PRIMARY RECOMMENDATION DEEP-DIVE", 14, p2y);
    pdf.text(`${c1.match}% Match Rating`, 166, p2y);

    p2y += 4;
    pdf.setDrawColor(15, 23, 42);
    pdf.setLineWidth(0.5);
    pdf.line(14, p2y, 196, p2y);

    p2y += 6;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "bold");
    pdf.text(`#1 ${cleanText(c1.title)}`, 14, p2y);

    p2y += 4.5;
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);
    pdf.text(cleanText(c1.reason), 14, p2y);

    // 3 Strategic Cards (Why appeared, Mini experiment, Before decision)
    p2y += 6;
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(14, p2y, 58, 20, 2, 2, "FD");
    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("[WHY THIS APPEARED]", 17, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7);
    pdf.text(`Matches ${c1.cluster} interest & problem-solving responses.`, 17, p2y + 8.5, { maxWidth: 52 });

    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(76, p2y, 58, 20, 2, 2, "FD");
    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("[MINI EXPERIMENT]", 79, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7);
    pdf.text(cleanText(c1.learn?.slice(0, 2).join(", ") || "Hands-on project & research."), 79, p2y + 8.5, { maxWidth: 52 });

    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(138, p2y, 58, 20, 2, 2, "FD");
    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("[BEFORE DECIDING]", 141, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7);
    pdf.text(`Verify Class 11 ${c1.cluster} subjects & discuss with teacher.`, 141, p2y + 8.5, { maxWidth: 52 });

    p2y += 24;
    // Box 1: Subjects (Left Box)
    pdf.setFillColor(238, 242, 255);
    pdf.setDrawColor(199, 210, 254);
    pdf.roundedRect(14, p2y, 89, 24, 2, 2, "FD");

    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "bold");
    pdf.text("RECOMMENDED CLASS 11-12 SUBJECTS:", 17, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7.5);
    const subjStr = cleanText(c1.subjects?.join(", ") || "Physics, Chemistry, Maths");
    pdf.text(pdf.splitTextToSize(`• ${subjStr}`, 83), 17, p2y + 9.5);

    // Box 2: Duration & Degree Tracks (Right Box)
    pdf.setFillColor(238, 242, 255);
    pdf.setDrawColor(199, 210, 254);
    pdf.roundedRect(107, p2y, 89, 24, 2, 2, "FD");

    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "bold");
    pdf.text("COURSE DURATION & DEGREE TRACKS:", 110, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7.5);
    pdf.text(pdf.splitTextToSize(`• ${c1Details.degreeTracks}`, 83), 110, p2y + 9.5);

    p2y += 28;
    // Semester Syllabus Box
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(14, p2y, 182, 32, 2, 2, "FD");

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("YEAR-BY-YEAR SEMESTER SYLLABUS ROADMAP:", 18, p2y + 5);

    pdf.setFontSize(7.5);
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 1 (SEM 1 & 2):", 18, p2y + 10);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text(cleanText(c1Details.year1Syllabus), 18, p2y + 14);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 2 (SEM 3 & 4):", 18, p2y + 19.5);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text(cleanText(c1Details.year2Syllabus), 18, p2y + 23.5);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 3 (SEM 5 & 6):", 108, p2y + 10);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text(cleanText(c1Details.year3Syllabus), 108, p2y + 14);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 4 (SEM 7 & 8):", 108, p2y + 19.5);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text(cleanText(c1Details.year4Syllabus), 108, p2y + 23.5);

    p2y += 36;
    // Target Entrance Exams Box
    pdf.setFillColor(238, 242, 255);
    pdf.setDrawColor(199, 210, 254);
    pdf.roundedRect(14, p2y, 182, 24, 2, 2, "FD");

    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("TARGET COMPETITIVE ENTRANCE EXAMS & CUTOFF TARGETS:", 18, p2y + 5);

    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    const examLines = pdf.splitTextToSize(cleanText(c1Details.entranceExams), 174);
    pdf.text(examLines, 18, p2y + 10);

    p2y += 28;
    // Job Designations & Salary Box
    pdf.setFillColor(236, 253, 245);
    pdf.setDrawColor(110, 231, 183);
    pdf.roundedRect(14, p2y, 182, 24, 2, 2, "FD");

    pdf.setTextColor(6, 78, 59);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("EXACT JOB DESIGNATIONS & ROLES AFTER GRADUATION:", 18, p2y + 5);
    pdf.text(`2026 Approx Salary: ${c1Details.salaryRange}`, 115, p2y + 5);

    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    const j1 = cleanText(c1.jobs?.[0] || "Specialist Engineer");
    const j2 = cleanText(c1.jobs?.[1] || "Senior Analyst");
    const j3 = cleanText(c1.jobs?.[2] || "Project Lead");
    const j4 = cleanText(c1.jobs?.[3] || "Domain Consultant");
    pdf.text(`* ${j1}`, 18, p2y + 11);
    pdf.text(`* ${j2}`, 18, p2y + 17);
    pdf.text(`* ${j3}`, 108, p2y + 11);
    pdf.text(`* ${j4}`, 108, p2y + 17);

    p2y += 28;
    // Practical Skill Development Toolkit Box
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(14, p2y, 182, 20, 2, 2, "FD");

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("PRACTICAL SKILL DEVELOPMENT TOOLKIT FOR STUDENTS:", 18, p2y + 5);

    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(51, 65, 85);
    const l1 = cleanText(c1.learn?.[0] || "Core fundamentals & problem solving");
    const l2 = cleanText(c1.learn?.[1] || "Practical project building & lab work");
    pdf.text(`• Skill 1: ${l1}`, 18, p2y + 10.5);
    pdf.text(`• Skill 2: ${l2}`, 18, p2y + 15);
  }

  // ==========================================
  // PAGE 3: Category #2, Category #3, Study Abroad, Action Plan, Parent Advice & Legal Disclaimer
  // ==========================================
  pdf.addPage();
  let p3y = 14;

  if (r.topCareers[1]) {
    const c2 = r.topCareers[1];
    const c2Details = getCareerPathwayDetails(c2);

    pdf.setTextColor(126, 34, 206);
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text("CATEGORY #2 SECONDARY RECOMMENDATION DEEP-DIVE", 14, p3y);
    pdf.text(`${c2.match}% Match Rating`, 166, p3y);

    p3y += 4;
    pdf.setDrawColor(15, 23, 42);
    pdf.setLineWidth(0.5);
    pdf.line(14, p3y, 196, p3y);

    p3y += 6;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "bold");
    pdf.text(`#2 ${cleanText(c2.title)}`, 14, p3y);

    p3y += 4.5;
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);
    pdf.text(cleanText(c2.reason), 14, p3y);

    p3y += 6;
    pdf.setFillColor(250, 245, 255);
    pdf.setDrawColor(233, 213, 255);
    pdf.roundedRect(14, p3y, 182, 24, 2, 2, "FD");

    pdf.setTextColor(88, 28, 135);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("DEGREE TRACKS, ENTRANCE CUTOFFS & JOB ROLES:", 18, p3y + 5);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.text(`• Degree Tracks: ${cleanText(c2Details.degreeTracks)}`, 18, p3y + 9.5);
    pdf.text(`• Top Job Roles: ${cleanText(c2.jobs?.join(" / ") || "Specialist")}`, 18, p3y + 14);
    pdf.text(`• Expected 2026 Salary Package: ${c2Details.salaryRange}`, 18, p3y + 18.5);

    p3y += 29;
  }

  if (r.topCareers[2]) {
    const c3 = r.topCareers[2];
    const c3Details = getCareerPathwayDetails(c3);

    pdf.setTextColor(180, 83, 9);
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text("CATEGORY #3 TERTIARY RECOMMENDATION DEEP-DIVE", 14, p3y);
    pdf.text(`${c3.match}% Match Rating`, 166, p3y);

    p3y += 4;
    pdf.setDrawColor(15, 23, 42);
    pdf.setLineWidth(0.5);
    pdf.line(14, p3y, 196, p3y);

    p3y += 6;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "bold");
    pdf.text(`#3 ${cleanText(c3.title)}`, 14, p3y);

    p3y += 4.5;
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);
    pdf.text(cleanText(c3.reason), 14, p3y);

    p3y += 6;
    pdf.setFillColor(254, 252, 232);
    pdf.setDrawColor(254, 240, 138);
    pdf.roundedRect(14, p3y, 182, 24, 2, 2, "FD");

    pdf.setTextColor(113, 63, 18);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("DEGREE TRACKS, ENTRANCE CUTOFFS & JOB ROLES:", 18, p3y + 5);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.text(`• Degree Tracks: ${cleanText(c3Details.degreeTracks)}`, 18, p3y + 9.5);
    pdf.text(`• Top Job Roles: ${cleanText(c3.jobs?.join(" / ") || "Consultant")}`, 18, p3y + 14);
    pdf.text(`• Expected 2026 Salary Package: ${c3Details.salaryRange}`, 18, p3y + 18.5);

    p3y += 29;
  }

  // Study Abroad Box
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(9.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("STUDY ABROAD & GLOBAL CAREER OPPORTUNITIES", 14, p3y);

  p3y += 4.5;
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.roundedRect(14, p3y, 182, 20, 2, 2, "FD");

  pdf.setFontSize(7.5);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(15, 23, 42);
  pdf.text("• Germany & US/UK Engineering:", 18, p3y + 5);
  pdf.setFont("helvetica", "normal");
  pdf.text("Germany zero-tuition public degrees via SAT + IELTS/TOEFL + 90%+ 12th Board marks.", 66, p3y + 5);

  pdf.setFont("helvetica", "bold");
  pdf.text("• Abroad Medical Pathways:", 18, p3y + 12);
  pdf.setFont("helvetica", "normal");
  pdf.text("Low-cost English medium MBBS in Georgia, Kazakhstan, Russia (NMC recognized, RS 20L - RS 28L).", 66, p3y + 12);

  p3y += 25;
  // 30-Day Action Plan Section
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(9.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("PERSONAL GROWTH ROADMAP (30, 90 & 365 DAYS)", 14, p3y);

  p3y += 4.5;
  // Action Box 1
  pdf.setFillColor(238, 242, 255);
  pdf.setDrawColor(199, 210, 254);
  pdf.roundedRect(14, p3y, 58, 22, 2, 2, "FD");
  pdf.setTextColor(49, 46, 129);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "bold");
  pdf.text("01. FIRST 30 DAYS TARGET", 17, p3y + 5);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.text("Complete core NCERT chapters & 1 mini career experiment.", 17, p3y + 9.5, { maxWidth: 52 });

  // Action Box 2
  pdf.setFillColor(236, 254, 255);
  pdf.setDrawColor(165, 243, 252);
  pdf.roundedRect(76, p3y, 58, 22, 2, 2, "FD");
  pdf.setTextColor(21, 94, 117);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "bold");
  pdf.text("02. NEXT 90 DAYS TARGET", 79, p3y + 5);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.text("Solve Olympiad problems & build 1 practical project.", 79, p3y + 9.5, { maxWidth: 52 });

  // Action Box 3
  pdf.setFillColor(236, 253, 245);
  pdf.setDrawColor(110, 231, 183);
  pdf.roundedRect(138, p3y, 58, 22, 2, 2, "FD");
  pdf.setTextColor(6, 78, 59);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "bold");
  pdf.text("03. FULL 365-DAY TARGET", 141, p3y + 5);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.text("Shortlist entrance exams & consult 2 industry mentors.", 141, p3y + 9.5, { maxWidth: 52 });

  p3y += 27;
  // Advice for Parents Box
  pdf.setFillColor(15, 23, 42);
  pdf.roundedRect(14, p3y, 182, 18, 2, 2, "F");
  pdf.setTextColor(103, 232, 249);
  pdf.setFontSize(8.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("PARENT & TEACHER GUIDANCE REPORT", 18, p3y + 5);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(241, 245, 249);
  pdf.setFontSize(7.5);
  pdf.text("Support student discovery by encouraging practical exploration rather than forcing rigid choices. Allow 30-day mini career experiments and discuss interests without comparative pressure.", 18, p3y + 10, { maxWidth: 174 });

  p3y += 22;
  // Preserved Guidance Disclaimer Box
  pdf.setFillColor(254, 252, 232);
  pdf.setDrawColor(254, 240, 138);
  pdf.roundedRect(14, p3y, 182, 14, 2, 2, "FD");
  pdf.setTextColor(113, 63, 18);
  pdf.setFontSize(7.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("This is for guidance purpose only. Brainorax does not lock your stream, college or job. Top 3 are recommendations. Full subject-to-job guide is a separate Rs 30 PDF (Festive 50% OFF, was Rs 60).", 18, p3y + 5.5, { maxWidth: 174 });

  p3y += 18;
  // Official Footer Line
  pdf.setDrawColor(203, 213, 225);
  pdf.line(14, p3y, 196, p3y);
  p3y += 4.5;
  pdf.setFontSize(7.5);
  pdf.setFont("helvetica", "mono");
  pdf.setTextColor(100, 116, 139);
  pdf.text("Official Seal Verification: Text :: BRAINORAX-GUIDE-PDF-2026", 14, p3y);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(15, 23, 42);
    pdf.text("Career Guidance Record", 196, p3y, { align: "right" });

  const guideSafeName = cleanText(user.name).replace(/\s+/g, "_") || "Student";
  const pdfArrayBuffer = pdf.output("arraybuffer");
  return new NextResponse(pdfArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="BrainOrax_Career_Guide_${guideSafeName}.pdf"`,
    },
  });
}
