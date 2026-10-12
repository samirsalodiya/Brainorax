import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { ALL_QUESTIONS } from "@/lib/questions";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const assessment = await withDb((db) =>
    [...db.assessments].reverse().find((a) => a.userId === user.id)
  );
  if (!assessment) return NextResponse.json({ assessment: null, questions: [] });
  const questions = assessment.questionIds
    .map((qid) => ALL_QUESTIONS.find((q) => q.id === qid))
    .filter(Boolean);
  return NextResponse.json({ assessment, questions });
}
