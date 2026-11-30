import { randomInt } from "node:crypto";

const REFERRAL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const OFFER_END_DATE = "2026-11-21T00:00:00+05:30";

export function isLaunchOfferActive(now = new Date()): boolean {
  return now.getTime() < new Date(OFFER_END_DATE).getTime();
}

export function generateReferralCode(_name: string, existing: Set<string>): string {
  const normalizedExisting = new Set([...existing].map((code) => code.trim().toUpperCase()));
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = "";
    for (let i = 0; i < 12; i++) {
      code += REFERRAL_ALPHABET[randomInt(REFERRAL_ALPHABET.length)];
    }
    if (!normalizedExisting.has(code)) return code;
  }
  throw new Error("Could not generate a unique referral code. Please retry.");
}

export function isReferralCodeUniqueConflict(error: unknown): boolean {
  const message = error instanceof Error
    ? error.message
    : typeof error === "object" && error !== null && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : String(error ?? "");
  return message.includes("users_referral_code_unique_idx");
}

export async function retryReferralCodeCollision<T>(operation: () => Promise<T>, attempts = 10): Promise<T> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (!isReferralCodeUniqueConflict(error) || attempt === attempts - 1) throw error;
      // A concurrent signup claimed this code after our snapshot. Rerun the
      // operation so it reads current codes and generates another one.
    }
  }
  throw new Error("Could not generate a unique referral code. Please retry.");
}

export const SHARE_TEXT = (code: string) =>
  `Maine Brainorax par apna career assessment kiya. Tum bhi demo try karke apne options explore karo. Signup ya paid Guidebook/Combo checkout par mera referral code use karna: ${code}. Valid referral par mujhe ek baar ₹11 reward milta hai.`;

export function shareUrl(code: string, origin: string) {
  return `${origin}/signup?ref=${code}`;
}

export const WITHDRAW_MIN_REFERRALS = 10;
export const WITHDRAW_MIN_WALLET = 1;
export const REFERRAL_REWARD = 11;

/* Direct-to-consumer pricing. School accounts keep their separate bundle. */
export const ASSESSMENT_PRICE = 129;
export const ASSESSMENT_REGULAR_PRICE = 129;
export const RETEST_PRICE = 99;
export const SCHOOL_RETEST_PRICE = 149;
export const COMBO_PRICE = 129;
export const DIRECT_COMBO_PRICE = COMBO_PRICE;
export const COMBO_REGULAR_PRICE = DIRECT_COMBO_PRICE;
export const SCHOOL_COMBO_REGULAR_PRICE = 299;

export function getAssessmentPrice(_now = new Date()): number {
  return ASSESSMENT_REGULAR_PRICE;
}

export function getComboPrice(schoolAccount = false): number {
  if (schoolAccount) return SCHOOL_COMBO_REGULAR_PRICE;
  return DIRECT_COMBO_PRICE;
}

/* Direct student price is ₹59; school account price remains ₹149. */
export const GUIDE_OFFER_PRICE = 59;
export const GUIDE_REGULAR_PRICE = 149;

export function getGuidePrice(schoolAccount = false): number {
  return schoolAccount ? GUIDE_REGULAR_PRICE : GUIDE_OFFER_PRICE;
}

/*
 * Kept for compatibility with existing code.
 * New payment code should use getGuidePrice().
 */
export const GUIDE_PRICE = GUIDE_OFFER_PRICE;

export function getUserReferralCode(
  user: { name?: string; id?: string; referralCode?: string } | null | undefined,
): string {
  if (user?.referralCode) return user.referralCode;
  return generateReferralCode("", new Set());
}

export function trackFromClass(classGrade: string): "junior" | "senior" | "graduate" | "jobseeker" | "workingprofessional" | "businessowner" | "parents" {
  const category = classGrade.trim().toLowerCase();
  if (category === "after graduate") return "graduate";
  if (/class\s*11|class\s*12|11\s*[-–]\s*12/.test(category)) return "senior";
  if (/class\s*9|class\s*10|9\s*[-–]\s*10/.test(category)) return "junior";
  if (category === "job seeker career discovery" || category === "job seeker") return "jobseeker";
  if (category === "working professionals" || category === "working professional") return "workingprofessional";
  if (category === "business owners" || category === "business owner") return "businessowner";
  if (category === "parents" || category === "parent") return "parents";
  const n = Number(classGrade);
  return n >= 11 ? "senior" : "junior";
}
