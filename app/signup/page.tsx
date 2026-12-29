import { AuthForm } from "@/components/auth-form";
import { SignupDesktopFooter, SignupDesktopNav } from "@/components/signup-desktop-chrome";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { sessionHomePath } from "@/lib/session-routing";

type SignupPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const query = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(sessionHomePath(user.role));

  return (
    <>
      <SignupDesktopNav />
      <main className="flex-1">
        <AuthForm mode="signup" query={query} />
      </main>
      <SignupDesktopFooter />
    </>
  );
}
