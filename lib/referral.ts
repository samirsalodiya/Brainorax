const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

export const OFFER_END_DATE = "2026-11-21T00:00:00+05:30";

export function isLaunchOfferActive(now = new Date()): boolean {
  return now.getTime() < new Date(OFFER_END_DATE).getTime();
}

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
  `Maine Brainorax par apna free career assessment kiya. Tum bhi test karke apna result dekho, aur Career Guidebook explore karo. My referral code: ${code}`;

export function shareUrl(code: string, origin: string) {
  return `${origin}/signup?ref=${code}`;
}

export const WITHDRAW_MIN_REFERRALS = 10;
export const WITHDRAW_MIN_WALLET = 90;
export const REFERRAL_REWARD = 9;

/*
 * Assessment is free during the launch campaign.
 * These legacy constants are kept for compatibility with existing imports.
 */
export const ASSESSMENT_PRICE = 99;
export const ASSESSMENT_REGULAR_PRICE = 99;
export const RETEST_PRICE = 99;
export const COMBO_PRICE = 99;
export const COMBO_REGULAR_PRICE = 248;

export function getAssessmentPrice(now = new Date()): number {
  return isLaunchOfferActive(now) ? 0 : ASSESSMENT_REGULAR_PRICE;
}

export function getComboPrice(now = new Date()): number {
  return getAssessmentPrice(now) + getGuidePrice(now);
}

/*
 * Career Guidebook pricing:
 * ₹99 until 20 November 2026.
 * ₹149 from 21 November 2026.
 */
export const GUIDE_OFFER_PRICE = 99;
export const GUIDE_REGULAR_PRICE = 149;

export function getGuidePrice(now = new Date()): number {
  return isLaunchOfferActive(now) ? GUIDE_OFFER_PRICE : GUIDE_REGULAR_PRICE;
}

/*
 * Kept for compatibility with existing code.
 * New payment code should use getGuidePrice().
 */
export const GUIDE_PRICE = GUIDE_OFFER_PRICE;

export function getUserReferralCode(
  user: { name?: string; id?: string; referralCode?: string } | null | undefined,
): string {
  if (!user) return "BX84200";
  if (user.referralCode) return user.referralCode;

  const prefix =
    (user.name || "Brainorax Student")
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 2)
      .toUpperCase() || "BX";

  const suffix = (user.id || "842")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-4)
    .toUpperCase();

  return `${prefix}${suffix}`;
}

export function trackFromClass(classGrade: string): "junior" | "senior" | "graduate" | "jobseeker" | "workingprofessional" | "businessowner" | "parents" {
  const category = classGrade.trim().toLowerCase();
  if (category === "after graduate") return "graduate";
  if (category === "job seeker career discovery" || category === "job seeker") return "jobseeker";
  if (category === "working professionals" || category === "working professional") return "workingprofessional";
  if (category === "business owners" || category === "business owner") return "businessowner";
  if (category === "parents" || category === "parent") return "parents";
  const n = Number(classGrade);
  return n >= 11 ? "senior" : "junior";
}
