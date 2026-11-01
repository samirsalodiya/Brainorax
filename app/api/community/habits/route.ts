import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { HABIT_IDS, habitTrackForProfile } from "@/lib/habit-tracker";
import type { HabitId } from "@/lib/habit-tracker";

export const dynamic = "force-dynamic";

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
  const range = monthRange(request.nextUrl.searchParams.get("month"));
  if (!range) return NextResponse.json({ error: "Choose a valid current or past month." }, { status: 400 });
  const track = habitTrackForProfile(user.classGrade, user.role);
  if (!track) return NextResponse.json({ ...range, track: null, enabled: false, entries: [] });
  const { data, error } = await supabase.from("daily_habit_checkins").select("checkin_date,habits,updated_at")
    .eq("user_id", user.id).gte("checkin_date", range.start).lt("checkin_date", range.end).order("checkin_date", { ascending: true });
  if (error) return NextResponse.json({ error: "Could not load your habit history." }, { status: 503 });
  return NextResponse.json({ ...range, track, enabled: true, habits: HABIT_IDS, entries: data ?? [] });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save today's check-in." }, { status: 401 });
  if (!habitTrackForProfile(user.classGrade, user.role)) return NextResponse.json({ error: "The Habit Tracker is currently available for Class 9–10, Class 11–12, and After Graduate accounts." }, { status: 403 });
  let body: { date?: string; habits?: Partial<Record<HabitId, boolean>> };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid check-in data." }, { status: 400 }); }
  const today = istToday();
  if (body.date !== today) return NextResponse.json({ error: "You can update today's check-in only." }, { status: 400 });
  if (!body.habits || typeof body.habits !== "object" || HABIT_IDS.some((id) => typeof body.habits?.[id] !== "boolean")) {
    return NextResponse.json({ error: "Please provide all 30 habit checkboxes." }, { status: 400 });
  }
  const { data, error } = await supabase.from("daily_habit_checkins").upsert({
    user_id: user.id, checkin_date: today, habits: body.habits,
  }, { onConflict: "user_id,checkin_date" }).select("checkin_date,habits,updated_at").single();
  if (error || !data) return NextResponse.json({ error: "Could not save today's check-in." }, { status: 503 });
  return NextResponse.json({ entry: data });
}
