import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;
type TicketStatus = (typeof TICKET_STATUSES)[number];
type SupportTicketRow = { id: string; user_id: string | null; ticket_code: string; category: string; subject: string; message: string; status: TicketStatus; response: string | null; user_read_at: string | null; created_at: string; updated_at: string };

async function requireAdmin() {
  const user = await getSessionUser();
  return user?.role === "admin" ? user : null;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const rows: SupportTicketRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data: page, error } = await supabase
      .from("support_requests")
      .select("id,user_id,ticket_code,category,subject,message,status,response,user_read_at,created_at,updated_at")
      .order("created_at", { ascending: false })
      .range(from, from + 999);
    if (error) return NextResponse.json({ error: "Could not load support tickets." }, { status: 503 });
    rows.push(...(page ?? []));
    if (!page || page.length < 1000) break;
  }

  const userIds = [...new Set((rows ?? []).map((row) => row.user_id).filter((id): id is string => Boolean(id)))];
  const usersResult = userIds.length
    ? await supabase.from("users").select("id,name").in("id", userIds)
    : { data: [], error: null };
  if (usersResult.error) return NextResponse.json({ error: "Could not load ticket requesters." }, { status: 503 });
  const names = new Map((usersResult.data ?? []).map((user) => [user.id, user.name]));

  return NextResponse.json({
    tickets: (rows ?? []).map((row) => ({ ...row, user_name: row.user_id ? names.get(row.user_id) ?? "Account unavailable" : "Deleted account" })),
  });
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const status = typeof body.status === "string" ? body.status : "";
  const response = typeof body.response === "string" ? body.response.trim() : undefined;
  if (!id || !TICKET_STATUSES.includes(status as TicketStatus)) {
    return NextResponse.json({ error: "Choose a valid ticket and status." }, { status: 400 });
  }
  if (response !== undefined && response.length > 3000) {
    return NextResponse.json({ error: "Reply must be 3,000 characters or fewer." }, { status: 400 });
  }

  const update: { status: TicketStatus; response?: string | null; user_read_at?: string | null; school_read_at?: string | null; partner_read_at?: string | null; updated_at: string } = {
    status: status as TicketStatus,
    updated_at: new Date().toISOString(),
  };
  if (response !== undefined) {
    update.response = response || null;
  }
  const { data: current, error: currentError } = await supabase.from("support_requests").select("response,status,user_id").eq("id", id).maybeSingle();
  if (currentError) return NextResponse.json({ error: "Could not check the current ticket reply." }, { status: 503 });
  if (!current) return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });
  if ((current?.status ?? null) !== status || (response !== undefined && (current?.response ?? null) !== (response || null))) {
    if (response !== undefined) { update.user_read_at = null; update.school_read_at = null; update.partner_read_at = null; }
    const { data: requester, error: requesterError } = current?.user_id
      ? await supabase.from("users").select("school_id,role").eq("id", current.user_id).maybeSingle()
      : { data: null, error: null };
    if (requesterError) return NextResponse.json({ error: "Could not check the student's school notification." }, { status: 503 });
    if (requester?.role === "student" && requester.school_id) update.school_read_at = null;
  }

  const { data, error } = await supabase
    .from("support_requests")
    .update(update)
    .eq("id", id)
    .select("id,user_id,ticket_code,category,subject,message,status,response,user_read_at,school_read_at,partner_read_at,created_at,updated_at")
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update this support ticket." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });

  return NextResponse.json({ request: data });
}

