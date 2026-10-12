import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { WITHDRAW_MIN_REFERRALS, WITHDRAW_MIN_WALLET, generateReferralCode, trackFromClass } from "@/lib/referral";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null });
  const extra = await withDb((db) => {
    const dbUser = db.users.find((u) => u.id === user.id) || user;
    const assessment = [...db.assessments].reverse().find((a) => a.userId === user.id);
    const isCompleted = assessment?.status === "completed";

    if (isCompleted && (!dbUser.referralCode || dbUser.referralCode === "")) {
      const existingCodes = new Set(db.users.map((u) => u.referralCode).filter(Boolean));
      dbUser.referralCode = generateReferralCode(dbUser.name, existingCodes);
    }

    const safeUser = {
      ...dbUser,
      referralCode: isCompleted ? dbUser.referralCode : "",
    };

    const referrals = db.referrals.filter((r) => r.referrerUserId === user.id);
    const payments = db.payments.filter((p) => p.userId === user.id);
    const payouts = db.payouts.filter((p) => p.userId === user.id);
    const referrer = dbUser.referredByCode
      ? db.users.find((u) => u.referralCode === dbUser.referredByCode)
      : null;
    const unusedCredit = payments.some(
      (p) => p.status === "success" && !p.consumed && (p.kind === "assessment" || p.kind === "retest")
    );
    return {
      user: safeUser,
      assessment,
      referrals,
      payments,
      payouts,
      referrerName: referrer?.name,
      unusedCredit,
      track: trackFromClass(dbUser.classGrade),
    };
  });
  const u = extra.user;
  const canWithdraw =
    u.referralCount >= WITHDRAW_MIN_REFERRALS && u.walletBalance >= WITHDRAW_MIN_WALLET;
  return NextResponse.json({ ...extra, canWithdraw });
}
