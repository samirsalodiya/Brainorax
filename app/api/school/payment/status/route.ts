import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { activateSchoolPayment } from "@/lib/school-billing";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";
import { finalizeSchoolCoupon } from "@/lib/school-coupons";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) {
    return NextResponse.json({ error: "Principal login required." }, { status: 401 });
  }

  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("id,institution_type,status,payment_status,payment_reference,payment_order_id,plan_code,plan_amount,subscription_ends_at")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (schoolError || !school) {
    return NextResponse.json({ error: "Could not load this institution workspace." }, { status: 503 });
  }
  if (school.payment_status === "paid") {
    if (school.subscription_ends_at && new Date(school.subscription_ends_at).getTime() <= Date.now()) {
      return NextResponse.json({ ok: true, state: "expired", active: false });
    }
    if (!school.payment_order_id || !school.payment_reference) {
      return NextResponse.json({ error: "Paid workspace is missing its payment reference. Contact support." }, { status: 503 });
    }
    try {
      const principal = await activateSchoolPayment(school.id, school.payment_order_id, school.payment_reference);
      if (principal.id !== user.id) {
        return NextResponse.json({ error: "Workspace is active, but this is not its principal account. Sign in as the registered principal." }, { status: 409 });
      }
      return NextResponse.json({ ok: true, state: "paid", active: school.status === "active" });
    } catch (error) {
      console.error("School principal account recovery failed during payment refresh:", error);
      return NextResponse.json({ error: "Payment is recorded, but the principal account needs recovery. Contact support." }, { status: 503 });
    }
  }
  if (school.payment_status !== "pending" || !school.payment_order_id) {
    return NextResponse.json({ ok: true, state: "no_pending_order", active: false });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Secure payment status checking is not configured." }, { status: 503 });
  }

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.fetch(school.payment_order_id);
    const plan = getSchoolPlan(String(order.notes?.planCode || ""));
    const discountPercent = Number(order.notes?.couponDiscountPercent || 0);
    const originalAmount = Number(order.notes?.originalPlanAmount || order.notes?.planAmount);
    const expectedAmount = discountPercent === 50 ? Math.round(originalAmount * 0.5) : originalAmount;
    if (order.notes?.product !== "brainorax_school_annual_plan" ||
        order.notes?.schoolId !== school.id || order.notes?.planCode !== school.plan_code ||
        !plan || !Number.isSafeInteger(originalAmount) || originalAmount !== getInstitutionPlanAmount(String(order.notes?.planCode || ""), school.institution_type) || ![0, 50].includes(discountPercent) ||
        Number(order.notes?.planAmount) !== expectedAmount ||
        Number(order.notes?.planAmount) !== Number(school.plan_amount) ||
        order.currency !== "INR" || order.amount !== Number(school.plan_amount) * 100) {
      return NextResponse.json({ error: "The payment order does not match this institution plan. Contact support before paying again." }, { status: 409 });
    }

    const providerPayments = await razorpay.orders.fetchPayments(order.id);
    const captured = providerPayments.items.find((payment) =>
      payment.order_id === order.id && payment.status === "captured" &&
      payment.amount === order.amount && payment.currency === "INR"
    );
    if (order.status !== "paid" || !captured) {
      return NextResponse.json({ ok: true, state: "pending", active: false });
    }

    if (discountPercent === 50) await finalizeSchoolCoupon(school.id, order.id, expectedAmount);
    const principal = await activateSchoolPayment(school.id, order.id, captured.id);
    if (principal.id !== user.id) {
      return NextResponse.json({ error: "Workspace activated, but the signed-in principal account did not match. Sign out and use the registered principal login." }, { status: 409 });
    }
    return NextResponse.json({ ok: true, state: "paid", active: true });
  } catch (error) {
    console.error("School payment status reconciliation failed:", error);
    return NextResponse.json({ error: "Could not confirm payment status right now. Retry shortly; do not pay again while the payment is processing." }, { status: 503 });
  }
}
