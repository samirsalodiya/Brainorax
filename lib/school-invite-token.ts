import crypto from "crypto";

const encryptionKey = () => {
  const secret = process.env.SUPABASE_SERVICE_KEY;
  if (!secret) throw new Error("SUPABASE_SERVICE_KEY is not configured.");
  return crypto.createHash("sha256").update(`brainorax-school-invite:${secret}`).digest();
};

export function encryptSchoolInviteToken(token: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return `v1.${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptSchoolInviteToken(value: string | null | undefined) {
  if (!value) return null;
  try {
    const [version, ivValue, tagValue, encryptedValue] = value.split(".");
    if (version !== "v1" || !ivValue || !tagValue || !encryptedValue) return null;
    const decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivValue, "base64url"));
    decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(encryptedValue, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
