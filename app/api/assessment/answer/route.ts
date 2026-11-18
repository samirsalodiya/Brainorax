import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, iso } from "@/lib/db";
import { ALL_QUESTIONS } from "@/lib/questions";
import { computeReport } from "@/lib/report";
import { generateReferralCode, getComboPrice, retryReferralCodeCollision } from "@/lib/referral";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";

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
        return { error: `Pay ₹${getComboPrice()} for the assessment + guidebook bundle to unlock questions 11-${a.questionIds.length} & report`, needPay: true, status: 402 };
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
