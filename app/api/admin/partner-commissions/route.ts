import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";

async function isAdmin() {
  const user = await getSessionUser();
  return Boolean(user && user.role === "admin");
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { data, error } = await supabase.from("partner_commissions")
    .select("id,partner_id,school_id,school_order_id,student_seats,sale_amount_paise,commission_amount_paise,payout_due_at,status,payment_reference,paid_at,created_at,partners(name,company,email,phone,payout_details_encrypted),schools(name)")
    .order("payout_due_at", { ascending: true }).limit(500);
  if (error) return NextResponse.json({ error: "Could not load partner commissions." }, { status: 503 });
  const commissions = (data || []).map((row) => {
    const partner = Array.isArray(row.partners) ? row.partners[0] : row.partners;
    let payoutDetails: unknown = null;
    try { payoutDetails = partner?.payout_details_encrypted ? JSON.parse(decryptSchoolGatewaySecret(partner.payout_details_encrypted)) : null; } catch { payoutDetails = null; }
    const safePartner = partner ? { name: partner.name, company: partner.company, email: partner.email, phone: partner.phone } : null;
    return { ...row, isDue: new Date(row.payout_due_at).getTime() <= Date.now(), partners: safePartner, payoutDetails };
  });
  return NextResponse.json({ commissions });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const id = String(body.id || "");
  const reference = String(body.reference || "").trim();
  if (!id || reference.length < 4 || reference.length > 120) return NextResponse.json({ error: "Enter a commission and bank/UPI transaction reference." }, { status: 400 });
  const { data, error } = await supabase.rpc("partner_mark_commission_paid", { p_commission_id: id, p_reference: reference });
  if (error) return NextResponse.json({ error: error.message.includes("PARTNER_PAYOUT_NOT_DUE") ? "This commission is not due yet." : "Could not mark the payout as paid." }, { status: 409 });
  return NextResponse.json({ ok: true, result: data });
}
