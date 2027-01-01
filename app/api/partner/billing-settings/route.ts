import { NextRequest, NextResponse } from "next/server";
import { isPartnerPlanActive, requirePartner } from "@/lib/partner-session";
import { encryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";
import { isCommissionPartnerPlan } from "@/lib/partner-plans";

export async function GET() {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  return NextResponse.json({
    hasGateway: Boolean(partner.gatewayKeyId),
    keyId: partner.gatewayKeyId ?? null,
    prices: {
      students150: partner.priceStudents150,
      students400: partner.priceStudents400,
      students600: partner.priceStudents600,
    },
  });
}

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  if (partner.planCode === "demo" && !isPartnerPlanActive(partner)) return NextResponse.json({ error: "Your 7-day partner trial has expired. Activate a partner licence to continue." }, { status: 403 });
  if (isCommissionPartnerPlan(partner.planCode)) return NextResponse.json({ error: "Standard commission partners use Brainorax gateway and fixed school prices. Apply for a custom partnership to connect your own gateway." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const keyId = String(body.keyId || "").trim();
  const keySecret = String(body.keySecret || "").trim();
  const p150 = Number(body.price150) || null;
  const p400 = Number(body.price400) || null;
  const p600 = Number(body.price600) || null;

  for (const price of [p150, p400, p600]) {
    if (price !== null && (!Number.isSafeInteger(price) || price < 1 || price > 10_000_000)) {
      return NextResponse.json({ error: "School plan prices must be whole rupee amounts between ₹1 and ₹10,000,000." }, { status: 400 });
    }
  }

  if (keyId && (keyId.length < 8 || !keyId.startsWith("rzp_"))) return NextResponse.json({ error: "Enter a valid Razorpay Key ID." }, { status: 400 });
  if (keyId && keyId !== partner.gatewayKeyId && !keySecret) return NextResponse.json({ error: "Provide the Razorpay Key Secret when changing the Key ID." }, { status: 400 });
  if (keySecret && keySecret.length < 8) return NextResponse.json({ error: "Razorpay Key Secret is too short." }, { status: 400 });

  const updateData: Record<string, unknown> = {
    price_students_150: p150,
    price_students_400: p400,
    price_students_600: p600,
  };

  if (keyId && keySecret) {
    // Validate the key looks like a Razorpay key before storing
    let encryptedSecret: string;
    try {
      encryptedSecret = encryptSchoolGatewaySecret(keySecret);
    } catch {
      return NextResponse.json({ error: "Payment gateway configuration is not set up. Contact Brainorax." }, { status: 503 });
    }
    updateData.gateway_key_id = keyId;
    updateData.gateway_secret_encrypted = encryptedSecret;
  }

  const { error } = await supabase.from("partners").update(updateData).eq("id", partner.id);
  if (error) {
    console.error("Partner billing settings save failed:", error.message);
    return NextResponse.json({ error: "Could not save settings. Please retry." }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
