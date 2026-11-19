import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { habitTrackForProfile } from "@/lib/habit-tracker";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to continue." }, { status: 401 });

  const { data, error } = await supabase
    .from("support_requests")
    .select("id,ticket_code,subject,status,response,user_read_at,updated_at")
    .eq("user_id", user.id)
    .not("response", "is", null)
    .order("updated_at", { ascending: false })
    .limit(20);
  if (error) return NextResponse.json({ error: "Could not load support notifications." }, { status: 503 });

  let schoolTickets: Array<{ id: string; ticket_code: string; subject: string; message: string; status: string; response: string | null; school_read_at: string | null; updated_at: string }> = [];
  if (user.role === "school" && user.schoolId) {
    const { data: students, error: studentError } = await supabase.from("users").select("id").eq("school_id", user.schoolId).eq("role", "student");
    if (studentError) return NextResponse.json({ error: "Could not load student support notifications." }, { status: 503 });
    const studentIds = (students ?? []).map((student) => student.id);
    if (studentIds.length) {
      const { data: tickets, error: ticketError } = await supabase.from("support_requests")
        .select("id,ticket_code,subject,message,status,response,school_read_at,updated_at")
        .in("user_id", studentIds).order("updated_at", { ascending: false }).limit(20);
      if (ticketError) return NextResponse.json({ error: "Could not load student support notifications." }, { status: 503 });
      schoolTickets = tickets ?? [];
    }
  }

  const { data: challengeNotices } = await supabase.from("weekly_challenge_notifications")
    .select("id,title,message,href,week_key,version,user_read_at,created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false }).limit(20);
  const [{ data: preferences }, { data: recentCheckins }] = await Promise.all([
    supabase.from("user_preferences").select("dashboard_reminders").eq("user_id", user.id).maybeSingle(),
    supabase.from("daily_habit_checkins").select("checkin_date,habits,updated_at").eq("user_id", user.id).order("checkin_date", { ascending: false }).limit(60),
  ]);
  const habitCheckins = (recentCheckins ?? []).filter((entry) => entry.habits && typeof entry.habits === "object" && Object.values(entry.habits as Record<string, unknown>).some((value) => typeof value === "boolean"));
  const todayCheckin = habitCheckins.find((entry) => entry.checkin_date === istToday());
  const latestCheckin = habitCheckins[0];
  const habitRemindersEnabled = preferences?.dashboard_reminders !== false;
  const supportedRole = ["school", "teacher", "student"].includes(user.role);
  if (todayCheckin) {
    await supabase.from("habit_reminder_notifications").update({ resolved_at: new Date().toISOString() })
      .eq("user_id", user.id).lte("reminder_date", istToday()).is("resolved_at", null);
  }
  if (habitRemindersEnabled && supportedRole && habitTrackForProfile(user.classGrade, user.role) && !todayCheckin) {
    const anchor = latestCheckin?.updated_at ?? user.createdAt;
    if (anchor && Date.now() - Date.parse(anchor) >= 24 * 60 * 60_000) {
      const today = istToday();
      const inserted = await supabase.from("habit_reminder_notifications").upsert(
        { user_id: user.id, reminder_date: today },
        { onConflict: "user_id,reminder_date", ignoreDuplicates: true },
      );
      // An unapplied migration should not take down the rest of the notification centre.
      if (!inserted.error) {
        await supabase.from("habit_reminder_notifications").update({ resolved_at: new Date().toISOString() })
          .eq("user_id", user.id).lt("reminder_date", today).is("resolved_at", null);
      }
    }
  }
  const { data: habitReminders } = habitRemindersEnabled
    ? await supabase.from("habit_reminder_notifications")
      .select("id,reminder_date,user_read_at,created_at")
      .eq("user_id", user.id).is("resolved_at", null).order("created_at", { ascending: false }).limit(5)
    : { data: [] };
  const notifications = [
    ...(data ?? []).map((item) => ({ ...item, kind: "support", title: item.subject, message: item.response, href: "/dashboard#support", created_at: item.updated_at })),
    ...schoolTickets.map((item) => ({
      id: item.id, kind: "school_support", ticket_code: item.ticket_code, subject: item.subject, status: item.status,
      response: `Student message: ${item.message}${item.response ? `\n\nBrainorax support reply: ${item.response}` : "\n\nWaiting for a Brainorax support reply."}`,
      href: "/school/dashboard", updated_at: item.updated_at, user_read_at: item.school_read_at,
    })),
    ...(challengeNotices ?? []).map((item) => ({ ...item, kind: "weekly_challenge", ticket_code: `WEEK ${item.week_key}`, subject: item.title, status: "published", response: item.message, updated_at: item.created_at })),
    ...(habitReminders ?? []).map((item) => ({ id: item.id, kind: "habit_reminder", ticket_code: "", subject: "Habit Tracker reminder", status: "reminder", response: "Today's personal Habit Tracker check-in is still waiting. Your answers stay private.", href: "/dashboard/habits", updated_at: item.created_at, user_read_at: item.user_read_at })),
  ].sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)).slice(0, 20);
  return NextResponse.json({
    notifications,
    unreadCount: notifications.filter((item) => !item.user_read_at).length,
    habitRemindersEnabled,
  }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to continue." }, { status: 401 });

  const { error } = await supabase
    .from("support_requests")
    .update({ user_read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .not("response", "is", null)
    .is("user_read_at", null);
  if (error) return NextResponse.json({ error: "Could not mark support notifications as read." }, { status: 503 });
  if (user.role === "school" && user.schoolId) {
    const { data: students, error: studentError } = await supabase.from("users").select("id").eq("school_id", user.schoolId).eq("role", "student");
    if (studentError) return NextResponse.json({ error: "Could not load student support notifications." }, { status: 503 });
    const studentIds = (students ?? []).map((student) => student.id);
    if (studentIds.length) {
      const { error: schoolReadError } = await supabase.from("support_requests").update({ school_read_at: new Date().toISOString() })
        .in("user_id", studentIds).is("school_read_at", null);
      if (schoolReadError) return NextResponse.json({ error: "Could not mark student support notifications as read." }, { status: 503 });
    }
  }
  await supabase.from("weekly_challenge_notifications")
    .update({ user_read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("user_read_at", null);
  await supabase.from("habit_reminder_notifications")
    .update({ user_read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("user_read_at", null);
  return NextResponse.json({ ok: true });
}

function istToday() {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
}
