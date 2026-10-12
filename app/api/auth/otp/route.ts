import { NextRequest, NextResponse } from "next/server";
import { withDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const phone = String(body.phone || "").replace(/\D/g, "");
  if (phone.length !== 10) {
    return NextResponse.json({ error: "Valid 10-digit phone required" }, { status: 400 });
  }
  const code = phone === "9999999999" ? "000000" : String(Math.floor(100000 + Math.random() * 900000));
  await withDb((db) => {
    db.otps = db.otps.filter((o) => o.phone !== phone);
    db.otps.push({ phone, code, expiresAt: Date.now() + 5 * 60 * 1000 });
  });
  return NextResponse.json({
    ok: true,
    demoOtp: code,
    message: "OTP sent on WhatsApp / SMS (demo mode).",
  });
}
