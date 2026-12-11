import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { decryptSchoolGatewaySecret, encryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";
import { isCommissionPartnerPlan } from "@/lib/partner-plans";

export async function GET() {
  let partner;
  try { partner = await requirePartner(); } catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  const { data, error } = await supabase.from("partners").select("payout_details_encrypted").eq("id", partner.id).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load payout details." }, { status: 503 });
  if (!data?.payout_details_encrypted) return NextResponse.json({ configured: false, payout: null });
  try {
    const value = JSON.parse(decryptSchoolGatewaySecret(data.payout_details_encrypted)) as { method: "upi" | "bank"; upiId?: string; accountName?: string; accountNumber?: string; ifsc?: string };
    return NextResponse.json({ configured: true, payout: value.method === "upi" ? { method: "upi", upiId: value.upiId?.replace(/^(.{2}).*(@.*)$/, "$1••••$2") } : { method: "bank", accountName: value.accountName, accountNumber: value.accountNumber ? `••••${value.accountNumber.slice(-4)}` : "", ifsc: value.ifsc } });
  } catch { return NextResponse.json({ error: "Saved payout details could not be decrypted." }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); } catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  if (!isCommissionPartnerPlan(partner.planCode)) return NextResponse.json({ error: "Payout setup is for the standard commission plan." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const method = body.method === "bank" ? "bank" : "upi";
  const payload = method === "upi"
    ? { method, upiId: String(body.upiId || "").trim() }
    : { method, accountName: String(body.accountName || "").trim(), accountNumber: String(body.accountNumber || "").replace(/\s/g, ""), ifsc: String(body.ifsc || "").trim().toUpperCase() };
  if (method === "upi" && !/^[\w.\-]{2,256}@[\w.-]{2,64}$/.test(payload.upiId || "")) return NextResponse.json({ error: "Enter a valid UPI ID." }, { status: 400 });
  if (method === "bank" && (!payload.accountName || (payload.accountNumber || "").length < 8 || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(payload.ifsc || ""))) return NextResponse.json({ error: "Enter account holder name, account number and valid IFSC." }, { status: 400 });
  let encrypted: string;
  try { encrypted = encryptSchoolGatewaySecret(JSON.stringify(payload)); } catch { return NextResponse.json({ error: "Secure payout storage is not configured." }, { status: 503 }); }
  const { error } = await supabase.from("partners").update({ payout_details_encrypted: encrypted }).eq("id", partner.id);
  if (error) return NextResponse.json({ error: "Could not save payout details." }, { status: 503 });
  return NextResponse.json({ ok: true });
}
