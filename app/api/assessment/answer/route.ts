import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { iso } from "@/lib/db";
import { ALL_QUESTIONS } from "@/lib/questions";
import { computeReport } from "@/lib/report";
import { generateReferralCode, getAssessmentPrice, getComboPrice, retryReferralCodeCollision } from "@/lib/referral";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";
import { supabase } from "@/lib/supabase";
import type { Assessment, CareerReport } from "@/lib/types";

function mapAssessmentRow(row: Record<string, unknown>): Assessment {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    track: String(row.track || "junior") as Assessment["track"],
    status: String(row.status || "in_progress") as Assessment["status"],
    questionIds: Array.isArray(row.question_ids) ? row.question_ids.map(String) : [],
    answers: row.answers && typeof row.answers === "object" ? row.answers as Record<string, string> : {},
    scoresJson: row.scores_json && typeof row.scores_json === "object" ? row.scores_json as Record<string, number> : {},
    currentIndex: Number(row.current_index || 0),
    paymentId: typeof row.payment_id === "string" ? row.payment_id : undefined,
    guideUnlocked: Boolean(row.guide_unlocked),
    report: row.report as CareerReport | undefined,
    createdAt: String(row.created_at || ""),
    completedAt: typeof row.completed_at === "string" ? row.completed_at : undefined,
  };
}

function scoresFromReport(report: CareerReport): Record<string, number> {
  if (report.jobSeekerProfile) {
    return report.jobSeekerProfile.modules.reduce<Record<string, number>>((scores, module) => {
      for (const observation of module.observations) for (const theme of observation.themes) {
        const key = `jobseeker:${module.id}:${theme}`;
        scores[key] = (scores[key] || 0) + 1;
      }
      return scores;
    }, {});
  }
  if (report.graduateProfile) return {
    graduateAnswered: report.graduateProfile.modules.reduce((sum, module) => sum + module.answered, 0),
    ...Object.fromEntries(report.graduateProfile.modules.flatMap((module) => module.themes.map((theme) => [`graduate:${module.id}:${theme.label}`, theme.count]))),
  };
  if (report.workingProfessionalProfile) return {
    workingProfessionalAnswered: report.workingProfessionalProfile.modules.reduce((sum, module) => sum + module.answered, 0),
    ...Object.fromEntries(report.workingProfessionalProfile.modules.flatMap((module) => module.themes.map((theme) => [`workingprofessional:${module.id}:${theme.label}`, theme.count]))),
  };
  if (report.businessOwnerProfile) return {
    businessOwnerAnswered: report.businessOwnerProfile.modules.reduce((sum, module) => sum + module.answered, 0),
    ...Object.fromEntries(report.businessOwnerProfile.modules.flatMap((module) => module.themes.map((theme) => [`businessowner:${module.id}:${theme.id}`, theme.answered]))),
  };
  if (report.parentsProfile) return {
    parentsAnswered: report.parentsProfile.modules.reduce((sum, module) => sum + module.answered, 0),
    ...Object.fromEntries(report.parentsProfile.modules.flatMap((module) => module.themes.map((theme) => [`parents:${module.id}:${theme.id}`, theme.answered]))),
  };
  return { mindset: report.mindsetScore, aptitude: report.aptitudeScore, ...report.interestScores };
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const body = await req.json();
  const { assessmentId, questionId, optionId } = body as {
    assessmentId: string;
    questionId: string;
    optionId: string;
  };
  const institutionAccess = await getInstitutionAssessmentAccess(user);
  if (user.schoolId && institutionAccess.error) return NextResponse.json({ error: "Could not verify your institution assessment access." }, { status: 503 });
  if (user.schoolId && !institutionAccess.allowed) return NextResponse.json({ error: institutionAccess.paymentRequired ? "Pay your school's student access fee from your dashboard to unlock this assessment." : "Your institution assessment category is not active. Contact your school coordinator." }, { status: 403 });

  // School learners have an institution entitlement, so save their answers with
  // a single assessment-scoped query instead of loading every account and table
  // through the legacy withDb adapter on every question.
  if (user.schoolId && institutionAccess.allowed) {
    const { data: row, error: readError } = await supabase.from("assessments").select("*").eq("id", assessmentId).eq("user_id", user.id).maybeSingle();
    if (readError) return NextResponse.json({ error: "Could not load this assessment answer. Please retry." }, { status: 503 });
    if (!row) return NextResponse.json({ error: "Assessment not found for this student." }, { status: 404 });
    const current = mapAssessmentRow(row);
    if (current.status !== "in_progress") {
      return NextResponse.json({ assessment: { ...current, paymentId: "institution", guideUnlocked: true } });
    }
    const question = ALL_QUESTIONS.find((item) => item.id === questionId && item.track === current.track);
    if (!question || !question.options.some((option) => option.id === optionId)) {
      return NextResponse.json({ error: "This question or answer option is no longer valid. Refresh the assessment and retry." }, { status: 400 });
    }
    if (current.track === "jobseeker" && question.id.startsWith("JSM4") && current.answers.__jobseeker_module4_consent !== "accepted") {
      return NextResponse.json({ error: "Please confirm consent before answering Module 4." }, { status: 403 });
    }
    if (current.track === "jobseeker" && optionId === "SKIP" && !question.id.startsWith("JSM4")) {
      return NextResponse.json({ error: "Only optional Module 4 questions can be skipped." }, { status: 400 });
    }
    const questionIndex = current.questionIds.indexOf(questionId);
    if (questionIndex < 0) return NextResponse.json({ error: "This question is not part of the current assessment." }, { status: 400 });

    const answers = { ...current.answers, [questionId]: optionId };
    const currentIndex = Math.max(current.currentIndex, questionIndex + 1);
    const answeredQuestionCount = current.questionIds.filter((id) => Object.hasOwn(answers, id)).length;
    const completedAt = answeredQuestionCount >= current.questionIds.length ? iso() : null;
    let report: CareerReport | null = null;
    let scoresJson: Record<string, number> = current.scoresJson;
    if (completedAt) {
      const completed = { ...current, answers, currentIndex, status: "completed" as const, completedAt };
      report = computeReport(completed, ALL_QUESTIONS);
      scoresJson = scoresFromReport(report);
    }
    const { data: saved, error: saveError } = await supabase.from("assessments").update({
      answers,
      current_index: currentIndex,
      ...(completedAt ? { status: "completed", completed_at: completedAt, report, scores_json: scoresJson } : {}),
    }).eq("id", assessmentId).eq("user_id", user.id).eq("status", "in_progress").select("*").maybeSingle();
    if (saveError) return NextResponse.json({ error: "Your answer could not be saved. Please retry this question." }, { status: 503 });
    if (!saved) {
      const { data: latest } = await supabase.from("assessments").select("*").eq("id", assessmentId).eq("user_id", user.id).maybeSingle();
      if (!latest) return NextResponse.json({ error: "Assessment not found for this student." }, { status: 404 });
      return NextResponse.json({ assessment: { ...mapAssessmentRow(latest), paymentId: "institution", guideUnlocked: true } });
    }
    return NextResponse.json({ assessment: { ...mapAssessmentRow(saved), paymentId: "institution", guideUnlocked: true } });
  }

  // Avoid loading and diffing every database table for each consumer answer.
  // One scoped assessment read/update keeps the common Next click on the hot path.
  const { data: row, error: readError } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", assessmentId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (readError) return NextResponse.json({ error: "Could not load this assessment answer. Please retry." }, { status: 503 });
  if (!row) return NextResponse.json({ error: "Assessment not found." }, { status: 404 });

  const current = mapAssessmentRow(row);
  if (current.status !== "in_progress") return NextResponse.json({ assessment: current });
  const question = ALL_QUESTIONS.find((item) => item.id === questionId && item.track === current.track);
  if (!question || !question.options.some((option) => option.id === optionId)) {
    return NextResponse.json({ error: "Invalid question or answer option." }, { status: 400 });
  }
  if (current.track === "jobseeker" && question.id.startsWith("JSM4") && current.answers.__jobseeker_module4_consent !== "accepted") {
    return NextResponse.json({ error: "Please confirm consent before answering Module 4." }, { status: 403 });
  }
  if (current.track === "jobseeker" && optionId === "SKIP" && !question.id.startsWith("JSM4")) {
    return NextResponse.json({ error: "Only optional Module 4 questions can be skipped." }, { status: 400 });
  }
  const questionIndex = current.questionIds.indexOf(questionId);
  if (questionIndex < 0) return NextResponse.json({ error: "Question is not part of this assessment." }, { status: 400 });

  let paymentId = current.paymentId;
  let guideUnlocked = current.guideUnlocked;
  if (questionIndex >= 10 && !paymentId && !institutionAccess.allowed) {
    const { data: unusedPayment, error: paymentReadError } = await supabase
      .from("payments")
      .select("id, kind")
      .eq("user_id", user.id)
      .eq("status", "success")
      .eq("consumed", false)
      .in("kind", ["assessment", "retest", "combo"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (paymentReadError) return NextResponse.json({ error: "Could not verify your assessment payment. Please retry." }, { status: 503 });
    if (!unusedPayment) {
      const amount = user.schoolId ? getComboPrice(true) : getAssessmentPrice();
      const offer = user.schoolId ? "assessment + guidebook bundle" : "full assessment and result";
      return NextResponse.json({ error: `Pay ₹${amount} for the ${offer} to unlock questions 11-${current.questionIds.length}`, needPay: true }, { status: 402 });
    }
    const { data: claimedPayment, error: paymentUpdateError } = await supabase
      .from("payments")
      .update({ consumed: true, assessment_id: current.id })
      .eq("id", unusedPayment.id)
      .eq("user_id", user.id)
      .eq("consumed", false)
      .select("id")
      .maybeSingle();
    if (paymentUpdateError || !claimedPayment) return NextResponse.json({ error: "Could not apply your assessment payment. Please retry." }, { status: 503 });
    paymentId = String(unusedPayment.id);
    guideUnlocked = unusedPayment.kind === "combo";
  }

  const answers = { ...current.answers, [questionId]: optionId };
  const currentIndex = Math.max(current.currentIndex, questionIndex + 1);
  const completed = current.questionIds.every((id) => Object.hasOwn(answers, id));
  const completedAt = completed ? iso() : undefined;
  const report = completed ? computeReport({ ...current, answers, currentIndex, status: "completed", completedAt }, ALL_QUESTIONS) : undefined;
  const scoresJson = report ? scoresFromReport(report) : current.scoresJson;
  const update = {
    answers,
    current_index: currentIndex,
    ...(paymentId ? { payment_id: paymentId } : {}),
    ...(guideUnlocked ? { guide_unlocked: true } : {}),
    ...(completed ? { status: "completed", completed_at: completedAt, report, scores_json: scoresJson } : {}),
  };
  const { data: saved, error: saveError } = await supabase
    .from("assessments")
    .update(update)
    .eq("id", current.id)
    .eq("user_id", user.id)
    .eq("status", "in_progress")
    .select("*")
    .maybeSingle();
  if (saveError) return NextResponse.json({ error: "Your answer could not be saved. Please retry this question." }, { status: 503 });
  if (!saved) {
    const { data: latest, error: latestError } = await supabase.from("assessments").select("*").eq("id", current.id).eq("user_id", user.id).maybeSingle();
    if (latestError || !latest) return NextResponse.json({ error: "Your answer could not be confirmed. Please refresh and retry." }, { status: 503 });
    return NextResponse.json({ assessment: mapAssessmentRow(latest) });
  }

  if (completed && !user.schoolId) {
    // Referral generation is only needed on the final answer; keep it off the per-question hot path.
    try {
      await retryReferralCodeCollision(async () => {
        const { data: dbUser, error: userReadError } = await supabase.from("users").select("referral_code").eq("id", user.id).maybeSingle();
        if (userReadError || !dbUser || (dbUser.referral_code && String(dbUser.referral_code).trim())) return;
        const { data: codeRows, error: codeReadError } = await supabase.from("users").select("referral_code");
        if (codeReadError) throw codeReadError;
        const existingCodes = new Set((codeRows ?? []).map((item) => String(item.referral_code ?? "")).filter(Boolean));
        const referralCode = generateReferralCode(user.name, existingCodes);
        const { error: codeUpdateError } = await supabase.from("users").update({ referral_code: referralCode }).eq("id", user.id);
        if (codeUpdateError) throw codeUpdateError;
      });
    } catch (error) {
      console.error("Could not generate assessment referral code:", error);
    }
  }

  const assessment = institutionAccess.allowed
    ? { ...mapAssessmentRow(saved), paymentId: "institution", guideUnlocked: true }
    : mapAssessmentRow(saved);
  return NextResponse.json({ assessment });
}
