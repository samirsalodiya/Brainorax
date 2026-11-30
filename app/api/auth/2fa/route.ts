import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import {
  generateTotpSecret,
  validateTotpCode,
  generateBackupCodes,
  hashBackupCode,
  matchBackupCode,
} from "@/lib/totp";
import QRCode from "qrcode";

// ─── GET: return 2FA status ────────────────────────────────────────────────
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { data } = await supabase
    .from("users")
    .select("totp_enabled,totp_enabled_at")
    .eq("id", user.id)
    .maybeSingle();

  return NextResponse.json({
    enabled: data?.totp_enabled ?? false,
    enabledAt: data?.totp_enabled_at ?? null,
  });
}

// ─── POST: setup / confirm / disable / use-backup ─────────────────────────
export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const { action, code } = body as { action: string; code?: string };

  // ── SETUP: generate secret + QR code ──────────────────────────────────
  if (action === "setup") {
    const accountLabel = `${user.name || user.phone} (${user.role})`;
    const { secret, otpauthUrl } = generateTotpSecret(accountLabel);

    // Store pending secret (not yet enabled)
    const { error } = await supabase
      .from("users")
      .update({ totp_secret: secret, totp_enabled: false })
      .eq("id", user.id);

    if (error) return NextResponse.json({ error: "Could not start 2FA setup." }, { status: 503 });

    // Generate QR as data URL
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl, {
      width: 256,
      margin: 2,
      color: { dark: "#1e1b4b", light: "#ffffff" },
    });

    return NextResponse.json({ qrDataUrl, secret });
  }

  // ── CONFIRM: verify first code to enable 2FA ──────────────────────────
  if (action === "confirm") {
    if (!code || !/^\d{6}$/.test(code.replace(/\s/g, ""))) {
      return NextResponse.json({ error: "Enter the 6-digit code from your authenticator app." }, { status: 400 });
    }

    const { data: row } = await supabase
      .from("users")
      .select("totp_secret,totp_enabled")
      .eq("id", user.id)
      .maybeSingle();

    if (!row?.totp_secret) {
      return NextResponse.json({ error: "Start 2FA setup first." }, { status: 400 });
    }
    if (row.totp_enabled) {
      return NextResponse.json({ error: "2FA is already enabled." }, { status: 409 });
    }

    if (!validateTotpCode(row.totp_secret, code.replace(/\s/g, ""))) {
      return NextResponse.json({ error: "❌ Incorrect code. Make sure your phone's time is accurate and try again." }, { status: 400 });
    }

    // Generate backup codes
    const plainCodes = generateBackupCodes();
    const hashedCodes = plainCodes.map(hashBackupCode);

    await supabase.from("users").update({
      totp_enabled: true,
      totp_enabled_at: new Date().toISOString(),
      totp_backup_codes: JSON.stringify(hashedCodes),
    }).eq("id", user.id);

    return NextResponse.json({ ok: true, backupCodes: plainCodes });
  }

  // ── DISABLE: turn off 2FA (requires current code) ─────────────────────
  if (action === "disable") {
    if (!code) return NextResponse.json({ error: "Enter the 6-digit code to disable 2FA." }, { status: 400 });

    const { data: row } = await supabase
      .from("users")
      .select("totp_secret,totp_enabled")
      .eq("id", user.id)
      .maybeSingle();

    if (!row?.totp_enabled) return NextResponse.json({ error: "2FA is not enabled." }, { status: 400 });

    if (!validateTotpCode(row.totp_secret!, code.replace(/\s/g, ""))) {
      return NextResponse.json({ error: "❌ Incorrect code. 2FA not disabled." }, { status: 400 });
    }

    await supabase.from("users").update({
      totp_secret: null,
      totp_enabled: false,
      totp_enabled_at: null,
      totp_backup_codes: null,
    }).eq("id", user.id);

    return NextResponse.json({ ok: true });
  }

  // ── VALIDATE (called during login's 2FA step) ──────────────────────────
  if (action === "validate") {
    const { data: row } = await supabase
      .from("users")
      .select("totp_secret,totp_enabled,totp_backup_codes")
      .eq("id", user.id)
      .maybeSingle();

    if (!row?.totp_enabled) {
      return NextResponse.json({ ok: true, skipped: true }); // 2FA not set up
    }
    if (!code) return NextResponse.json({ error: "Enter the 6-digit authenticator code." }, { status: 400 });

    // Try TOTP code
    if (/^\d{6}$/.test(code.replace(/\s/g, ""))) {
      if (validateTotpCode(row.totp_secret!, code.replace(/\s/g, ""))) {
        return NextResponse.json({ ok: true });
      }
    }

    // Try backup code (8-char hex)
    const cleanCode = code.replace(/[^A-Fa-f0-9]/g, "").toUpperCase();
    if (cleanCode.length === 8) {
      const storedHashes: string[] = JSON.parse(row.totp_backup_codes as unknown as string || "[]");
      const matchIdx = matchBackupCode(cleanCode, storedHashes);
      if (matchIdx >= 0) {
        // Invalidate used backup code
        storedHashes.splice(matchIdx, 1);
        await supabase.from("users").update({
          totp_backup_codes: JSON.stringify(storedHashes),
        }).eq("id", user.id);
        return NextResponse.json({ ok: true, backupUsed: true, remaining: storedHashes.length });
      }
    }

    return NextResponse.json({ error: "❌ Incorrect code. Try again or use a backup code." }, { status: 400 });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
