import { NextRequest, NextResponse } from "next/server";
import { withDb, id, iso } from "@/lib/db";
import { setSession } from "@/lib/session";
import { generateReferralCode, isReferralCodeUniqueConflict, retryReferralCodeCollision } from "@/lib/referral";
import { recordReferralReward } from "@/lib/referral-rewards";
import { hashSecret, verifySecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";
import { validateTotpCode, matchBackupCode } from "@/lib/totp";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";
import { withRouteTiming } from "@/lib/route-timing";

export const POST = withRouteTiming("auth.verify", async (req: NextRequest, timer) => {
  try {
    const domainContext = await timer.measure("custom_domain", () => getSchoolCustomDomainContext(req));
    if (domainContext.error) return NextResponse.json({ error: "Could not verify this school domain. Please retry." }, { status: 503 });
    if (domainContext.school && !domainContext.school.domain_verified) {
      return NextResponse.json({ error: "This school portal is not active yet." }, { status: 403 });
    }
    const body = await req.json();
    const phone = String(body.phone || "").replace(/\D/g, "");
    const whatsapp = String(body.whatsapp || body.phone || "").replace(/\D/g, "");
    const name = String(body.name || "").trim();
    const classGrade = String(body.classGrade || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const marketingConsent = body.marketingConsent === true;
    const partnerSharingConsent = body.partnerSharingConsent === true;
    const dataUseConsent = body.dataUseConsent === true;
    const schoolName = String(body.schoolName || "").trim();
    const city = String(body.city || "").trim();
    const referredByCode = String(body.referredByCode || "").trim().toUpperCase();
    const deviceId = String(body.deviceId || "");
    const isSignup = Boolean(body.isSignup);
    const newPassword = isSignup ? String(body.newPassword || "") : "";
    if (domainContext.school && isSignup) {
      return NextResponse.json({ error: "Registration is invitation-only on this school portal. Open the invitation sent by your school." }, { status: 403 });
    }
    const pinInput = String(body.pin || "");
    const pin = isSignup ? pinInput.trim() : pinInput;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    if (phone.length !== 10) {
      return NextResponse.json({ error: "Valid 10-digit mobile number required" }, { status: 400 });
    }
    // PIN not required — phone-only registration
    if (isSignup && !dataUseConsent) {
      return NextResponse.json({ error: "Please confirm how Brainorax uses registration and assessment data to create your report." }, { status: 400 });
    }
    if (newPassword && (newPassword.length < 8 || newPassword.length > 128)) {
      return NextResponse.json({ error: "Choose a password between 8 and 128 characters." }, { status: 400 });
    }
    const passwordCredentials = newPassword ? hashSecret(newPassword) : null;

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
        const emailOwner = email ? db.users.find((existingUser) => existingUser.email?.trim().toLowerCase() === email) : undefined;
        if (emailOwner) {
          return { error: "This email address is already registered. Please log in or use a different email." };
        }

        if (!name || !classGrade) {
          return { error: "Name and category are required for signup", needSignup: true };
        }
        if (!["9", "10", "11", "12", "After Graduate"].includes(classGrade)) {
          return { error: "Choose a currently available student category." };
        }

        if (referredByCode) {
          const referrer = db.users.find((u) => u.referralCode === referredByCode);
          const referrerHasResult = Boolean(referrer && db.assessments.some(
            (assessment) => assessment.userId === referrer.id && assessment.status === "completed" && Boolean(assessment.report),
          ));
          if (!referrer || referrer.schoolId || !referrerHasResult) return { error: "Invalid referral code" };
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

        // Auto-generate a system pin for passwordless students
        const userPin = hashSecret("auto-" + phone);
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
          dataUseConsent,
          dataUseConsentAt: iso(),
          dataUseConsentVersion: "signup-data-use-v1",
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
          pinHash: userPin.hash,
          pinSalt: userPin.salt,
          ...(passwordCredentials ? {
            loginPasswordHash: passwordCredentials.hash,
            loginPasswordSalt: passwordCredentials.salt,
          } : {}),
          ip,
          createdAt: iso(),
        };
        db.users.push(user);

        return { user };
      }

      // Phone-only login for students — no PIN required.
      // Admin / school accounts still need their password (handled below).
      const isStudentAccount = !user.loginPasswordHash && !user.loginPasswordSalt;
      if (isStudentAccount) {
        // Trust this device on login
        if (deviceId) {
          user.trustedDevices = Array.from(new Set([...(user.trustedDevices || []), deviceId]));
          user.deviceId = deviceId;
        }
        user.ip = ip;
        return { user };
      }

      // Admin / school / teacher with password — require PIN or password
      if (!pin) {
        return {
          needPin: true,
          message: "Enter your Security PIN or password to continue.",
        };
      }

      if (user.loginPasswordHash && user.loginPasswordSalt) {
        if (pin.length < 8 || pin.length > 128 || !verifySecret(pin, user.loginPasswordHash, user.loginPasswordSalt)) {
          return { error: "Incorrect account password. Please try again." };
        }
      } else if (!/^\d{4}$/.test(pin)) {
        return { error: "Enter a valid 4-digit Security PIN." };
      }

      const validPin = user.loginPasswordHash && user.loginPasswordSalt
        ? true
        : user.pinHash && user.pinSalt
          ? verifySecret(pin, user.pinHash, user.pinSalt)
          : pin === (user.pin || "1234");
      if (!validPin) {
        return { error: "Incorrect Security PIN or password. Please try again." };
      }

      if (user.schoolId) {
        const institution = db.schools.find((school) => school.id === user.schoolId);
        if (institution?.demoOnly && (!institution.demoExpiresAt || new Date(institution.demoExpiresAt).getTime() <= Date.now())) {
          return { error: "This institution demo has expired. Sign in as principal to choose a six-month plan." };
        }
      }

      if (!user.loginPasswordHash && (!user.pinHash || !user.pinSalt)) {
        const migratedPin = hashSecret(pin);
        user.pin = undefined;
        user.pinHash = migratedPin.hash;
        user.pinSalt = migratedPin.salt;
      }

      // PIN matched; remember this device.
      if (deviceId) {
        user.trustedDevices = Array.from(new Set([...(user.trustedDevices || (user.deviceId ? [user.deviceId] : [])), deviceId]));
        user.deviceId = deviceId;
      }
      user.ip = ip;
      return { user };
    });

    let result;
    try {
      result = await timer.measure("account_transaction", () => retryReferralCodeCollision(verifyAccount));
    } catch (error) {
      if (!isReferralCodeUniqueConflict(error)) throw error;
      // Referral codes are optional to account creation. If repeated code
      // collisions persist, create the account without a code; it can receive
      // one later after assessment completion.
      assignReferralCode = false;
      result = await timer.measure("account_transaction_retry", verifyAccount);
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

    if (domainContext.school && (result.user.role !== "student" || result.user.schoolId !== domainContext.school.id)) {
      return NextResponse.json({ error: "This portal is only for student accounts invited by this school." }, { status: 403 });
    }

    // ── 2FA check (fault-tolerant — safe if columns not migrated yet) ────────
    try {
      const { data: totpRow } = await supabase
        .from("users")
        .select("totp_enabled,totp_secret,totp_backup_codes")
        .eq("id", result.user.id)
        .maybeSingle();

      if (totpRow?.totp_enabled && totpRow.totp_secret) {
        const totpCode = String(body.totpCode || "").replace(/\s/g, "");

        if (!totpCode) {
          // Password correct but 2FA code not provided — show 2FA screen
          return NextResponse.json({ needs2fa: true }, { status: 200 });
        }

        // Try 6-digit TOTP
        let totpValid = false;
        if (/^\d{6}$/.test(totpCode)) {
          totpValid = validateTotpCode(totpRow.totp_secret, totpCode);
        }

        // Try 8-char backup code
        if (!totpValid && totpCode.length === 8) {
          const storedHashes: string[] = JSON.parse(totpRow.totp_backup_codes as unknown as string || "[]");
          const matchIdx = matchBackupCode(totpCode, storedHashes);
          if (matchIdx >= 0) {
            storedHashes.splice(matchIdx, 1);
            await supabase.from("users").update({
              totp_backup_codes: JSON.stringify(storedHashes),
            }).eq("id", result.user.id);
            totpValid = true;
          }
        }

        if (!totpValid) {
          return NextResponse.json({ needs2fa: true, error: "Incorrect authenticator code. Try again or use a backup code." }, { status: 200 });
        }
      }
    } catch {
      // If totp columns don't exist yet — ignore and allow login normally
    }
    // ── End 2FA ────────────────────────────────────────────────────────────

    await timer.measure("session_write", () => setSession(result.user.id));
    const referralCode = result.user.referredByCode;
    if (referralCode) {
      try {
        await timer.measure("referral_reward", () => recordReferralReward({
          referredUserId: result.user.id,
          referralCode,
          source: "registration",
        }));
      } catch (error) {
        // Referral credit is retryable and must never block signup or login.
        console.error("Registration referral reward pending:", error);
      }
    }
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
});
