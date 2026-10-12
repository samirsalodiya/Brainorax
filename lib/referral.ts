const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

export function generateReferralCode(name: string, existing: Set<string>): string {
  const cleanName = (name || "").replace(/[^a-zA-Z]/g, "").toUpperCase();
  const namePrefix = (cleanName.slice(0, 2) + "XX").slice(0, 2);

  for (let attempt = 0; attempt < 100; attempt++) {
    let alpha3 = "";
    for (let i = 0; i < 3; i++) {
      alpha3 += ALPHA[Math.floor(Math.random() * ALPHA.length)];
    }
    let num3 = "";
    for (let i = 0; i < 3; i++) {
      num3 += DIGITS[Math.floor(Math.random() * DIGITS.length)];
    }
    const code = `${namePrefix}${alpha3}${num3}`;
    if (!existing.has(code)) return code;
  }
  return `${namePrefix}${Date.now().toString(36).slice(-6).toUpperCase()}`;
}

export const SHARE_TEXT = (code: string) =>
  `Maine apna career assessment kiya, tum bhi karo - My Code: ${code}`;

export function shareUrl(code: string, origin: string) {
  return `${origin}/signup?ref=${code}`;
}

export const WITHDRAW_MIN_REFERRALS = 10;
export const WITHDRAW_MIN_WALLET = 90;
export const REFERRAL_REWARD = 9;
export const ASSESSMENT_PRICE = 39;
export const GUIDE_PRICE = 30;
export const COMBO_PRICE = 69;
export const RETEST_PRICE = 39;
export const ASSESSMENT_REGULAR_PRICE = 139;
export const GUIDE_REGULAR_PRICE = 60;
export const COMBO_REGULAR_PRICE = 199;

export function getUserReferralCode(user: { name?: string; id?: string; referralCode?: string } | null | undefined): string {
  if (!user) return "BX84200";
  if (user.referralCode) return user.referralCode;
  const prefix = (user.name || "Brainorax Student").replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase() || "BX";
  const suffix = (user.id || "842").replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase();
  return `${prefix}${suffix}`;
}

export function trackFromClass(classGrade: string): "junior" | "senior" {
  const n = Number(classGrade);
  if (n >= 11) return "senior";
  return "junior";
}
