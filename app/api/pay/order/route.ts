import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { getAssessmentPrice, getComboPrice, getGuidePrice, RETEST_PRICE, SCHOOL_RETEST_PRICE } from "@/lib/referral";
import { supabase } from "@/lib/supabase";
import Razorpay from "razorpay";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: "Login required" },
      { status: 401 },
    );
  }
  if (["parents", "parent", "jobseeker", "job seeker career discovery"].includes(user.classGrade.trim().toLowerCase())) {
    return NextResponse.json({ error: "This assessment is no longer available." }, { status: 410 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Payment service is not configured." }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const requestedKind = String(body.kind || "guide");
  // Direct assessment purchases now include the result and guidebook.
  const kind = !user.schoolId && requestedKind === "assessment" ? "combo" : requestedKind;
  const requestedReferralCode = String(body.referralCode || "").trim().toUpperCase();
  if (!["guide", "assessment", "combo", "retest"].includes(kind)) {
    return NextResponse.json({ error: "Invalid payment type" }, { status: 400 });
  }
  if (user.schoolId && kind === "assessment") {
    return NextResponse.json({ error: "School accounts should use the existing school assessment checkout." }, { status: 400 });
  }

  const baseAmount =
    kind === "guide" ? getGuidePrice(Boolean(user.schoolId)) :
    kind === "combo" ? getComboPrice(Boolean(user.schoolId)) :
    kind === "retest" ? (user.schoolId ? SCHOOL_RETEST_PRICE : RETEST_PRICE) :
    getAssessmentPrice();
  if (baseAmount <= 0) {
    return NextResponse.json(
      { error: "The payment amount is not available. Please refresh and try again." },
      { status: 400 },
    );
  }

  const couponCode = String(body.couponCode || "").trim().toUpperCase();
  let discountPercent = 0;
  if (couponCode) {
    if (kind !== "combo") return NextResponse.json({ error: "Discount coupons apply to the full assessment bundle only." }, { status: 400 });
    const coupon = await withDb((db) => db.freeCodes.find((item) => item.code === couponCode));
    if (!coupon || coupon.codeType !== "discount" || coupon.kind !== "combo") {
      return NextResponse.json({ error: "Discount coupon not found." }, { status: 400 });
    }
    if (coupon.isActive === false) return NextResponse.json({ error: "This coupon is inactive." }, { status: 400 });
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now()) {
      return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
    }
    if (coupon.discountPercent !== 40 && coupon.discountPercent !== 50) {
      return NextResponse.json({ error: "This coupon is not configured correctly." }, { status: 400 });
    }
    discountPercent = coupon.discountPercent;
  }
  const amount = discountPercent ? Math.round(baseAmount * (100 - discountPercent) / 100) : baseAmount;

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

  let referralCode = "";
  if (kind === "guide" || kind === "combo") {
    const { data: currentUser, error: currentUserError } = await supabase
      .from("users").select("referred_by_code, phone, device_id, school_id").eq("id", user.id).maybeSingle();
    if (currentUserError || !currentUser) {
      return NextResponse.json({ error: "Could not verify your referral details. Please retry." }, { status: 503 });
    }
    const existingCode = currentUser.school_id ? "" : String(currentUser.referred_by_code || "").trim().toUpperCase();
    if (currentUser.school_id && requestedReferralCode) {
      return NextResponse.json({ error: "School accounts cannot use personal referral codes." }, { status: 400 });
    }
    if (existingCode && requestedReferralCode && existingCode !== requestedReferralCode) {
      return NextResponse.json({ error: "A referral code is already linked to this account." }, { status: 400 });
    }
    referralCode = existingCode || requestedReferralCode;
    if (referralCode) {
      const [{ data: referrer, error: referrerError }, { data: priorReferral, error: priorReferralError }] = await Promise.all([
        supabase.from("users").select("id, phone, device_id, school_id").eq("referral_code", referralCode).maybeSingle(),
        supabase.from("referrals").select("referrer_user_id").eq("referred_user_id", user.id).maybeSingle(),
      ]);
      if (referrerError || priorReferralError) {
        return NextResponse.json({ error: "Could not validate the referral code. Please retry." }, { status: 503 });
      }
      if (!referrer || referrer.school_id || referrer.id === user.id) {
        return NextResponse.json({ error: "That referral code is not valid." }, { status: 400 });
      }
      const { data: referrerResult, error: resultError } = await supabase
        .from("assessments")
        .select("id")
        .eq("user_id", referrer.id)
        .eq("status", "completed")
        .not("report", "is", null)
        .limit(1)
        .maybeSingle();
      if (resultError) {
        return NextResponse.json({ error: "Could not validate the referral code. Please retry." }, { status: 503 });
      }
      if (!referrerResult) {
        return NextResponse.json({ error: "This referral code is available after its owner completes an assessment." }, { status: 400 });
      }
      const digits = (value: string) => value.replace(/\D/g, "");
      if (digits(String(referrer.phone || "")) === digits(String(currentUser.phone || "")) ||
          (referrer.device_id && currentUser.device_id && referrer.device_id === currentUser.device_id)) {
        return NextResponse.json({ error: "This referral cannot be applied to the same phone or device." }, { status: 400 });
      }
      if (priorReferral && priorReferral.referrer_user_id !== referrer.id) {
        return NextResponse.json({ error: "A referral code is already linked to this account." }, { status: 400 });
      }
    }
  } else if (requestedReferralCode) {
    return NextResponse.json({ error: "Referral codes can be applied to a Guidebook or Combo purchase." }, { status: 400 });
  }

  const activeAssessment = await withDb((db) =>
    [...db.assessments].reverse().find((assessment) => assessment.userId === user.id),
  );

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `${kind}_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId: user.id,
        kind,
        amount: String(amount),
        baseAmount: String(baseAmount),
        couponCode,
        discountPercent: String(discountPercent),
        assessmentId: activeAssessment?.id || "",
        userName: user.name,
        userPhone: user.phone,
        referralCode,
        offerEnds: "20 November 2026",
      },
    });

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      amount: amount * 100,
      currency: "INR",
      keyId,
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
