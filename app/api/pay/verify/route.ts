import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { ASSESSMENT_PRICE, GUIDE_PRICE, COMBO_PRICE, REFERRAL_REWARD, RETEST_PRICE } from "@/lib/referral";
import type { PaymentKind } from "@/lib/types";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, kind, upiId } = body;

  // ── Verify Razorpay signature (HMAC SHA256) ──────────────────────────────
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  }

  // ── Signature valid — now update DB ──────────────────────────────────────
  const paymentKind = (kind as PaymentKind) || "assessment";
  const safeUpi = String(upiId || `${user.phone}@upi`);

  const result = await withDb((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return { error: "User missing" };

    if (paymentKind === "guide") {
      const assessment = [...db.assessments].reverse().find(
        (a) => a.userId === u.id && a.status === "completed"
      );
      if (!assessment?.report) return { error: "Complete an assessment first" };

      const payment = {
        id: id(),
        userId: u.id,
        assessmentId: assessment.id,
        amount: GUIDE_PRICE,
        status: "success" as const,
        kind: "guide" as const,
        razorpayId: razorpay_payment_id,
        upiId: safeUpi,
        consumed: true,
        createdAt: iso(),
      };
      db.payments.push(payment);
      assessment.guideUnlocked = true;
      return { payment, redirect: "/guide" };
    }

    const amount =
      paymentKind === "combo"
        ? COMBO_PRICE
        : paymentKind === "retest"
        ? RETEST_PRICE
        : ASSESSMENT_PRICE;

    const payment = {
      id: id(),
      userId: u.id,
      assessmentId: "",
      amount,
      status: "success" as const,
      kind:
        paymentKind === "combo"
          ? ("combo" as const)
          : paymentKind === "retest"
          ? ("retest" as const)
          : ("assessment" as const),
      razorpayId: razorpay_payment_id,
      upiId: safeUpi,
      consumed: false,
      createdAt: iso(),
    };
    db.payments.push(payment);

    const activeAssessment = [...db.assessments].reverse().find((a) => a.userId === u.id);
    if (activeAssessment) {
      activeAssessment.paymentId = payment.id;
      if (paymentKind === "combo") activeAssessment.guideUnlocked = true;
      payment.consumed = true;
      payment.assessmentId = activeAssessment.id;
    }

    // ── Referral reward ───────────────────────────────────────────────────
    if (paymentKind !== "retest" && u.referredByCode) {
      const referrer = db.users.find((x) => x.referralCode === u.referredByCode);
      const referral = db.referrals.find(
        (r) => r.referredUserId === u.id && r.status === "pending"
      );
      const alreadyRewarded = db.referrals.some(
        (r) => r.referredUserId === u.id && r.status === "paid"
      );
      if (referrer && referral && !alreadyRewarded) {
        if (referrer.deviceId && u.deviceId && referrer.deviceId === u.deviceId) {
          db.fraudFlags.push({
            id: id(), type: "same_device",
            userId: referrer.id, relatedUserId: u.id,
            detail: "Paid referral blocked: same device", createdAt: iso(),
          });
        } else if (safeUpi && db.payments.some((p) => p.userId === referrer.id && p.upiId === safeUpi)) {
          db.fraudFlags.push({
            id: id(), type: "same_upi",
            userId: referrer.id, relatedUserId: u.id,
            detail: "Same UPI as referrer", createdAt: iso(),
          });
        } else {
          referral.status = "paid";
          referral.paidAt = iso();
          referrer.walletBalance += REFERRAL_REWARD;
          referrer.referralCount += 1;
          referrer.pendingReferrals = Math.max(0, referrer.pendingReferrals - 1);
        }
      }
    }

    return { payment, redirect: "/assessment", assessmentId: activeAssessment?.id };
  });

  if ("error" in result && result.error) {
    return NextResponse.json(result, { status: 400 });
  }
  return NextResponse.json({ ok: true, ...result });
}
