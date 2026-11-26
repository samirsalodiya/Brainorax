import { redirect } from "next/navigation";
import WeeklyChallengePage from "@/app/weekly-challenge/page";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SchoolWeeklyChallengePage() {
  const user = await getSessionUser();
  if (!user) redirect("/school/member-login");
  return <WeeklyChallengePage initialUser={user} />;
}
