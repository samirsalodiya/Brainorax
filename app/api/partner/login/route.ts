import { NextRequest, NextResponse } from "next/server";
import { verifySecret } from "@/lib/secret-hash";
import { setPartnerSession } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";
import { validateTotpCode, matchBackupCode } from "@/lib/totp";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const totpCode = String(body.totpCode || "").replace(/\s/g, "");

  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });

  const { data: partner, error } = await supabase
    .from("partners")
    .select("id,status,password_hash,password_salt,plan_code,demo_expires_at,totp_enabled,totp_secret,totp_backup_codes")
    .ilike("email", email)
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Login failed. Please retry." }, { status: 503 });

  if (!partner || !verifySecret(password, partner.password_hash, partner.password_salt)) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }

  if (partner.status === "blocked") {
    return NextResponse.json({ error: "Your partner account has been suspended. Please contact Brainorax support." }, { status: 403 });
  }

  // ── 2FA check ──────────────────────────────────────────────────────────────
  if (partner.totp_enabled && partner.totp_secret) {
    if (!totpCode) {
      // Password correct — ask frontend to show 2FA screen
      return NextResponse.json({ needs2fa: true }, { status: 200 });
    }

    let totpValid = false;

    // Try 6-digit TOTP
    if (/^\d{6}$/.test(totpCode)) {
      totpValid = validateTotpCode(partner.totp_secret, totpCode);
    }

    // Try 8-char backup code
    if (!totpValid && totpCode.length === 8) {
      const storedHashes: string[] = JSON.parse(partner.totp_backup_codes as unknown as string || "[]");
      const matchIdx = matchBackupCode(totpCode, storedHashes);
      if (matchIdx >= 0) {
        storedHashes.splice(matchIdx, 1);
        await supabase.from("partners").update({
          totp_backup_codes: JSON.stringify(storedHashes),
        }).eq("id", partner.id);
        totpValid = true;
      }
    }

    if (!totpValid) {
      return NextResponse.json({ needs2fa: true, error: "❌ Incorrect authenticator code. Try again or use a backup code." }, { status: 200 });
    }
  }
  // ── End 2FA ────────────────────────────────────────────────────────────────

  await setPartnerSession(partner.id);
  return NextResponse.json({ ok: true, redirect: "/partner/dashboard" });
}
