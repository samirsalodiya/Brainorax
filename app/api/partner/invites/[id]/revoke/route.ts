import { NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const { id } = await params;
  const { data, error } = await supabase
    .from("partner_school_invites")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("partner_id", partner.id)
    .is("revoked_at", null)
    .select("id");
  if (error) return NextResponse.json({ error: "Could not revoke link." }, { status: 503 });
  if (!data || data.length === 0) return NextResponse.json({ error: "Link not found or already revoked." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
