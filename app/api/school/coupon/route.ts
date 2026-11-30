import { NextResponse } from "next/server";
import { lookupSchoolCoupon } from "@/lib/school-coupons";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const code = String(body.code || "");
  const planCode = String(body.planCode || "");
  const institutionType = String(body.institutionType || "school");
  try {
    const coupon = await lookupSchoolCoupon(code, planCode, institutionType);
    return NextResponse.json({ ok: true, discountPercent: coupon.percent, originalAmount: coupon.originalAmount, discountedAmount: coupon.discountedAmount });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not validate this institution coupon." }, { status: 400 });
  }
}
