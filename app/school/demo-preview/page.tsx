import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";

export default async function SchoolDemoPreviewPage() {
  const user = await getSessionUser();
  if (user?.role === "student" && user.schoolId) redirect("/dashboard");
  redirect("/school");
}
