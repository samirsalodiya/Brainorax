import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { SignupDesktopFooter, SignupDesktopNav } from "@/components/signup-desktop-chrome";

export default function SignupPage() {
  return (
    <>
      <SignupDesktopNav />
      <main className="flex-1">
        <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
          <AuthForm mode="signup" />
        </Suspense>
      </main>
      <SignupDesktopFooter />
    </>
  );
}
