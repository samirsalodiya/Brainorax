import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, iso } from "@/lib/db";
import { ALL_QUESTIONS } from "@/lib/questions";
import { computeReport } from "@/lib/report";
import { generateReferralCode, getAssessmentPrice, isLaunchOfferActive } from "@/lib/referral";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const body = await req.json();
  const { assessmentId, questionId, optionId } = body as {
    assessmentId: string;
    questionId: string;
    optionId: string;
  };

  const result = await withDb((db) => {
    const a = db.assessments.find((x) => x.id === assessmentId && x.userId === user.id);
    if (!a) return { error: "Not found", status: 404 };
    if (a.status !== "in_progress") return { assessment: a };

    const idx = a.questionIds.indexOf(questionId);

    if (idx >= 10 && !a.paymentId && !isLaunchOfferActive()) {
      const unusedPay = [...db.payments]
        .reverse()
        .find(
          (p) =>
            p.userId === user.id &&
            p.status === "success" &&
            !p.consumed &&
            (p.kind === "assessment" || p.kind === "retest")
        );
      if (unusedPay) {
        a.paymentId = unusedPay.id;
        unusedPay.consumed = true;
        unusedPay.assessmentId = a.id;
      } else {
        return { error: `Pay Rs ${getAssessmentPrice()} to unlock questions 11-${a.questionIds.length} & report`, needPay: true, status: 402 };
      }
    }

    a.answers[questionId] = optionId;
    a.currentIndex = Math.max(a.currentIndex, idx + 1);

    if (Object.keys(a.answers).length >= a.questionIds.length) {
      a.status = "completed";
      a.completedAt = iso();
      a.report = computeReport(a, ALL_QUESTIONS);
      a.scoresJson = a.report.graduateProfile
        ? {
            graduateAnswered: a.report.graduateProfile.modules.reduce((sum, module) => sum + module.answered, 0),
            ...Object.fromEntries(a.report.graduateProfile.modules.flatMap((module) =>
              module.themes.map((theme) => [`graduate:${module.id}:${theme.label}`, theme.count]),
            )),
          }
        : {
            mindset: a.report.mindsetScore,
            aptitude: a.report.aptitudeScore,
            ...a.report.interestScores,
          };

      const dbUser = db.users.find((u) => u.id === user.id);
      if (dbUser && (!dbUser.referralCode || dbUser.referralCode === "")) {
        const existingCodes = new Set(db.users.map((u) => u.referralCode).filter(Boolean));
        dbUser.referralCode = generateReferralCode(dbUser.name, existingCodes);
      }
    }
    return { assessment: a };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error, needPay: result.needPay }, { status: result.status || 400 });
  }
  return NextResponse.json({ assessment: result.assessment });
}
