import "server-only";
import { supabase } from "@/lib/supabase";

export type ReferralRewardSource = "registration" | "book_purchase";

/** Atomically awards a single referral reward per referred account. */
export async function recordReferralReward(input: {
  referredUserId: string;
  referralCode: string;
  source: ReferralRewardSource;
  upiId?: string;
}) {
  const [{ data: referredUser, error: referredError }, { data: referrer, error: referrerError }] = await Promise.all([
    supabase.from("users").select("school_id").eq("id", input.referredUserId).maybeSingle(),
    supabase.from("users").select("school_id").eq("referral_code", input.referralCode.trim().toUpperCase()).maybeSingle(),
  ]);
  if (referredError || referrerError) throw new Error("Could not verify referral account eligibility.");
  if (referredUser?.school_id || referrer?.school_id) {
    return { awarded: false, reason: "institution_account", amount: 0 } as const;
  }

  const { data, error } = await supabase.rpc("record_referral_reward", {
    p_referred_user_id: input.referredUserId,
    p_referral_code: input.referralCode,
    p_source: input.source,
    p_upi_id: input.upiId ?? null,
  });
  if (error) throw new Error(error.message);
  return data as { awarded: boolean; reason: string; amount: number };
}
