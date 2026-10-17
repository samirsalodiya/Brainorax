import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { REFERRAL_REWARD } from "@/lib/referral";
import crypto from "crypto";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: "Login required" },
      { status: 401 },
    );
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
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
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

    /*
     * Prevent duplicate processing if Razorpay callback is repeated.
     */
    const existingPayment = db.payments.find(
      (payment) => payment.razorpayId === razorpay_payment_id,
    );

    if (existingPayment) {
      return {
        payment: existingPayment,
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

    /*
     * Referral reward is released only after the referred student
     * successfully purchases the Career Guidebook.
     */
    const isPaidGuidePurchase =
      orderAmount > 0 && (kind === "guide" || kind === "combo");

    if (isPaidGuidePurchase && dbUser.referredByCode) {
      const referrer = db.users.find(
        (item) => item.referralCode === dbUser.referredByCode,
      );

      const referral = db.referrals.find(
        (item) =>
          item.referredUserId === dbUser.id &&
          item.status === "pending",
      );

      const alreadyRewarded = db.referrals.some(
        (item) =>
          item.referredUserId === dbUser.id &&
          item.status === "paid",
      );

      if (referrer && referral && !alreadyRewarded) {
        const sameDevice =
          Boolean(referrer.deviceId) &&
          Boolean(dbUser.deviceId) &&
          referrer.deviceId === dbUser.deviceId;

        const sameUpi = Boolean(safeUpi) &&
          db.payments.some(
            (item) =>
              item.userId === referrer.id &&
              item.upiId === safeUpi,
          );

        if (sameDevice) {
          db.fraudFlags.push({
            id: id(),
            type: "same_device",
            userId: referrer.id,
            relatedUserId: dbUser.id,
            detail: "Paid guidebook referral blocked: same device",
            createdAt: iso(),
          });
        } else if (sameUpi) {
          db.fraudFlags.push({
            id: id(),
            type: "same_upi",
            userId: referrer.id,
            relatedUserId: dbUser.id,
            detail: "Paid guidebook referral blocked: same UPI",
            createdAt: iso(),
          });
        } else {
          referral.status = "paid";
          referral.paidAt = iso();
          referrer.walletBalance += REFERRAL_REWARD;
          referrer.referralCount += 1;
          referrer.pendingReferrals = Math.max(
            0,
            referrer.pendingReferrals - 1,
          );
        }
      }
    }

    return {
      payment,
      redirect: kind === "guide" ? "/guide" : "/assessment",
    };
  });

  if ("error" in result && result.error) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    ...result,
  });
}
