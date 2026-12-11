export type PartnerPlanCode = "commission_30" | "commission_50";
export type PartnerTopupCode = "topup_500";

/** Current Brainorax-collected monthly commission subscriptions. */
export const PARTNER_PLANS = [
  {
    code: "commission_30" as PartnerPlanCode,
    name: "30% Commission Partner",
    amount: 3000,
    billingPeriod: "month",
    commissionPercent: 30,
    description: "₹3,000/month · 30% commission per paid school sale · unlimited school sales",
    highlight: false,
  },
  {
    code: "commission_50" as PartnerPlanCode,
    name: "50% Commission Partner",
    amount: 5000,
    billingPeriod: "month",
    commissionPercent: 50,
    description: "₹5,000/month · 50% commission per paid school sale · unlimited school sales",
    highlight: true,
  },
] as const;

/** Retained only for legacy yearly partners with existing seat pools. */
export const PARTNER_TOPUP = {
  code: "topup_500" as PartnerTopupCode,
  name: "Top-up 500 seats",
  seats: 500,
  amount: 6000,
  description: "+500 student seats added to your active legacy yearly plan",
};

export function getPartnerPlan(code: string) {
  return PARTNER_PLANS.find((plan) => plan.code === code);
}

export function isCommissionPartnerPlan(code: string) {
  return code === "commission_30" || code === "commission_50";
}

export function getPartnerCommissionRate(code: string) {
  return code === "commission_30" ? 30 : code === "commission_50" ? 50 : 0;
}

/** Per-school tiers available to partners. */
export const PARTNER_SCHOOL_SEAT_OPTIONS = [100, 300, 500] as const;
export type PartnerSchoolSeats = (typeof PARTNER_SCHOOL_SEAT_OPTIONS)[number];
