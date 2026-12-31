import crypto from "node:crypto";

export function createPartnerSchoolActivationCode() {
  return crypto.randomInt(0, 1_000_000_000_000).toString().padStart(12, "0");
}

export function hashPartnerSchoolActivationCode(code: string) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

