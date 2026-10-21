import { NextRequest, NextResponse } from "next/server";
import { withDb, id, iso } from "@/lib/db";
import { setSession } from "@/lib/session";
import { generateReferralCode, isReferralCodeUniqueConflict, retryReferralCodeCollision } from "@/lib/referral";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = String(body.phone || "").replace(/\D/g, "");
    const whatsapp = String(body.whatsapp || body.phone || "").replace(/\D/g, "");
    const name = String(body.name || "").trim();
    const classGrade = String(body.classGrade || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const marketingConsent = body.marketingConsent === true;
    const partnerSharingConsent = body.partnerSharingConsent === true;
    const schoolName = String(body.schoolName || "").trim();
    const city = String(body.city || "").trim();
    const referredByCode = String(body.referredByCode || "").trim().toUpperCase();
    const deviceId = String(body.deviceId || "");
    const pin = String(body.pin || "").trim();
    const isSignup = Boolean(body.isSignup);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    if (phone.length !== 10) {
      return NextResponse.json({ error: "Valid 10-digit mobile number required" }, { status: 400 });
    }
    if (isSignup && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address to create your account." }, { status: 400 });
    }
    if (isSignup && !/^\d{4}$/.test(pin)) {
      return NextResponse.json({ error: "Set a 4-digit Security PIN to create your account" }, { status: 400 });
    }
    if (isSignup && ["9", "10", "11", "12"].includes(classGrade) && (!schoolName || !city.includes(", "))) {
      return NextResponse.json({ error: "School name, city/district, and state are required for Class 9–12" }, { status: 400 });
    }

    let assignReferralCode = true;
    const verifyAccount = () => withDb(async (db) => {
      let user = db.users.find((u) => u.phone === phone);

      // Signup flow
      if (isSignup || !user) {
        if (!user && !isSignup) {
          return { error: "This number is not registered. Please sign up first." };
        }
        if (user && isSignup) {
          return { error: "This mobile number is already registered. Please log in or use a different number." };
        }
        const emailOwner = db.users.find((existingUser) => existingUser.email?.trim().toLowerCase() === email);
        if (emailOwner) {
          return { error: "This email address is already registered. Please log in or use a different email." };
        }

        if (!name || !classGrade) {
          return { error: "Name and category are required for signup", needSignup: true };
        }

        if (referredByCode) {
          const referrer = db.users.find((u) => u.referralCode === referredByCode);
          const referrerHasResult = Boolean(referrer && db.assessments.some(
            (assessment) => assessment.userId === referrer.id && assessment.status === "completed" && Boolean(assessment.report),
          ));
          if (!referrer || !referrerHasResult) return { error: "Invalid referral code" };
          if (referrer.phone === phone) {
            db.fraudFlags.push({
              id: id(),
              type: "self_referral",
              userId: referrer.id,
              detail: "Self-referral blocked at signup",
              createdAt: iso(),
            });
            return { error: "Self-referral is not allowed" };
          }
          if (deviceId && (referrer.deviceId === deviceId || (referrer.trustedDevices || []).includes(deviceId))) {
            db.fraudFlags.push({
              id: id(),
              type: "same_device",
              userId: referrer.id,
              detail: "Same device as referrer — blocked",
              createdAt: iso(),
            });
            return { error: "Referral from same device is blocked" };
          }
        }

        const userPin = pin || "1234";
        user = {
          id: id(),
          name,
          phone,
          whatsapp: whatsapp || phone,
          classGrade,
          email: email || undefined,
          marketingConsent,
          ...(marketingConsent ? { marketingConsentAt: iso(), marketingConsentVersion: "signup-consent-v1" } : {}),
          partnerSharingConsent,
          ...(partnerSharingConsent ? { partnerSharingConsentAt: iso(), partnerSharingConsentVersion: "signup-consent-v1" } : {}),
          schoolName: schoolName || undefined,
          city: city || undefined,
          role: "student",
          referralCode: assignReferralCode
            ? generateReferralCode(name, new Set(db.users.map((existingUser) => existingUser.referralCode).filter(Boolean)))
            : "",
          referredByCode: referredByCode || undefined,
          walletBalance: 0,
          referralCount: 0,
          pendingReferrals: 0,
          deviceId,
          trustedDevices: deviceId ? [deviceId] : [],
          pin: userPin,
          ip,
          createdAt: iso(),
        };
        db.users.push(user);

        if (referredByCode) {
          const referrer = db.users.find((u) => u.referralCode === referredByCode);
          if (referrer) {
            db.referrals.push({
              id: id(),
              referrerUserId: referrer.id,
              referredUserId: user.id,
              status: "pending",
              amount: 9,
              createdAt: iso(),
            });
            referrer.pendingReferrals += 1;
          }
        }
        return { user };
      }

      // Require the account Security PIN on every login, including trusted devices.
      const trusted = user.trustedDevices || (user.deviceId ? [user.deviceId] : []);
      const expectedPin = user.pin || "1234";

      if (!pin) {
        return {
          needPin: true,
          message: "Enter your 4-digit Security PIN to continue.",
        };
      }

      if (!/^\d{4}$/.test(pin)) {
        return { error: "Enter a valid 4-digit Security PIN." };
      }

      if (pin !== expectedPin) {
        return { error: "Incorrect Security PIN. Please try again." };
      }

      // PIN matched; remember this device after verification.
      if (deviceId) {
        user.trustedDevices = Array.from(new Set([...trusted, deviceId]));
        user.deviceId = deviceId;
      }
      user.ip = ip;
      return { user };
    });

    let result;
    try {
      result = await retryReferralCodeCollision(verifyAccount);
    } catch (error) {
      if (!isReferralCodeUniqueConflict(error)) throw error;
      // Referral codes are optional to account creation. If repeated code
      // collisions persist, create the account without a code; it can receive
      // one later after assessment completion.
      assignReferralCode = false;
      result = await verifyAccount();
    }

    if ("needPin" in result && result.needPin) {
      return NextResponse.json(result, { status: 200 });
    }

    if ("error" in result && result.error) {
      return NextResponse.json(result, { status: 400 });
    }

    if (!("user" in result) || !result.user) {
      return NextResponse.json({ error: "Auth failed" }, { status: 400 });
    }

    await setSession(result.user.id);
    return NextResponse.json({ ok: true, user: { id: result.user.id, role: result.user.role } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("users_phone_digits_unique_idx") || message.includes("users_phone_unique_idx")) {
      return NextResponse.json({ error: "This mobile number is already registered. Please log in or use a different number." }, { status: 409 });
    }
    if (message.includes("users_email_lower_unique_idx")) {
      return NextResponse.json({ error: "This email address is already registered. Please log in or use a different email." }, { status: 409 });
    }
    console.error("Auth verify error:", err);
    return NextResponse.json(
      { error: message || "Authentication process failed" },
      { status: 500 }
    );
  }
}
