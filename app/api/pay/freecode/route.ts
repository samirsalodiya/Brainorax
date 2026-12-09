import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { ASSESSMENT_PRICE, GUIDE_PRICE, COMBO_PRICE } from "@/lib/referral";

// ── POST /api/pay/freecode — Apply a free code to bypass payment ──────────
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  if (["parents", "parent", "jobseeker", "job seeker career discovery"].includes(user.classGrade.trim().toLowerCase())) {
    return NextResponse.json({ error: "This assessment is no longer available." }, { status: 410 });
  }

  const body = await req.json().catch(() => ({}));
  const code = String(body.code || "").toUpperCase().trim();
  const requestedKind = typeof body.kind === "string" ? body.kind : undefined;

  if (!code || code.length !== 6) {
    return NextResponse.json({ error: "Invalid code format" }, { status: 400 });
  }

  const result = await withDb((db) => {
    if (!db.freeCodes) db.freeCodes = [];

    const fc = db.freeCodes.find((c) => c.code === code);
    if (!fc) return { error: "Code not found or invalid" };
    if (fc.codeType === "discount") return { error: "This is a discount coupon. Enter it in the discount coupon field." };
    if (fc.isActive === false) return { error: "This code is inactive. Please contact Brainorax support." };
    if (requestedKind && requestedKind !== fc.kind) {
      return { error: "This free access code is for a different product. Please use the matching checkout." };
    }
    if (fc.usedBy) return { error: "This code has already been used" };
    if (fc.expiresAt && new Date(fc.expiresAt) < new Date()) {
      return { error: "This code has expired" };
    }

    const u = db.users.find((x) => x.id === user.id);
    if (!u) return { error: "User not found" };

    const kind = fc.kind;
    const amount = kind === "combo" ? COMBO_PRICE : kind === "guide" ? GUIDE_PRICE : ASSESSMENT_PRICE;

    // Mark code as used
    fc.usedBy = u.id;
    fc.usedAt = iso();

    // Create a ₹0 payment record
    const payment = {
      id: id(),
      userId: u.id,
      assessmentId: "",
      amount: 0,
      status: "success" as const,
      kind: kind === "guide" ? ("guide" as const) : kind === "combo" ? ("combo" as const) : ("assessment" as const),
      razorpayId: `free_${code}`,
      upiId: "free_code",
      consumed: false,
      createdAt: iso(),
    };
    db.payments.push(payment);

    if (kind === "guide") {
      const assessment = [...db.assessments].reverse().find(
        (a) => a.userId === u.id && a.status === "completed"
      );
      if (assessment) {
        assessment.guideUnlocked = true;
        payment.consumed = true;
        payment.assessmentId = assessment.id;
      }
      return { payment, redirect: "/guide", kind };
    }

    // For assessment or combo — link to active assessment
    const activeAssessment = [...db.assessments].reverse().find((a) => a.userId === u.id);
    if (activeAssessment) {
      activeAssessment.paymentId = payment.id;
      if (kind === "combo") activeAssessment.guideUnlocked = true;
      payment.consumed = true;
      payment.assessmentId = activeAssessment.id;
    }

    return { payment, redirect: "/assessment", kind };
  });

  if ("error" in result && result.error) {
    return NextResponse.json(result, { status: 400 });
  }
  return NextResponse.json({ ok: true, ...result });
}
