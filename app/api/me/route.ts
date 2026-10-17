import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import {
  WITHDRAW_MIN_REFERRALS,
  WITHDRAW_MIN_WALLET,
  generateReferralCode,
  trackFromClass,
} from "@/lib/referral";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ user: null });
  }

  const extra = await withDb((db) => {
    const dbUser = db.users.find((item) => item.id === user.id) || user;

    const assessment = [...db.assessments]
      .reverse()
      .find((item) => item.userId === user.id);

    const payments = db.payments.filter((payment) => payment.userId === user.id);

    const hasCompletedAssessment = db.assessments.some(
      (item) => item.userId === user.id && item.status === "completed" && Boolean(item.report),
    );

    /*
     * Referral code is generated after the user completes an assessment
     * and receives a report. A review or guidebook purchase is not required.
     */
    if (
      hasCompletedAssessment &&
      (!dbUser.referralCode || dbUser.referralCode === "")
    ) {
      const existingCodes = new Set(
        db.users
          .map((item) => item.referralCode)
          .filter((code): code is string => Boolean(code)),
      );

      dbUser.referralCode = generateReferralCode(
        dbUser.name,
        existingCodes,
      );
    }

    const safeUser = {
      ...dbUser,
      referralCode: hasCompletedAssessment ? dbUser.referralCode : "",
    };

    const referrals = db.referrals.filter(
      (referral) => referral.referrerUserId === user.id,
    ).map((referral) => {
      const referredUser = db.users.find((item) => item.id === referral.referredUserId);
      const testCompleted = db.assessments.some(
        (item) => item.userId === referral.referredUserId && item.status === "completed" && Boolean(item.report),
      );
      const guidePayment = db.payments.find(
        (payment) =>
          payment.userId === referral.referredUserId &&
          payment.status === "success" &&
          payment.amount > 0 &&
          (payment.kind === "guide" || payment.kind === "combo"),
      );

      return {
        ...referral,
        referredUserName: referredUser?.name || "Student",
        referredUserPhoneLast4: referredUser?.phone.slice(-4) || "",
        testCompleted,
        bookPurchased: Boolean(guidePayment),
        bookPurchasedAt: guidePayment?.createdAt,
      };
    });

    const payouts = db.payouts.filter(
      (payout) => payout.userId === user.id,
    );

    const referrer = dbUser.referredByCode
      ? db.users.find((item) => item.referralCode === dbUser.referredByCode)
      : null;

    const unusedCredit = payments.some(
      (payment) =>
        payment.status === "success" &&
        !payment.consumed &&
        (payment.kind === "assessment" ||
          payment.kind === "retest" ||
          payment.kind === "combo"),
    );

    return {
      user: safeUser,
      assessment,
      referrals,
      payments,
      payouts,
      referrerName: referrer?.name,
      unusedCredit,
      hasCompletedAssessment,
      track: trackFromClass(dbUser.classGrade),
    };
  });

  const currentUser = extra.user;

  const canWithdraw =
    currentUser.referralCount >= WITHDRAW_MIN_REFERRALS &&
    currentUser.walletBalance >= WITHDRAW_MIN_WALLET;

  return NextResponse.json({
    ...extra,
    canWithdraw,
  });
}
