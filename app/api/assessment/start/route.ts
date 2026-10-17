import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { ALL_QUESTIONS, questionsByCategory } from "@/lib/questions";
import { trackFromClass } from "@/lib/referral";
import type { QuestionCategory } from "@/lib/types";

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const forceNew = Boolean(body.forceNew);

  const result = await withDb((db) => {
    const latest = [...db.assessments].reverse().find((a) => a.userId === user.id);
    const unusedPay = [...db.payments]
      .reverse()
      .find(
        (p) =>
          p.userId === user.id &&
          p.status === "success" &&
          !p.consumed &&
            (p.kind === "assessment" || p.kind === "retest" || p.kind === "combo")
      );

    if (latest?.status === "in_progress" && !forceNew) {
      if (unusedPay && !latest.paymentId) {
        latest.paymentId = unusedPay.id;
        if (unusedPay.kind === "combo") latest.guideUnlocked = true;
        unusedPay.consumed = true;
        unusedPay.assessmentId = latest.id;
      }
      return { assessment: latest };
    }

    if (latest?.status === "completed" && !forceNew && !unusedPay) {
      return { alreadyDone: true, assessment: latest };
    }

    const track = trackFromClass(user.classGrade);
    const allTrackQuestions = ALL_QUESTIONS.filter((q) => q.track === track).map((q) => q.id);

    // Trial-Safe Shuffling:
    // Questions 1-10 (Free Trial) shuffled among themselves
    // Questions 11-100 (Full Assessment) shuffled among themselves
    // Order is permanently locked into assessment.questionIds in DB
    const trialSection = shuffle(allTrackQuestions.slice(0, 10));
    const paidSection = shuffle(allTrackQuestions.slice(10));
    const questionIds = [...trialSection, ...paidSection];
    const a = {
      id: id(),
      userId: user.id,
      track,
      questionIds,
      answers: {},
      scoresJson: {},
      status: "in_progress" as const,
      currentIndex: 0,
      paymentId: unusedPay ? unusedPay.id : undefined,
      guideUnlocked: unusedPay?.kind === "combo",
      createdAt: iso(),
    };
    if (unusedPay) {
      unusedPay.consumed = true;
      unusedPay.assessmentId = a.id;
    }
    db.assessments.push(a);
    return { assessment: a };
  });

  if ("alreadyDone" in result && result.alreadyDone && result.assessment) {
    return NextResponse.json({ alreadyDone: true, assessment: result.assessment });
  }
  if (!("assessment" in result) || !result.assessment) {
    return NextResponse.json({ error: "Could not start" }, { status: 400 });
  }

  const questions = result.assessment.questionIds
    .map((qid) => ALL_QUESTIONS.find((q) => q.id === qid))
    .filter(Boolean);

  return NextResponse.json({ assessment: result.assessment, questions });
}
