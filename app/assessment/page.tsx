"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AssessmentQuestionVisual } from "@/components/junior-question-visual";
import { RetestModal } from "@/components/retest-modal";
import { useLanguage } from "@/components/language-context";
import { LanguageSelector } from "@/components/language-selector";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { api, deviceId } from "@/lib/auth-client";
import { GRADUATE_QUESTION_COPY } from "@/lib/graduate-question-copy";
import { SENIOR_QUESTION_COPY, SENIOR_SECTION_COPY } from "@/lib/senior-question-copy";
import { SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/languages";
import { getAssessmentPrice, getComboPrice, getGuidePrice, isLaunchOfferActive, GUIDE_REGULAR_PRICE } from "@/lib/referral";
import Link from "next/link";
import {
  SECTION_META,
  GRADUATE_MODULE_META,
  JOB_SEEKER_MODULE_META,
  WORKING_PROFESSIONAL_MODULE_META,
  BUSINESS_OWNER_MODULE_META,
  PARENTS_MODULE_META,
} from "@/lib/assessment-ui-meta";
import type { Assessment, Question, User } from "@/lib/types";

const MILESTONE_DATA: Record<
  number,
  {
    step: string;
    emoji: string;
    title: string;
    appreciation: string;
    drinkWater: string;
    nextRound: string;
    nextTopic: string;
    btn: string;
  }
> = {
  20: {
    step: "🌟 20% Milestone Achieved",
    emoji: "🎉",
    title: "Very Well Done! Shandar Shuruat 👏",
    appreciation:
      "Aap bohot soch-samajhkar aur honesty ke sath aage badh rahe ho. Yahi ek future leader aur smart student ki sabse badi pehchan hai!",
    drinkWater:
      "1 minute ka pause lo, ek ghoont paani piyo aur gehri saans lo!",
    nextRound: "Next Section: Creativity & Design Thinking",
    nextTopic:
      "🎨 Agle 20 questions aapki Creative Thinking, Original Ideas aur Imagination ko test karenge. Dekhte hain aapka creative instinct kitna unique hai!",
    btn: "🥤 Paani Pi Liya, Aage Badhein 🚀",
  },
  40: {
    step: "🚀 40% Journey Completed",
    emoji: "🎯",
    title: "Awesome Focus! Kamaal Ki Speed 🎯",
    appreciation:
      "Aapka decision-making aur focus sach me impressive hai. Dimag ko bilkul relax aur stress-free rakhkar aage badhein.",
    drinkWater:
      "1 minute ka break lein, paani piyo aur aankhon ko 30 second rest do!",
    nextRound: "Next Section: Logical & Analytical Mind",
    nextTopic:
      "🔬 Agle 20 questions aapki Reasoning, Logic aur Complex Problem-Solving abilities ko test karenge. Pure analytical confidence ke sath solve karein!",
    btn: "Full Energy Ke Sath Continue 🚀",
  },
  60: {
    step: "⭐ 60% Milestone Crossed",
    emoji: "⭐",
    title: "Halfway Se Zyada Done! Keep It Up 🌟",
    appreciation:
      "Aapki natural core strengths aur subconscious aptitude patterns ab hamare AI engine me clear hona shuru ho chuke hain.",
    drinkWater:
      "1 minute me paani pi lo, body ko stretch karo aur positive raho!",
    nextRound: "Next Section: Social Leadership & People Skills",
    nextTopic:
      "🤝 Agle 20 questions aapke Communication, Empathy, Teamwork aur Real-World Leadership aptitude ko assess karenge!",
    btn: "Ready For Leadership Round 🚀",
  },
  80: {
    step: "🏆 80% Final Lap Reached",
    emoji: "🏆",
    title: "Final Sprint! Aap Manzil Ke Bilkul Kareeb Ho 🏆",
    appreciation:
      "Bas aakhri 20 questions bache hain! Aapki personalized AI Career Report & Stream Fitment index bas generate hone hi wali hai.",
    drinkWater:
      "Paani ka ek aakhri sip lo, full confidence ke sath aakhri padav complete karein!",
    nextRound: "Final Round: Career Vision & Big Decision-Making",
    nextTopic:
      "⚡ Aakhri 20 questions aapke Ambition, Work Style aur Future Dream Career pathways ko final shape denge!",
    btn: "Let's Finish Strong 🚀",
  },
};

function AssessmentInner() {
  const router = useRouter();
  const params = useSearchParams();
  const forceNew = params.get("new") === "1";
  const { t } = useLanguage();
  const [lang, setLang] = useState<LanguageCode>("en");
  const [user, setUser] = useState<User | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [answerError, setAnswerError] = useState("");
  const [retestOpen, setRetestOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paywallDismissed, setPaywallDismissed] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  // Resolve the existing session before deciding whether to show onboarding.
  // Starting false briefly rendered the registration form for signed-in users.
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState("");
  const [freeCode, setFreeCode] = useState("");
  const [freeCodeError, setFreeCodeError] = useState("");
  const [freeCodeLoading, setFreeCodeLoading] = useState(false);

  // Authentication & Quick Start Onboarding State - Default false; loading guard shows spinner first
  const [needAuth, setNeedAuth] = useState(true);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [regName, setRegName] = useState("");
  const [regClass, setRegClass] = useState("10");
  const [regPhone, setRegPhone] = useState("");
  const [regPin, setRegPin] = useState("");
  const [regShowPin, setRegShowPin] = useState(false);
  const [regDataUseConsent, setRegDataUseConsent] = useState(false);
  const [regRef, setRegRef] = useState(params.get("ref")?.toUpperCase() || "");
  const [authError, setAuthError] = useState("");
  const [module4ConsentError, setModule4ConsentError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const quickSignupComplete = regName.trim().length > 0 && regPhone.length === 10 && /^\d{4}$/.test(regPin) && regDataUseConsent;
  const quickSignupHints = [
    !regName.trim() ? "Full name" : "",
    regPhone.length !== 10 ? `WhatsApp number (${Math.max(0, 10 - regPhone.length)} digits remaining)` : "",
    !/^\d{4}$/.test(regPin) ? `4-digit PIN (${Math.max(0, 4 - regPin.length)} digits remaining)` : "",
    !regDataUseConsent ? "confirm data use" : "",
  ].filter(Boolean);

  // 20-Question Milestone Popup State
  const [milestone, setMilestone] = useState<number | null>(null);
  const [milestoneAdCountdown, setMilestoneAdCountdown] = useState(10);

  // Completion celebration; Graduate has a 10-second reserved ad interval.
  const [completionCelebration, setCompletionCelebration] = useState(false);
  const [completionCountdown, setCompletionCountdown] = useState(3);

  // Dynamic question & options translation state
  const [translatedContent, setTranslatedContent] = useState<{
    question: string;
    options: Record<string, string>;
    section?: string;
  } | null>(null);
  const [translationStatus, setTranslationStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const transCache = useRef<Record<string, { question: string; options: Record<string, string>; section?: string }>>({});

  function setAssessmentLanguage(code: LanguageCode) {
    setLang(code);
  }

  async function startAssessmentFlow() {
    setLoading(true);
    setAccessError("");
    try {
      const res = await fetch("/api/assessment/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceNew }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAccessError(data.error || "We could not open your assessment. Please contact your institution administrator.");
        setNeedAuth(false);
        return;
      }

      if (data.alreadyDone || data.assessment?.status === "completed") {
        setRetestOpen(true);
        setNeedAuth(false);
        setLoading(false);
        return;
      }

      if (!data.assessment || !data.questions) {
        setAccessError("We could not load your assessment. Please retry or contact your institution administrator.");
        setNeedAuth(false);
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
      setNeedAuth(false);
    } catch (cause) {
      setAccessError(cause instanceof Error ? cause.message : "We could not reach the assessment service. Please retry.");
      setNeedAuth(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const me = await api<{ user: User | null }>("/api/me?view=identity");
        if (!me.user) {
          setNeedAuth(true);
          setLoading(false);
          return;
        }
        setUser(me.user);
        if (me.user.role === "school" || me.user.role === "teacher") {
          router.replace("/school/dashboard");
          setLoading(false);
          return;
        }
        setNeedAuth(false);
        await startAssessmentFlow();
      } catch {
        setNeedAuth(true);
        setLoading(false);
      }
    })();
  }, [forceNew]);

  async function handleQuickRegister(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const res = await api<{ user?: User; needPin?: boolean; message?: string }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({
          name: regName,
          classGrade: regClass,
          phone: regPhone,
          pin: regPin,
          dataUseConsent: regDataUseConsent,
          referredByCode: regRef,
          deviceId: deviceId(),
          isSignup: true,
        }),
      });
      if (res.user) {
        setUser(res.user);
        setNeedAuth(false);
        await startAssessmentFlow();
      } else {
        throw new Error(res.message || "Registration failed");
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleQuickLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const res = await api<{ user?: User; needPin?: boolean; message?: string }>("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({
          phone: regPhone,
          deviceId: deviceId(),
          isSignup: false,
          pin: "1234",
        }),
      });
      if (res.user) {
        setUser(res.user);
        setNeedAuth(false);
        await startAssessmentFlow();
      } else {
        throw new Error(res.message || "Login failed");
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setAuthSubmitting(false);
    }
  }

  const q = questions[idx];
  const answered = assessment ? assessment.questionIds.filter((id) => Object.hasOwn(assessment.answers, id)).length : 0;
  const section = q ? SECTION_META[q.category] : null;
  const pct = questions.length ? Math.round((answered / questions.length) * 100) : 0;
  const trackLabel = assessment?.track === "parents" ? "PARENTS FAMILY GUIDANCE" : assessment?.track === "graduate" ? "AFTER GRADUATE CAREER LAB" : assessment?.track === "jobseeker" ? "JOB SEEKER CAREER DISCOVERY" : assessment?.track === "workingprofessional" ? "WORKING PROFESSIONALS CAREER DISCOVERY" : assessment?.track === "businessowner" ? "BUSINESS OWNERS REFLECTION" : assessment?.track === "junior" ? "CLASS 9-10 STREAM LAB" : "CLASS 11-12 CAREER LAB";

  const launchOfferActive = isLaunchOfferActive();
  const guidePrice = getGuidePrice(Boolean(user?.schoolId));
  const schoolAccount = Boolean(user?.schoolId);
  const assessmentPrice = schoolAccount ? getComboPrice(true) : getAssessmentPrice();
  const isTrialFinished = idx >= 10 && !assessment?.paymentId;
  const isAssessmentLocked = idx >= 10 && !assessment?.paymentId;
  const milestoneData = assessment?.track === "parents" && milestone !== null
    ? (() => {
        const moduleNumber = Math.max(0, Math.min(Math.floor(milestone / 20) - 1, 5));
        const moduleMeta = PARENTS_MODULE_META[moduleNumber];
        const nextModule = PARENTS_MODULE_META[moduleNumber + 1];
        return { step: `Module ${moduleNumber + 1} complete · ${milestone}/120`, emoji: "💬", title: moduleMeta.completionTitle, appreciation: `${moduleMeta.completionMessage} This is a family-support reflection, not a rating or diagnosis.`, drinkWater: "Pause and continue when you are ready.", nextRound: nextModule ? `Next: Module ${nextModule.number} · ${nextModule.title}` : "All six modules complete", nextTopic: nextModule ? `The next module explores ${nextModule.title.toLowerCase()}.` : "Your complete family reflection report is ready.", btn: nextModule ? "Continue to next module →" : "View completion summary →" };
      })()
    : assessment?.track === "businessowner" && milestone !== null
    ? (() => {
        const moduleNumber = Math.max(0, Math.min(Math.floor(milestone / 20) - 1, 5));
        const moduleMeta = BUSINESS_OWNER_MODULE_META[moduleNumber];
        const nextModule = BUSINESS_OWNER_MODULE_META[moduleNumber + 1];
        return {
          step: `Module ${moduleNumber + 1} complete · ${milestone}/120`, emoji: "🌱",
          title: moduleMeta.completionTitle,
          appreciation: `${moduleMeta.completionMessage} These prompts support reflection; they do not score or diagnose you.`,
          drinkWater: "Take a short pause, then continue when you feel ready.",
          nextRound: nextModule ? `Next: Module ${nextModule.number} · ${nextModule.title}` : "All six modules complete",
          nextTopic: nextModule ? "The next module explores another part of your business-owner reflection." : "Your business-owner reflection report is ready.",
          btn: nextModule ? "Continue to next module →" : "View completion summary →",
        };
      })()
    : assessment?.track === "workingprofessional" && milestone !== null
    ? (() => {
        const moduleNumber = Math.max(0, Math.min(Math.floor(milestone / 20) - 1, 5));
        const moduleMeta = WORKING_PROFESSIONAL_MODULE_META[moduleNumber];
        const nextModule = WORKING_PROFESSIONAL_MODULE_META[moduleNumber + 1];
        return {
          step: `Module ${moduleNumber + 1} complete · ${milestone}/120`, emoji: "🌱",
          title: moduleMeta.completionTitle,
          appreciation: `${moduleMeta.completionMessage} Your answers are reflections, not a score or fixed label.`,
          drinkWater: "Take a short break, stretch, and continue when you feel ready.",
          nextRound: nextModule ? `Next: Module ${nextModule.number} · ${nextModule.title}` : "All six modules complete",
          nextTopic: nextModule ? "The next module explores another part of your work and career priorities." : "Your Working Professionals reflection report is ready.",
          btn: nextModule ? "Continue to next module →" : "View completion summary →",
        };
      })()
    : assessment?.track === "jobseeker" && milestone !== null
    ? (() => {
        const moduleNumber = Math.max(0, Math.min(Math.floor(milestone / 20) - 1, 5));
        const moduleMeta = JOB_SEEKER_MODULE_META[moduleNumber];
        const nextModule = JOB_SEEKER_MODULE_META[moduleNumber + 1];
        return {
          step: `Module ${moduleNumber + 1} complete · ${milestone}/120`, emoji: "🌱",
          title: moduleMeta.completionTitle,
          appreciation: `${moduleMeta.completionMessage} Your answers are reflections, not a score or fixed label.`,
          drinkWater: "Take a short break, stretch, and continue when you feel ready.",
          nextRound: nextModule ? `Next: Module ${nextModule.number} · ${nextModule.title}` : "All six modules complete",
          nextTopic: nextModule ? "The next module explores another part of your job search planning." : "Your Job Seeker reflection report is ready.",
          btn: nextModule ? "Continue to next module →" : "View completion summary →",
        };
      })()
    : assessment?.track === "graduate" && milestone !== null
    ? (() => {
        const moduleNumber = Math.max(0, Math.min(Math.floor(milestone / 20) - 1, 5));
        const moduleMeta = GRADUATE_MODULE_META[moduleNumber];
        const nextModule = GRADUATE_MODULE_META[moduleNumber + 1];
        return {
          step: `Module ${moduleNumber + 1} complete · ${milestone}/120`,
          emoji: "🌱",
          title: moduleMeta.completionTitle,
          appreciation: `${moduleMeta.completionMessage} Your answers are reflections for exploration, not a score or fixed label.`,
          drinkWater: "Take a short break, stretch, and continue when you feel ready.",
          nextRound: nextModule ? `Next: Module ${nextModule.number} · ${nextModule.title}` : "All six modules complete",
          nextTopic: nextModule ? "The next module explores another part of your career planning and professional readiness." : "Your After Graduate reflection report is ready.",
          btn: nextModule ? "Continue to next module →" : "View completion summary →",
        };
      })()
    : milestone !== null ? MILESTONE_DATA[milestone] : null;

  useEffect(() => {
    if (q && assessment?.answers?.[q.id]) {
      setSelectedOption(assessment.answers[q.id]);
    } else {
      setSelectedOption("");
    }
  }, [idx, q, assessment]);

  // Synchronize translation of Question & Options whenever Question or Language changes
  useEffect(() => {
    if (!q) {
      setTranslationStatus("idle");
      return;
    }

    // These tracks ship reviewed copy for each supported language.
    if (q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents") {
      setTranslatedContent(null);
      setTranslationStatus("ready");
      return;
    }

    setTranslatedContent(null);
    const cacheKey = `${lang}:${q.id}`;
    if (transCache.current[cacheKey]) {
      setTranslatedContent(transCache.current[cacheKey]);
      setTranslationStatus("ready");
      return;
    }

    let isCurrent = true;
    const controller = new AbortController();
    const translationTimeout = window.setTimeout(() => controller.abort(), 15000);
    setTranslationStatus("loading");
    // The legacy question banks store most prompts in Hinglish in `text` and
    // duplicate that value into their language-specific fields. Translate in
    // both directions so EN always renders English even for those records.
    const translationQuestion = q.track === "parents"
      ? (q.questionTextHinglish || q.questionText)
      : q.questionText;
    const textsToTranslate = [
      translationQuestion,
      ...q.options.map((o) => q.track === "parents" ? (o.textHinglish || o.text) : o.text),
      q.categoryGroup || "",
    ];

    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: textsToTranslate, target: lang === "en" ? "en" : lang === "hi" ? "hi" : "hinglish" }),
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Translation request failed");
        return res.json();
      })
      .then((data) => {
      window.clearTimeout(translationTimeout);
      if (!isCurrent) return;
      if (!Array.isArray(data.translations) || data.translations.length < q.options.length + 2) {
        setTranslationStatus("error");
        return;
      }
      if (data.translationFailed) {
        setTranslationStatus("error");
        return;
      }
        const resObj = {
          question: data.translations[0],
        options: Object.fromEntries(q.options.map((option, index) => [option.id, data.translations[index + 1]])),
        section: data.translations[q.options.length + 1] || q.categoryGroup,
        };
        transCache.current[cacheKey] = resObj;
        setTranslatedContent(resObj);
        setTranslationStatus("ready");
      })
      .catch((err) => {
        window.clearTimeout(translationTimeout);
        if (!isCurrent) return;
        if (err.name !== "AbortError") console.error("Translation fetch error:", err);
        setTranslationStatus("error");
      });

    return () => {
      isCurrent = false;
      window.clearTimeout(translationTimeout);
      controller.abort();
    };
  }, [q, lang]);

  // 3-Second Auto-redirect countdown effect for 100% completion celebration
  useEffect(() => {
    if (!completionCelebration) return;
    if (completionCountdown <= 0) {
      router.push("/report");
      return;
    }
    const timer = setTimeout(() => {
      setCompletionCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [completionCelebration, completionCountdown, router]);

  useEffect(() => {
    if (milestone === null) return;
    const completedModule = Math.max(0, Math.min(Math.floor(milestone / 20) - 1, 5));
    const durationSeconds = assessment?.track === "jobseeker"
      ? JOB_SEEKER_MODULE_META[completedModule]?.durationSeconds || 10
      : assessment?.track === "workingprofessional"
      ? WORKING_PROFESSIONAL_MODULE_META[completedModule]?.durationSeconds || 10
      : assessment?.track === "businessowner"
      ? BUSINESS_OWNER_MODULE_META[completedModule]?.durationSeconds || 10
      : 10;
    setMilestoneAdCountdown(durationSeconds);
    let remaining = durationSeconds;
    const timer = window.setInterval(() => {
      remaining -= 1;
      setMilestoneAdCountdown(Math.max(remaining, 0));
      if (remaining <= 0) {
        window.clearInterval(timer);
        setMilestone(null);
        if (milestone === 120) {
          setCompletionCountdown(10);
          setCompletionCelebration(true);
        }
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [milestone, assessment?.track]);
  async function handleNext() {
    if (!assessment || !q || !selectedOption || saving || translationStatus === "loading") return;

    if (idx >= 10 && !assessment.paymentId) {
      setPaywallDismissed(false);
      setPayModalOpen(true);
      return;
    }

    setSaving(true);
    setAnswerError("");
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
        setPaywallDismissed(false);
        setPayModalOpen(true);
        return;
      }
      if (!res.ok) throw new Error(data.error || "Your answer could not be saved. Please retry.");

      if (data.assessment) {
        setAssessment(data.assessment);
        if (data.assessment.status === "completed") {
          if (["graduate", "jobseeker", "workingprofessional", "businessowner", "parents"].includes(data.assessment.track)) {
            setMilestone(120);
            return;
          }
          setCompletionCelebration(true);
          return;
        }
        const nextIdx = Math.min(idx + 1, questions.length - 1);
        if (nextIdx >= 10 && !data.assessment.paymentId) setPaywallDismissed(false);
        setIdx(nextIdx);
        // Graduate milestones pause at the end of each completed 20-question module.
        if (nextIdx === 20 || nextIdx === 40 || nextIdx === 60 || nextIdx === 80 || ((assessment.track === "graduate" || assessment.track === "jobseeker" || assessment.track === "workingprofessional" || assessment.track === "businessowner" || assessment.track === "parents") && nextIdx === 100)) {
          setMilestone(nextIdx);
        }
      } else {
        throw new Error("The assessment did not confirm your answer. Please retry.");
      }
    } catch (cause) {
      setAnswerError(cause instanceof Error ? cause.message : "Your answer could not be saved. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if (document.getElementById("rzp-script")) return resolve(true);
      const s = document.createElement("script");
      s.id = "rzp-script";
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  async function handlePayUnlock() {
    setPayLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Razorpay load failed");

      const order = await api<{
        orderId: string; amount: number; currency: string;
        keyId: string; userName: string; userPhone: string;
      }>("/api/pay/order", { method: "POST", body: JSON.stringify({ kind: schoolAccount ? "combo" : "assessment" }) });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Brainorax",
        description: schoolAccount ? "Full Assessment + Career Guidebook" : "Full Assessment + Result",
        image: "https://www.brainorax.com/icon-192.png",
        prefill: { name: order.userName },
        theme: { color: "#4f46e5" },
        modal: {
          ondismiss: () => {
            setPayLoading(false);
          },
        },
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          try {
            await api("/api/pay/verify", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                kind: schoolAccount ? "combo" : "assessment",
                upiId: `${user?.phone}@upi`,
              }),
            });
            // Refresh assessment state after payment
            const data = await api<{ assessment?: Assessment; questions?: Question[] }>("/api/assessment/current").catch(() => null);
            if (data?.assessment) {
              setAssessment(data.assessment);
              if (data.questions?.length) setQuestions(data.questions);
            } else {
              // Fallback: mark paymentId locally
              setAssessment((prev) =>
                prev ? { ...prev, paymentId: "paid", guideUnlocked: schoolAccount } : prev
              );
            }
            setPayModalOpen(false);
            setPaywallDismissed(false);
          } catch {
            alert("Payment received but verification failed. Contact support@brainorax.com");
          } finally {
            setPayLoading(false);
          }
        },
      });
      rzp.open();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Payment failed");
      setPayLoading(false);
    }
  }

  async function handleFreeCode() {
    const code = freeCode.trim().toUpperCase();
    if (code.length !== 6) { setFreeCodeError("6-digit code required"); return; }
    setFreeCodeLoading(true);
    setFreeCodeError("");
    try {
      const res = await api<{ ok: boolean; payment?: { id: string }; kind?: string }>("/api/pay/freecode", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        setAssessment((prev) =>
          prev ? { ...prev, paymentId: res.payment?.id || "free", guideUnlocked: res.kind === "combo" } : prev
        );
        setPayModalOpen(false);
        setPaywallDismissed(false);
        setFreeCode("");
      }
    } catch (err) {
      setFreeCodeError(err instanceof Error ? err.message : "Invalid code");
    } finally {
      setFreeCodeLoading(false);
    }
  }

  async function handleModule4Consent(choice: "accepted" | "declined") {
    if (!assessment) return;
    setModule4ConsentError("");
    try {
      const data = await api<{ assessment: Assessment }>("/api/assessment/jobseeker-consent", {
        method: "POST",
        body: JSON.stringify({ assessmentId: assessment.id, choice }),
      });
      setAssessment(data.assessment);
      if (choice === "declined") setIdx(Math.min(assessment.questionIds.length - 1, 80));
    } catch (error) {
      setModule4ConsentError(error instanceof Error ? error.message : "Could not save your choice. Please retry.");
    }
  }

  const graduateLanguage: "en" | "hi" | "hinglish" = lang === "en" || lang === "hi" ? lang : "hinglish";
  const graduateLanguageCopy = q?.track === "graduate"
    ? GRADUATE_QUESTION_COPY[q.id as keyof typeof GRADUATE_QUESTION_COPY]?.[graduateLanguage]
    : undefined;
  const seniorLanguageCopy = q?.track === "senior"
    ? SENIOR_QUESTION_COPY[q.id as keyof typeof SENIOR_QUESTION_COPY]?.[graduateLanguage]
    : undefined;
  const displayQuestionText =
    seniorLanguageCopy?.[0] ||
    graduateLanguageCopy?.[0] ||
    translatedContent?.question ||
    (lang === "en" && translationStatus === "loading"
      ? "Preparing question in English…"
      : lang === "en" && translationStatus === "error"
      ? "English version could not be loaded. Switch language and try English again."
      : lang === "en"
      ? q?.questionText
      : q?.track === "businessowner" && lang === "hi"
      ? (q?.questionTextHi || q?.questionText)
      : q?.track === "businessowner" && lang === "hinglish"
      ? (q?.questionTextHinglish || q?.questionText)
      : q?.track === "jobseeker" && lang === "hi"
      ? (q?.questionTextHi || q?.questionText)
      : q?.track === "jobseeker"
      ? (q?.questionTextHinglish || q?.questionText)
      : q?.track === "parents" && lang === "hi"
      ? (q?.questionTextHi || q?.questionText)
      : q?.track === "parents" && lang === "hinglish"
      ? (q?.questionTextHinglish || q?.questionText)
      : q?.track === "junior" && lang === "hi"
      ? (q?.questionTextHi || q?.questionText)
      : q?.track === "workingprofessional" && lang === "hi"
      ? (q?.questionTextHi || q?.questionText)
      : q?.track === "workingprofessional"
      ? (q?.questionTextHinglish || q?.questionText)
      : (q?.questionTextHinglish || q?.questionText));

  const sectionTitle = q?.track === "senior"
    ? (q.categoryGroup ? SENIOR_SECTION_COPY[q.categoryGroup]?.[graduateLanguage] || q.categoryGroup : "")
    : q?.track === "jobseeker"
    ? (lang === "hi" ? q.categoryGroupHi || q.categoryGroup : lang === "hinglish" ? q.categoryGroupHinglish || q.categoryGroup : q.categoryGroup)
    : q?.track === "workingprofessional"
    ? (lang === "hi" ? q.categoryGroupHi || q.categoryGroup : lang === "hinglish" ? q.categoryGroupHinglish || q.categoryGroup : q.categoryGroup)
    : q?.track === "businessowner"
    ? (lang === "hi" ? q.categoryGroupHi || q.categoryGroup : lang === "hinglish" ? q.categoryGroupHinglish || q.categoryGroup : q.categoryGroup)
    : q?.track === "parents"
    ? (lang === "hi" ? q.categoryGroupHi || q.categoryGroup : lang === "hinglish" ? q.categoryGroupHinglish || q.categoryGroup : q.categoryGroup)
    : q?.track === "graduate"
    ? translatedContent?.section || (lang === "en" && translationStatus !== "ready" ? "Preparing section…" : q.categoryGroup)
    : lang === "en"
      ? section?.title
      : (section?.titleHinglish || section?.title);

  // Show loading spinner during initial auth check to prevent form flash
  if (loading && !q && !assessment) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8 aptora-grid">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Loading Assessment...</p>
        </div>
      </div>
    );
  }

  if (accessError && user) {
    return <AppShell name={user.name} role={user.role}>
      <section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-6 shadow-lg dark:border-amber-900/60 dark:bg-slate-950 sm:p-9">
        <p className="text-xs font-black uppercase tracking-[.18em] text-indigo-600">{user.schoolName || "Assessment access"}</p>
        <h1 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">Your assessment could not be opened</h1>
        <p role="alert" className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">{accessError}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => void startAssessmentFlow()} className="btn-primary px-5 py-3 text-sm font-bold">Try again</button>
          {user.schoolId ? <Link href="/school/dashboard" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">School workspace</Link> : null}
          <Link href="/dashboard" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">My dashboard</Link>
        </div>
      </section>
    </AppShell>;
  }

  if (needAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-3 py-3 sm:px-4 sm:py-8 aptora-grid">
        <div className="w-full max-w-2xl pop-in glass rounded-[28px] p-4 sm:rounded-[32px] sm:p-8 shadow-2xl relative overflow-hidden border border-indigo-100 dark:border-indigo-900/60 bg-white/90 dark:bg-slate-900/90">
          {/* Top Header */}
          <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-4 border-b border-indigo-100/60 dark:border-indigo-900/40">
            <Logo size="responsive" />
            <div className="flex items-center gap-2">
              <LanguageSelector compact value={lang} onChange={setAssessmentLanguage} />
              <ThemeToggle />
            </div>
          </div>

          {/* Free Trial Badge */}
          <div className="mt-3 sm:mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            🎉 10 Free Trial Questions · Zero Fee
          </div>

          <h1 className="mt-2 sm:mt-3 text-xl sm:text-3xl font-black font-heading text-slate-900 dark:text-white leading-tight">
            {authMode === "register" ? "Start Free Mind Capture Test" : "Welcome Back · Quick Login"}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {authMode === "register"
              ? "Enter your details below to begin the assessment for your selected category."
              : "Enter your registered mobile number to continue your saved assessment."}
          </p>

          {authError ? (
            <div className="mt-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2 text-xs font-bold text-rose-600 dark:text-rose-400">
              ⚠️ {authError}
            </div>
          ) : null}

          {authMode === "register" ? (
            <form onSubmit={handleQuickRegister} className="mt-3 sm:mt-5 space-y-2 sm:space-y-3.5">
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="mt-1 w-full rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Category / Grade *</label>
                      <select
                        value={regClass}
                        onChange={(e) => {
                          setRegClass(e.target.value);
                        }}
                        className="mt-1 w-full rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-2 py-2 sm:px-3 sm:py-2.5 text-[10px] sm:text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-indigo-500 cursor-pointer"
                      >
                        <option value="9">Class 9 (Stream Lab)</option>
                        <option value="10">Class 10 (Stream Lab)</option>
                        <option value="11">Class 11 (Career Lab)</option>
                        <option value="12">Class 12 (Career Lab)</option>
                        <option value="After Graduate">After Graduate (Career Lab)</option>
                        <option value="Job Seeker Career Discovery">Job Seeker Career Discovery</option>
                        <option value="Working Professionals">Working Professionals</option>
                        <option value="Business Owners">Business Owners</option>
                        <option value="Parents">Parents</option>
                      </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">Mobile (WhatsApp) *</label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="10-digit number"
                        className="mt-1 w-full rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-3 py-2 sm:px-3 sm:py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">4-Digit Security PIN (Set your own) *</label>
                    <div className="relative mt-1">
                      <input
                        type={regShowPin ? "text" : "password"}
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        required
                        value={regPin}
                        onChange={(e) => setRegPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        placeholder="Create a 4-digit PIN"
                        className="w-full rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-3 py-2 sm:px-4 sm:py-2.5 pr-12 text-xs sm:text-sm font-mono tracking-[0.5em] text-center text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      />
                      <button type="button" onClick={() => setRegShowPin((visible) => !visible)} aria-label={regShowPin ? "Hide Security PIN" : "Show Security PIN"} className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-bold text-slate-500">
                        {regShowPin ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>
                <label className="flex cursor-pointer items-start gap-2 text-[10px] leading-4 text-slate-600 dark:text-slate-300">
                  <input type="checkbox" required checked={regDataUseConsent} onChange={(event) => setRegDataUseConsent(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600" />
                  <span>I agree that Brainorax may use my registration details and assessment answers to prepare my report and related guidance, as described in the <Link href="/privacy" className="font-bold text-indigo-600 underline dark:text-cyan-300">Privacy Policy</Link>. This does not authorize selling or sharing my data with partners.</span>
                </label>
                <p aria-live="polite" className="min-h-4 text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                  {quickSignupHints.length ? `Complete: ${quickSignupHints.join(" · ")}` : "All required details are complete."}
                </p>
              </>

              <button
                type="submit"
                disabled={authSubmitting || !quickSignupComplete}
                className="btn-primary w-full py-2.5 sm:py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                {authSubmitting ? (
                  <span>Starting Lab…</span>
                ) : (
                  <>
                    <span>🚀 Start Your Category Test</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleQuickLogin} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Registered Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="e.g. 9876543210"
                  className="mt-1 w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="btn-primary w-full py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                {authSubmitting ? <span>Logging In…</span> : <span>🔑 Login & Resume Test</span>}
              </button>
            </form>
          )}

          {/* Toggle between Register and Login */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "register" ? "login" : "register");
                setAuthError("");
              }}
              className="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              {authMode === "register"
                ? "Already registered? Login with Phone Number →"
                : "New Student? Create Free Account & Start Test →"}
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center aptora-grid">
        <div className="h-12 w-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
        <p className="mt-4 text-base font-extrabold text-slate-800 dark:text-slate-100 font-heading">
          Opening Mind Assessment Lab…
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Preparing stream & career questions for your class
        </p>
      </div>
    );
  }

  return (
    <AppShell name={user?.name} role={user?.role}>
      <RetestModal
        open={retestOpen}
        schoolStudent={Boolean(user?.schoolId)}
        onView={() => router.push("/report")}
        onRetest={() => router.push(user?.schoolId ? "/pay?kind=retest" : "/assessment?new=1")}
        onBack={() => router.push("/dashboard")}
      />

      {/* --- 20-QUESTION MILESTONE POPUP (Q20, Q40, Q60, Q80) --- */}
      {milestone !== null && milestoneData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-lg rounded-[32px] glass bg-white dark:bg-slate-900 p-6 md:p-8 shadow-2xl border-2 border-indigo-500/40 text-center relative overflow-hidden my-4 space-y-4">
            {/* Glowing radial accents */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

            {/* Achievement Badge */}
            <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-400/20 text-amber-600 dark:text-amber-300 border border-amber-400/40 shadow-sm">
              <span>{milestoneData.step}</span>
            </div>

            {/* Cheerful Animated Emoji */}
            <div className="text-5xl animate-bounce my-1">
              {milestoneData.emoji}
            </div>

            {/* Celebratory Title */}
            <h3 className="text-2xl md:text-3xl font-black font-heading text-slate-900 dark:text-white leading-tight">
              {milestoneData.title}
            </h3>

            {/* Positive & Relaxed Words Box */}
            <div className="rounded-2xl p-4 bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
              <p>{milestoneData.appreciation}</p>
            </div>

            {(assessment?.track === "graduate" || assessment?.track === "jobseeker" || assessment?.track === "workingprofessional" || assessment?.track === "businessowner" || assessment?.track === "parents") && (
              <div
                data-ad-slot={`${assessment.track}-module-milestone`}
                className="rounded-2xl border border-dashed border-slate-400 bg-slate-100/80 px-4 py-4 text-left dark:border-slate-600 dark:bg-slate-800/80"
                aria-live="polite"
              >
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Sponsored message</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Ad slot reserved · ad-provider connection is pending.</p>
                <p className="mt-2 text-xs font-bold text-indigo-700 dark:text-cyan-300">Continue in {milestoneAdCountdown}s</p>
              </div>
            )}
            {!(assessment?.track === "graduate" || assessment?.track === "jobseeker" || assessment?.track === "workingprofessional" || assessment?.track === "businessowner" || assessment?.track === "parents") ? (
              <p className="text-xs font-bold text-indigo-700 dark:text-cyan-300" aria-live="polite">
                Aage badhne se pehle {milestoneAdCountdown} second ka break.
              </p>
            ) : null}

            {/* 1-Minute Water Break Alert */}
            <div className="rounded-2xl p-3.5 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950/60 dark:to-blue-950/60 border border-cyan-300 dark:border-cyan-700/60 text-xs md:text-sm font-bold text-cyan-800 dark:text-cyan-300 flex items-center justify-center gap-2 shadow-inner">
              <span className="text-xl">🥤</span>
              <span>{milestoneData.drinkWater}</span>
            </div>

            {/* Upcoming Section Teaser */}
            <div className="rounded-2xl p-4 bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/50 text-left space-y-1">
              <p className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                {milestoneData.nextRound}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {milestoneData.nextTopic}
              </p>
            </div>

            {/* Continue Button */}
            <button
              onClick={() => { if (milestoneAdCountdown === 0) { setMilestone(null); if (milestone === 120) { setCompletionCountdown(10); setCompletionCelebration(true); } } }}
              disabled={milestoneAdCountdown > 0}
              className="btn-primary w-full py-3.5 text-xs md:text-sm font-black shadow-xl hover:scale-[1.01] transition-all cursor-pointer disabled:cursor-wait disabled:opacity-60"
            >
              {milestoneAdCountdown > 0 ? `Aage badhenge ${milestoneAdCountdown}s mein…` : milestoneData.btn}
            </button>
          </div>
        </div>
      )}

      {/* --- 100% COMPLETION CELEBRATION POPUP (Flowers, Hearts, Ribbons & Book Promotion) --- */}
      {completionCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-xl rounded-[36px] glass bg-white dark:bg-slate-900 p-6 md:p-8 shadow-2xl border-2 border-amber-400/60 text-center relative overflow-hidden my-4 space-y-4">
            {/* Ribbon Decoration Top Bar */}
            <div className="absolute top-0 inset-x-0 bg-gradient-to-r from-amber-400 via-rose-500 to-purple-600 text-white py-1.5 text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm">
              <span>🎀</span>
              <span>ASSESSMENT COMPLETED · {questions.length}/{questions.length}</span>
              <span>🎀</span>
            </div>

            {/* Floating Flowers, Hearts, Confetti Animated Icons */}
            <div className="pt-4 flex items-center justify-center gap-3 text-3xl md:text-4xl select-none animate-pulse">
              <span>🌸</span>
              <span>💖</span>
              <span>💐</span>
              <span className="text-5xl">🏆</span>
              <span>💐</span>
              <span>❤️</span>
              <span>🌸</span>
            </div>

            {/* Big Congratulations Text */}
            <div className="space-y-1.5">
              <h2 className="text-3xl md:text-5xl font-black font-heading text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 tracking-tight">
                🎉 CONGRATULATIONS! 🎉
              </h2>
              <p className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100">
                {assessment?.track === "graduate" || assessment?.track === "jobseeker" || assessment?.track === "workingprofessional" || assessment?.track === "businessowner"
                  ? `Aapne ${assessment.track === "jobseeker" ? "Job Seeker" : assessment.track === "workingprofessional" ? "Working Professionals" : assessment.track === "businessowner" ? "Business Owners" : "After Graduate"} ke sabhi 120 questions complete kar liye!`
                  : "Aapka assessment successfully complete ho gaya hai!"}
              </p>
            </div>

            {/* Auto-redirect live countdown ticker */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-cyan-400 border border-indigo-200 dark:border-indigo-800">
                  <span>⏱️ Auto-opening {assessment?.track === "jobseeker" ? "Job Seeker Reflection Report" : assessment?.track === "workingprofessional" ? "Working Professionals Reflection Report" : assessment?.track === "businessowner" ? "Business Owners Reflection Report" : assessment?.track === "parents" ? "Parents Family Reflection Report" : "AI Career Report"} in <b>{completionCountdown}s</b></span>
              {assessment?.track !== "graduate" && assessment?.track !== "jobseeker" && assessment?.track !== "workingprofessional" && assessment?.track !== "businessowner" && (
                <button
                  type="button"
                  onClick={() => setCompletionCountdown(999)}
                  className="text-[10px] underline ml-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  (Pause Timer)
                </button>
              )}
            </div>

            {(assessment?.track === "graduate" || assessment?.track === "jobseeker" || assessment?.track === "workingprofessional" || assessment?.track === "businessowner" || assessment?.track === "parents") && (
              <div
                data-ad-slot={`${assessment.track}-completion`}
                className="rounded-2xl border border-dashed border-slate-400 bg-slate-100/80 px-4 py-4 text-left dark:border-slate-600 dark:bg-slate-800/80"
                aria-live="polite"
              >
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Sponsored message</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Ad slot reserved · ad-provider connection is pending.</p>
                <p className="mt-2 text-xs font-bold text-indigo-700 dark:text-cyan-300">Your result opens in {completionCountdown}s</p>
              </div>
            )}

            {/* Keep student guidebook sales copy away from the new professional track until its guide is ready. */}
            {assessment?.track !== "workingprofessional" && assessment?.track !== "businessowner" && assessment?.track !== "parents" && <div className="rounded-3xl p-5 bg-gradient-to-br from-indigo-900 via-purple-950 to-slate-900 text-white border-2 border-amber-400/80 shadow-2xl text-left space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 font-heading">
                  💡 {assessment?.track === "jobseeker" ? "NEXT STEP AFTER YOUR RESULT" : "NEXT STEP AFTER AI REPORT"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white uppercase tracking-wider">
                  {launchOfferActive ? `Launch Offer · ₹${guidePrice}` : `Guidebook · ₹${guidePrice}`}
                </span>
              </div>

              <div>
                <h4 className="text-base md:text-lg font-black font-heading text-white">
                  {assessment?.track === "graduate" ? "Apne career direction ko practical next steps mein kaise badlein?" : assessment?.track === "jobseeker" ? "Apni job search ko practical next steps mein kaise badlein?" : "Is result ke baad ground reality mein aage kaise badhein?"}
                </h4>
                <p className="text-xs text-indigo-200 leading-relaxed mt-1">
                  {assessment?.track === "graduate"
                    ? <>Aapki report aapke response themes dikhati hai. Guidebook mein <b>role research, practical skill plan, project evidence, resume/interview preparation aur 30/60/90-day action tracker</b> ko apni situation ke hisaab se use kar sakte hain.</>
                    : assessment?.track === "jobseeker"
                      ? <>Aapki report aapke selected answers aur response evidence dikhayegi. Guidebook mein <b>role research, skill-gap plan, truthful resume evidence, vacancy verification, application tracking aur interview practice</b> milega.</>
                    : <>Aapke result mein subject aur career directions ke exploratory signals hain. Agle decisions ko teachers, parents aur reliable sources ke saath verify karein.</>}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 text-xs flex items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-amber-300 text-sm">📚 {assessment?.track === "graduate" ? "After Graduate Career Planning Guide (PDF)" : assessment?.track === "jobseeker" ? "Job Seeker Career Discovery Guide (PDF)" : "Career Guide Book (PDF)"}</p>
                  <p className="text-[11px] text-slate-300">{assessment?.track === "graduate" ? "Role exploration, skill practice, work evidence, applications and a 30/60/90-day plan" : assessment?.track === "jobseeker" ? "Role research, resume evidence, vacancy checks, application tracking and interview practice" : "Subject choices, study pathways and career exploration guidance"}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-2xl font-black text-white font-heading">₹{guidePrice}</span>
                  {launchOfferActive && <span className="text-xs line-through text-slate-400 ml-1 font-bold">₹{GUIDE_REGULAR_PRICE}</span>}
                </div>
              </div>

              {assessment?.guideUnlocked ? (
                <Link href="/guide" className="block w-full rounded-xl border border-emerald-500/40 bg-emerald-950/60 py-2.5 text-center text-xs font-bold text-emerald-300">✓ Open your guidebook →</Link>
              ) : (
                <Link
                  href="/pay?kind=guide"
                  className="w-full py-3 text-center text-xs md:text-sm font-black bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 rounded-xl shadow-lg hover:brightness-110 transition-all block cursor-pointer"
                >
                  📚 {assessment?.track === "graduate" ? "Open After Graduate Guidebook" : `Get Career Guide Book PDF @ ₹${guidePrice}`} →
                </Link>
              )}
            </div>}

            {/* Direct Action Buttons */}
            <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => router.push("/report")}
                disabled={(assessment?.track === "graduate" || assessment?.track === "jobseeker" || assessment?.track === "workingprofessional" || assessment?.track === "businessowner" || assessment?.track === "parents") && completionCountdown > 0}
                className="btn-primary w-full py-3.5 text-xs md:text-sm font-black shadow-xl cursor-pointer disabled:cursor-wait disabled:opacity-60"
              >
                🚀 {(assessment?.track === "graduate" || assessment?.track === "jobseeker" || assessment?.track === "workingprofessional" || assessment?.track === "businessowner" || assessment?.track === "parents") && completionCountdown > 0 ? `Please wait ${completionCountdown}s…` : assessment?.track === "graduate" ? "View My Career Reflection Report" : assessment?.track === "jobseeker" ? "View My Job Seeker Report" : assessment?.track === "businessowner" ? "View My Business Owners Reflection Report" : assessment?.track === "parents" ? "View My Parents Family Reflection Report" : assessment?.track === "workingprofessional" ? "View My Working Professionals Report" : "View My Career Report Now"} →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── PAY TO UNLOCK MODAL (after Q10) ──────────────────────────── */}
      {(payModalOpen || (isTrialFinished && !paywallDismissed)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto animate-in fade-in">
          <div className="w-full max-w-xl rounded-[24px] sm:rounded-[32px] glass bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 shadow-2xl border border-indigo-500/30 text-left relative overflow-hidden my-4">
            <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

            <button
              type="button"
              onClick={() => { setPayModalOpen(false); setPaywallDismissed(true); }}
              aria-label="Continue later"
              className="absolute right-3 top-3 z-10 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:text-cyan-300"
            >
              Continue later ✕
            </button>

            {/* Header */}
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-cyan-400 text-2xl text-white shadow-lg shadow-indigo-500/30">
                🔒
              </div>
              <span className="mt-2 inline-block px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-widest bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                🎉 10 Free Trial Questions Completed!
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl md:text-3xl font-black font-heading text-slate-900 dark:text-white">
                Unlock Remaining {Math.max(0, questions.length - 10)} Questions &amp; Report
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                Great job! Choose your plan below to get your full assessment &amp; personalized career roadmap:
              </p>
              {assessment?.track === "jobseeker" && <p className="mx-auto max-w-lg text-xs leading-relaxed text-slate-600 dark:text-slate-300">{JOB_SEEKER_MODULE_META[5].completionMessage}</p>}
            </div>

            {/* Plans */}
            <div className="mt-4 sm:mt-6 space-y-3">
              {/* Option 1: Assessment + Career Guide Book */}
              <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-indigo-700 via-purple-800 to-indigo-950 text-white border-2 border-cyan-400/70 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-400 text-slate-950">
                    🔥 BEST VALUE
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 uppercase">
                    {schoolAccount ? "TEST + GUIDE" : "TEST + RESULT"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-xl font-black font-heading text-white">{schoolAccount ? "Full Assessment + Career Guidebook" : assessment?.track === "graduate" ? "After Graduate Assessment + Result" : assessment?.track === "jobseeker" ? "Job Seeker Assessment + Result" : assessment?.track === "workingprofessional" ? "Working Professionals Assessment + Result" : "Full Assessment + Result"}</h3>
                    <p className="text-[10px] sm:text-[11px] text-cyan-300 font-mono mt-0.5">{schoolAccount ? "Full category assessment and guidebook · one-time price" : "Full category assessment and personalized result · one-time price"}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-2xl sm:text-3xl font-black text-white">₹{assessmentPrice}</span>
                  </div>
                </div>
                <ul className="mt-3 space-y-1 text-xs text-indigo-100 border-t border-indigo-500/40 pt-3">
                  <li className="flex items-center gap-1.5"><span className="text-cyan-300">✓</span> {questions.length} Questions + {assessment?.track === "graduate" ? "Career Reflection Report" : "Stream/Career Report"}</li>
                  <li className="flex items-center gap-1.5"><span className="text-cyan-300">✓</span> Personalized answer-based result report</li>
                  <li className="flex items-center gap-1.5"><span className="text-cyan-300">✓</span> {schoolAccount ? "Career Guidebook included" : `Career Guidebook is optional · ₹${guidePrice}`}</li>
                </ul>
                <button
                  onClick={handlePayUnlock}
                  disabled={payLoading}
                  className="mt-3 w-full py-3 text-center text-xs sm:text-sm font-black bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 rounded-xl shadow-lg hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {payLoading ? (
                    <><span className="animate-spin inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full" /> Opening Razorpay...</>
                  ) : `💳 Pay ₹${assessmentPrice} via UPI / Card / NetBanking →`}
                </button>
              </div>

              {/* Access code remains available to users who have been given one. */}
              <div className="rounded-2xl p-3 sm:p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/50">
                <p className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">🎁 Have a Free Access Code?</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={freeCode}
                    onChange={(e) => setFreeCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="flex-1 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-mono font-bold uppercase text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    onClick={handleFreeCode}
                    disabled={freeCodeLoading || freeCode.length !== 6}
                    className="px-3 py-2 rounded-xl text-xs font-black bg-amber-500 text-white hover:bg-amber-600 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {freeCodeLoading ? "..." : "Apply"}
                  </button>
                </div>
                {freeCodeError && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600">{freeCodeError}</p>
                )}
              </div>
            </div>

            <p className="mt-3 text-[10px] sm:text-[11px] text-center text-slate-400">
              🔒 Secured by Razorpay · PCI-DSS Certified · UPI / Card / NetBanking
            </p>
          </div>
        </div>
      )}

      {assessment?.track === "jobseeker" && idx >= 60 && idx < 80 && assessment.answers.__jobseeker_module4_consent !== "accepted" && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="jobseeker-module4-consent-title" className="w-full max-w-xl space-y-4 rounded-3xl border border-indigo-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Optional reflection module</p>
            <h2 id="jobseeker-module4-consent-title" className="text-xl font-black">Module 4 shuru karne se pehle</h2>
            <p className="text-sm leading-6">Is module mein personal experiences aur support preferences par sawal hain. Har sawal optional hai; aap individual questions skip kar sakte hain ya poora module chhod sakte hain. Jawab self-reflection aur career guidance ke liye hain, diagnosis/treatment, job eligibility ya employer screening ke liye nahi. Continue karne se pehle Privacy Policy dekh sakte hain.</p>
            {module4ConsentError && <p role="alert" className="text-sm font-semibold text-rose-600">{module4ConsentError}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => handleModule4Consent("declined")} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold dark:border-slate-600">Abhi nahi · poora module skip karein</button>
              <button type="button" onClick={() => handleModule4Consent("accepted")} className="btn-primary px-4 py-2.5 text-sm font-bold">Samajh gaya/gayi, continue karein</button>
            </div>
            <p className="text-xs text-slate-500">Module 4 answers are optional and will not be scored. <Link href="/privacy" className="text-indigo-600 underline dark:text-cyan-400">Privacy Policy</Link></p>
          </section>
        </div>
      )}

      {q && assessment && isAssessmentLocked ? (
        <section className="mx-auto max-w-3xl rounded-3xl border border-amber-300/70 bg-white/90 p-6 text-center shadow-xl dark:border-amber-700/50 dark:bg-slate-900/90 sm:p-9">
          <p className="text-xs font-black uppercase tracking-[.16em] text-indigo-600 dark:text-cyan-300">10 free questions saved</p>
          <h1 className="mt-2 font-heading text-2xl font-black text-slate-950 dark:text-white">Your assessment is paused at Question 11</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">{schoolAccount ? `Your first 10 answers are saved. Continue with the full category assessment and guidebook bundle for ₹${assessmentPrice}. You can return here later and pick up from this checkpoint.` : `Your first 10 answers are saved. Continue with the full category assessment and result for ₹${assessmentPrice}. The Career Guidebook is optional and can be purchased separately for ₹${guidePrice}. You can return here later and pick up from this checkpoint.`}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => { setPaywallDismissed(false); setPayModalOpen(true); }} className="btn-primary px-6 py-3 text-sm font-extrabold">Continue assessment · ₹{assessmentPrice} →</button>
            <button type="button" onClick={() => { setIdx(9); setPaywallDismissed(false); setPayModalOpen(false); }} className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Review Question 10</button>
          </div>
        </section>
      ) : null}

      {q && assessment && !isAssessmentLocked ? (
        <div className="max-w-4xl mx-auto pb-8 sm:pb-12 md:pb-16">
          {/* Header Progress */}
          <div className="mb-2 sm:mb-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-heading">
                <span translate="no" className="notranslate">{trackLabel}</span> · {q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? q.categoryGroup?.split(":")[0] : `SECTION ${q.category === "mindset" ? "1" : q.category.includes("aptitude") ? "2" : "3"}`} · {sectionTitle}
              </p>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black font-heading text-slate-900 dark:text-white mt-0.5">
                <span translate="no" className="notranslate">{answered}/{questions.length} </span>{t("q_completed")}
              </h1>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="h-2 sm:h-2.5 overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-400 transition-all duration-300 shadow-sm"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* --- KBC STYLED QUESTION & OPTIONS SECTION --- */}
          <div className="pop-in mt-2.5 sm:mt-3.5">
            {q.track === "junior" || q.track === "senior" || q.track === "graduate" ? (
              <div className="mb-2.5 sm:mb-3">
                <AssessmentQuestionVisual questionId={q.id} />
              </div>
            ) : null}
            {/* Question Bar: Counter, Free Trial Badge, and Synchronized Language Selector */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-between items-center px-1 sm:px-2 md:px-4 mb-1.5 sm:mb-2">
              <div className="flex items-center gap-2">
                <span translate="no" className="notranslate text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400 font-heading">
                  QUESTION {idx + 1} OF {questions.length}
                </span>
                {idx < 10 && !assessment.paymentId ? (
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                    {t("q_free_trial")} ({10 - idx} {t("q_left")})
                  </span>
                ) : null}
                {translationStatus === "loading" ? <span role="status" className="text-[10px] font-semibold text-slate-500">{lang === "en" ? "Preparing English…" : "Translating…"}</span> : null}
                {translationStatus === "error" ? <span role="status" className="text-[10px] font-semibold text-amber-600">Translation unavailable; showing original text.</span> : null}
              </div>

              <div className="flex items-center gap-2">
                <LanguageSelector compact value={lang} onChange={setAssessmentLanguage} />
              </div>
            </div>

            {/* --- KBC AUTHENTIC POINTED HEXAGON QUESTION BANNER (Dynamic Height & Zero Text Overflow) --- */}
            <div className="relative w-full my-1.5 sm:my-2.5 flex items-center justify-center">
              {/* Horizontal Golden Laser Beam passing through pointed tips */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent pointer-events-none -z-10" />

              {/* Pointed Hexagon Outer Glowing Border Layer */}
              <div
                className="relative w-full p-[2px] transition-all filter drop-shadow-[0_0_16px_rgba(245,158,11,0.35)]"
                style={{
                  background: "linear-gradient(90deg, #d97706 0%, #f59e0b 20%, #fef08a 50%, #f59e0b 80%, #d97706 100%)",
                  clipPath: "polygon(18px 0%, calc(100% - 18px) 0%, 100% 50%, calc(100% - 18px) 100%, 18px 100%, 0% 50%)",
                }}
              >
                {/* Pointed Hexagon Inner Dark Navy Body Layer */}
                <div
                  className="w-full py-2.5 sm:py-3.5 md:py-4 px-5 sm:px-10 md:px-16 bg-[#080e1e] flex items-center justify-center text-center relative overflow-hidden"
                  style={{
                    clipPath: "polygon(17px 0%, calc(100% - 17px) 0%, 100% 50%, calc(100% - 17px) 100%, 17px 100%, 0% 50%)",
                  }}
                >
                  {/* Subtle Neon Cyan Accent Line inside */}
                  <div
                    className="absolute inset-[3px] pointer-events-none border border-cyan-400/35"
                    style={{
                      clipPath: "polygon(15px 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 15px 100%, 0% 50%)",
                    }}
                  />
                  <h2
                    translate="no"
                    className="notranslate relative z-10 font-medium text-white text-base leading-relaxed max-w-2xl select-text"
                    style={{
                      fontFamily: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "var(--font-body), Arial, sans-serif" : "Arial, Helvetica, sans-serif",
                      fontSize: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "17px" : "16px",
                      lineHeight: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? 1.75 : 1.65,
                      letterSpacing: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "0.015em" : undefined,
                      wordSpacing: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "0.06em" : "0.04em",
                    }}
                  >
                    {displayQuestionText}
                  </h2>
                </div>
              </div>
            </div>

            {/* --- KBC POINTED HEXAGON OPTIONS (2x2 on phones and desktop, matching the demo) --- */}
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 md:gap-3.5 mt-3 sm:mt-4">
              {q.options.map((o, i) => {
                const isSelected = selectedOption === o.id;
                const letter = String.fromCharCode(65 + i);

                const optionLabelKey = `opt_${o.id}` as keyof typeof t;
                const isL4 = o.text === "Strongly Yes / Always";

                const displayOptionText = seniorLanguageCopy?.[i + 1] ||
                  graduateLanguageCopy?.[i + 1] ||
                  translatedContent?.options?.[o.id] ||
                  (lang === "en" && translationStatus === "loading"
                    ? "…"
                    : lang === "en" && translationStatus === "error"
                    ? "English text unavailable"
                    : lang === "en"
                    ? isL4 ? t(optionLabelKey) : o.text
                    : q.track === "businessowner" && lang === "hi"
                    ? (o.textHi || o.text)
                    : q.track === "businessowner" && lang === "hinglish"
                    ? (o.textHinglish || o.text)
                    : q.track === "jobseeker" && lang === "hi"
                    ? (o.textHi || o.text)
                    : q.track === "jobseeker"
                    ? (o.textHinglish || o.text)
                    : q.track === "parents" && lang === "hi"
                    ? (o.textHi || o.text)
                    : q.track === "parents" && lang === "hinglish"
                    ? (o.textHinglish || o.text)
                    : q.track === "junior" && lang === "hi"
                    ? (o.textHi || o.text)
                    : q.track === "workingprofessional" && lang === "hi"
                    ? (o.textHi || o.text)
                    : q.track === "workingprofessional"
                    ? (o.textHinglish || o.text)
                    : (o.textHinglish || o.textHi || o.text));

                return (
                  <div
                    key={o.id}
                    onClick={() => { setSelectedOption(o.id); setAnswerError(""); }}
                    className="relative w-full cursor-pointer group transition-all duration-150 active:scale-[0.99]"
                  >
                    {/* Horizontal Connector Laser Line */}
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-transparent via-amber-400/35 to-transparent pointer-events-none -z-10" />

                    {/* Pointed Hexagon Outer Border Layer */}
                    <div
                      className={`relative w-full p-[1.5px] transition-all duration-200 ${
                        isSelected
                          ? "filter drop-shadow-[0_0_14px_rgba(245,158,11,0.6)]"
                          : "group-hover:filter group-hover:drop-shadow-[0_0_8px_rgba(245,158,11,0.25)]"
                      }`}
                      style={{
                        background: isSelected
                          ? "linear-gradient(90deg, #d97706 0%, #fbbf24 50%, #d97706 100%)"
                          : "linear-gradient(90deg, #1e293b 0%, #3b4252 50%, #1e293b 100%)",
                        clipPath:
                          "polygon(14px 0%, calc(100% - 14px) 0%, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0% 50%)",
                      }}
                    >
                      {/* Pointed Hexagon Inner Body Layer */}
                      <div
                        className={`w-full min-h-12 py-2 px-2.5 sm:min-h-14 sm:py-3 sm:px-7 flex items-center justify-between transition-colors relative ${
                          isSelected
                            ? "bg-[#1f1d54]"
                            : "bg-[#090e1c] group-hover:bg-[#0f172a]"
                        }`}
                        style={{
                          clipPath:
                            "polygon(13px 0%, calc(100% - 13px) 0%, 100% 50%, calc(100% - 13px) 100%, 13px 100%, 0% 50%)",
                        }}
                      >
                        {/* Selected / Hover Cyan Accent Inner Line */}
                        <div
                          className={`absolute inset-[2px] pointer-events-none transition-opacity ${
                            isSelected
                              ? "border border-cyan-400/40 opacity-100"
                              : "opacity-0 group-hover:opacity-100 border border-slate-700/50"
                          }`}
                          style={{
                            clipPath:
                              "polygon(12px 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0% 50%)",
                          }}
                        />

                        <div className="flex items-center gap-1.5 sm:gap-3 w-full min-w-0 relative z-10">
                          <span
                            translate="no"
                            className={`notranslate text-sm sm:text-base font-black shrink-0 ${
                              isSelected ? "text-amber-300" : "text-cyan-400 group-hover:text-amber-400"
                            }`}
                            style={{ fontFamily: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "var(--font-body), Arial, sans-serif" : "Arial, Helvetica, sans-serif" }}
                          >
                            {letter}:
                          </span>
                          <span
                            translate="no"
                            className="notranslate font-normal text-slate-100 text-[13px] leading-snug sm:text-base sm:leading-relaxed flex-1 min-w-0 select-text"
                            style={{
                              fontFamily: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "var(--font-body), Arial, sans-serif" : "Arial, Helvetica, sans-serif",
                              fontSize: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "15px" : undefined,
                              lineHeight: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? 1.7 : 1.5,
                              letterSpacing: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "0.01em" : undefined,
                              wordSpacing: q.track === "junior" || q.track === "senior" || q.track === "graduate" || q.track === "jobseeker" || q.track === "workingprofessional" || q.track === "businessowner" || q.track === "parents" ? "0.05em" : "0.02em",
                            }}
                          >
                            {displayOptionText}
                          </span>
                          {isSelected && (
                            <span className="h-5 w-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-[10px] font-black shrink-0 shadow-md">
                              ✓
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Navigation Controls: Clean, responsive, compact padding */}
            <div className="mt-4 sm:mt-6 pt-3 pb-4 border-t border-slate-200/40 dark:border-slate-800/60 flex items-center justify-between">
              <button
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
              >
                {t("q_back")}
              </button>

              <button
                disabled={!selectedOption || saving || translationStatus === "loading"}
                onClick={handleNext}
                className="btn-primary px-6 sm:px-8 py-2.5 sm:py-3 text-xs sm:text-sm font-extrabold shadow-xl shadow-indigo-500/30 disabled:opacity-40 disabled:transform-none disabled:shadow-none cursor-pointer flex items-center gap-2 transform active:scale-95 transition-all"
              >
                {saving ? t("q_saving") : idx === questions.length - 1 ? "Finish Assessment →" : t("q_next")}
              </button>
            </div>
            {answerError ? <p role="alert" className="mt-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{answerError}</p> : null}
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
