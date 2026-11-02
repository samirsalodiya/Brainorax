import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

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

  const { data: challengeNotices } = await supabase.from("weekly_challenge_notifications")
    .select("id,title,message,href,week_key,version,user_read_at,created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false }).limit(20);
  const notifications = [
    ...(data ?? []).map((item) => ({ ...item, kind: "support", title: item.subject, message: item.response, href: "/dashboard#support", created_at: item.updated_at })),
    ...(challengeNotices ?? []).map((item) => ({ ...item, kind: "weekly_challenge", ticket_code: `WEEK ${item.week_key}`, subject: item.title, status: "published", response: item.message, updated_at: item.created_at })),
  ].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 20);
  return NextResponse.json({
    notifications,
    unreadCount: notifications.filter((item) => !item.user_read_at).length,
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
  await supabase.from("weekly_challenge_notifications")
    .update({ user_read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("user_read_at", null);
  return NextResponse.json({ ok: true });
}
