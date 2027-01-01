const PARTNER_SCHOOL_PLAN_BASE_PRICES = {
  students_150: 2_000,
  students_400: 5_000,
  students_600: 10_000,
} as const;

const PARTNER_SCHOOL_PLAN_SEATS = {
  students_150: 150,
  students_400: 400,
  students_600: 600,
} as const;

export function getPartnerSchoolPlanPrice(planCode: string) {
  if (!Object.prototype.hasOwnProperty.call(PARTNER_SCHOOL_PLAN_BASE_PRICES, planCode)) return null;
  const code = planCode as keyof typeof PARTNER_SCHOOL_PLAN_BASE_PRICES;
  const baseAmount = PARTNER_SCHOOL_PLAN_BASE_PRICES[code];
  const taxAmount = Math.round(baseAmount * 18 / 100);
  return {
    seats: PARTNER_SCHOOL_PLAN_SEATS[code],
    baseAmount,
    taxAmount,
    totalAmount: baseAmount + taxAmount,
  };
}
