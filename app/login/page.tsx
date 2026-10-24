import { AuthForm } from "@/components/auth-form";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;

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
