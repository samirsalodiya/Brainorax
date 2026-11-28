import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";
import { HABIT_IDS, habitTrackForProfile } from "@/lib/habit-tracker";
import type { HabitId } from "@/lib/habit-tracker";

export const dynamic = "force-dynamic";
const EDIT_LOCK_MS = 12 * 60 * 60 * 1000;

function istToday() {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
}

function monthRange(month: string | null) {
  const current = istToday().slice(0, 7);
  const value = month && /^\d{4}-\d{2}$/.test(month) ? month : current;
  const [year, monthNumber] = value.split("-").map(Number);
  if (monthNumber < 1 || monthNumber > 12 || value > current) return null;
  const start = `${value}-01`;
  const next = new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 10);
  return { month: value, start, end: next, today: istToday() };
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to use your Habit Tracker." }, { status: 401 });
  if (user.role === "student" && user.schoolId) {
    const access = await getInstitutionAssessmentAccess(user);
    if (access.error) return NextResponse.json({ error: "Could not verify your school access." }, { status: 503 });
    if (!access.allowed && !access.previewActive) return NextResponse.json({ error: "Your two-day school preview has ended. Enter the activation code from your school receipt to continue." }, { status: 403 });
  }
  const range = monthRange(request.nextUrl.searchParams.get("month"));
  if (!range) return NextResponse.json({ error: "Choose a valid current or past month." }, { status: 400 });
  const track = habitTrackForProfile(user.classGrade, user.role);
  if (!track) return NextResponse.json({ ...range, track: null, enabled: false, entries: [] });
  const { data, error } = await supabase.from("daily_habit_checkins").select("checkin_date,habits,updated_at")
    .eq("user_id", user.id).gte("checkin_date", range.start).lt("checkin_date", range.end).order("checkin_date", { ascending: true });
  if (error) return NextResponse.json({ error: "Could not load your habit history." }, { status: 503 });
  const entries = (data ?? []).filter((entry) => HABIT_IDS.some((id) => typeof entry.habits?.[id] === "boolean"));
  return NextResponse.json({ ...range, track, enabled: true, habits: HABIT_IDS, entries });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save today's check-in." }, { status: 401 });
  if (user.role === "student" && user.schoolId) {
    const access = await getInstitutionAssessmentAccess(user);
    if (access.error) return NextResponse.json({ error: "Could not verify your school access." }, { status: 503 });
    if (!access.allowed && !access.previewActive) return NextResponse.json({ error: "Your two-day school preview has ended. Enter the activation code from your school receipt to continue." }, { status: 403 });
  }
  if (!habitTrackForProfile(user.classGrade, user.role)) return NextResponse.json({ error: "The Habit Tracker is not enabled for this account." }, { status: 403 });
  let body: { date?: string; habits?: Partial<Record<HabitId, boolean>> };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid check-in data." }, { status: 400 }); }
  const today = istToday();
  if (body.date !== today) return NextResponse.json({ error: "You can update today's check-in only." }, { status: 400 });
  if (!body.habits || typeof body.habits !== "object" || HABIT_IDS.some((id) => typeof body.habits?.[id] !== "boolean")) {
    return NextResponse.json({ error: "Please provide all 30 habit checkboxes." }, { status: 400 });
  }
  const table = supabase.from("daily_habit_checkins");
  const { data: existing, error: readError } = await table.select("updated_at,habits")
    .eq("user_id", user.id).eq("checkin_date", today).maybeSingle();
  if (readError) return NextResponse.json({ error: "Could not check today's edit window." }, { status: 503 });

  const now = Date.now();
  const updatedAt = new Date(now).toISOString();
  const oldHabits = existing?.habits && typeof existing.habits === "object" ? existing.habits as Record<string, unknown> : {};
  const habits = { ...body.habits, ...(oldHabits.weekly_practice ? { weekly_practice: oldHabits.weekly_practice } : {}) };
  let saved;
  if (!existing) {
    const result = await table.insert({ user_id: user.id, checkin_date: today, habits, updated_at: updatedAt })
      .select("checkin_date,habits,updated_at").single();
    if (result.error || !result.data) {
      if (result.error?.code === "23505") return NextResponse.json({ error: "A check-in was saved at the same time. Refresh to see when it can next be edited." }, { status: 409 });
      return NextResponse.json({ error: "Could not save today's check-in." }, { status: 503 });
    }
    saved = result.data;
  } else {
    const lastSavedAt = Date.parse(existing.updated_at);
    if (!Number.isFinite(lastSavedAt)) return NextResponse.json({ error: "Could not verify the check-in edit window. Please contact support." }, { status: 503 });
    const editAvailableAt = new Date(lastSavedAt + EDIT_LOCK_MS).toISOString();
    if (now < lastSavedAt + EDIT_LOCK_MS) {
      return NextResponse.json({ error: "You can edit this check-in 12 hours after its last save.", editAvailableAt }, { status: 429 });
    }
    // The timestamp condition makes the 12-hour lock safe against simultaneous update requests.
    const result = await table.update({ habits, updated_at: updatedAt })
      .eq("user_id", user.id).eq("checkin_date", today).lte("updated_at", new Date(now - EDIT_LOCK_MS).toISOString())
      .select("checkin_date,habits,updated_at").maybeSingle();
    if (result.error) return NextResponse.json({ error: "Could not update today's check-in." }, { status: 503 });
    if (!result.data) return NextResponse.json({ error: "You can edit this check-in 12 hours after its last save." }, { status: 429 });
    saved = result.data;
  }
  await supabase.from("habit_reminder_notifications").update({ resolved_at: updatedAt })
    .eq("user_id", user.id).eq("reminder_date", today).is("resolved_at", null);
  return NextResponse.json({ entry: saved, editAvailableAt: new Date(Date.parse(saved.updated_at) + EDIT_LOCK_MS).toISOString() });
}
