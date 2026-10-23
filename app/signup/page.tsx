"use client";

import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function SignupPage() {
  return (
    <>
      <div className="hidden sm:block"><SiteNav /></div>
      <main className="flex-1">
        <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
          <AuthForm mode="signup" />
        </Suspense>
      </main>
      <div className="hidden sm:block"><SiteFooter /></div>
    </>
  );
}
