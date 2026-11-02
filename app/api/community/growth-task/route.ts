import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { GROWTH_TASKS, type GrowthTaskStatus } from "@/lib/daily-growth-tasks";
import { habitTrackForProfile } from "@/lib/habit-tracker";

export const dynamic = "force-dynamic";
const statuses: GrowthTaskStatus[] = ["done", "partial", "not_today"];
function istDate() {
  const now = new Date(Date.now() + 330 * 60_000);
  return { date: now.toISOString().slice(0, 10), weekday: now.getUTCDay() };
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to use Today’s Growth Task." }, { status: 401 });
  const track = habitTrackForProfile(user.classGrade, user.role);
  if (!track) return NextResponse.json({ enabled: false, task: null, entry: null });
  const { date, weekday } = istDate();
  const task = GROWTH_TASKS[track][(weekday + 6) % 7];
  const { data, error } = await supabase.from("daily_growth_task_checkins").select("checkin_date,task_id,status,reflection,updated_at")
    .eq("user_id", user.id).eq("checkin_date", date).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load today’s growth task." }, { status: 503 });
  return NextResponse.json({ enabled: true, date, weekday, track, task, entry: data });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save today’s growth task." }, { status: 401 });
  const track = habitTrackForProfile(user.classGrade, user.role);
  if (!track) return NextResponse.json({ error: "This activity is currently available for Class 9–10, Class 11–12, and After Graduate accounts." }, { status: 403 });
  let body: { date?: string; taskId?: string; status?: GrowthTaskStatus; reflection?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid task check-in." }, { status: 400 }); }
  const { date, weekday } = istDate();
  const task = GROWTH_TASKS[track][(weekday + 6) % 7];
  if (body.date !== date || body.taskId !== task.id || !statuses.includes(body.status as GrowthTaskStatus)) {
    return NextResponse.json({ error: "This task check-in is not valid for today." }, { status: 400 });
  }
  const reflection = typeof body.reflection === "string" ? body.reflection.trim().slice(0, 300) : "";
  const { data, error } = await supabase.from("daily_growth_task_checkins").upsert({
    user_id: user.id, checkin_date: date, task_id: task.id, status: body.status, reflection,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,checkin_date" }).select("checkin_date,task_id,status,reflection,updated_at").single();
  if (error || !data) return NextResponse.json({ error: "Could not save today’s task check-in." }, { status: 503 });
  return NextResponse.json({ entry: data });
}
