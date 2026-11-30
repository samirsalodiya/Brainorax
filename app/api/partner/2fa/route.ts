import { NextRequest, NextResponse } from "next/server";
import { getPartnerSession } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";
import {
  generateTotpSecret,
  validateTotpCode,
  generateBackupCodes,
  hashBackupCode,
  matchBackupCode,
} from "@/lib/totp";
import QRCode from "qrcode";

async function getPartner() {
  const session = await getPartnerSession();
  if (!session?.id) return null;
  return session;
}

// GET: 2FA status
export async function GET() {
  const session = await getPartner();
  if (!session) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { data } = await supabase
    .from("partners")
    .select("totp_enabled,totp_enabled_at")
    .eq("id", session.id)
    .maybeSingle();

  return NextResponse.json({
    enabled: data?.totp_enabled ?? false,
    enabledAt: data?.totp_enabled_at ?? null,
  });
}

// POST: setup / confirm / disable
export async function POST(request: NextRequest) {
  const session = await getPartner();
  if (!session) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const { action, code } = body as { action: string; code?: string };

  // SETUP
  if (action === "setup") {
    const label = `${session.name || session.email || "Partner"} (Partner)`;
    const { secret, otpauthUrl } = generateTotpSecret(label);

    const { error } = await supabase.from("partners")
      .update({ totp_secret: secret, totp_enabled: false })
      .eq("id", session.id);
    if (error) return NextResponse.json({ error: "Could not start 2FA setup." }, { status: 503 });

    const qrDataUrl = await QRCode.toDataURL(otpauthUrl, {
      width: 256, margin: 2,
      color: { dark: "#1e1b4b", light: "#ffffff" },
    });
    return NextResponse.json({ qrDataUrl, secret });
  }

  // CONFIRM
  if (action === "confirm") {
    if (!code || !/^\d{6}$/.test(code.replace(/\s/g, ""))) {
      return NextResponse.json({ error: "Enter the 6-digit code from your authenticator app." }, { status: 400 });
    }
    const { data: row } = await supabase.from("partners")
      .select("totp_secret,totp_enabled")
      .eq("id", session.id)
      .maybeSingle();
    if (!row?.totp_secret) return NextResponse.json({ error: "Start 2FA setup first." }, { status: 400 });
    if (row.totp_enabled) return NextResponse.json({ error: "2FA is already enabled." }, { status: 409 });

    if (!validateTotpCode(row.totp_secret, code.replace(/\s/g, ""))) {
      return NextResponse.json({ error: "Incorrect code. Make sure your phone time is accurate and try again." }, { status: 400 });
    }

    const plainCodes = generateBackupCodes();
    const hashedCodes = plainCodes.map(hashBackupCode);
    await supabase.from("partners").update({
      totp_enabled: true,
      totp_enabled_at: new Date().toISOString(),
      totp_backup_codes: JSON.stringify(hashedCodes),
    }).eq("id", session.id);

    return NextResponse.json({ ok: true, backupCodes: plainCodes });
  }

  // DISABLE
  if (action === "disable") {
    if (!code) return NextResponse.json({ error: "Enter the 6-digit code to disable 2FA." }, { status: 400 });
    const { data: row } = await supabase.from("partners")
      .select("totp_secret,totp_enabled,totp_backup_codes")
      .eq("id", session.id)
      .maybeSingle();
    if (!row?.totp_enabled) return NextResponse.json({ error: "2FA is not enabled." }, { status: 400 });

    let valid = false;
    if (/^\d{6}$/.test(code.replace(/\s/g, ""))) {
      valid = validateTotpCode(row.totp_secret!, code.replace(/\s/g, ""));
    }
    if (!valid) {
      const hashes: string[] = JSON.parse(row.totp_backup_codes as unknown as string || "[]");
      valid = matchBackupCode(code.replace(/[^A-Fa-f0-9]/g, "").toUpperCase(), hashes) >= 0;
    }

    if (!valid) return NextResponse.json({ error: "Incorrect code. 2FA not disabled." }, { status: 400 });

    await supabase.from("partners").update({
      totp_secret: null, totp_enabled: false,
      totp_enabled_at: null, totp_backup_codes: null,
    }).eq("id", session.id);

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
