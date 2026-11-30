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

  const notifications = [
    ...(data ?? []).map((item) => ({ ...item, kind: "support", title: item.subject, message: item.response, href: "/dashboard#support", created_at: item.updated_at })),
    ...schoolTickets.map((item) => ({
      id: item.id, kind: "school_support", ticket_code: item.ticket_code, subject: item.subject, status: item.status,
      response: `Student message: ${item.message}${item.response ? `\n\nBrainorax support reply: ${item.response}` : "\n\nWaiting for a Brainorax support reply."}`,
      href: "/school/dashboard", updated_at: item.updated_at, user_read_at: item.school_read_at,
    })),
  ].sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at)).slice(0, 20);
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
  return NextResponse.json({ ok: true });
}
