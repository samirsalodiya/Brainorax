import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePartner } from "@/lib/partner-session";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { getInstitutionPlanAmount, getInstitutionPlanBaseAmount, getInstitutionPlanTaxAmount } from "@/lib/b2b-plans";
import { getPartnerCommissionRate, isCommissionPartnerPlan } from "@/lib/partner-plans";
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
  const isCommissionPartner = isCommissionPartnerPlan(partner.planCode);
  if (!isCommissionPartner && !partner.gatewayKeyId) return NextResponse.json({ error: "Connect your Razorpay gateway before accepting school payments." }, { status: 409 });

  const [{ data: school, error: schoolError }, { data: partnerBilling, error: billingError }] = await Promise.all([
    supabase.from("schools").select("id,name,email,phone,partner_id,institution_type,demo_only,partner_student_seats,subscription_ends_at").eq("id", schoolId).eq("partner_id", partner.id).maybeSingle(),
    isCommissionPartner
      ? Promise.resolve({ data: null, error: null })
      : supabase.from("partners").select(`gateway_secret_encrypted,${priceColumn}`).eq("id", partner.id).maybeSingle(),
  ]);
  if (schoolError || billingError) return NextResponse.json({ error: "Could not load partner school billing." }, { status: 503 });
  if (!school) return NextResponse.json({ error: "School not found in your partner account." }, { status: 404 });
  if (!school.demo_only && Number(school.partner_student_seats || 0) > 0 && school.subscription_ends_at && Date.parse(school.subscription_ends_at) > Date.now()) {
    return NextResponse.json({ error: "This school already has an active partner plan. Contact the school to renew after expiry." }, { status: 409 });
  }

  const baseAmountRupees = isCommissionPartner
    ? getInstitutionPlanBaseAmount(`students_${seats}`, school.institution_type)
    : 0;
  const amountRupees = isCommissionPartner
    ? getInstitutionPlanAmount(`students_${seats}`, school.institution_type)
    : Number((partnerBilling as Record<string, unknown> | null)?.[priceColumn]);
  const encryptedSecret = partnerBilling?.gateway_secret_encrypted;
  if (!Number.isSafeInteger(amountRupees) || Number(amountRupees) < 1 || (!isCommissionPartner && !encryptedSecret)) {
    return NextResponse.json({ error: "This school plan price is not available. Contact Brainorax support." }, { status: 409 });
  }
  const price = Number(amountRupees);
  const gatewayMode = isCommissionPartner ? "brainorax" : "partner";
  const commissionRatePercent = getPartnerCommissionRate(partner.planCode);
  const taxRupees = isCommissionPartner ? getInstitutionPlanTaxAmount(baseAmountRupees || 0) : 0;

  try {
    const keyId = isCommissionPartner ? process.env.RAZORPAY_KEY_ID : partner.gatewayKeyId;
    const secret = isCommissionPartner ? process.env.RAZORPAY_KEY_SECRET : decryptSchoolGatewaySecret(encryptedSecret!);
    if (!keyId || !secret) return NextResponse.json({ error: "Brainorax payment gateway is not configured." }, { status: 503 });
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const order = await razorpay.orders.create({
      amount: price * 100,
      currency: "INR",
      receipt: `school_${school.id.slice(0, 12)}_${Date.now()}`,
      notes: { product: isCommissionPartner ? "brainorax_partner_school_plan" : "partner_school_plan", partnerId: partner.id, schoolId: school.id, seats: String(seats), planAmount: String(price), baseAmount: String(baseAmountRupees), taxAmount: String(taxRupees), commissionRatePercent: String(commissionRatePercent), gatewayMode },
    });
    const { error } = await supabase.rpc("partner_create_school_order_v2", {
      p_order_id: order.id, p_partner_id: partner.id, p_school_id: school.id,
      p_seats: seats, p_amount_paise: price * 100,
      p_gateway_mode: gatewayMode, p_commission_rate_percent: commissionRatePercent,
      p_commission_base_paise: (baseAmountRupees || 0) * 100,
    });
    if (error) {
      if (error.message.includes("PARTNER_SEATS_EXHAUSTED")) return NextResponse.json({ error: "Your partner plan does not have enough unallocated student seats." }, { status: 409 });
      if (error.message.includes("PARTNER_SCHOOL_LIMIT")) return NextResponse.json({ error: "Your partner plan has reached its school limit." }, { status: 409 });
      if (error.message.includes("PARTNER_SCHOOL_ORDER_PENDING")) return NextResponse.json({ error: "This school already has a pending checkout." }, { status: 409 });
      console.error("Partner school sale order could not be reserved:", error.message);
      return NextResponse.json({ error: "Could not reserve capacity for this school checkout." }, { status: 503 });
    }
    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId, checkoutName: isCommissionPartner ? "Brainorax" : partner.brandName || partner.company, schoolName: school.name, schoolEmail: school.email, schoolPhone: school.phone, seats, amountRupees: price, baseAmountRupees, taxRupees, commissionRatePercent });
  } catch (cause) {
    console.error("Partner school checkout creation failed:", cause);
    return NextResponse.json({ error: "Could not create checkout on the partner's Razorpay account." }, { status: 502 });
  }
}
