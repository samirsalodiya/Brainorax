import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";

// POST /api/partner/schools/[id]/activate
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const { id: schoolId } = await params;
  const body = await request.json().catch(() => ({}));
  const seats = Number(body.seats);

  if (![100, 300, 500].includes(seats)) {
    return NextResponse.json({ error: "Choose 100, 300, or 500 student seats." }, { status: 400 });
  }

  const { data: result, error: rpcErr } = await supabase.rpc("partner_activate_school", {
    p_partner_id: partner.id,
    p_school_id: schoolId,
    p_seats: seats,
  });

  if (rpcErr) {
    const msg = rpcErr.message;
    if (msg.includes("PARTNER_SEATS_EXHAUSTED")) return NextResponse.json({ error: "Not enough seats remaining in your plan. Please purchase a top-up." }, { status: 409 });
    if (msg.includes("PARTNER_SCHOOL_LIMIT")) return NextResponse.json({ error: "You have reached the maximum number of schools for your plan." }, { status: 409 });
    if (msg.includes("PARTNER_PLAN_REQUIRED")) return NextResponse.json({ error: "Purchase a partner plan before activating schools." }, { status: 403 });
    if (msg.includes("PARTNER_INACTIVE")) return NextResponse.json({ error: "Your partner account is inactive." }, { status: 403 });
    if (msg.includes("PARTNER_SCHOOL_NOT_FOUND")) return NextResponse.json({ error: "School not found in your partner account." }, { status: 404 });
    console.error("partner_activate_school RPC error:", rpcErr.message);
    return NextResponse.json({ error: "School activation failed. Please retry." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, result });
}
