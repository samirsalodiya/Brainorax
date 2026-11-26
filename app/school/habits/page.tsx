import { redirect } from "next/navigation";
import { HabitTrackerPage } from "@/app/dashboard/habits/page";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SchoolHabitTrackerPage() {
  const user = await getSessionUser();
  if (!user) redirect("/school/member-login");
  return <HabitTrackerPage initialViewer={user} useEmbeddedCourse={false} />;
}
