import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";
import { habitTrackForProfile } from "@/lib/habit-tracker";
import { currentPracticeWeek, practiceContent, practiceTrackFor, type PracticeStatus } from "@/lib/weekly-practice";

export const dynamic = "force-dynamic";
const LEGACY_KEYS = ["reading", "learning", "movement", "social_media", "daily_plan"] as const;
const STATUSES: PracticeStatus[] = ["done", "partly", "not_yet"];
type PracticeRecord = { status: PracticeStatus; reflection: string; updatedAt: string };
type SavedPractice = { [key: string]: PracticeRecord };
const PRACTICE_TRACKS = ["class_9_10", "class_11_12", "after_graduate"] as const;
type SelectedTrack = typeof PRACTICE_TRACKS[number];

function selectedTrack(value: string | null | undefined): SelectedTrack | null {
  return PRACTICE_TRACKS.includes(value as SelectedTrack) ? value as SelectedTrack : null;
}

function response(week: ReturnType<typeof currentPracticeWeek>, track: SelectedTrack | null, rows: Array<{ checkin_date: string; habits: Record<string, unknown> }>) {
  const keyed: SavedPractice = {};
  for (const row of rows) {
    const practice = row.habits?.weekly_practice;
    if (track && practice && typeof practice === "object" && !Array.isArray(practice)) {
      const saved = practice as SavedPractice;
      const record = saved[`${track}:${row.checkin_date}`] ?? saved[row.checkin_date];
      if (record) keyed[row.checkin_date] = record;
    }
  }
  const content = track ? practiceContent(track, week.topic, week.dayIndex) : null;
  const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  return { ...week, today, track, enabled: Boolean(track), content, entries: keyed };
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to open your Weekly Challenge." }, { status: 401 });
  if (user.role === "student" && user.schoolId) {
    const access = await getInstitutionAssessmentAccess(user);
    if (access.error) return NextResponse.json({ error: "Could not verify your school access." }, { status: 503 });
    if (!access.allowed && !access.previewActive) return NextResponse.json({ error: "Your two-day school preview has ended. Enter the activation code from your school receipt to continue." }, { status: 403 });
  }
  const week = currentPracticeWeek();
  const profileTrack = practiceTrackFor(habitTrackForProfile(user.classGrade, user.role));
  const requestedTrack = selectedTrack(request.nextUrl.searchParams.get("track"));
  const track = user.role === "student" ? profileTrack ?? requestedTrack : requestedTrack ?? profileTrack;
  const { data, error } = await supabase.from("daily_habit_checkins").select("checkin_date,habits")
    .eq("user_id", user.id).gte("checkin_date", week.weekKey).lte("checkin_date", week.weekEnd).order("checkin_date");
  if (error) return NextResponse.json({ error: "Could not load your weekly practice." }, { status: 503 });
  return NextResponse.json({ ...response(week, track, data ?? []), user: { name: user.name, role: user.role } }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save your weekly practice." }, { status: 401 });
  if (user.role === "student" && user.schoolId) {
    const access = await getInstitutionAssessmentAccess(user);
    if (access.error) return NextResponse.json({ error: "Could not verify your school access." }, { status: 503 });
    if (!access.allowed && !access.previewActive) return NextResponse.json({ error: "Your two-day school preview has ended. Enter the activation code from your school receipt to continue." }, { status: 403 });
  }
  const profileTrack = practiceTrackFor(habitTrackForProfile(user.classGrade, user.role));
  let body: { date?: string; status?: PracticeStatus; reflection?: string; track?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid practice check-in." }, { status: 400 }); }
  const requestedTrack = selectedTrack(body.track);
  const track = user.role === "student" ? profileTrack ?? requestedTrack : requestedTrack ?? profileTrack;
  if (!profileTrack && user.role === "student" && !requestedTrack) return NextResponse.json({ error: "Choose your learner category to open this weekly plan." }, { status: 400 });
  if (!["student", "teacher", "school"].includes(user.role)) return NextResponse.json({ error: "Weekly practice is not available for this account." }, { status: 403 });
  if (!track) return NextResponse.json({ error: "Weekly practice is available for Class 9–10, Class 11–12, and After Graduate learner accounts." }, { status: 403 });
  const week = currentPracticeWeek();
  const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  if (body.date !== today || today < week.weekKey || today > week.weekEnd) return NextResponse.json({ error: "You can save today's active weekly practice only." }, { status: 400 });
  if (!STATUSES.includes(body.status as PracticeStatus)) return NextResponse.json({ error: "Choose whether you tried the task, partly tried it, or have not tried it yet." }, { status: 400 });
  const reflection = typeof body.reflection === "string" ? body.reflection.trim() : "";
  if (reflection.length > 300) return NextResponse.json({ error: "Keep your reflection under 300 characters." }, { status: 400 });
  const table = supabase.from("daily_habit_checkins");
  const { data: existing, error: readError } = await table.select("habits,updated_at").eq("user_id", user.id).eq("checkin_date", today).maybeSingle();
  if (readError) return NextResponse.json({ error: "Could not load today's private practice record." }, { status: 503 });
  const oldHabits = existing?.habits && typeof existing.habits === "object" ? existing.habits as Record<string, unknown> : {};
  const oldPractice = oldHabits.weekly_practice && typeof oldHabits.weekly_practice === "object" ? oldHabits.weekly_practice as SavedPractice : {};
  const entry = { status: body.status as PracticeStatus, reflection, updatedAt: new Date().toISOString() };
  const habits = { ...Object.fromEntries(LEGACY_KEYS.map((key) => [key, oldHabits[key] ?? null])), ...oldHabits, weekly_practice: { ...oldPractice, [`${track}:${today}`]: entry } };
  const result = existing
    ? await table.update({ habits }).eq("user_id", user.id).eq("checkin_date", today).select("checkin_date,habits").single()
    : await table.insert({ user_id: user.id, checkin_date: today, habits }).select("checkin_date,habits").single();
  if (result.error || !result.data) return NextResponse.json({ error: "Could not save today's weekly practice." }, { status: 503 });
  const { data: rows, error } = await table.select("checkin_date,habits").eq("user_id", user.id).gte("checkin_date", week.weekKey).lte("checkin_date", week.weekEnd).order("checkin_date");
  if (error) return NextResponse.json({ error: "Your check-in was saved, but the weekly report could not be refreshed." }, { status: 503 });
  return NextResponse.json({ ...response(week, track, rows ?? []), user: { name: user.name, role: user.role } });
}
