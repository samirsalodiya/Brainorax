import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const TABLE = "user_monthly_personal_reports";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TRACKS = new Set(["class_9_10", "class_11_12", "after_graduate"]);
const LANGUAGES = new Set(["English", "Hindi", "Hinglish"]);

function setupError() {
  return NextResponse.json({ error: "Monthly report storage is not set up yet. Apply the monthly personal reports Supabase migration." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

function isMissingSetup(message: string) {
  return new RegExp(TABLE, "i").test(message) || /relation .* does not exist|schema cache/i.test(message);
}

function noStore(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return noStore({ error: "Please sign in to view monthly reports." }, 401);

  if (request.nextUrl.searchParams.get("identity") === "1") {
    let schoolName = user.schoolId ? user.schoolName || null : null;
    if (user.schoolId) {
      const { data } = await supabase.from("schools").select("name").eq("id", user.schoolId).maybeSingle();
      schoolName = data?.name || schoolName;
    }
    return noStore({ identity: { studentName: user.name, schoolName, classGrade: user.classGrade || null } });
  }

  const reportId = request.nextUrl.searchParams.get("id");
  if (reportId) {
    if (!UUID.test(reportId)) return noStore({ error: "Choose a valid monthly report." }, 400);
    const { data, error } = await supabase.from(TABLE).select("id,track,month_key,month_label,language,completed_days,student_name,school_name,class_grade,progress,created_at,updated_at").eq("id", reportId).eq("user_id", user.id).maybeSingle();
    if (error) return isMissingSetup(error.message) ? setupError() : noStore({ error: "Could not load this monthly report." }, 503);
    if (!data) return noStore({ error: "This report was not found in your account." }, 404);
    return noStore({ report: data });
  }

  const { data, error } = await supabase.from(TABLE).select("id,track,month_key,month_label,language,completed_days,student_name,school_name,class_grade,created_at,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(36);
  if (error) return isMissingSetup(error.message) ? setupError() : noStore({ error: "Could not load your monthly reports." }, 503);
  return noStore({ reports: data || [] });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return noStore({ error: "Please sign in to save a monthly report." }, 401);
  if (user.role !== "student") return noStore({ error: "Student accounts can save personal development reports." }, 403);

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 60_000) return noStore({ error: "This report is too large to save." }, 413);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return noStore({ error: "Invalid monthly report." }, 400);
    input = parsed as Record<string, unknown>;
  } catch {
    return noStore({ error: "Invalid monthly report." }, 400);
  }

  const track = input.track;
  const monthKey = input.monthKey;
  const monthLabel = typeof input.monthLabel === "string" ? input.monthLabel.trim() : "";
  const language = input.language;
  const progress = input.progress;
  if (typeof track !== "string" || !TRACKS.has(track) || typeof monthKey !== "string" || !/^[a-z0-9-]{1,32}$/i.test(monthKey) || !monthLabel || monthLabel.length > 100 || typeof language !== "string" || !LANGUAGES.has(language) || !progress || typeof progress !== "object" || Array.isArray(progress)) {
    return noStore({ error: "Check the report category, month, language, and progress." }, 400);
  }

  const state = progress as Record<string, unknown>;
  const done = state.done;
  const notes = state.notes;
  const completedAt = state.completedAt;
  if (!done || typeof done !== "object" || Array.isArray(done) || !notes || typeof notes !== "object" || Array.isArray(notes)) return noStore({ error: "The report progress is incomplete." }, 400);
  const safeDone: Record<string, boolean> = {};
  const safeNotes: Record<string, string> = {};
  const safeCompletedAt: Record<string, string> = {};
  for (let day = 1; day <= 30; day += 1) {
    const key = String(day);
    if (typeof (done as Record<string, unknown>)[key] === "boolean") safeDone[key] = (done as Record<string, boolean>)[key];
    for (const prefix of ["r", "choice"]) {
      const noteKey = `${prefix}${day}`;
      const value = (notes as Record<string, unknown>)[noteKey];
      if (typeof value === "string") safeNotes[noteKey] = value.slice(0, prefix === "r" ? 1200 : 10);
    }
    const timestamp = completedAt && typeof completedAt === "object" && !Array.isArray(completedAt) ? (completedAt as Record<string, unknown>)[key] : null;
    if (typeof timestamp === "string" && !Number.isNaN(Date.parse(timestamp))) safeCompletedAt[key] = timestamp;
  }
  const completedDays = Object.values(safeDone).filter(Boolean).length;
  if (completedDays < 1) return noStore({ error: "Complete at least one day before saving a monthly report." }, 400);

  let schoolName = user.schoolId ? user.schoolName || null : null;
  if (user.schoolId) {
    const { data: school, error } = await supabase.from("schools").select("name").eq("id", user.schoolId).maybeSingle();
    if (error) return noStore({ error: "Could not verify the school name for this report." }, 503);
    schoolName = school?.name || schoolName;
  }

  const now = new Date().toISOString();
  const row = {
    user_id: user.id,
    track,
    month_key: monthKey,
    month_label: monthLabel,
    language,
    completed_days: completedDays,
    student_name: user.name,
    school_name: schoolName,
    class_grade: user.classGrade || null,
    progress: { done: safeDone, completedAt: safeCompletedAt, notes: safeNotes },
    updated_at: now,
  };
  const { data, error } = await supabase.from(TABLE).upsert(row, { onConflict: "user_id,track,month_key" }).select("id,track,month_key,month_label,language,completed_days,student_name,school_name,class_grade,progress,created_at,updated_at").single();
  if (error) return isMissingSetup(error.message) ? setupError() : noStore({ error: "Could not save this monthly report to your account." }, 503);
  return noStore({ report: data }, 201);
}
