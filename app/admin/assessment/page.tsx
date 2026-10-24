import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { AdminAssessmentStudio } from "@/components/admin-assessment-studio";

export const dynamic = "force-dynamic";

export default async function AdminAssessmentPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=%2Fadmin%2Fassessment");
  if (user.role !== "admin") redirect("/dashboard");

  return <AdminAssessmentStudio adminName={user.name} />;
}
