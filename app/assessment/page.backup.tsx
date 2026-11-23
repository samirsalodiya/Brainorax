"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { RetestModal } from "@/components/retest-modal";
import { useLanguage } from "@/components/language-context";
import { LanguageSelector } from "@/components/language-selector";
import { api } from "@/lib/auth-client";
import { SECTION_META } from "@/lib/questions";
import type { Assessment, Question, User } from "@/lib/types";

function AssessmentInner() {
  const router = useRouter();
  const params = useSearchParams();
  const forceNew = params.get("new") === "1";
  const { lang, t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [retestOpen, setRetestOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const me = await api<{ user: User | null }>("/api/me");
      if (!me.user) {
        router.push("/login");
        return;
      }
      setUser(me.user);
      const res = await fetch("/api/assessment/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceNew }),
      });
      const data = await res.json();

      if (data.alreadyDone || data.assessment?.status === "completed") {
        setRetestOpen(true);
        setLoading(false);
        return;
      }

      setAssessment(data.assessment);
      setQuestions((data.questions || []) as Question[]);
      const initialIdx = data.assessment?.currentIndex || 0;
      setIdx(initialIdx);
      if (data.assessment?.questionIds?.[initialIdx] && data.assessment?.answers) {
        const qid = data.assessment.questionIds[initialIdx];
        setSelectedOption(data.assessment.answers[qid] || "");
      }
      setLoading(false);
    })();
  }, [router, forceNew]);

  const q = questions[idx];
  const answered = assessment ? Object.keys(assessment.answers).length : 0;
  const section = q ? SECTION_META[q.category] : null;
  const pct = questions.length ? Math.round((answered / questions.length) * 100) : 0;
  const trackLabel = assessment?.track === "junior" ? "CLASS 9-10 STREAM LAB" : "CLASS 11-12 CAREER LAB";

  const isTrialFinished = idx >= 10 && !assessment?.paymentId;

  const sectionProgress = useMemo(() => {
    if (!assessment) return [];
    const cats = Object.keys(SECTION_META) as Array<keyof typeof SECTION_META>;
    return cats.map((c) => {
      const ids = questions.filter((x) => x.category === c).map((x) => x.id);
      const done = ids.filter((id) => assessment.answers[id]).length;
      return { c, done, total: ids.length };
    });
  }, [assessment, questions]);

  useEffect(() => {
    if (q && assessment?.answers?.[q.id]) {
      setSelectedOption(assessment.answers[q.id]);
    } else {
      setSelectedOption("");
    }
  }, [idx, q, assessment]);

  async function handleNext() {
    if (!assessment || !q || !selectedOption || saving) return;

    if (idx >= 10 && !assessment.paymentId) {
      setPayModalOpen(true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/assessment/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId: assessment.id,
          questionId: q.id,
          optionId: selectedOption,
        }),
      });

      const data = await res.json();
      if (res.status === 402 || data.needPay) {
        setPayModalOpen(true);
        return;
      }

      if (data.assessment) {
        setAssessment(data.assessment);
        if (data.assessment.status === "completed") {
          router.push("/report");
          return;
        }
        setIdx((i) => Math.min(i + 1, questions.length - 1));
      }
    } finally {
      setSaving(false);
    }
  }

  async function handlePayUnlock() {
    setPayLoading(true);
    try {
      const res = await api<{ ok: boolean; payment: { id: string } }>("/api/pay", {
        method: "POST",
        body: JSON.stringify({ kind: "assessment" }),
      });
      if (res.ok && res.payment) {
        setAssessment((prev) => (prev ? { ...prev, paymentId: res.payment.id } : prev));
        setPayModalOpen(false);
        if (q && selectedOption) {
          await handleNext();
        }
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setPayLoading(false);
    }
  }

  if (loading) return <div className="p-10 text-center font-bold text-indigo-600">Loading assessment…</div>;

  const displayQuestionText =
    lang === "en"
      ? q?.questionText
      : lang === "hi"
      ? (q?.questionTextHi || q?.questionText)
      : (q?.questionTextHinglish || q?.questionText);

  const sectionTitle =
    lang === "en"
      ? section?.title
      : lang === "hi"
      ? (section?.titleHi || section?.title)
      : (section?.titleHinglish || section?.title);

  return (
    <AppShell name={user?.name} role={user?.role}>
      <RetestModal
        open={retestOpen}
        onView={() => router.push("/report")}
        onRetest={() => router.push("/assessment?new=1")}
        onBack={() => router.push("/dashboard")}
      />

      {/* Pay to Unlock Modal starting at Question 11 */}
      {(payModalOpen || isTrialFinished) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-lg rounded-[32px] glass bg-white dark:bg-slate-900 p-8 shadow-2xl border border-indigo-500/30 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/20 rounded-full blur-2xl"></div>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-400 text-3xl text-white shadow-lg shadow-indigo-500/30">
              🔒
            </div>
            <span className="mt-4 inline-block px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
              {t("q_unlock_modal_title")}
            </span>
            <h2 className="mt-3 text-2xl font-black font-heading text-slate-900 dark:text-white">
              Unlock Remaining 90 Questions & Full Report
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("q_unlock_modal_desc")}
            </p>
            <div className="mt-6 rounded-2xl bg-indigo-50 dark:bg-slate-800/80 p-4 flex items-center justify-between border border-indigo-100 dark:border-slate-700">
              <div className="text-left">
                <p className="text-xs text-slate-500 font-semibold">Assessment Fee</p>
                <p className="text-2xl font-black text-indigo-600 dark:text-cyan-400 font-heading">Rs 29</p>
              </div>
              <span className="text-xs font-bold text-slate-500">100 Questions + Report</span>
            </div>
            <button
              onClick={handlePayUnlock}
              disabled={payLoading}
              className="mt-6 btn-primary w-full py-4 text-base font-extrabold shadow-xl shadow-indigo-500/30 cursor-pointer"
            >
              {payLoading ? "Processing Payment…" : t("q_pay_btn")}
            </button>
          </div>
        </div>
      )}

      {q && assessment ? (
        <div className="max-w-4xl mx-auto">
          {/* Header Progress */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-heading">
                {trackLabel} · SECTION {q.category === "mindset" ? "1" : q.category.includes("aptitude") ? "2" : "3"} · {sectionTitle}
              </p>
              <h1 className="text-2xl md:text-3xl font-black font-heading text-slate-900 dark:text-white mt-0.5">
                {answered}/100 {t("q_completed")}
              </h1>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="h-3.5 overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-400 transition-all duration-300 shadow-sm"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Section-wise segment bar */}
          <div className="mt-3 flex gap-1.5">
            {sectionProgress.map((s) => (
              <div key={s.c} className="flex-1">
                <div className="h-2 overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: s.total ? `${(s.done / s.total) * 100}%` : 0,
                      background: SECTION_META[s.c].color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* --- KBC STYLED QUESTION & OPTIONS SECTION --- */}
          <div className="pop-in mt-6">
            {/* Question counter & Trial status */}
            <div className="flex justify-between items-center px-4 mb-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                QUESTION {idx + 1} OF 100
              </span>
              {idx < 10 && !assessment.paymentId ? (
                <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                  {t("q_free_trial")} ({10 - idx} {t("q_left")})
                </span>
              ) : null}
            </div>

            {/* --- KBC QUESTION BANNER (Exact SVG Pointed Hexagon) --- */}
            <div className="relative w-full my-4 flex items-center justify-center">
              <div className="absolute inset-x-0 top-1/2 h-[2px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent -z-10" />

              <div className="relative w-full">
                <svg
                  className="w-full h-24 md:h-28 drop-shadow-[0_0_16px_rgba(245,158,11,0.35)]"
                  viewBox="0 0 800 100"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points="45,4 755,4 796,50 755,96 45,96 4,50"
                    fill="#0f172a"
                    stroke="url(#kbcGoldGrad)"
                    strokeWidth="3.5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <polygon
                    points="48,8 752,8 790,50 752,92 48,92 10,50"
                    fill="none"
                    stroke="rgba(99, 102, 241, 0.4)"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <defs>
                    <linearGradient id="kbcGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="35%" stopColor="#6366f1" />
                      <stop offset="65%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="absolute inset-0 flex items-center justify-center px-12 md:px-16 text-center">
                  <h2 className="text-base md:text-xl font-extrabold font-heading text-white leading-relaxed">
                    {displayQuestionText}
                  </h2>
                </div>
              </div>
            </div>

            {/* --- KBC 2x2 OPTIONS GRID (Exact SVG Pointed Hexagon Buttons) --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {q.options.map((o, i) => {
                const isSelected = selectedOption === o.id;
                const letter = String.fromCharCode(65 + i);

                const optionLabelKey = `opt_${o.id}` as keyof typeof t;
                const isL4 =
                  (o.id === "a" || o.id === "b" || o.id === "c" || o.id === "d") &&
                  q.category !== "aptitude_logical" &&
                  q.category !== "aptitude_numerical";

                const displayOptionText = isL4
                  ? t(optionLabelKey)
                  : lang === "en"
                  ? o.text
                  : lang === "hi"
                  ? (o.textHi || o.text)
                  : (o.textHinglish || o.textHi || o.text);

                return (
                  <div
                    key={o.id}
                    onClick={() => setSelectedOption(o.id)}
                    className="relative w-full cursor-pointer group transition-transform active:scale-[0.99]"
                  >
                    <div className="absolute inset-x-0 top-1/2 h-[1px] bg-gradient-to-r from-transparent via-amber-400/30 to-transparent -z-10" />

                    <div className="relative w-full h-16 md:h-18">
                      <svg
                        className={`w-full h-full transition-all duration-200 ${
                          isSelected ? "drop-shadow-[0_0_14px_rgba(245,158,11,0.6)]" : ""
                        }`}
                        viewBox="0 0 400 60"
                        preserveAspectRatio="none"
                      >
                        <polygon
                          points="28,3 372,3 397,30 372,57 28,57 3,30"
                          fill={isSelected ? "#312e81" : "#0f172a"}
                          stroke={isSelected ? "#f59e0b" : "#475569"}
                          strokeWidth={isSelected ? "3" : "2"}
                          vectorEffect="non-scaling-stroke"
                          className={
                            isSelected
                              ? ""
                              : "group-hover:stroke-amber-400 group-hover:fill-slate-800 transition-colors"
                          }
                        />
                      </svg>

                      <div className="absolute inset-0 flex items-center justify-between px-8 md:px-10">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-black text-base md:text-lg ${
                              isSelected ? "text-amber-300 font-black" : "text-amber-400 dark:text-cyan-400 font-bold"
                            }`}
                          >
                            {letter}:
                          </span>
                          <span className="font-extrabold text-sm md:text-base text-white">
                            {displayOptionText}
                          </span>
                        </div>

                        {isSelected ? (
                          <span className="h-5 w-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-xs font-black shadow-lg">
                            ✓
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Navigation Controls */}
            <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
              >
                {t("q_back")}
              </button>

              <button
                disabled={!selectedOption || saving}
                onClick={handleNext}
                className="btn-primary px-8 py-3.5 text-sm font-extrabold shadow-xl shadow-indigo-500/30 disabled:opacity-40 disabled:transform-none disabled:shadow-none cursor-pointer flex items-center gap-2"
              >
                {saving ? t("q_saving") : idx === questions.length - 1 ? "Finish Assessment →" : t("q_next")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

export default function AssessmentPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold text-indigo-600">Loading assessment…</div>}>
      <AssessmentInner />
    </Suspense>
  );
}
