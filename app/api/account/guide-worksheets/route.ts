import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const KINDS = ["action-plan", "compare-options", "conversation"] as const;
type Kind = typeof KINDS[number];
type ActionItem = { action: string; due: string; status: string };
type CompareOption = { option: string; interest: string; requirements: string; cost: string; verify: string };
type WorksheetData = { actions: ActionItem[]; options: CompareOption[]; interests: string; questions: string[]; notes: string };
const ACTIONS = new Set([
  "Research one course, stream, or role",
  "Verify one requirement using an official source",
  "Try a small subject activity or work sample",
  "Discuss one question with a trusted teacher, parent, or mentor",
  "Compare two options and note what is still unknown",
  "Review my notes and choose a next step",
]);
const STATUSES = new Set(["Not started", "In progress", "Done", "Shuru nahi", "Jaari hai", "Poora", "not_started", "in_progress", "done"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
function text(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string" || value.length > maxLength) return null;
  return value.trim();
}
function validKind(value: unknown): value is Kind {
  return typeof value === "string" && KINDS.includes(value as Kind);
}
function sanitizeData(input: unknown): WorksheetData | null {
  if (!isRecord(input) || !Array.isArray(input.actions) || input.actions.length !== 3 || !Array.isArray(input.options) || input.options.length !== 2 || !Array.isArray(input.questions) || input.questions.length !== 3) return null;
  const actions: ActionItem[] = [];
  for (const row of input.actions) {
    if (!isRecord(row)) return null;
    const due = row.due;
    const dateIsReal = typeof due === "string" && (!due || (/^\d{4}-\d{2}-\d{2}$/.test(due) && !Number.isNaN(Date.parse(`${due}T00:00:00Z`)) && new Date(`${due}T00:00:00Z`).toISOString().slice(0, 10) === due));
    if (typeof row.action !== "string" || (row.action && !ACTIONS.has(row.action)) || !dateIsReal || typeof row.status !== "string" || !STATUSES.has(row.status)) return null;
    actions.push({ action: row.action, due: due as string, status: row.status });
  }
  const options: CompareOption[] = [];
  for (const row of input.options) {
    if (!isRecord(row)) return null;
    const option = text(row.option, 180), interest = text(row.interest, 1000), requirements = text(row.requirements, 1000), cost = text(row.cost, 300), verify = text(row.verify, 1000);
    if (option === null || interest === null || requirements === null || cost === null || verify === null) return null;
    options.push({ option, interest, requirements, cost, verify });
  }
  const interests = text(input.interests, 1500), notes = text(input.notes, 2000);
  const questions = input.questions.map((question) => text(question, 1000));
  if (interests === null || notes === null || questions.some((question) => question === null)) return null;
  return { actions, options, interests, questions: questions as string[], notes };
}

async function getOwnedCompletedAssessment(userId: string, assessmentId: string) {
  return supabase.from("assessments").select("id").eq("id", assessmentId).eq("user_id", userId).eq("status", "completed").not("report", "is", null).maybeSingle();
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to continue." }, { status: 401 });
  const assessmentId = request.nextUrl.searchParams.get("assessmentId") || "";
  const kind = request.nextUrl.searchParams.get("kind");
  if (!assessmentId || assessmentId.length > 120 || !validKind(kind)) return NextResponse.json({ error: "Choose a valid guidebook worksheet." }, { status: 400 });
  const { data: assessment, error: assessmentError } = await getOwnedCompletedAssessment(user.id, assessmentId);
  if (assessmentError) return NextResponse.json({ error: "Could not verify this assessment." }, { status: 503 });
  if (!assessment) return NextResponse.json({ error: "This worksheet is not available for your account." }, { status: 404 });
  const { data, error } = await supabase.from("user_guidebook_worksheets").select("worksheet_data,updated_at").eq("user_id", user.id).eq("assessment_id", assessmentId).eq("worksheet_kind", kind).maybeSingle();
  if (error) return NextResponse.json({ error: "Guidebook worksheet sync is not ready. Apply its Supabase migration first." }, { status: 503 });
  return NextResponse.json({ worksheet: data?.worksheet_data ?? null, updatedAt: data?.updated_at ?? null }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to continue." }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 20000) return NextResponse.json({ error: "Worksheet is too large." }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid worksheet request." }, { status: 400 }); }
  if (!isRecord(body) || typeof body.assessmentId !== "string" || !body.assessmentId || body.assessmentId.length > 120 || !validKind(body.kind)) return NextResponse.json({ error: "Choose a valid guidebook worksheet." }, { status: 400 });
  const worksheet = sanitizeData(body.data);
  if (!worksheet) return NextResponse.json({ error: "Check the worksheet fields and try again." }, { status: 400 });
  const { data: assessment, error: assessmentError } = await getOwnedCompletedAssessment(user.id, body.assessmentId);
  if (assessmentError) return NextResponse.json({ error: "Could not verify this assessment." }, { status: 503 });
  if (!assessment) return NextResponse.json({ error: "This worksheet is not available for your account." }, { status: 404 });
  const updatedAt = new Date().toISOString();
  const { error } = await supabase.from("user_guidebook_worksheets").upsert({ user_id: user.id, assessment_id: body.assessmentId, worksheet_kind: body.kind, worksheet_data: worksheet, updated_at: updatedAt }, { onConflict: "user_id,assessment_id,worksheet_kind" });
  if (error) return NextResponse.json({ error: "Could not sync this worksheet. Your saved browser copy is still available." }, { status: 503 });
  return NextResponse.json({ saved: true, updatedAt });
}
