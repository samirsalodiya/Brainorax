import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { getAssessmentPrice, getComboPrice, getGuidePrice } from "@/lib/referral";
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
  const kind = String(body.kind || "guide");
  if (!["guide", "assessment", "combo", "retest"].includes(kind)) {
    return NextResponse.json({ error: "Invalid payment type" }, { status: 400 });
  }

  const amount =
    kind === "guide" ? getGuidePrice() :
    kind === "combo" ? getComboPrice() : getAssessmentPrice();
  if (amount <= 0) {
    return NextResponse.json(
      { error: "The assessment is free during the launch offer." },
      { status: 400 },
    );
  }

  if (kind === "guide") {
    const completed = await withDb((db) =>
      [...db.assessments].reverse().some(
        (assessment) => assessment.userId === user.id && assessment.status === "completed" && Boolean(assessment.report),
      ),
    );
    if (!completed) {
      return NextResponse.json(
        { error: "Complete the assessment before purchasing the guidebook." },
        { status: 400 },
      );
    }
  }

  const activeAssessment = await withDb((db) =>
    [...db.assessments].reverse().find((assessment) => assessment.userId === user.id),
  );

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `${kind}_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId: user.id,
        kind,
        amount: String(amount),
        assessmentId: activeAssessment?.id || "",
        userName: user.name,
        userPhone: user.phone,
        offerEnds: "20 November 2026",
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
  } catch (error) {
    console.error("Razorpay order error:", error);

    return NextResponse.json(
      { error: "Payment initiation failed" },
      { status: 500 },
    );
  }
}
