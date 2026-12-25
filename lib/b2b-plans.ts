export const INSTITUTION_GST_RATE_PERCENT = 18;

export const SCHOOL_PLANS = [
  { code: "students_150", name: "150 students", seats: 150, amount: 3999, schoolAmount: 3999, description: "Annual institution access for up to 150 enrolled learners." },
  { code: "students_400", name: "400 students", seats: 400, amount: 9999, schoolAmount: 9999, description: "Annual institution access for up to 400 enrolled learners." },
  { code: "students_600", name: "600 students", seats: 600, amount: 19999, schoolAmount: 19999, description: "Annual institution access for up to 600 enrolled learners." },
  { code: "custom", name: "More than 600 · Custom", seats: null, amount: null, description: "Custom annual capacity and quote for more than 600 learners or multiple campuses." },
] as const;

/** Add calendar months in UTC, clamping month-end dates (e.g. Aug 31 → Feb 28). */
export function schoolSubscriptionEnd(start: Date, months = 12) {
  const end = new Date(start);
  const originalDay = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(originalDay, lastDay));
  return end;
}

export type SchoolPlanCode = (typeof SCHOOL_PLANS)[number]["code"];

export function getSchoolPlan(code: string) {
  return SCHOOL_PLANS.find((plan) => plan.code === code);
}

export type InstitutionType = "school" | "college" | "university" | "institute";

export function isInstitutionType(value: string): value is InstitutionType {
  return value === "school" || value === "college" || value === "university" || value === "institute";
}

export function getInstitutionPlanAmount(code: string, institutionType: string) {
  const plan = getSchoolPlan(code);
  if (!plan || plan.code === "custom" || !isInstitutionType(institutionType) || !("schoolAmount" in plan)) return null;
  return plan.schoolAmount + getInstitutionPlanTaxAmount(plan.schoolAmount);
}

export function getInstitutionPlanBaseAmount(code: string, institutionType: string) {
  const plan = getSchoolPlan(code);
  if (!plan || plan.code === "custom" || !isInstitutionType(institutionType) || !("schoolAmount" in plan)) return null;
  return plan.schoolAmount;
}

export function getInstitutionPlanTaxAmount(baseAmount: number) {
  // School plan amounts are stored as whole rupees in the database, and
  // Razorpay checkout is configured to charge GST rounded to the nearest rupee.
  return Math.round(baseAmount * INSTITUTION_GST_RATE_PERCENT / 100);
}
