export const SCHOOL_PLANS = [
  { code: "students_100", name: "100 students", seats: 100, amount: 3999, schoolAmount: 3999, higherEducationAmount: 9999, description: "One-year institution access for up to 100 enrolled students." },
  { code: "students_300", name: "300 students", seats: 300, amount: 9999, schoolAmount: 9999, higherEducationAmount: 29999, description: "One-year institution access for up to 300 enrolled students." },
  { code: "students_500", name: "500 students", seats: 500, amount: 19999, schoolAmount: 19999, higherEducationAmount: 49999, description: "One-year institution access for up to 500 enrolled students." },
  { code: "custom", name: "1,000+ · Custom", seats: null, amount: null, description: "Custom six-month capacity and quote for 1,000+ learners or multiple campuses." },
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
  const plan = getSchoolPlan(code);
  if (!plan || plan.code === "custom" || !isInstitutionType(institutionType) || !("schoolAmount" in plan)) return null;
  return institutionType === "school" ? plan.schoolAmount : plan.higherEducationAmount;
}
