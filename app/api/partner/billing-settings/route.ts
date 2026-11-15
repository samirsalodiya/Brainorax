import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { encryptSchoolGatewaySecret, decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";

export async function GET() {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  return NextResponse.json({
    hasGateway: Boolean(partner.gatewayKeyId),
    keyId: partner.gatewayKeyId ?? null,
    prices: {
      students100: partner.priceStudents100,
      students300: partner.priceStudents300,
      students500: partner.priceStudents500,
    },
  });
}

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  if (partner.planCode === "demo") {
    return NextResponse.json({ error: "Your own logo and payment gateway are available after purchasing a partner plan. Demo accounts use Brainorax branding." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const keyId = String(body.keyId || "").trim();
  const keySecret = String(body.keySecret || "").trim();
  const p100 = Number(body.price100) || null;
  const p300 = Number(body.price300) || null;
  const p500 = Number(body.price500) || null;

  if (keyId && (!keySecret || keyId.length < 8 || keySecret.length < 8)) {
    return NextResponse.json({ error: "Please provide both Razorpay Key ID and Key Secret." }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {
    price_students_100: p100,
    price_students_300: p300,
    price_students_500: p500,
  };

  if (keyId && keySecret) {
    // Validate the key looks like a Razorpay key before storing
    if (!keyId.startsWith("rzp_")) {
      return NextResponse.json({ error: "Invalid Razorpay Key ID format (should start with rzp_)." }, { status: 400 });
    }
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
