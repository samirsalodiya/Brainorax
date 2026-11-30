/**
 * lib/totp.ts
 * TOTP helper using the `otpauth` library (RFC 6238).
 * Compatible with Google Authenticator, Microsoft Authenticator, Authy.
 */
import * as OTPAuth from "otpauth";
import { randomBytes, createHash } from "node:crypto";

const ISSUER = "Brainorax";

/** Generate a new TOTP secret for a user */
export function generateTotpSecret(accountName: string): {
  secret: string;      // base32 — save this in DB
  otpauthUrl: string;  // for QR code
} {
  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    label: accountName,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: new OTPAuth.Secret({ size: 20 }),
  });

  return {
    secret: totp.secret.base32,
    otpauthUrl: totp.toString(),
  };
}

/** Validate a 6-digit TOTP code (allows ±1 period window) */
export function validateTotpCode(secret: string, code: string): boolean {
  try {
    const totp = new OTPAuth.TOTP({
      issuer: ISSUER,
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secret),
    });
    // window=1 → accepts previous/current/next 30-sec period
    const delta = totp.validate({ token: code.replace(/\s/g, ""), window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}

/** Generate 8 single-use backup codes (plain text — hash before saving) */
export function generateBackupCodes(): string[] {
  return Array.from({ length: 8 }, () =>
    randomBytes(4).toString("hex").toUpperCase()  // e.g. "A3F2C8D1"
  );
}

/** Hash a backup code for storage */
export function hashBackupCode(code: string): string {
  return createHash("sha256").update(code.toUpperCase()).digest("hex");
}

/** Check a submitted backup code against stored hashes, returns matched index or -1 */
export function matchBackupCode(
  submitted: string,
  storedHashes: string[]
): number {
  const hash = hashBackupCode(submitted.replace(/[^A-Fa-f0-9]/g, ""));
  return storedHashes.findIndex((h) => h === hash);
}
