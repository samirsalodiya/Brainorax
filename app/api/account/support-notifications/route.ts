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

  const notifications = data ?? [];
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
  return NextResponse.json({ ok: true });
}
