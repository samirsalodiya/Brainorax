import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePartner } from "@/lib/partner-session";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";

const PRICE_BY_SEATS = {
  100: "price_students_100",
  300: "price_students_300",
  500: "price_students_500",
} as const;

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const { id: schoolId } = await params;
  const body = await request.json().catch(() => ({}));
  const seats = Number(body.seats) as keyof typeof PRICE_BY_SEATS;
  const priceColumn = PRICE_BY_SEATS[seats];
  if (!priceColumn) return NextResponse.json({ error: "Choose a 100, 300, or 500 student plan." }, { status: 400 });
  if (partner.planCode === "demo" || !partner.planExpiresAt || Date.parse(partner.planExpiresAt) <= Date.now()) {
    return NextResponse.json({ error: "An active partner plan is required to sell school plans." }, { status: 403 });
  }
  if (!partner.gatewayKeyId) return NextResponse.json({ error: "Connect your Razorpay gateway before accepting school payments." }, { status: 409 });

  const [{ data: school, error: schoolError }, { data: partnerBilling, error: billingError }] = await Promise.all([
    supabase.from("schools").select("id,name,email,phone,partner_id,demo_only,partner_student_seats,subscription_ends_at").eq("id", schoolId).eq("partner_id", partner.id).maybeSingle(),
    supabase.from("partners").select(`gateway_secret_encrypted,${priceColumn}`).eq("id", partner.id).maybeSingle(),
  ]);
  if (schoolError || billingError) return NextResponse.json({ error: "Could not load partner school billing." }, { status: 503 });
  if (!school) return NextResponse.json({ error: "School not found in your partner account." }, { status: 404 });
  if (!school.demo_only && Number(school.partner_student_seats || 0) > 0 && school.subscription_ends_at && Date.parse(school.subscription_ends_at) > Date.now()) {
    return NextResponse.json({ error: "This school already has an active partner plan. Contact the school to renew after expiry." }, { status: 409 });
  }

  const configuredPrice = (partnerBilling as Record<string, unknown> | null)?.[priceColumn];
  const amountRupees = Number(configuredPrice);
  const encryptedSecret = partnerBilling?.gateway_secret_encrypted;
  if (!Number.isSafeInteger(amountRupees) || amountRupees < 1 || !encryptedSecret) {
    return NextResponse.json({ error: "Set this school plan's price and configure your Razorpay gateway in Partner Settings." }, { status: 409 });
  }

  try {
    const secret = decryptSchoolGatewaySecret(encryptedSecret);
    const razorpay = new Razorpay({ key_id: partner.gatewayKeyId, key_secret: secret });
    const order = await razorpay.orders.create({
      amount: amountRupees * 100,
      currency: "INR",
      receipt: `school_${school.id.slice(0, 12)}_${Date.now()}`,
      notes: { product: "partner_school_plan", partnerId: partner.id, schoolId: school.id, seats: String(seats), planAmount: String(amountRupees) },
    });
    const { error } = await supabase.rpc("partner_create_school_order", {
      p_order_id: order.id, p_partner_id: partner.id, p_school_id: school.id,
      p_seats: seats, p_amount_paise: amountRupees * 100,
    });
    if (error) {
      if (error.message.includes("PARTNER_SEATS_EXHAUSTED")) return NextResponse.json({ error: "Your partner plan does not have enough unallocated student seats." }, { status: 409 });
      if (error.message.includes("PARTNER_SCHOOL_LIMIT")) return NextResponse.json({ error: "Your partner plan has reached its school limit." }, { status: 409 });
      if (error.message.includes("PARTNER_SCHOOL_ORDER_PENDING")) return NextResponse.json({ error: "This school already has a pending checkout." }, { status: 409 });
      console.error("Partner school sale order could not be reserved:", error.message);
      return NextResponse.json({ error: "Could not reserve capacity for this school checkout." }, { status: 503 });
    }
    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: partner.gatewayKeyId, schoolName: school.name, schoolEmail: school.email, schoolPhone: school.phone, seats, amountRupees });
  } catch (cause) {
    console.error("Partner school checkout creation failed:", cause);
    return NextResponse.json({ error: "Could not create checkout on the partner's Razorpay account." }, { status: 502 });
  }
}
