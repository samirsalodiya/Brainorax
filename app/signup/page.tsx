import { AuthForm } from "@/components/auth-form";
import { SignupDesktopFooter, SignupDesktopNav } from "@/components/signup-desktop-chrome";

type SignupPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const query = await searchParams;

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
