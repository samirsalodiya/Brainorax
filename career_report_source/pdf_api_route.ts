import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import jsPDF from "jspdf";

export async function GET(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const isResultOnly = searchParams.get("kind") === "result";

  const data = await withDb((db) => {
    const user = db.users.find((u) => u.id === sessionUser.id) || sessionUser;
    const assessment = [...db.assessments].reverse().find((a) => a.userId === sessionUser.id);
    return { user, assessment };
  });

  if (!data.user || !data.assessment?.report) {
    return new NextResponse("No report found", { status: 404 });
  }

  const user = data.user;
  const r = data.assessment.report;
  const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const refCode = user.referralCode || "SAWRE842";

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
    pdf.text("APTORA AI", 30, 16);

    pdf.setTextColor(79, 70, 229); // Indigo 600
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("FREE ASSESSMENT TEST RESULT SUMMARY", 30, 21);

    pdf.setTextColor(100, 116, 139);
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.text("Official Support: support@aptora.in  |  www.aptora.in", 14, 27);

    // Right Header Student Box
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(120, 10, 76, 19, 2, 2, "FD");

    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text(`STUDENT: ${user.name.toUpperCase()}`, 123, 15);

    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(51, 65, 85);
    pdf.text(`Class ${user.classGrade} · Aptora Partner School`, 123, 19);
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
    pdf.text("💡 SCORE TRANSPARENCY & ASSESSMENT MEANING:", 17, 39);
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
      pdf.text(mi.label, 14, ry + 3.5);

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
      pdf.text(st.label, cx + 20, ry + 26, { align: "center" });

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
      pdf.text(`#${idx + 1} ${c.title} (${c.match}% Match)`, 18, ry + 5);

      pdf.setFontSize(7.5);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(51, 65, 85);
      pdf.text(`• Why this appeared: ${c.reason}`, 18, ry + 9.5);
      pdf.text(`• What to explore next: Try 1 hands-on mini project & review Class 11 core subject requirements.`, 18, ry + 14);

      ry += 21;
    });

    // Prominent Upgrade Banner to Rs 20 Career Guide Booklet
    pdf.setFillColor(15, 23, 42);
    pdf.roundedRect(14, ry, 182, 22, 3, 3, "F");

    pdf.setTextColor(103, 232, 249); // Cyan 300
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text("📘 UNLOCK YOUR FULL RS 20 CAREER GUIDE BOOKLET!", 18, ry + 6);

    pdf.setTextColor(241, 245, 249);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "normal");
    pdf.text("Get complete Class 11-12 Subject Combinations, 4-Year Year-by-Year Semester Syllabus Roadmaps,", 18, ry + 11);
    pdf.text("College Entrance Exam Cutoffs (JEE/NEET/CUET/CLAT), 2026 Expected LPA Salary Packages, and 30-Day Action Plan!", 18, ry + 15);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(250, 204, 21); // Amber 400
    pdf.text("Upgrade now for just Rs 20 on Aptora AI Platform (www.aptora.in/guide)", 18, ry + 19);

    ry += 26;
    // Preserved Disclaimer & Footer
    pdf.setFillColor(254, 252, 232);
    pdf.setDrawColor(254, 240, 138);
    pdf.roundedRect(14, ry, 182, 12, 2, 2, "FD");
    pdf.setTextColor(113, 63, 18);
    pdf.setFontSize(7);
    pdf.setFont("helvetica", "bold");
    pdf.text("This is for guidance purpose only. Aptora does not lock your stream, college or job. Top 3 are recommendations.", 18, ry + 5);
    pdf.text("Full subject-to-job guide is a separate Rs 20 PDF.", 18, ry + 9);

    ry += 15;
    pdf.setDrawColor(203, 213, 225);
    pdf.line(14, ry, 196, ry);
    ry += 4;
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "mono");
    pdf.setTextColor(100, 116, 139);
    pdf.text("Official Seal Verification: Text :: APTORA-FREE-RESULT-2026", 14, ry);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 23, 42);
    pdf.text("Verified Free Assessment Result Record", 196, ry, { align: "right" });

    const pdfArrayBuffer = pdf.output("arraybuffer");
    return new NextResponse(pdfArrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Aptora_Free_Test_Result_${user.name.replace(/\s+/g, "_")}.pdf"`,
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
  pdf.text("APTORA AI", 30, 18);

  pdf.setTextColor(79, 70, 229); // Indigo 600
  pdf.setFontSize(8.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("PSYCHOMETRIC & CAREER INTELLIGENCE SYSTEM", 30, 23);

  pdf.setTextColor(100, 116, 139);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.text("Official Support: support@aptora.in  |  www.aptora.in", 14, 30);

  // Right Header Credentials Box (Width 76mm, Height 20mm)
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.roundedRect(120, 12, 76, 20, 2, 2, "FD");

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(9.5);
  pdf.setFont("helvetica", "bold");
  pdf.text(`STUDENT: ${user.name.toUpperCase()}`, 123, 17);

  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(51, 65, 85);
  pdf.text(`Class ${user.classGrade} · Aptora Partner School`, 123, 21.5);
  pdf.text(`Mobile: +91 ${user.phone}`, 123, 25.5);
  pdf.text(`Ref Code: ${refCode}  |  Date: ${dateStr}`, 123, 29.5);

  // Header Divider Line
  pdf.setDrawColor(15, 23, 42);
  pdf.setLineWidth(0.6);
  pdf.line(14, 34, 196, 34);

  // Executive Assessment Summary Box
  pdf.setFontSize(8.5);
  pdf.setFont("helvetica", "normal");
  const splitSummary = pdf.splitTextToSize(r.summary, 174);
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
  pdf.text("💡 SCORE MEANING & SELF-DISCOVERY GUIDE:", 17, p1y + 4);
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
    pdf.text(mi.label, 14, p1y + 3.5);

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
    pdf.text(st.label, cardX + 20, p1y + 30, { align: "center" });

    cardX += 47;
  });

  // ==========================================
  // PAGE 2: Category #1 Primary Recommendation Deep-Dive
  // ==========================================
  pdf.addPage();
  let p2y = 14;

  if (r.topCareers[0]) {
    const c1 = r.topCareers[0];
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
    pdf.text(`#1 ${c1.title}`, 14, p2y);

    p2y += 4.5;
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);
    pdf.text(c1.reason, 14, p2y);

    // 3 Strategic Cards (Why appeared, Mini experiment, Before decision)
    p2y += 6;
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(14, p2y, 58, 20, 2, 2, "FD");
    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("🔍 WHY THIS APPEARED:", 17, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7);
    pdf.text("Matches analytical logic & visual problem-solving answers.", 17, p2y + 8.5, { maxWidth: 52 });

    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(76, p2y, 58, 20, 2, 2, "FD");
    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("🧪 MINI EXPERIMENT:", 79, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7);
    pdf.text("Build 1 mini project or write a basic Python logic script.", 79, p2y + 8.5, { maxWidth: 52 });

    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(203, 213, 225);
    pdf.roundedRect(138, p2y, 58, 20, 2, 2, "FD");
    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("📌 BEFORE DECIDING:", 141, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7);
    pdf.text("Check Class 11 PCM options & consult school teacher.", 141, p2y + 8.5, { maxWidth: 52 });

    p2y += 24;
    // Box 1: Subjects (Left Box)
    pdf.setFillColor(238, 242, 255);
    pdf.setDrawColor(199, 210, 254);
    pdf.roundedRect(14, p2y, 89, 24, 2, 2, "FD");

    pdf.setTextColor(49, 46, 129);
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "bold");
    pdf.text("RECOMMENDED CLASS 11-12 SUBJECTS & ELECTIVES:", 17, p2y + 4.5);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(30, 27, 75);
    pdf.setFontSize(7.5);
    pdf.text("• Core: Physics, Chemistry, Mathematics (Calculus/Vectors)", 17, p2y + 9);
    pdf.text("• High-Value Electives: Computer Science (Python/SQL) /", 17, p2y + 13.5);
    pdf.text("  Informatics Practices / PE / Applied Maths", 17, p2y + 18);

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
    pdf.text("• Degree B.Tech Track: 4 Years (8 Semesters) -- Full Degree", 110, p2y + 9);
    pdf.text("• Polytechnic Diploma Track: 3 Years (6 Semesters - Lateral)", 110, p2y + 13.5);
    pdf.text("• Integrated Dual Degree B.Tech + M.Tech: 5 Years Track", 110, p2y + 18);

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
    pdf.text("Engineering Physics, Applied Calculus, Python Programming, CAD Graphics.", 18, p2y + 14);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 2 (SEM 3 & 4):", 18, p2y + 19.5);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text("Data Structures, Digital Logic Design, Microcontrollers & OOPs (C++/Java).", 18, p2y + 23.5);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 3 (SEM 5 & 6):", 108, p2y + 10);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text("Operating Systems, DBMS & SQL, AI & Machine Learning, Summer Internship.", 108, p2y + 14);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(79, 70, 229);
    pdf.text("YEAR 4 (SEM 7 & 8):", 108, p2y + 19.5);
    pdf.setTextColor(51, 65, 85);
    pdf.setFont("helvetica", "normal");
    pdf.text("Cloud Computing, Cybersecurity, Capstone Major Project & Placements.", 108, p2y + 23.5);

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
    pdf.text("• JEE Main: Target Score 98.5+ Percentile for Top NITs & IIITs across India.", 18, p2y + 10);
    pdf.text("• JEE Advanced: Target All India Rank < 5000 for Premium IIT Degree seats.", 18, p2y + 14);
    pdf.text("• State CET / BITSAT: Target Rank < 2000 in State CET / BITSAT Score 290+ for BITS Pilani.", 18, p2y + 18);

    p2y += 28;
    // Job Designations & Salary Box
    pdf.setFillColor(236, 253, 245);
    pdf.setDrawColor(110, 231, 183);
    pdf.roundedRect(14, p2y, 182, 24, 2, 2, "FD");

    pdf.setTextColor(6, 78, 59);
    pdf.setFontSize(8.5);
    pdf.setFont("helvetica", "bold");
    pdf.text("EXACT JOB DESIGNATIONS & ROLES AFTER GRADUATION:", 18, p2y + 5);
    pdf.text("2026 Approx Salary: RS 6.5 LPA - RS 18.0 LPA*", 122, p2y + 5);

    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.text("✓ Automobile & EV Design Engineer", 18, p2y + 11);
    pdf.text("✓ Software & AI Systems Engineer", 18, p2y + 17);
    pdf.text("✓ Quality Assurance Specialist", 108, p2y + 11);
    pdf.text("✓ Technical Product Manager", 108, p2y + 17);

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
    pdf.text("• Coding & Logic: Learn Python fundamentals, logic building, and basic algorithms in Class 11.", 18, p2y + 10.5);
    pdf.text("• Hardware & Design: Hands-on mini projects with Arduino/Raspberry Pi or CAD 3D modeling tools.", 18, p2y + 15);
  }

  // ==========================================
  // PAGE 3: Category #2, Category #3, Study Abroad, Action Plan, Parent Advice & Legal Disclaimer
  // ==========================================
  pdf.addPage();
  let p3y = 14;

  if (r.topCareers[1]) {
    const c2 = r.topCareers[1];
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
    pdf.text(`#2 ${c2.title}`, 14, p3y);

    p3y += 4.5;
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);
    pdf.text(c2.reason, 14, p3y);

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
    pdf.text("• Degree Tracks: Govt MBBS (Target NEET 650+), BAMS/BHMS (Target NEET 520+), Abroad MBBS (Georgia/Russia RS 20L).", 18, p3y + 9.5);
    pdf.text("• Top Job Roles: Resident Doctor, Biotech Researcher, Public Health Specialist, Medical Data Analyst.", 18, p3y + 14);
    pdf.text("• Expected 2026 Salary Package: RS 5.8 LPA - RS 14.0 LPA*", 18, p3y + 18.5);

    p3y += 29;
  }

  if (r.topCareers[2]) {
    const c3 = r.topCareers[2];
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
    pdf.text(`#3 ${c3.title}`, 14, p3y);

    p3y += 4.5;
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(71, 85, 105);
    pdf.text(c3.reason, 14, p3y);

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
    pdf.text("• Degree Tracks: BBA / B.Com (CUET-UG Target 780+/800), BA LLB (CLAT Target AIR < 500), IPMAT (IIM Indore).", 18, p3y + 9.5);
    pdf.text("• Top Job Roles: IAS / Public Policy Analyst, Legal Consultant / Corporate Lawyer, CA / Financial Analyst.", 18, p3y + 14);
    pdf.text("• Expected 2026 Salary Package: RS 5.0 LPA - RS 12.5 LPA*", 18, p3y + 18.5);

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
  pdf.text("• Abroad MBBS Pathways:", 18, p3y + 12);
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
  pdf.text("This is for guidance purpose only. Aptora does not lock your stream, college or job. Top 3 are recommendations. Full subject-to-job guide is a separate Rs 20 PDF.", 18, p3y + 5.5, { maxWidth: 174 });

  p3y += 18;
  // Official Footer Line
  pdf.setDrawColor(203, 213, 225);
  pdf.line(14, p3y, 196, p3y);
  p3y += 4.5;
  pdf.setFontSize(7.5);
  pdf.setFont("helvetica", "mono");
  pdf.setTextColor(100, 116, 139);
  pdf.text("Official Seal Verification: Text :: APTORA-GUIDE-PDF-2026", 14, p3y);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(15, 23, 42);
  pdf.text("Verified Career Guidance Record", 196, p3y, { align: "right" });

  const pdfArrayBuffer = pdf.output("arraybuffer");
  return new NextResponse(pdfArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Aptora_Career_Guide_${user.name.replace(/\s+/g, "_")}.pdf"`,
    },
  });
}



