export const INSTITUTION_GST_RATE_PERCENT = 18;

export const SCHOOL_PLANS = [
  { code: "students_100", name: "100 students", seats: 100, amount: 18644, schoolAmount: 15800, higherEducationAmount: 15800, description: "Annual access for up to 100 enrolled students. ₹15,800 base + ₹2,844 GST." },
  { code: "students_300", name: "300 students", seats: 300, amount: 55932, schoolAmount: 47400, higherEducationAmount: 47400, description: "Annual access for up to 300 enrolled students. ₹47,400 base + ₹8,532 GST." },
  { code: "students_500", name: "500 students", seats: 500, amount: 93220, schoolAmount: 79000, higherEducationAmount: 79000, description: "Annual access for up to 500 enrolled students. ₹79,000 base + ₹14,220 GST." },
  { code: "custom", name: "1,000+ · Custom", seats: null, amount: null, description: "Custom annual capacity and quote for 1,000+ learners or multiple campuses." },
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

export type InstitutionType = "school" | "college" | "university";

export function isInstitutionType(value: string): value is InstitutionType {
  return value === "school" || value === "college" || value === "university";
}

export function getInstitutionPlanAmount(code: string, institutionType: string) {
  const baseAmount = getInstitutionPlanBaseAmount(code, institutionType);
  if (baseAmount === null) return null;
  return baseAmount + getInstitutionPlanTaxAmount(baseAmount);
}

export function getInstitutionPlanBaseAmount(code: string, institutionType: string) {
  const plan = getSchoolPlan(code);
  if (!plan || plan.code === "custom" || !isInstitutionType(institutionType) || !("schoolAmount" in plan)) return null;
  return institutionType === "school" ? plan.schoolAmount : plan.higherEducationAmount;
}

export function getInstitutionPlanTaxAmount(baseAmount: number) {
  return Math.round(baseAmount * INSTITUTION_GST_RATE_PERCENT / 100);
}
