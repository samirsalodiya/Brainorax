"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ShareBar } from "@/components/share-bar";
import { BandLegend, HBarChart, ScoreTable, VBarChart } from "@/components/charts";
import { ThemeToggle } from "@/components/theme";
import { useLanguage } from "@/components/language-context";
import { LanguageSelector } from "@/components/language-selector";
import { api } from "@/lib/auth-client";
import { getGuidePrice, isLaunchOfferActive, GUIDE_REGULAR_PRICE, getUserReferralCode } from "@/lib/referral";
import type { Assessment, User } from "@/lib/types";

function ReportInner() {
  const router = useRouter();
  const { lang } = useLanguage();
  const guidePrice = getGuidePrice();
  const launchOfferActive = isLaunchOfferActive();
  const [user, setUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [noReport, setNoReport] = useState(false);

  useEffect(() => {
    api<{ user: User | null; assessment?: Assessment }>("/api/me").then((d) => {
      if (!d.user) return router.push("/login");
      if (!d.assessment || d.assessment.status !== "completed" || !d.assessment.report) {
        setNoReport(true);
        return;
      }
      setUser(d.user);
      setAssessment(d.assessment);
    });
  }, [router]);

  const handlePdfDownload = useCallback(async () => {
    if (!user) return;
    setPdfLoading(true);
    const safeName = user.name.replace(/\s+/g, "_");
    const filename = `BrainOrax_Result_${safeName}_${lang}.pdf`;

    try {
      // Capture the translated report that the student is currently viewing.
      // Keeping this client-side also preserves Hindi and other Unicode glyphs in the PDF.
      await new Promise((resolve) => window.setTimeout(resolve, lang === "en" ? 0 : 1200));
      const report = document.querySelector<HTMLElement>("[data-report-pdf]");
      if (!report) throw new Error("Report content is unavailable");

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const canvas = await html2canvas(report, {
        scale: isMobile ? 1.3 : 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        windowWidth: Math.max(900, report.scrollWidth),
      });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imageH = (canvas.height * pageW) / canvas.width;
      const image = canvas.toDataURL("image/jpeg", 0.88);

      for (let offset = 0, page = 0; offset < imageH - 0.5; offset += pageH, page++) {
        if (page > 0) pdf.addPage();
        pdf.addImage(image, "JPEG", 0, -offset, pageW, imageH);
      }

      canvas.width = canvas.height = 0;
      const blobUrl = URL.createObjectURL(pdf.output("blob"));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
    } catch (error) {
      console.error("Translated report PDF generation failed:", error);
      // Print preview uses the same translated report DOM as the visible page.
      window.print();
    } finally {
      setPdfLoading(false);
    }
  }, [user, lang]);

  // Show guide screen when test not completed yet
  if (noReport) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 px-4">
        <div className="w-full max-w-md space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white text-3xl font-black mx-auto shadow-lg shadow-indigo-500/30">
              B
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white font-heading">
              Your Report is Almost Ready!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete 3 simple steps to unlock your personalized career report
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {[
              { n: 1, icon: "✅", color: "from-emerald-500 to-teal-400", badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20", time: "Done!", title: "Account Created", desc: "You are already logged in. Great start!" },
              { n: 2, icon: "⚡", color: "from-indigo-600 to-cyan-500", badge: "bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 border-indigo-500/20", time: "100 questions", title: "Complete the Assessment", desc: "Answer questions about your interests and preferences. Results are exploratory guidance, not a psychological diagnosis." },
              { n: 3, icon: "📥", color: "from-purple-600 to-pink-500", badge: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/20", time: "After completion", title: "View Your Result", desc: "Review your personalized result in your account and download the available result PDF." },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-3.5 rounded-2xl p-4 bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${s.color} text-white flex items-center justify-center font-black text-base shrink-0 shadow-md`}>
                  {s.n}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{s.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${s.badge}`}>{s.icon} {s.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="space-y-2.5">
            <Link
              href="/assessment"
              className="btn-primary w-full py-3.5 px-6 text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 text-center"
            >
              <span>🚀</span> Start / Continue Assessment →
            </Link>
            <Link
              href="/guide"
              className="w-full py-3 px-6 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 transition-all"
            >
              <span>📘</span> Preview Career Guide Booklet
            </Link>
          </div>

          {/* Reassurance */}
          <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
            🔒 Your data is safe · Free to start · No payment needed for first 10 questions
          </p>
        </div>
      </div>
    );
  }

  if (!user || !assessment?.report) {
    return <div className="p-10 text-center font-bold text-indigo-600">Loading report…</div>;
  }

  const r = assessment.report;
  const isHindiOrRegional = lang !== "en";

  return (
    <AppShell name={user.name} role={user.role}>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
            {assessment.track === "junior" ? "Class 9-10 Stream Discovery Report" : "Class 11-12 Career Discovery Report"}
          </p>
          <h1 className="text-3xl md:text-4xl font-black font-heading text-slate-900 dark:text-white mt-0.5">
            {user.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelector />
          <ThemeToggle />
          <button
            onClick={handlePdfDownload}
            disabled={pdfLoading}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs md:text-sm font-extrabold shadow-md flex items-center gap-2 cursor-pointer transition-all"
          >
            {pdfLoading ? "⏳ Generating…" : "📄 Download Test Result (PDF)"}
          </button>
          <Link
            href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"}
            className="btn-primary px-6 py-2.5 text-xs md:text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer"
          >
            📘 Unlock Full Career Booklet @ ₹{guidePrice}{launchOfferActive ? ` (was ₹${GUIDE_REGULAR_PRICE})` : ""}
          </Link>
        </div>
      </div>

      <article data-report-pdf className="space-y-8 rounded-[36px] glass bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl p-6 md:p-10 shadow-2xl dark:border-slate-800 print:shadow-none print:bg-white print:text-black">
        
        {/* Personalized Greeting Header */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 p-6 text-white shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-[11px] font-mono font-bold uppercase tracking-wider mb-2">
                Brainorax Assessment Result
              </span>
              <h2 className="text-2xl md:text-3xl font-black font-heading tracking-tight">
                Namaste, {user.name}! 🙏
              </h2>
              <p className="mt-1 text-xs md:text-sm text-indigo-100 max-w-2xl leading-relaxed">
                Here is your personalized career discovery snapshot based on your responses. Use it as one input alongside conversations with parents, teachers, and counselors.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-3 text-center shrink-0">
              <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-200 block">Class</span>
              <span className="font-extrabold text-sm text-white">Class {user.classGrade}{user.schoolName ? ` · ${user.schoolName}` : ""}</span>
            </div>
          </div>
        </div>

        {/* Intelligence Test Header Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 py-3.5 text-center text-xs font-black uppercase tracking-[0.25em] text-cyan-400 border border-indigo-500/30 shadow-md">
          Multiple Intelligence Test Results
        </div>

        {/* Horizontal Bar Chart for MI Scores */}
        <HBarChart title="Multiple Intelligence Profile (MI Test Result)" items={r.miScores} hindi={isHindiOrRegional} />

        <div className="grid gap-6 md:grid-cols-[1fr_220px]">
          <ScoreTable title={isHindiOrRegional ? "इंटेलिजेंस टाइप" : "Intelligence Type"} items={r.miScores} hindi={isHindiOrRegional} />
          <BandLegend />
        </div>

        {/* Learning Style & Stream Selection Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <ScoreTable title={isHindiOrRegional ? "लर्निंग स्टाइल" : "Learning Style"} items={r.learningStyle} hindi={isHindiOrRegional} headerColor="from-amber-600 to-orange-600" />
            <VBarChart title="Learning Style Score" items={r.learningStyle} hindi={isHindiOrRegional} />
          </div>
          <div className="space-y-4">
            <ScoreTable title={isHindiOrRegional ? "स्ट्रीम सिलेक्शन" : "Stream Selection"} items={r.streamScores} hindi={isHindiOrRegional} headerColor="from-teal-600 to-emerald-600" />
            <VBarChart title="Stream Selection Score" items={r.streamScores} hindi={isHindiOrRegional} />
          </div>
        </div>

        {/* Executive Summary */}
        <section className="glass rounded-3xl p-6 border border-indigo-100 dark:border-slate-800 space-y-2">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {isHindiOrRegional ? "सारांश" : "Executive Snapshot"}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {isHindiOrRegional ? r.summaryHi : r.summary}
          </p>
        </section>

        {/* Score Transparency & Meaning Callout */}
        <div className="rounded-3xl bg-indigo-50/90 dark:bg-slate-800/90 border border-indigo-200 dark:border-slate-700 p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-cyan-400 font-extrabold text-sm font-heading">
            <span>💡 Score Meaning & Self-Discovery Note</span>
          </div>
          <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Scores (e.g. Mindset 33/100 or Aptitude 30/100) are <strong>not marks or capacity limits</strong>. They summarize responses in this assessment and are exploratory guidance, not a validated psychological measure or diagnosis. A lower score does not mean you lack intelligence or capability.
          </p>
          <div className="grid gap-2 sm:grid-cols-3 pt-1 text-xs">
            <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl border border-indigo-100 dark:border-slate-700">
              <strong className="block text-indigo-600 dark:text-indigo-400 mb-0.5">Meaning</strong>
              Shows your current dominant problem-solving preferences.
            </div>
            <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl border border-indigo-100 dark:border-slate-700">
              <strong className="block text-indigo-600 dark:text-indigo-400 mb-0.5">Limitation</strong>
              This assessment does not predict exam results or guarantee career success.
            </div>
            <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl border border-indigo-100 dark:border-slate-700">
              <strong className="block text-indigo-600 dark:text-indigo-400 mb-0.5">Actionable Step</strong>
              Focus on 30-day mini career experiments before locking any subject choices.
            </div>
          </div>
        </div>

        {/* High-Impact Hero Curiosity Banner for Top 3 Categories & PDF Booklet */}
        <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 p-6 md:p-8 border border-indigo-500/40 shadow-2xl text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-xs font-mono text-cyan-300 font-bold uppercase tracking-wider">
              🎯 Top 3 Personalized Category Recommendation
            </div>
            <h3 className="text-xl md:text-2xl font-black font-heading leading-tight text-white">
              Explore these three categories from your assessment results
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-3xl">
              Kya aap jaan na chahte hain ki in 3 Categories ke liye Class 11-12 mein kon-kon se main subjects lene honge? College/Graduation ke 1st Year, 2nd Year aur 3rd Year mein kya-kya sikhaya jaata hai? Kaun-kaun se top colleges aur high-paying jobs milenge?
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={handlePdfDownload}
                disabled={pdfLoading}
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs md:text-sm font-extrabold shadow-lg flex items-center gap-2"
              >
                {pdfLoading ? "⏳ Generating…" : "📄 Free Test Result PDF"}
              </button>
              <Link
                href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"}
                className="btn-primary px-6 py-3 text-xs md:text-sm font-extrabold shadow-lg shadow-indigo-500/30"
              >
                📘 Unlock Full Career Booklet @ ₹{guidePrice}{launchOfferActive ? ` (was ₹${GUIDE_REGULAR_PRICE})` : ""}
              </Link>
            </div>
          </div>
        </div>

        {/* Top 3 Career & Stream Recommendations Grid */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {isHindiOrRegional ? "टॉप 3 सिफारिशें (मार्गदर्शन केवल)" : "Top 3 Personalized Career & Stream Recommendations"}
          </h3>
          <div className="grid gap-6">
            {r.topCareers.map((c, i) => (
              <div
                key={c.title}
                className="glass rounded-3xl border border-indigo-100 dark:border-slate-800 p-6 shadow-sm hover:border-indigo-500 transition-all space-y-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                    #{i + 1} Recommendation · {c.cluster}
                  </span>
                  <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    {c.match}% Match
                  </span>
                </div>
                <h4 className="text-xl font-black font-heading text-slate-900 dark:text-white">
                  {isHindiOrRegional ? c.titleHi : c.title}
                </h4>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isHindiOrRegional ? c.reasonHi : c.reason}
                </p>

                {/* 3 Strategic Explanation Sections */}
                <div className="grid gap-3 sm:grid-cols-3 pt-2 text-xs">
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-slate-800/70 p-3.5 border border-indigo-100 dark:border-slate-700">
                    <strong className="block text-indigo-700 dark:text-indigo-300 font-extrabold mb-1">🔍 Why this appeared</strong>
                    Matches {c.cluster} interest pattern & problem-solving responses.
                  </div>
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-slate-800/70 p-3.5 border border-indigo-100 dark:border-slate-700">
                    <strong className="block text-indigo-700 dark:text-indigo-300 font-extrabold mb-1">🧪 Try this mini experiment</strong>
                    {c.learn?.slice(0, 2).join(", ") || "Hands-on project & research."}
                  </div>
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-slate-800/70 p-3.5 border border-indigo-100 dark:border-slate-700">
                    <strong className="block text-indigo-700 dark:text-indigo-300 font-extrabold mb-1">📌 Before final decision</strong>
                    Verify Class 11 {c.cluster} subjects & discuss with teacher.
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Action Roadmap */}
        <section className="space-y-3">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">
            {isHindiOrRegional ? "आगे का 3-स्टेप रोडमैप" : "Personal Growth Roadmap (30, 90 & 365 Days)"}
          </h3>
          <ol className="space-y-2.5">
            {(isHindiOrRegional ? r.roadmapHi : r.roadmap).map((step, idx) => (
              <li
                key={step}
                className="rounded-2xl bg-indigo-50/80 dark:bg-slate-800/80 border border-indigo-100/60 dark:border-slate-700 px-5 py-4 text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Parent & Teacher Guidance Section */}
        <div className="rounded-3xl bg-slate-900 text-white p-6 md:p-8 space-y-3 border border-slate-800 shadow-xl">
          <h4 className="text-base md:text-lg font-extrabold font-heading text-cyan-400">
            👨‍👩‍👧 Parent & Teacher Guidance Note
          </h4>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Support the student by encouraging practical exploration rather than forcing rigid career choices. Allow them to conduct 30-day mini career experiments, explore subject syllabus, and discuss interests openly without comparative pressure.
          </p>
        </div>

        {/* Guidance Disclaimer Note (Preserved Exactly as Requested) */}
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-5 py-4 text-xs font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
          This is for guidance purpose only. Brainorax does not lock your stream, college or job. Top 3 are recommendations. The full subject-to-job guide is available separately for ₹{guidePrice}{launchOfferActive ? ` (launch offer; regular ₹${GUIDE_REGULAR_PRICE})` : ""}. University recommendations will be added when partner institutes join.
        </div>

        {/* Report Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-white shadow-md">
          <span className="text-xs font-black uppercase tracking-widest font-heading">
            Career Guidance Report · Brainorax
          </span>
          <span className="text-xs font-semibold">brainorax.com · Generated from your responses</span>
        </div>
      </article>

      {/* Bottom Unlock PDF & Share Bar Grid */}
      <div className="no-print mt-6 grid gap-5 md:grid-cols-2">
        <div className="glass rounded-3xl p-6 border border-indigo-100 dark:border-slate-800 space-y-4">
          <p className="font-extrabold text-slate-900 dark:text-white text-base font-heading">
            Download Options
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Download your free 1-page Test Result summary, or unlock the ₹{guidePrice} Career Guide Booklet{launchOfferActive ? ` (launch offer; regular ₹${GUIDE_REGULAR_PRICE})` : ""} containing degree roadmaps, subject choices, and entrance exam guidance.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handlePdfDownload}
              disabled={pdfLoading}
              className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold shadow-md inline-flex items-center gap-2"
            >
              {pdfLoading ? "⏳ Generating…" : "📄 Download Test Result (PDF)"}
            </button>
            <Link
              href={assessment.guideUnlocked ? "/guide" : "/pay?kind=guide"}
              className="btn-primary inline-flex px-6 py-2.5 text-xs font-extrabold shadow-md"
            >
              📘 Unlock Full Booklet @ ₹{guidePrice}
            </Link>
          </div>
        </div>
        <ShareBar code={getUserReferralCode(user)} />
      </div>
    </AppShell>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold text-indigo-600">Loading report…</div>}>
      <ReportInner />
    </Suspense>
  );
}
