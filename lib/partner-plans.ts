export type PartnerPlanCode = "starter" | "growth" | "pro";
export type PartnerTopupCode = "topup_500";

export const PARTNER_PLANS = [
  {
    code: "starter" as PartnerPlanCode,
    name: "Starter",
    seats: 1000,
    maxSchools: 10,
    amount: 14999,
    description: "1,000 student seats · up to 10 schools · 1 year",
    highlight: false,
  },
  {
    code: "growth" as PartnerPlanCode,
    name: "Growth",
    seats: 5000,
    maxSchools: 50,
    amount: 49999,
    description: "5,000 student seats · up to 50 schools · 1 year",
    highlight: true,
  },
  {
    code: "pro" as PartnerPlanCode,
    name: "Pro",
    seats: 12000,
    maxSchools: 100,
    amount: 99999,
    description: "12,000 student seats · up to 100 schools · 1 year",
    highlight: false,
  },
] as const;

export const PARTNER_TOPUP = {
  code: "topup_500" as PartnerTopupCode,
  name: "Top-up 500 seats",
  seats: 500,
  amount: 6000,
  description: "+500 student seats added to your active plan",
};

export function getPartnerPlan(code: string) {
  return PARTNER_PLANS.find((p) => p.code === code);
}

/** Per-student seat sizes available inside a partner workspace. */
export const PARTNER_SCHOOL_SEAT_OPTIONS = [100, 300, 500] as const;
export type PartnerSchoolSeats = (typeof PARTNER_SCHOOL_SEAT_OPTIONS)[number];
