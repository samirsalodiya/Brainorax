import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, iso } from "@/lib/db";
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

  const result = await retryReferralCodeCollision(() => withDb((db) => {
    const a = db.assessments.find((x) => x.id === assessmentId && x.userId === user.id);
    if (!a) return { error: "Not found", status: 404 };
    if (a.status !== "in_progress") return { assessment: a };

    const question = ALL_QUESTIONS.find((item) => item.id === questionId && item.track === a.track);
    const optionExists = question?.options.some((option) => option.id === optionId);
    if (!question || !optionExists) return { error: "Invalid question or answer option", status: 400 };
    if (a.track === "jobseeker" && question.id.startsWith("JSM4") && a.answers.__jobseeker_module4_consent !== "accepted") {
      return { error: "Please confirm consent before answering Module 4", status: 403 };
    }
    if (a.track === "jobseeker" && optionId === "SKIP" && !question.id.startsWith("JSM4")) {
      return { error: "Only optional Module 4 questions can be skipped", status: 400 };
    }

    const idx = a.questionIds.indexOf(questionId);
    if (idx < 0) return { error: "Question is not part of this assessment", status: 400 };

    if (idx >= 10 && !a.paymentId && !institutionAccess.allowed) {
      const unusedPay = [...db.payments]
        .reverse()
        .find(
          (p) =>
            p.userId === user.id &&
            p.status === "success" &&
            !p.consumed &&
            (p.kind === "assessment" || p.kind === "retest" || p.kind === "combo")
        );
      if (unusedPay) {
        a.paymentId = unusedPay.id;
        unusedPay.consumed = true;
        unusedPay.assessmentId = a.id;
        if (unusedPay.kind === "combo") a.guideUnlocked = true;
      } else {
        const amount = user.schoolId ? getComboPrice(true) : getAssessmentPrice();
        const offer = user.schoolId ? "assessment + guidebook bundle" : "full assessment and result";
        return { error: `Pay ₹${amount} for the ${offer} to unlock questions 11-${a.questionIds.length}`, needPay: true, status: 402 };
      }
    }

    a.answers[questionId] = optionId;
    a.currentIndex = Math.max(a.currentIndex, idx + 1);

    const answeredQuestionCount = a.questionIds.filter((id) => Object.hasOwn(a.answers, id)).length;
    if (answeredQuestionCount >= a.questionIds.length) {
      a.status = "completed";
      a.completedAt = iso();
      a.report = computeReport(a, ALL_QUESTIONS);
      a.scoresJson = a.report.jobSeekerProfile
        ? a.report.jobSeekerProfile.modules.reduce<Record<string, number>>((scores, module) => {
            for (const observation of module.observations) for (const theme of observation.themes) {
              const key = `jobseeker:${module.id}:${theme}`;
              scores[key] = (scores[key] || 0) + 1;
            }
            return scores;
          }, {})
        : a.report.graduateProfile
        ? {
            graduateAnswered: a.report.graduateProfile.modules.reduce((sum, module) => sum + module.answered, 0),
            ...Object.fromEntries(a.report.graduateProfile.modules.flatMap((module) =>
              module.themes.map((theme) => [`graduate:${module.id}:${theme.label}`, theme.count]),
            )),
          }
        : a.report.workingProfessionalProfile
        ? {
            workingProfessionalAnswered: a.report.workingProfessionalProfile.modules.reduce((sum, module) => sum + module.answered, 0),
            ...Object.fromEntries(a.report.workingProfessionalProfile.modules.flatMap((module) =>
              module.themes.map((theme) => [`workingprofessional:${module.id}:${theme.label}`, theme.count]),
            )),
          }
        : a.report.businessOwnerProfile
        ? {
            businessOwnerAnswered: a.report.businessOwnerProfile.modules.reduce((sum, module) => sum + module.answered, 0),
            ...Object.fromEntries(a.report.businessOwnerProfile.modules.flatMap((module) =>
              module.themes.map((theme) => [`businessowner:${module.id}:${theme.id}`, theme.answered]),
            )),
          }
        : a.report.parentsProfile
        ? {
            parentsAnswered: a.report.parentsProfile.modules.reduce((sum, module) => sum + module.answered, 0),
            ...Object.fromEntries(a.report.parentsProfile.modules.flatMap((module) => module.themes.map((theme) => [`parents:${module.id}:${theme.id}`, theme.answered]))),
          }
        : {
            mindset: a.report.mindsetScore,
            aptitude: a.report.aptitudeScore,
            ...a.report.interestScores,
          };

      const dbUser = db.users.find((u) => u.id === user.id);
      if (dbUser && !dbUser.schoolId && (!dbUser.referralCode || dbUser.referralCode === "")) {
        const existingCodes = new Set(db.users.map((u) => u.referralCode).filter(Boolean));
        dbUser.referralCode = generateReferralCode(dbUser.name, existingCodes);
      }
    }
    return { assessment: a };
  }));

  if ("error" in result) {
    return NextResponse.json({ error: result.error, needPay: result.needPay }, { status: result.status || 400 });
  }
  // The institution entitlement is verified on every answer, but it is not
  // stored on the assessment row. Preserve the virtual entitlement in the API
  // response so the client does not mistake a school learner for a personal
  // 10-question trial after saving an answer.
  const assessment = institutionAccess.allowed
    ? { ...result.assessment, paymentId: "institution", guideUnlocked: true }
    : result.assessment;
  return NextResponse.json({ assessment });
}
