import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { WEEKLY_CHALLENGE_QUESTIONS, type WeeklyChallengeQuestion } from "@/lib/weekly-challenge";
import { WEEKLY_CHALLENGE_ANSWER_KEY } from "@/lib/weekly-challenge-answers";

export const dynamic = "force-dynamic";

function targetSunday(now = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60_000);
  const day = ist.getUTCDay();
  const date = new Date(ist);
  date.setUTCDate(ist.getUTCDate() + (day === 0 ? 0 : 7 - day));
  if (day === 0) {
    const currentWeekKey = date.toISOString().slice(0, 10);
    const currentSession = sessionFor(currentWeekKey);
    if (now.getTime() >= currentSession.closesAt) date.setUTCDate(date.getUTCDate() + 7);
  }
  return date.toISOString().slice(0, 10);
}

function sessionFor(weekKey: string) {
  const [year, month, day] = weekKey.split("-").map(Number);
  const startHour = Math.min(11, Math.max(0, Number(process.env.WEEKLY_CHALLENGE_START_HOUR_IST ?? 9)));
  const opensAt = Date.UTC(year, month - 1, day, startHour - 6, 30);
  return { opensAt, closesAt: opensAt + 12 * 60 * 60_000 };
}

function validate(questions: unknown, answerKey: unknown): string | null {
  if (!Array.isArray(questions) || questions.length !== 20) return "Add exactly 20 questions before publishing.";
  if (!answerKey || typeof answerKey !== "object" || Array.isArray(answerKey)) return "Choose a correct answer for each question.";
  const ids = new Set<string>();
  for (const [index, raw] of questions.entries()) {
    const question = raw as WeeklyChallengeQuestion;
    if (!question || typeof question.id !== "string" || !question.id.trim() || ids.has(question.id)) return `Question ${index + 1} needs a unique ID.`;
    ids.add(question.id);
    if (!question.prompt?.en?.trim() || !question.prompt?.hi?.trim()) return `Question ${index + 1} needs English and Hinglish text.`;
    if (!Array.isArray(question.options) || question.options.length !== 4) return `Question ${index + 1} must have exactly four options.`;
    const optionIds = new Set<string>();
    for (const option of question.options) {
      if (!option?.id || optionIds.has(option.id) || !option.text?.en?.trim() || !option.text?.hi?.trim()) return `Question ${index + 1} needs four unique, bilingual answer options.`;
      optionIds.add(option.id);
    }
    const correct = (answerKey as Record<string, unknown>)[question.id];
    if (typeof correct !== "string" || !optionIds.has(correct)) return `Choose a valid correct answer for question ${index + 1}.`;
  }
  return null;
}

async function requireAdmin() {
  const user = await getSessionUser();
  return user?.role === "admin" ? user : null;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const weekKey = targetSunday();
  const { data, error } = await supabase.from("weekly_challenge_editions").select("*").eq("week_key", weekKey).maybeSingle();
  if (error) return NextResponse.json({ error: "Apply the weekly challenge editor migration, then refresh." }, { status: 503 });
  return NextResponse.json({
    weekKey,
    questions: data?.draft_questions ?? WEEKLY_CHALLENGE_QUESTIONS,
    answerKey: data?.draft_answer_key ?? WEEKLY_CHALLENGE_ANSWER_KEY,
    publishedVersion: Number(data?.published_version ?? 0),
    publishedAt: data?.published_at ?? null,
    hasPublishedEdition: Boolean(data?.published_questions && data?.published_answer_key),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => null) as { questions?: unknown; answerKey?: unknown; action?: unknown } | null;
  if (!body || !["save", "publish"].includes(String(body.action))) return NextResponse.json({ error: "Choose save draft or publish." }, { status: 400 });
  const invalid = validate(body.questions, body.answerKey);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const weekKey = targetSunday();
  const session = sessionFor(weekKey);
  if (body.action === "publish" && Date.now() >= session.opensAt && Date.now() < session.closesAt) {
    return NextResponse.json({ error: "This Sunday challenge is already live. Publish the next edition before its session starts." }, { status: 409 });
  }

  const { data: existing, error: readError } = await supabase.from("weekly_challenge_editions")
    .select("published_version,published_at,published_questions,published_answer_key").eq("week_key", weekKey).maybeSingle();
  if (readError) return NextResponse.json({ error: "Could not load the edition. Apply the migration and retry." }, { status: 503 });

  const currentVersion = Number(existing?.published_version ?? 0);
  const publishing = body.action === "publish";
  const nextVersion = publishing ? currentVersion + 1 : currentVersion;
  const row = {
    week_key: weekKey,
    draft_questions: body.questions,
    draft_answer_key: body.answerKey,
    updated_at: new Date().toISOString(),
    ...(publishing ? {
      published_questions: body.questions,
      published_answer_key: body.answerKey,
      published_version: nextVersion,
      published_at: new Date().toISOString(),
    } : {
      published_questions: existing?.published_questions ?? null,
      published_answer_key: existing?.published_answer_key ?? null,
      published_version: currentVersion,
      published_at: existing?.published_at ?? null,
    }),
  };
  const { error } = await supabase.from("weekly_challenge_editions").upsert(row, { onConflict: "week_key" });
  if (error) return NextResponse.json({ error: "Could not save the challenge. Apply the migration and retry." }, { status: 503 });

  let notified = 0;
  if (publishing) {
    const { data: learners } = await supabase.from("users").select("id").eq("role", "student");
    const notices = (learners ?? []).map((learner) => ({
      user_id: learner.id,
      week_key: weekKey,
      version: nextVersion,
      title: "Sunday Brain Challenge is ready",
      message: "A new 20-question challenge is published. Open it this Sunday from 9:00 AM to 9:00 PM IST.",
      href: "/weekly-challenge",
    }));
    if (notices.length) {
      const { error: noticeError } = await supabase.from("weekly_challenge_notifications").upsert(notices, { onConflict: "user_id,week_key,version", ignoreDuplicates: true });
      if (!noticeError) notified = notices.length;
    }
  }
  return NextResponse.json({ ok: true, action: body.action, weekKey, publishedVersion: nextVersion, notified });
}
