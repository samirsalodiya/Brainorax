"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";

const categories = [
  { id: "science", label: "Science" },
  { id: "commerce", label: "Commerce" },
  { id: "arts", label: "Arts" },
  { id: "diploma", label: "Diploma" },
];

function AiCareerGuidebookContent() {
  const searchParams = useSearchParams();
  const category = categories.some((item) => item.id === searchParams.get("category"))
    ? searchParams.get("category")!
    : "science";
  const [schoolName, setSchoolName] = useState("Zodark University");

  useEffect(() => {
    let active = true;
    api<{ institution?: { schoolName?: string; name?: string } | null }>("/api/account/institution", { cache: "no-store" })
      .then(({ institution }) => {
        const name = institution?.schoolName || institution?.name;
        if (active && name && name !== "Brainorax") setSchoolName(name);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const navigation = () => (
    <div className="grid grid-cols-2 gap-1.5 py-1">
      {categories.map((item) => (
        <Link
          key={item.id}
          href={`/ai-career-guidebook?category=${item.id}`}
          aria-current={category === item.id ? "page" : undefined}
          className={`rounded-lg px-2 py-2 text-center text-[11px] font-semibold transition-colors ${category === item.id
            ? "bg-indigo-100 text-indigo-800 dark:bg-cyan-950 dark:text-cyan-200"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );

  return (
    <AppShell name="Student" role="student" schoolMember aiGuideNavigation={navigation}>
      <section aria-label="AI Career Guidebook" className="-mx-3 -my-3 min-h-[calc(100dvh-4rem)] overflow-hidden sm:-mx-4 sm:-my-6 md:-my-8">
        <iframe
          key={category}
          title="AI Career Guidebook: Science, Commerce, Arts and Diploma"
          src={`/ai-career-guidebook-content-60-v2.html?embed=1&school=${encodeURIComponent(schoolName)}&category=${category}`}
          className="block h-[calc(100dvh-4rem)] min-h-[620px] w-full border-0 bg-[#f2f5fb]"
        />
      </section>
    </AppShell>
  );
}

export default function AiCareerGuidebookPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f2f5fb]" aria-label="Loading AI Career Guidebook" />}>
      <AiCareerGuidebookContent />
    </Suspense>
  );
}
