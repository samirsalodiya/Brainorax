import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { ASSESSMENT_PRICE, GUIDE_PRICE, COMBO_PRICE, REFERRAL_REWARD, RETEST_PRICE } from "@/lib/referral";
import type { PaymentKind } from "@/lib/types";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const upiId = String(body.upiId || `${user.phone}@upi`);
  const kind = (body.kind as PaymentKind) || "assessment";

  const result = await withDb((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return { error: "User missing" };

    if (kind === "guide") {
      const assessment = [...db.assessments].reverse().find((a) => a.userId === u.id && a.status === "completed");
      if (!assessment?.report) return { error: "Complete an assessment first" };
      const payment = {
        id: id(),
        userId: u.id,
        assessmentId: assessment.id,
        amount: GUIDE_PRICE,
        status: "success" as const,
        kind: "guide" as const,
        razorpayId: `pay_${id().slice(0, 8)}`,
        upiId,
        consumed: true,
        createdAt: iso(),
      };
      db.payments.push(payment);
      assessment.guideUnlocked = true;
      return { payment, redirect: "/guide" };
    }

    const amount = kind === "combo" ? COMBO_PRICE : kind === "retest" ? RETEST_PRICE : ASSESSMENT_PRICE;
    const payment = {
      id: id(),
      userId: u.id,
      assessmentId: "",
      amount,
      status: "success" as const,
      kind: kind === "combo" ? ("combo" as const) : kind === "retest" ? ("retest" as const) : ("assessment" as const),
      razorpayId: `pay_${id().slice(0, 8)}`,
      upiId,
      consumed: false,
      createdAt: iso(),
    };
    db.payments.push(payment);

    const activeAssessment = [...db.assessments].reverse().find((a) => a.userId === u.id);
    if (activeAssessment) {
      activeAssessment.paymentId = payment.id;
      if (kind === "combo") {
        activeAssessment.guideUnlocked = true;
      }
      payment.consumed = true;
      payment.assessmentId = activeAssessment.id;
    }

    if (kind !== "retest" && u.referredByCode) {
      const referrer = db.users.find((x) => x.referralCode === u.referredByCode);
      const referral = db.referrals.find((r) => r.referredUserId === u.id && r.status === "pending");
      const alreadyRewarded = db.referrals.some(
        (r) => r.referredUserId === u.id && r.status === "paid"
      );
      if (referrer && referral && !alreadyRewarded) {
        if (referrer.deviceId && u.deviceId && referrer.deviceId === u.deviceId) {
          db.fraudFlags.push({
            id: id(),
            type: "same_device",
            userId: referrer.id,
            relatedUserId: u.id,
            detail: "Paid referral blocked: same device",
            createdAt: iso(),
          });
        } else if (upiId && db.payments.some((p) => p.userId === referrer.id && p.upiId === upiId)) {
          db.fraudFlags.push({
            id: id(),
            type: "same_upi",
            userId: referrer.id,
            relatedUserId: u.id,
            detail: "Same UPI as referrer",
            createdAt: iso(),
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
