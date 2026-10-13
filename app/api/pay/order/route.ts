import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { ASSESSMENT_PRICE, GUIDE_PRICE, COMBO_PRICE, RETEST_PRICE } from "@/lib/referral";
import type { PaymentKind } from "@/lib/types";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const kind = (body.kind as PaymentKind) || "assessment";

  const amount =
    kind === "combo"
      ? COMBO_PRICE
      : kind === "guide"
      ? GUIDE_PRICE
      : kind === "retest"
      ? RETEST_PRICE
      : ASSESSMENT_PRICE;

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay uses paise (multiply by 100)
      currency: "INR",
      receipt: `rcpt_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId: user.id,
        kind,
        userName: user.name,
        userPhone: user.phone,
      },
    });

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      amount: amount * 100,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
      userName: user.name,
      userPhone: user.phone,
      kind,
    });
  } catch (err) {
    console.error("Razorpay order create error:", err);
    return NextResponse.json({ error: "Payment initiation failed" }, { status: 500 });
  }
}
