import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { WITHDRAW_MIN_REFERRALS, WITHDRAW_MIN_WALLET } from "@/lib/referral";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  if (user.schoolId || user.role !== "student") {
    return NextResponse.json({ error: "School accounts do not have a personal referral wallet." }, { status: 403 });
  }
  const body = await req.json();
  const upiId = String(body.upiId || "").trim();
  if (!upiId.includes("@")) {
    return NextResponse.json({ error: "Valid UPI ID required" }, { status: 400 });
  }

  const result = await withDb((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return { error: "User missing" };
    if (u.referralCount < WITHDRAW_MIN_REFERRALS || u.walletBalance < WITHDRAW_MIN_WALLET) {
      return {
        error: `10 unique rewarded referrals complete hone par hi withdraw active hoga - ${u.referralCount}/10 done. Wallet balance positive hona zaroori hai.`,
      };
    }
    const amount = u.walletBalance;
    const requestAt = new Date();
    const payBefore = new Date(requestAt.getTime() + 12 * 60 * 60 * 1000);
    const payout = {
      id: id(),
      userId: u.id,
      amount,
      upiId,
      status: "requested" as const,
      requestAt: iso(),
      payBeforeAt: payBefore.toISOString(),
    };
    db.payouts.push(payout);
    u.walletBalance = 0;
    return { payout };
  });

  if ("error" in result && result.error) {
    return NextResponse.json(result, { status: 400 });
  }
  return NextResponse.json({ ok: true, ...result });
}
