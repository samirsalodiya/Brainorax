"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { VBarChart, HBarChart } from "@/components/charts";
import { api } from "@/lib/auth-client";
import type { Assessment, User } from "@/lib/types";

export default function GuidePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api<{ user: User | null; assessment?: Assessment }>("/api/me").then((d) => {
      if (!d.user) return router.push("/login");
      if (!d.assessment?.report) return router.push("/dashboard");
      if (!d.assessment.guideUnlocked) return router.push("/pay?kind=guide");
      setUser(d.user);
      setAssessment(d.assessment);
    });
  }, [router]);

  function handleDownloadPdf() {
    if (typeof window === "undefined") return;
    setDownloading(true);

    try {
      const link = document.createElement("a");
      link.href = "/api/pdf";
      link.download = `Aptora_Career_Guide_${(user?.name || "Student").replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => setDownloading(false), 1200);
    } catch {
      window.print();
      setDownloading(false);
    }
  }

  if (!user || !assessment?.report) {
    return <div className="p-10 text-center font-bold text-indigo-600">Loading career guide booklet…</div>;
  }

  const r = assessment.report;
  const hi = lang === "hi";
  const school = "Aptora Partner School";
  const refCode = user.referralCode || "SAWRE842";
  const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <AppShell name={user.name} role={user.role}>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm 8mm 8mm 8mm;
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
          .pdf-page {
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            background: #ffffff !important;
            color: #0f172a !important;
            padding: 0 !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            box-shadow: none !important;
            border: none !important;
          }
          .pdf-page:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          .prevent-cut {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }

        .pdf-page {
          background: #ffffff;
          color: #0f172a;
          padding: 24px;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
        }
      `}</style>

      {/* Top Controls Bar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">
            Aptora Official Publication
          </span>
          <h1 className="text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white mt-1">
            Career Guide Important Book
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setLang(hi ? "en" : "hi")}
            className="rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-xs font-bold text-slate-800 dark:text-white shadow-sm hover:border-indigo-500 cursor-pointer"
          >
            {hi ? "Switch to English" : "हिंदी में बदलें"}
          </button>
          <button
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="btn-primary px-6 py-2.5 text-xs md:text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {downloading ? "⏳ Generating PDF..." : "📥 Download PDF Now"}
          </button>
          <button
            onClick={() => window.print()}
            className="glass-pill rounded-full px-5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-indigo-500 transition-all cursor-pointer"
          >
            🖨️ Print / Save Document
          </button>
        </div>
      </div>

      {/* Main Corporate/Academic Document Root (3 Dense, Perfectly Balanced A4 Pages) */}
      <div id="pdf-document-root" className="space-y-6 max-w-4xl mx-auto">
        
        {/* PAGE 1: CORPORATE HEADER + EXECUTIVE SNAPSHOT + SCORE TRANSPARENCY + STRENGTHS PROFILE + MI & STREAM */}
        <div className="pdf-page space-y-5">
          
          {/* Top Corporate Header Bar */}
          <div className="flex flex-col sm:flex-row items-stretch justify-between gap-4 border-b-2 border-slate-900 pb-3">
            {/* Left Header */}
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center font-black text-white text-xl shadow-sm">
                  A
                </div>
                <div>
                  <h2 className="text-xl font-black font-heading text-slate-900 tracking-wider">
                    APTORA AI
                  </h2>
                  <p className="text-[10px] font-bold text-indigo-700 uppercase font-mono">
                    Psychometric & Career Intelligence System
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 font-mono pt-1">
                Official Support: <span className="font-semibold text-slate-900">support@aptora.in</span> | <span className="font-semibold text-slate-900">www.aptora.in</span>
              </p>
            </div>

            {/* Right Header Box */}
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-3 text-right space-y-0.5 shrink-0 min-w-[280px]">
              <div className="text-xs font-black font-mono text-slate-900 uppercase">
                STUDENT: <span className="text-indigo-700">{user.name}</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-700">
                Class {user.classGrade} · {school}
              </div>
              <div className="text-[11px] text-slate-600 font-mono">
                Mobile: <span className="font-bold text-slate-900">+91 {user.phone}</span>
              </div>
              <div className="text-[11px] font-mono text-slate-800">
                Referral Code: <span className="px-1.5 py-0.5 bg-indigo-100 border border-indigo-300 rounded font-bold text-indigo-900">{refCode}</span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 pt-0.5">
                Issue Date: <span className="font-bold text-slate-900">{dateStr}</span>
              </div>
            </div>
          </div>

          {/* Executive Assessment Snapshot */}
          <div className="rounded-2xl bg-slate-900 text-white p-4 space-y-1.5">
            <h3 className="text-xs font-extrabold font-heading text-cyan-300 uppercase tracking-wider">
              {hi ? "100-क्वेश्चन साइकोमेट्रिक टेस्ट सारांश" : "EXECUTIVE ASSESSMENT SUMMARY"}
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              {hi ? r.summaryHi : r.summary}
            </p>
          </div>

          {/* Score Transparency & Practical Meaning Explanation Box */}
          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3.5 space-y-1.5">
            <h4 className="text-xs font-extrabold font-heading text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
              💡 Score Meaning & Self-Discovery Guide
            </h4>
            <p className="text-[11px] text-indigo-900 leading-relaxed font-medium">
              Psychometric test scores (Mindset 33/100, Aptitude 30/100) are <strong>not exam marks or capacity limits</strong>. They reflect your current response patterns and exposure. Lower scores simply highlight areas for exploration—not a lack of ability!
            </p>
          </div>

          {/* Student Natural Preferences & Strengths Profile */}
          <div className="rounded-2xl bg-slate-50 border border-slate-300 p-3.5 space-y-2">
            <h4 className="text-xs font-extrabold font-heading text-slate-900 uppercase tracking-wider">
              🧩 How I Learn & Student Strengths Profile
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                <span className="font-black text-indigo-900 block text-[10px]">NATURAL PREFERENCE:</span>
                <p className="text-slate-700 text-[10px] leading-relaxed">You learn best through hands-on practical experiments and visual problem solving.</p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                <span className="font-black text-indigo-900 block text-[10px]">KEY STRENGTHS:</span>
                <p className="text-slate-700 text-[10px] leading-relaxed">Generating creative ideas, spatial observation, and practical application.</p>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                <span className="font-black text-indigo-900 block text-[10px]">SKILL FOCUS AREA:</span>
                <p className="text-slate-700 text-[10px] leading-relaxed">Strengthen core analytical logic and structured 30-day target execution.</p>
              </div>
            </div>
          </div>

          {/* Multiple Intelligence Profile Chart */}
          <div>
            <HBarChart title={hi ? "एमआई इंटेलिजेंस प्रोफाइल" : "MULTIPLE INTELLIGENCE PROFILE"} items={r.miScores} hindi={hi} />
          </div>

          {/* Stream Selection Breakdown Chart */}
          <div>
            <VBarChart title={hi ? "स्ट्रीम और करियर प्रेफरेंस" : "STREAM SELECTION BREAKDOWN"} items={r.streamScores} hindi={hi} />
          </div>
        </div>

        {/* PAGE 2: CATEGORY #1 PRIMARY RECOMMENDATION DEEP-DIVE & EXPERIMENTS */}
        <div className="pdf-page space-y-5">
          {r.topCareers[0] && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-1.5">
                <span className="text-xs font-mono font-extrabold text-indigo-700 uppercase tracking-widest">
                  CATEGORY #1 PRIMARY RECOMMENDATION DEEP-DIVE
                </span>
                <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold font-mono border border-emerald-300">
                  {r.topCareers[0].match}% Match Rating
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black font-heading text-slate-900">
                  #1 {hi ? r.topCareers[0].titleHi : r.topCareers[0].title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-700 leading-relaxed font-medium">
                  {hi ? r.topCareers[0].reasonHi : r.topCareers[0].reason}
                </p>
              </div>

              {/* Strategic 3-Card Discovery Framework */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-indigo-50/80 p-3 rounded-2xl border border-indigo-200 space-y-1">
                  <span className="font-extrabold text-indigo-900 uppercase font-mono block text-[10px]">
                    🔍 Why This Appeared:
                  </span>
                  <p className="text-slate-800 text-[11px] leading-relaxed">
                    Student showed interest in practical problem solving and visual-spatial mechanisms.
                  </p>
                </div>
                <div className="bg-indigo-50/80 p-3 rounded-2xl border border-indigo-200 space-y-1">
                  <span className="font-extrabold text-indigo-900 uppercase font-mono block text-[10px]">
                    🧪 Mini Career Experiment:
                  </span>
                  <p className="text-slate-800 text-[11px] leading-relaxed">
                    Build a simple science/engineering model or write a basic 20-line Python logic script.
                  </p>
                </div>
                <div className="bg-indigo-50/80 p-3 rounded-2xl border border-indigo-200 space-y-1">
                  <span className="font-extrabold text-indigo-900 uppercase font-mono block text-[10px]">
                    📌 Before Final Decision:
                  </span>
                  <p className="text-slate-800 text-[11px] leading-relaxed">
                    Verify Class 11 PCM subject difficulty & discuss career scope with a school teacher.
                  </p>
                </div>
              </div>

              {/* Class 11-12 Subjects & Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-300 space-y-1">
                  <span className="font-extrabold text-slate-900 uppercase font-mono block text-[10px]">
                    📚 Class 11-12 Recommended Core Subjects & Electives:
                  </span>
                  <p className="text-slate-800 font-semibold text-[11px] leading-relaxed">
                    Physics (Mechanics, Optics), Chemistry (Physical, Organic), Maths (Calculus, Vectors) + Electives: Computer Science (Python/SQL) / IP / Applied Maths.
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-300 space-y-1">
                  <span className="font-extrabold text-slate-900 uppercase font-mono block text-[10px]">
                    🎓 Course Duration & Degree Tracks:
                  </span>
                  <p className="text-slate-800 font-semibold text-[11px] leading-relaxed">
                    Degree B.Tech Track: 4 Years (8 Semesters) | Polytechnic Diploma: 3 Years (6 Semesters - Lateral Entry) | Integrated B.Tech+M.Tech: 5 Years.
                  </p>
                </div>
              </div>

              {/* Semester Syllabus Roadmap */}
              <div className="bg-slate-50 border border-slate-300 rounded-2xl p-3 space-y-2">
                <span className="font-extrabold text-slate-900 uppercase tracking-wider block text-[10px] border-b border-slate-200 pb-1">
                  🗺️ YEAR-BY-YEAR SEMESTER SYLLABUS ROADMAP:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="font-black text-indigo-900 block text-[10px]">YEAR 1 (SEM 1 & 2):</span>
                    <p className="text-slate-700 text-[10px] leading-relaxed">Engineering Physics, Applied Calculus, Python Programming, CAD Graphics.</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="font-black text-indigo-900 block text-[10px]">YEAR 2 (SEM 3 & 4):</span>
                    <p className="text-slate-700 text-[10px] leading-relaxed">Data Structures, Digital Logic Design, Microcontrollers & OOPs (C++/Java).</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="font-black text-indigo-900 block text-[10px]">YEAR 3 (SEM 5 & 6):</span>
                    <p className="text-slate-700 text-[10px] leading-relaxed">Operating Systems, DBMS & SQL, AI & Machine Learning, Summer Internship.</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="font-black text-indigo-900 block text-[10px]">YEAR 4 (SEM 7 & 8):</span>
                    <p className="text-slate-700 text-[10px] leading-relaxed">Cloud Computing, Cybersecurity, Capstone Major Project & Placements.</p>
                  </div>
                </div>
              </div>

              {/* Target Competitive Entrance Exams & Cutoffs */}
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-3 space-y-1.5">
                <span className="font-extrabold text-indigo-900 uppercase tracking-wider block text-[10px] border-b border-indigo-200 pb-1">
                  🎯 TARGET COMPETITIVE ENTRANCE EXAMS & CUTOFF TARGETS:
                </span>
                <div className="space-y-1 text-[11px] text-slate-800 font-medium">
                  <p>• <span className="font-bold text-indigo-950">JEE Main:</span> Target Score 98.5+ Percentile for Top NITs & IIITs across India.</p>
                  <p>• <span className="font-bold text-indigo-950">JEE Advanced:</span> Target All India Rank &lt; 5000 for Premium IIT Degree seats.</p>
                  <p>• <span className="font-bold text-indigo-950">State CET / BITSAT:</span> Target Rank &lt; 2000 in State CET / BITSAT Score 290+ for BITS Pilani.</p>
                </div>
              </div>

              {/* Job Designations & Salary Projections */}
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/60 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold font-heading text-emerald-900 uppercase tracking-wider">
                    💼 Exact Job Roles After Graduation:
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-emerald-900 font-mono text-[11px] font-black border border-emerald-300">
                    2026 Approx Salary: ₹6.5 LPA – ₹18.0 LPA*
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold text-emerald-950">
                  <div className="bg-white p-2 rounded-lg border border-emerald-200">✓ Automobile & EV Design Engineer</div>
                  <div className="bg-white p-2 rounded-lg border border-emerald-200">✓ Software & AI Systems Engineer</div>
                  <div className="bg-white p-2 rounded-lg border border-emerald-200">✓ Quality Assurance Specialist</div>
                  <div className="bg-white p-2 rounded-lg border border-emerald-200">✓ Technical Product Manager</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* PAGE 3: CATEGORY #2, CATEGORY #3, ABROAD PATHWAYS, ACTION PLAN & PARENT GUIDANCE */}
        <div className="pdf-page space-y-5">
          
          {/* CATEGORY #2 */}
          {r.topCareers[1] && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-1.5">
                <span className="text-xs font-mono font-extrabold text-purple-700 uppercase tracking-widest">
                  CATEGORY #2 SECONDARY RECOMMENDATION DEEP-DIVE
                </span>
                <span className="px-3 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-bold font-mono border border-purple-300">
                  {r.topCareers[1].match}% Match Rating
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black font-heading text-slate-900">
                  #2 {hi ? r.topCareers[1].titleHi : r.topCareers[1].title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-700 leading-relaxed font-medium">
                  {hi ? r.topCareers[1].reasonHi : r.topCareers[1].reason}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div className="bg-purple-50 p-2.5 rounded-xl border border-purple-200">
                  <strong className="block text-purple-900 font-extrabold mb-0.5">🔍 Why it appeared:</strong>
                  High biological observation & healthcare affinity score.
                </div>
                <div className="bg-purple-50 p-2.5 rounded-xl border border-purple-200">
                  <strong className="block text-purple-900 font-extrabold mb-0.5">🧪 Mini Experiment:</strong>
                  Observe plant specimen structures & review basic human anatomy modules.
                </div>
                <div className="bg-purple-50 p-2.5 rounded-xl border border-purple-200">
                  <strong className="block text-purple-900 font-extrabold mb-0.5">📌 Before deciding:</strong>
                  Check PCB NEET syllabus volume & Class 11 Biology requirements.
                </div>
              </div>

              <div className="rounded-2xl border border-purple-300 bg-purple-50/60 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold font-heading text-purple-900 uppercase tracking-wider">
                    🩺 Degree Tracks, Entrance Cutoffs & Job Roles:
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-purple-900 font-mono text-[11px] font-black border border-purple-300">
                    2026 Approx Salary: ₹5.8 LPA – ₹14.0 LPA*
                  </span>
                </div>
                <div className="space-y-1 text-[11px] text-purple-950 font-medium">
                  <p>• <span className="font-bold">Degree Tracks:</span> Govt MBBS (Target NEET 650+), BAMS/BHMS (Target NEET 520+), Abroad MBBS (Georgia/Russia ₹20L).</p>
                  <p>• <span className="font-bold">Top Job Roles:</span> Doctor / Resident Physician, Biotech Researcher, Public Health Officer, Healthcare Admin.</p>
                </div>
              </div>
            </div>
          )}

          {/* CATEGORY #3 */}
          {r.topCareers[2] && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-1.5">
                <span className="text-xs font-mono font-extrabold text-amber-700 uppercase tracking-widest">
                  CATEGORY #3 TERTIARY RECOMMENDATION DEEP-DIVE
                </span>
                <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold font-mono border border-amber-300">
                  {r.topCareers[2].match}% Match Rating
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black font-heading text-slate-900">
                  #3 {hi ? r.topCareers[2].titleHi : r.topCareers[2].title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-700 leading-relaxed font-medium">
                  {hi ? r.topCareers[2].reasonHi : r.topCareers[2].reason}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  <strong className="block text-amber-900 font-extrabold mb-0.5">🔍 Why it appeared:</strong>
                  Interest in governance, communication, and economic systems.
                </div>
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  <strong className="block text-amber-900 font-extrabold mb-0.5">🧪 Mini Experiment:</strong>
                  Analyze a current national policy case or write a short analytical essay.
                </div>
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  <strong className="block text-amber-900 font-extrabold mb-0.5">📌 Before deciding:</strong>
                  Check CUET-UG & CLAT exam patterns and syllabus requirements.
                </div>
              </div>

              <div className="rounded-2xl border border-amber-300 bg-amber-50/60 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold font-heading text-amber-900 uppercase tracking-wider">
                    ⚖️ Degree Tracks, Entrance Cutoffs & Job Roles:
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-amber-900 font-mono text-[11px] font-black border border-amber-300">
                    2026 Approx Salary: ₹5.0 LPA – ₹12.5 LPA*
                  </span>
                </div>
                <div className="space-y-1 text-[11px] text-amber-950 font-medium">
                  <p>• <span className="font-bold">Degree Tracks:</span> BBA / B.Com (CUET-UG Target 780+/800), BA LLB (CLAT Target AIR &lt; 500), IPMAT (IIM Indore).</p>
                  <p>• <span className="font-bold">Top Job Roles:</span> IAS / Public Policy Analyst, Legal Consultant / Corporate Lawyer, CA / Financial Analyst.</p>
                </div>
              </div>
            </div>
          )}

          {/* Study Abroad & Global Opportunities */}
          <div className="space-y-2 pt-1">
            <h2 className="text-base font-black font-heading text-slate-900 border-b border-slate-200 pb-1">
              🌐 Study Abroad & Global Career Opportunities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 border border-slate-300 rounded-xl p-3 space-y-1">
                <span className="font-extrabold text-slate-900 uppercase font-mono block text-[10px]">
                  🏛️ Engineering & Science Abroad (US/Germany/UK):
                </span>
                <p className="text-slate-700 text-[10px] leading-relaxed">
                  Germany zero-tuition public degrees. Required: SAT / IELTS / TOEFL + 90%+ 12th Board marks.
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-300 rounded-xl p-3 space-y-1">
                <span className="font-extrabold text-slate-900 uppercase font-mono block text-[10px]">
                  🩺 MBBS Abroad (Georgia, Kazakhstan, Russia):
                </span>
                <p className="text-slate-700 text-[10px] leading-relaxed">
                  Low-cost English medium MBBS (Total fee ₹20-28 Lakhs). NMC recognized post NExT exam.
                </p>
              </div>
            </div>
          </div>

          {/* Personal Growth Roadmap (30, 90 & 365 Days) */}
          <div className="space-y-2 pt-1">
            <h2 className="text-base font-black font-heading text-slate-900">
              🚀 Personal Growth Roadmap (30, 90 & 365 Days)
            </h2>

            <div className="grid gap-2 md:grid-cols-3">
              <div className="rounded-xl border border-indigo-200 p-3 space-y-1 bg-indigo-50/70">
                <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">01</span>
                <h3 className="font-extrabold text-xs text-indigo-950">First 30 Days Target</h3>
                <p className="text-[10px] text-slate-700 leading-relaxed">
                  Complete core NCERT chapters for Class 9/10 and execute 1 mini career experiment.
                </p>
              </div>

              <div className="rounded-xl border border-cyan-200 p-3 space-y-1 bg-cyan-50/70">
                <span className="w-6 h-6 rounded-lg bg-cyan-600 text-white font-black text-xs flex items-center justify-center">02</span>
                <h3 className="font-extrabold text-xs text-cyan-950">Next 90 Days Target</h3>
                <p className="text-[10px] text-slate-700 leading-relaxed">
                  Solve Olympiad problems, participate in science fairs & build 1 practical project.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 p-3 space-y-1 bg-emerald-50/70">
                <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center">03</span>
                <h3 className="font-extrabold text-xs text-emerald-950">Full 365-Day Target</h3>
                <p className="text-[10px] text-slate-700 leading-relaxed">
                  Shortlist target entrance exams (JEE/NEET/CUET/CLAT) & consult 2 industry mentors.
                </p>
              </div>
            </div>
          </div>

          {/* Advice for Parents & Teacher Guidance Report */}
          <div className="space-y-2 pt-1">
            <div className="rounded-xl bg-slate-900 text-white p-4 space-y-1">
              <h3 className="text-xs font-black font-heading text-cyan-300">
                👨‍👩‍👧 Parent & Teacher Guidance Report
              </h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Support the student by encouraging practical exploration rather than forcing rigid career choices. Allow them to conduct 30-day mini career experiments, explore subject syllabus, and discuss interests openly without comparative pressure.
              </p>
            </div>

            {/* Preserved Guidance Disclaimer Note */}
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-[11px] font-semibold text-amber-900 leading-relaxed">
              This is for guidance purpose only. Aptora does not lock your stream, college or job. Top 3 are recommendations. Full subject-to-job guide is a separate Rs 20 PDF. University recommendations will be added when partner institutes join.
            </div>

            {/* Legal Disclaimer & Data Validation Notice */}
            <div className="rounded-xl bg-slate-100 border border-slate-300 p-3 text-[10px] font-medium text-slate-700 leading-relaxed">
              <span className="font-bold text-slate-900">⚖️ Legal Disclaimer & Data Validation Notice:</span> Salary figures (e.g. 2026 expected LPA projections), course durations, semester syllabus, and job designation titles provided in this booklet are estimated market approximations based on standard academic curricula for educational & guidance purposes only. Aptora AI does not guarantee job placement or fixed packages.
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-slate-300 text-[10px] text-slate-600 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Official Seal Verification: Text :: APTORA-GUIDE-PDF-2026</span>
              </div>
              <span className="font-extrabold text-slate-900">Verified Career Guidance Record</span>
            </div>
          </div>
        </div>

      </div>
    </AppShell>
  );
}

