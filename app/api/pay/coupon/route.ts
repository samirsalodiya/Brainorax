import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { getAssessmentPrice, getComboPrice, getGuidePrice } from "@/lib/referral";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  if (["parents", "parent", "jobseeker", "job seeker career discovery"].includes(user.classGrade.trim().toLowerCase())) {
    return NextResponse.json({ error: "This assessment is no longer available." }, { status: 410 });
  }
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || "").trim().toUpperCase();
  const kind = String(body.kind || "combo");
  if (!code) return NextResponse.json({ error: "Enter a coupon code." }, { status: 400 });
  const currentPrice = kind === "guide" ? getGuidePrice(Boolean(user.schoolId)) : kind === "combo" ? getComboPrice(Boolean(user.schoolId)) : getAssessmentPrice();
  const coupon = await withDb((db) => db.freeCodes.find((item) => item.code === code));
  if (!coupon || coupon.codeType !== "discount") return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  if (coupon.isActive === false) return NextResponse.json({ error: "This coupon is inactive." }, { status: 400 });
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now()) return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
  if (kind !== "combo" || coupon.kind !== "combo") return NextResponse.json({ error: "This coupon is valid for the full assessment bundle only." }, { status: 400 });
  const discountPercent = coupon.discountPercent;
  if (discountPercent !== 40 && discountPercent !== 50) return NextResponse.json({ error: "This coupon is not configured correctly." }, { status: 400 });
  const discountedPrice = Math.round(currentPrice * (100 - discountPercent) / 100);
  return NextResponse.json({ ok: true, code, discountPercent, originalPrice: currentPrice, discountedPrice });
}
