import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import crypto from "crypto";
import Razorpay from "razorpay";
import { recordReferralReward } from "@/lib/referral-rewards";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: "Login required" },
      { status: 401 },
    );
  }
  if (["parents", "parent", "jobseeker", "job seeker career discovery"].includes(user.classGrade.trim().toLowerCase())) {
    return NextResponse.json({ error: "This assessment is no longer available." }, { status: 410 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Payment service is not configured." }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    kind,
  } = body;

  if (!["guide", "assessment", "combo", "retest"].includes(String(kind))) {
    return NextResponse.json(
      { error: "Invalid payment type" },
      { status: 400 },
    );
  }

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature
  ) {
    return NextResponse.json(
      { error: "Incomplete payment verification data" },
      { status: 400 },
    );
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 400 },
    );
  }

  let order;
  let razorpayPayment;
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    [order, razorpayPayment] = await Promise.all([
      razorpay.orders.fetch(String(razorpay_order_id)),
      razorpay.payments.fetch(String(razorpay_payment_id)),
    ]);
  } catch {
    return NextResponse.json({ error: "Payment details could not be verified" }, { status: 400 });
  }

  const orderAmount = Number(order.notes?.amount);
  if (
    order.notes?.userId !== user.id ||
    order.notes?.kind !== kind ||
    !Number.isFinite(orderAmount) ||
    order.amount !== orderAmount * 100
  ) {
    return NextResponse.json({ error: "Payment order details do not match" }, { status: 400 });
  }

  if (
    razorpayPayment.order_id !== String(razorpay_order_id) ||
    razorpayPayment.status !== "captured" ||
    razorpayPayment.amount !== order.amount
  ) {
    return NextResponse.json(
      { error: "Payment has not been captured successfully yet" },
      { status: 400 },
    );
  }

  // Prefer the payment method returned by Razorpay; never trust a client-supplied UPI for fraud checks.
  const safeUpi = String(razorpayPayment.vpa || `${user.phone}@upi`);

  const result = await withDb((db) => {
    const dbUser = db.users.find((item) => item.id === user.id);

    if (!dbUser) {
      return { error: "User missing" };
    }
    const orderReferralCode = String(order.notes?.referralCode || "").trim().toUpperCase();
    if (!dbUser.referredByCode && orderReferralCode) {
      // The captured purchase now qualifies this account to claim this code.
      dbUser.referredByCode = orderReferralCode;
    }

    /*
     * Prevent duplicate processing if Razorpay callback is repeated.
     */
    const existingPayment = db.payments.find(
      (payment) => payment.razorpayId === razorpay_payment_id,
    );

    if (existingPayment) {
      return {
        payment: existingPayment,
        referralCode: dbUser.referredByCode || "",
        redirect: existingPayment.kind === "guide" ? "/guide" : "/assessment",
      };
    }

    const assessment = [...db.assessments].reverse().find((item) => {
      if (item.userId !== dbUser.id) return false;
      if (kind === "guide") return item.status === "completed" && Boolean(item.report);
      if (kind === "assessment" || kind === "combo") return item.status === "in_progress";
      return false;
    });

    if (kind === "guide" && !assessment?.report) {
      return {
        error: "Complete the assessment before purchasing the guidebook.",
      };
    }

    const payment = {
      id: id(),
      userId: dbUser.id,
      assessmentId: assessment?.id || "",
      amount: orderAmount,
      status: "success" as const,
      kind: kind as "guide" | "assessment" | "combo" | "retest",
      razorpayId: razorpay_payment_id,
      upiId: safeUpi,
      consumed: Boolean(assessment),
      createdAt: iso(),
    };

    db.payments.push(payment);
    if (assessment) {
      if (kind !== "guide") assessment.paymentId = payment.id;
      if (kind === "guide" || kind === "combo") assessment.guideUnlocked = true;
    }

    return {
      payment,
      referralCode: dbUser.referredByCode || "",
      redirect: kind === "guide" ? "/guide" : "/assessment",
    };
  });

  if ("error" in result && result.error) {
    return NextResponse.json(result, { status: 400 });
  }

  if (orderAmount > 0 && (kind === "guide" || kind === "combo") && result.referralCode) {
    try {
      await recordReferralReward({
        referredUserId: user.id,
        referralCode: result.referralCode,
        source: "book_purchase",
        upiId: safeUpi,
      });
    } catch (error) {
      // The captured payment remains successful; /api/me retries this award.
      console.error("Purchase referral reward pending:", error);
    }
  }

  return NextResponse.json({
    ok: true,
    ...result,
  });
}
