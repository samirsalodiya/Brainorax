import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 32;

export function hashSecret(secret: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(secret, salt, KEY_LENGTH).toString("hex");
  return { salt, hash };
}

export function verifySecret(secret: string, hash?: string, salt?: string) {
  if (!hash || !salt || !/^[a-f0-9]{64}$/i.test(hash) || !/^[a-f0-9]{32}$/i.test(salt)) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(secret, salt, KEY_LENGTH);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
