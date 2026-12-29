import { AuthForm } from "@/components/auth-form";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { safeSessionNext, sessionHomePath } from "@/lib/session-routing";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(user.role === "student" ? safeSessionNext(query.next) || sessionHomePath(user.role) : sessionHomePath(user.role));

  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <AuthForm mode="login" query={query} />
      </main>
      <SiteFooter />
    </>
  );
}
