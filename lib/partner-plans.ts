export type PartnerPlanCode = "license_2m" | "commission_30" | "commission_50";
export type PartnerTopupCode = "topup_500";

/** One-time, two-month partner license. Amount includes 18% GST. */
export const PARTNER_LICENSE_PLAN = {
  code: "license_2m" as PartnerPlanCode,
  name: "Partner License (2 months)",
  amount: 3540,
  baseAmount: 3000,
  gstAmount: 540,
  billingPeriod: "2 months",
  description: "₹3,000 + 18% GST · total ₹3,540 for 2 months",
};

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
  if (code === PARTNER_LICENSE_PLAN.code) return PARTNER_LICENSE_PLAN;
  return PARTNER_PLANS.find((plan) => plan.code === code);
}

export function isCommissionPartnerPlan(code: string) {
  return code === "commission_30" || code === "commission_50";
}

export function hasUnlimitedPartnerCapacity(code: string) {
  return code === "license_2m" || isCommissionPartnerPlan(code);
}

export function getPartnerCommissionRate(code: string) {
  return code === "commission_30" ? 30 : code === "commission_50" ? 50 : 0;
}

/** Per-school tiers available to partners. */
export const PARTNER_SCHOOL_SEAT_OPTIONS = [150, 400, 600] as const;
export type PartnerSchoolSeats = (typeof PARTNER_SCHOOL_SEAT_OPTIONS)[number];
