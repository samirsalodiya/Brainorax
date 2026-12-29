import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { sessionHomePath } from "@/lib/session-routing";
import { SchoolLoginFormPage } from "@/components/school-login-form-page";

type SchoolLoginPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SchoolLoginPage({ searchParams }: SchoolLoginPageProps) {
  const [user, query] = await Promise.all([getSessionUser(), searchParams]);
  if (user) {
    const requestedUpgrade = query.next === "/school/upgrade";
    redirect(user.role === "school" && requestedUpgrade ? "/school/upgrade" : sessionHomePath(user.role));
  }
  return <SchoolLoginFormPage />;
}
