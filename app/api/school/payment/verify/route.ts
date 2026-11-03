import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { withDb, id, iso } from "@/lib/db";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const schoolId = String(body.schoolId || "");
  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!schoolId || !orderId || !paymentId || !signature || !secret || !keyId) {
    return NextResponse.json({ error: "Payment verification details are incomplete." }, { status: 400 });
  }
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  let supplied: Buffer;
  try { supplied = Buffer.from(signature, "hex"); } catch { supplied = Buffer.alloc(0); }
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return NextResponse.json({ error: "Razorpay signature verification failed." }, { status: 400 });
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
  let order;
  let payment;
  try {
    [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]);
  } catch {
    return NextResponse.json({ error: "Razorpay could not confirm this payment. Please retry in a moment." }, { status: 400 });
  }
  if (order.notes?.product !== "brainorax_school_annual_plan" || order.notes?.schoolId !== schoolId || order.id !== orderId ||
      payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount || order.currency !== "INR" ||
      order.amount !== Number(order.notes?.planAmount) * 100) {
    return NextResponse.json({ error: "The captured payment does not match this school plan." }, { status: 400 });
  }

  const { data: school, error: schoolError } = await supabase.from("schools").select("*").eq("id", schoolId).maybeSingle();
  if (schoolError || !school || school.payment_order_id !== orderId || school.plan_code !== order.notes?.planCode || Number(school.plan_amount) * 100 !== order.amount) {
    return NextResponse.json({ error: "School checkout details did not match. Contact Brainorax support before retrying." }, { status: 409 });
  }
  const paidAt = iso();
  if (school.payment_status !== "paid") {
    const endsAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const { data: activated, error: activationError } = await supabase.from("schools").update({
      status: "active", payment_status: "paid", payment_reference: paymentId,
      demo_only: false, demo_expires_at: null,
      subscription_started_at: paidAt, subscription_ends_at: endsAt,
    }).eq("id", schoolId).eq("payment_order_id", orderId).eq("payment_status", "pending").select("id").maybeSingle();
    if (activationError || !activated) return NextResponse.json({ error: "Payment was confirmed, but workspace activation needs a retry. Contact support with payment ID " + paymentId }, { status: 503 });
  } else if (school.payment_reference !== paymentId) {
    return NextResponse.json({ error: "This school plan is already active. Sign in to your dashboard." }, { status: 409 });
  }

  try {
    const principal = await withDb((db) => {
      let user = db.users.find((item) => item.role === "school" && item.schoolId === schoolId);
      if (!user) {
        const phoneOwner = db.users.find((item) => item.phone === String(school.phone));
        if (phoneOwner) throw new Error("This principal phone is already linked to another Brainorax account. Contact support.");
        user = {
          id: id(), name: school.principal_name || school.name, phone: school.phone,
          whatsapp: school.phone, classGrade: "-", email: school.email, role: "school",
          referralCode: "", walletBalance: 0, referralCount: 0, pendingReferrals: 0,
          schoolId, createdAt: iso(),
        };
        db.users.push(user);
      }
      return user;
    });
    await setSession(principal.id);
    return NextResponse.json({ ok: true, redirect: "/school/dashboard" });
  } catch (error) {
    console.error("Paid school principal account creation failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Payment confirmed; contact support to finish account activation." }, { status: 503 });
  }
}
