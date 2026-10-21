import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { id, iso } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { ALL_QUESTIONS } from "@/lib/questions";
import { trackFromClass } from "@/lib/referral";
import type { Assessment } from "@/lib/types";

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
  const [latestResult, paymentResult] = await Promise.all([
    supabase.from("assessments").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("payments").select("*").eq("user_id", user.id).eq("status", "success").eq("consumed", false).in("kind", ["assessment", "retest", "combo"]).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  if (latestResult.error || paymentResult.error) {
    return NextResponse.json({ error: "Could not load your assessment. Please try again." }, { status: 503 });
  }

  const latest = latestResult.data;
  const unusedPay = paymentResult.data;
  let assessment: Assessment;

  if (latest?.status === "in_progress" && !forceNew) {
    assessment = mapAssessment(latest);
    if (unusedPay && !latest.payment_id) {
      const guideUnlocked = unusedPay.kind === "combo";
      const { data, error } = await supabase.from("assessments").update({ payment_id: unusedPay.id, guide_unlocked: guideUnlocked }).eq("id", latest.id).eq("user_id", user.id).select("*").single();
      if (error || !data) return NextResponse.json({ error: "Could not link your payment. Please retry." }, { status: 503 });
      const { error: paymentError } = await supabase.from("payments").update({ consumed: true, assessment_id: latest.id }).eq("id", unusedPay.id).eq("user_id", user.id);
      if (paymentError) return NextResponse.json({ error: "Could not finish applying your payment. Please contact support." }, { status: 503 });
      assessment = mapAssessment(data);
    }
  } else if (latest?.status === "completed" && !forceNew && !unusedPay) {
    return NextResponse.json({ alreadyDone: true, assessment: mapAssessment(latest) });
  } else {
    const track = trackFromClass(user.classGrade);
    const allTrackQuestions = ALL_QUESTIONS.filter((question) => question.track === track).map((question) => question.id);
    // Shuffle question order within Module 1 for every track while keeping the
    // module boundary intact. Persist this per-assessment order so refreshes and
    // resumes keep the same questions in the same positions. Preserve the
    // existing randomized order for the remaining school-track questions.
    const questionIds = [
      ...shuffle(allTrackQuestions.slice(0, 20)),
      ...(track === "junior" || track === "senior"
        ? shuffle(allTrackQuestions.slice(20))
        : allTrackQuestions.slice(20)),
    ];
    const assessmentId = id();
    const row = {
      id: assessmentId,
      user_id: user.id,
      track,
      question_ids: questionIds,
      answers: {},
      scores_json: {},
      status: "in_progress",
      current_index: 0,
      payment_id: unusedPay?.id ?? null,
      guide_unlocked: unusedPay?.kind === "combo",
      report: null,
      created_at: iso(),
      completed_at: null,
    };
    const { data, error } = await supabase.from("assessments").insert(row).select("*").single();
    if (error || !data) return NextResponse.json({ error: "Could not start your assessment. Please retry." }, { status: 503 });
    assessment = mapAssessment(data);
    if (unusedPay) {
      const { error: paymentError } = await supabase.from("payments").update({ consumed: true, assessment_id: assessmentId }).eq("id", unusedPay.id).eq("user_id", user.id);
      if (paymentError) return NextResponse.json({ error: "Could not finish applying your payment. Please contact support." }, { status: 503 });
    }
  }

  const questionMap = new Map(ALL_QUESTIONS.map((question) => [question.id, question]));
  const questions = assessment.questionIds.map((questionId) => questionMap.get(questionId)).filter(Boolean);
  return NextResponse.json({ assessment, questions });
}

function mapAssessment(row: Record<string, any>): Assessment {
  return {
    id: row.id,
    userId: row.user_id,
    track: row.track ?? "junior",
    status: row.status ?? "in_progress",
    questionIds: row.question_ids ?? [],
    answers: row.answers ?? {},
    scoresJson: row.scores_json ?? {},
    currentIndex: row.current_index ?? 0,
    paymentId: row.payment_id ?? undefined,
    guideUnlocked: Boolean(row.guide_unlocked),
    report: row.report ?? undefined,
    createdAt: row.created_at,
    completedAt: row.completed_at ?? undefined,
  };
}
