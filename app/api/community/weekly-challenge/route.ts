import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { WEEKLY_CHALLENGE_QUESTIONS } from "@/lib/weekly-challenge";
import { WEEKLY_CHALLENGE_ANSWER_KEY } from "@/lib/weekly-challenge-answers";

export const dynamic = "force-dynamic";

function sundayWindow(now = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60_000);
  const date = ist.toISOString().slice(0, 10);
  const day = ist.getUTCDay();
  const sunday = new Date(ist);
  sunday.setUTCDate(ist.getUTCDate() - day);
  const weekKey = sunday.toISOString().slice(0, 10);
  const [year, month, dayOfMonth] = weekKey.split("-").map(Number);
  // 09:00–21:00 India time (12 hours); keep the start configurable for future editions.
  const startHour = Math.min(11, Math.max(0, Number(process.env.WEEKLY_CHALLENGE_START_HOUR_IST ?? 9)));
  const opensAt = Date.UTC(year, month - 1, dayOfMonth, startHour - 6, 30);
  const closesAt = opensAt + 12 * 60 * 60_000;
  const isOpen = day === 0 && now.getTime() >= opensAt && now.getTime() < closesAt;
  return { weekKey, date, isOpen, opensAt: new Date(opensAt).toISOString(), closesAt: new Date(closesAt).toISOString() };
}

export async function GET() {
  const user = await getSessionUser();
  const window = sundayWindow();
  let result = null;
  if (user) {
    const { data, error } = await supabase.from("weekly_challenge_results").select("id,week_key,score,total_questions,completed_at")
      .eq("user_id", user.id).order("completed_at", { ascending: false }).limit(12);
    if (error) return NextResponse.json({ error: "Could not load challenge history." }, { status: 503 });
    result = data ?? [];
  }
  return NextResponse.json({ ...window, user: user ? { id: user.id, name: user.name, role: user.role } : null, questions: WEEKLY_CHALLENGE_QUESTIONS, results: result });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to take the challenge and save your result." }, { status: 401 });
  if (user.role === "admin" || user.role === "school") return NextResponse.json({ error: "This challenge is for individual learner accounts." }, { status: 403 });

  const window = sundayWindow();
  if (!window.isOpen) return NextResponse.json({ error: "The Sunday Brain Challenge is available during its Sunday session (12 hours, India time)." }, { status: 409 });

  let body: { answers?: Record<string, string>; language?: "en" | "hi" };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid answer data." }, { status: 400 }); }
  const answers = body.answers;
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return NextResponse.json({ error: "Please answer all 20 questions." }, { status: 400 });
  const ids = WEEKLY_CHALLENGE_QUESTIONS.map((question) => question.id);
  if (ids.some((id) => typeof answers[id] !== "string" || !WEEKLY_CHALLENGE_QUESTIONS.find((q) => q.id === id)?.options.some((option) => option.id === answers[id]))) {
    return NextResponse.json({ error: "Please answer all 20 questions before submitting." }, { status: 400 });
  }

  const score = ids.reduce((sum, id) => sum + (answers[id] === WEEKLY_CHALLENGE_ANSWER_KEY[id] ? 1 : 0), 0);
  const { data, error } = await supabase.from("weekly_challenge_results").insert({
    user_id: user.id, week_key: window.weekKey, score, total_questions: ids.length, answers,
  }).select("id,week_key,score,total_questions,completed_at").single();

  if (error?.code === "23505") {
    const { data: existing } = await supabase.from("weekly_challenge_results").select("id,week_key,score,total_questions,completed_at")
      .eq("user_id", user.id).eq("week_key", window.weekKey).maybeSingle();
    return NextResponse.json({ error: "You have already completed this Sunday challenge.", result: existing }, { status: 409 });
  }
  if (error || !data) return NextResponse.json({ error: "Could not save your challenge result. Please try again." }, { status: 503 });
  const language = body.language === "hi" ? "hi" : "en";
  const review = WEEKLY_CHALLENGE_QUESTIONS.map((question) => {
    const correct = WEEKLY_CHALLENGE_ANSWER_KEY[question.id];
    const correctOption = question.options.find((option) => option.id === correct);
    const selectedOption = question.options.find((option) => option.id === answers[question.id]);
    return { id: question.id, prompt: question.prompt[language], selected: answers[question.id], selectedText: selectedOption?.text[language] ?? "", correct, correctText: correctOption?.text[language] ?? "", isCorrect: answers[question.id] === correct };
  });
  return NextResponse.json({ result: data, review });
}
