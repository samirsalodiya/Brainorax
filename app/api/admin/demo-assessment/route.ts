import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import {
  copyDemoAssessmentQuestions,
  DEMO_ASSESSMENT_STARTER_QUESTIONS,
  isDemoAssessmentQuestions,
} from "@/lib/demo-assessment";

const CONFIG_ID = "default";

async function adminUser() {
  const user = await getSessionUser();
  if (!user) return { response: NextResponse.json({ error: "Please log in as an administrator." }, { status: 401 }) };
  if (user.role !== "admin") return { response: NextResponse.json({ error: "Admin access required." }, { status: 403 }) };
  return { user };
}

function databaseError(error: { message: string }) {
  console.error("Demo assessment database error:", error.message);
  return NextResponse.json({ error: "Could not access the demo question table. Apply the Supabase migration and retry." }, { status: 503 });
}

export async function GET() {
  const access = await adminUser();
  if ("response" in access) return access.response;

  const { data, error } = await supabase
    .from("demo_assessment_configs")
    .select("draft_questions,published_questions,updated_at,published_at")
    .eq("id", CONFIG_ID)
    .maybeSingle();

  if (error) return databaseError(error);

  return NextResponse.json({
    draftQuestions: data?.draft_questions ?? DEMO_ASSESSMENT_STARTER_QUESTIONS,
    publishedQuestions: data?.published_questions ?? null,
    updatedAt: data?.updated_at ?? null,
    publishedAt: data?.published_at ?? null,
  });
}

export async function PUT(request: NextRequest) {
  const access = await adminUser();
  if ("response" in access) return access.response;

  const body = await request.json().catch(() => null);
  const action = body?.action;
  const questions = body?.questions;

  if (action !== "save_draft" && action !== "publish_demo") {
    return NextResponse.json({ error: "Choose save_draft or publish_demo." }, { status: 400 });
  }
  if (action === "publish_demo" && body?.confirmPublish !== true) {
    return NextResponse.json({ error: "Confirm publishing this demo version." }, { status: 400 });
  }
  if (!isDemoAssessmentQuestions(questions)) {
    return NextResponse.json({ error: "Add English and Hinglish text for all 5 questions and 4 answers before saving." }, { status: 400 });
  }

  const safeQuestions = copyDemoAssessmentQuestions(questions);
  const timestamp = new Date().toISOString();
  const table = supabase.from("demo_assessment_configs");
  const result = action === "publish_demo"
    ? await table
        .upsert({ id: CONFIG_ID, draft_questions: safeQuestions, published_questions: safeQuestions, updated_by: access.user.id, updated_at: timestamp, published_at: timestamp }, { onConflict: "id" })
        .select("draft_questions,published_questions,updated_at,published_at")
        .single()
    : await table
        .upsert({ id: CONFIG_ID, draft_questions: safeQuestions, updated_by: access.user.id, updated_at: timestamp }, { onConflict: "id" })
        .select("draft_questions,published_questions,updated_at,published_at")
        .single();
  const { data, error } = result;

  if (error) return databaseError(error);

  return NextResponse.json({
    ok: true,
    draftQuestions: data.draft_questions,
    publishedQuestions: data.published_questions,
    updatedAt: data.updated_at,
    publishedAt: data.published_at,
  });
}
