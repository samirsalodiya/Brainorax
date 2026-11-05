import { NextRequest, NextResponse } from "next/server";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const QUESTION_COUNT = 20;

function setupError(error: { code?: string } | null) {
  const code = error?.code || "SCHOOL_TRIAL_RESULTS_UNAVAILABLE";
  const missingTable = ["42P01", "PGRST205", "PGRST204"].includes(code);
  return NextResponse.json({
    error: missingTable
      ? "School trial result storage is not installed. Apply migration 202611050008_school_trial_results_and_separate_demo_seats.sql."
      : "Could not load school trial results.",
  }, { status: 503 });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user?.schoolId) return NextResponse.json({ error: "School member login required." }, { status: 401 });

  const access = await getSchoolWorkspaceAccess(user.schoolId);
  if (!access.allowed) return NextResponse.json({ error: "This institution trial is not active." }, { status: access.error ? 503 : 403 });

  if (user.role === "student") {
    const { data, error } = await supabase
      .from("school_trial_previews")
      .select("answers,completed_at")
      .eq("school_id", user.schoolId)
      .eq("student_user_id", user.id)
      .maybeSingle();
    if (error) return setupError(error);
    const answers = Array.isArray(data?.answers) ? data.answers.map(Number) : null;
    return NextResponse.json({ preview: data && answers?.length === QUESTION_COUNT ? { answers, completedAt: data.completed_at } : null });
  }

  if (user.role !== "school" && user.role !== "teacher") {
    return NextResponse.json({ error: "Institution staff access required." }, { status: 403 });
  }

  const { data: previews, error: previewsError } = await supabase
    .from("school_trial_previews")
    .select("student_user_id,answers,completed_at")
    .eq("school_id", user.schoolId)
    .order("completed_at", { ascending: false });
  if (previewsError) return setupError(previewsError);

  const studentIds = (previews || []).map((preview) => preview.student_user_id);
  if (!studentIds.length) return NextResponse.json({ results: [] });

  const { data: students, error: studentsError } = await supabase
    .from("users")
    .select("id,name,class_grade")
    .eq("school_id", user.schoolId)
    .eq("role", "student")
    .in("id", studentIds);
  if (studentsError) return NextResponse.json({ error: "Could not load trial student names." }, { status: 503 });
  const studentById = new Map((students || []).map((student) => [student.id, student]));

  return NextResponse.json({
    results: (previews || []).flatMap((preview) => {
      const student = studentById.get(preview.student_user_id);
      const answers = Array.isArray(preview.answers) ? preview.answers.map(Number) : [];
      if (!student || answers.length !== QUESTION_COUNT) return [];
      return [{ studentId: student.id, studentName: student.name, category: student.class_grade, answers, completedAt: preview.completed_at }];
    }),
  });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "student" || !user.schoolId) {
    return NextResponse.json({ error: "School student login required." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const answers = body.answers;
  if (!Array.isArray(answers) || answers.length !== QUESTION_COUNT || answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 3)) {
    return NextResponse.json({ error: "Answer all 20 preview questions before saving the result." }, { status: 400 });
  }

  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("status,demo_only,demo_expires_at")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (schoolError || !school) return NextResponse.json({ error: "Could not verify institution trial access." }, { status: 503 });
  if (school.status !== "active" || !school.demo_only || !school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ error: "This institution trial has ended or is not active." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("school_trial_previews")
    .upsert({
      school_id: user.schoolId,
      student_user_id: user.id,
      answers,
      completed_at: new Date().toISOString(),
    }, { onConflict: "school_id,student_user_id" })
    .select("answers,completed_at")
    .single();
  if (error || !data) return setupError(error);

  return NextResponse.json({ ok: true, preview: { answers: data.answers.map(Number), completedAt: data.completed_at } }, { status: 201 });
}
