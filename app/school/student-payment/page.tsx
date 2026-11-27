"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { SchoolStudentAccess } from "@/components/school-student-access";
import { api } from "@/lib/auth-client";
import type { User } from "@/lib/types";

export default function SchoolStudentPaymentPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    api<{ user: User | null }>("/api/me").then((result) => {
      if (!result.user || result.user.role !== "student" || !result.user.schoolId) {
        router.replace("/school/member-login");
        return;
      }
      setUser(result.user);
    }).catch(() => router.replace("/school/member-login"));
  }, [router]);

  if (!user) return <main className="p-10 text-center font-bold text-indigo-600">Loading your school payment options…</main>;
  return <AppShell name={user.name} role={user.role} schoolMember>
    <div className="py-3 sm:py-6"><SchoolStudentAccess schoolMember /></div>
  </AppShell>;
}
