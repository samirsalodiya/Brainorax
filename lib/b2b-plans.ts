export const SCHOOL_PLANS = [
  { code: "students_100", name: "100 students", seats: 100, amount: 3999, description: "Annual institution access for up to 100 enrolled students." },
  { code: "students_300", name: "300 students", seats: 300, amount: 7999, description: "Annual institution access for up to 300 enrolled students." },
  { code: "students_500", name: "500 students", seats: 500, amount: 13999, description: "Annual institution access for up to 500 enrolled students." },
  { code: "custom", name: "1,000+ · Custom", seats: null, amount: null, description: "Custom capacity and quote for 1,000+ learners or multiple campuses." },
] as const;

export type SchoolPlanCode = (typeof SCHOOL_PLANS)[number]["code"];

export function getSchoolPlan(code: string) {
  return SCHOOL_PLANS.find((plan) => plan.code === code);
}
