import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { WEEKLY_CHALLENGE_QUESTIONS } from "@/lib/weekly-challenge";
import { WEEKLY_CHALLENGE_ANSWER_KEY } from "@/lib/weekly-challenge-answers";

export const dynamic = "force-dynamic";

function sundayWindow(now = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60_000);
  const today = ist.toISOString().slice(0, 10);
  let day = ist.getUTCDay();
  const sunday = new Date(ist);
  // On Sunday use this week's challenge; on other days point everyone at next Sunday.
  if (day !== 0) sunday.setUTCDate(ist.getUTCDate() + (7 - day));
  else sunday.setUTCDate(ist.getUTCDate());
  const startHour = Math.min(11, Math.max(0, Number(process.env.WEEKLY_CHALLENGE_START_HOUR_IST ?? 9)));
  const startFor = (date: Date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), startHour - 6, 30);
  let opensAt = startFor(sunday);
  let closesAt = opensAt + 12 * 60 * 60_000;
  if (day === 0 && now.getTime() >= closesAt) {
    sunday.setUTCDate(sunday.getUTCDate() + 7);
    opensAt = startFor(sunday);
    closesAt = opensAt + 12 * 60 * 60_000;
    day = 1;
  }
  const weekKey = sunday.toISOString().slice(0, 10);
  const isOpen = day === 0 && now.getTime() >= opensAt && now.getTime() < closesAt;
  return { weekKey, today, isOpen, opensAt: new Date(opensAt).toISOString(), closesAt: new Date(closesAt).toISOString() };
}

async function getEdition(weekKey: string) {
  const { data } = await supabase.from("weekly_challenge_editions")
    .select("published_questions,published_answer_key,published_version,published_at")
    .eq("week_key", weekKey).maybeSingle();
  if (data?.published_questions && data?.published_answer_key) {
    return {
      questions: data.published_questions as typeof WEEKLY_CHALLENGE_QUESTIONS,
      answerKey: data.published_answer_key as Record<string, string>,
      version: Number(data.published_version) || 1,
      publishedAt: data.published_at as string | null,
    };
  }
  return { questions: WEEKLY_CHALLENGE_QUESTIONS, answerKey: WEEKLY_CHALLENGE_ANSWER_KEY, version: 1, publishedAt: null };
}

function buildReview(questions: typeof WEEKLY_CHALLENGE_QUESTIONS, answerKey: Record<string, string>, answers: Record<string, string>, language: "en" | "hi") {
  return questions.map((question) => {
    const correct = answerKey[question.id];
    const correctOption = question.options.find((option) => option.id === correct);
    const selectedOption = question.options.find((option) => option.id === answers[question.id]);
    return { id: question.id, prompt: question.prompt[language], selected: answers[question.id], selectedText: selectedOption?.text[language] ?? "", correct, correctText: correctOption?.text[language] ?? "", isCorrect: answers[question.id] === correct };
  });
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  const language = request.nextUrl.searchParams.get("language") === "hi" ? "hi" : "en";
  const window = sundayWindow();
  const edition = await getEdition(window.weekKey);
  let results = null;
  let currentReview = null;
  if (user) {
    const { data, error } = await supabase.from("weekly_challenge_results")
      .select("id,week_key,score,total_questions,completed_at,challenge_version,questions_snapshot,answer_key_snapshot,answers")
      .eq("user_id", user.id).order("completed_at", { ascending: false }).limit(12);
    if (error) return NextResponse.json({ error: "Could not load challenge history." }, { status: 503 });
    results = data ?? [];
    const current = results.find((item) => item.week_key === window.weekKey);
    if (current) {
      const snapshotQuestions = Array.isArray(current.questions_snapshot) ? current.questions_snapshot as typeof WEEKLY_CHALLENGE_QUESTIONS : WEEKLY_CHALLENGE_QUESTIONS;
      const snapshotKey = current.answer_key_snapshot && typeof current.answer_key_snapshot === "object" ? current.answer_key_snapshot as Record<string, string> : WEEKLY_CHALLENGE_ANSWER_KEY;
      currentReview = buildReview(snapshotQuestions, snapshotKey, (current.answers ?? {}) as Record<string, string>, language);
    }
    results = results.map((item) => ({
      id: item.id,
      week_key: item.week_key,
      score: item.score,
      total_questions: item.total_questions,
      completed_at: item.completed_at,
      challenge_version: item.challenge_version,
    }));
  }
  return NextResponse.json({
    ...window,
    questionCount: edition.questions.length,
    isPublished: Boolean(edition.publishedAt),
    publishedAt: edition.publishedAt,
    user: user ? { id: user.id, name: user.name, role: user.role } : null,
    questions: edition.questions,
    results,
    currentReview,
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save your result. You can complete the free challenge first." }, { status: 401 });
  if (!["student", "teacher", "school"].includes(user.role)) return NextResponse.json({ error: "This account cannot save a weekly challenge result." }, { status: 403 });

  const window = sundayWindow();
  if (!window.isOpen) return NextResponse.json({ error: "The Sunday Brain Challenge is available during its Sunday session (12 hours, India time)." }, { status: 409 });
  const edition = await getEdition(window.weekKey);
  let body: { answers?: Record<string, string>; language?: "en" | "hi" };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid answer data." }, { status: 400 }); }
  const answers = body.answers;
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return NextResponse.json({ error: "Please answer all 20 questions." }, { status: 400 });
  const ids = edition.questions.map((question) => question.id);
  if (ids.length !== 20 || ids.some((id) => typeof answers[id] !== "string" || !edition.questions.find((q) => q.id === id)?.options.some((option) => option.id === answers[id]))) {
    return NextResponse.json({ error: "Please answer all 20 questions before submitting." }, { status: 400 });
  }

  const score = ids.reduce((sum, id) => sum + (answers[id] === edition.answerKey[id] ? 1 : 0), 0);
  const { data, error } = await supabase.from("weekly_challenge_results").insert({
    user_id: user.id,
    week_key: window.weekKey,
    score,
    total_questions: ids.length,
    answers,
    challenge_version: edition.version,
    questions_snapshot: edition.questions,
    answer_key_snapshot: edition.answerKey,
  }).select("id,week_key,score,total_questions,completed_at,challenge_version").single();

  if (error?.code === "23505") {
    const { data: existing } = await supabase.from("weekly_challenge_results").select("id,week_key,score,total_questions,completed_at,challenge_version")
      .eq("user_id", user.id).eq("week_key", window.weekKey).maybeSingle();
    return NextResponse.json({ error: "You have already completed this Sunday challenge.", result: existing }, { status: 409 });
  }
  if (error || !data) return NextResponse.json({ error: "Could not save your challenge result. Please try again." }, { status: 503 });
  const language = body.language === "hi" ? "hi" : "en";
  return NextResponse.json({ result: data, review: buildReview(edition.questions, edition.answerKey, answers, language) });
}
