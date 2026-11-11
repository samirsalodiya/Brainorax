"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CareerRoadmapExplorer } from "@/components/career-roadmap-explorer";
import type { Assessment, CareerReport, User } from "@/lib/types";

export function CareerRoadmapPage({ user, assessment, report }: { user: User; assessment: Assessment; report: CareerReport }) {
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null } | null>(null);
  const [institutionReady, setInstitutionReady] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/account/institution").then((response) => response.ok ? response.json() : null).then((data) => {
      if (active) setInstitution(data?.institution ? { name: data.institution.name, logoUrl: data.institution.logoUrl || null } : null);
    }).catch(() => { if (active) setInstitution(null); }).finally(() => { if (active) setInstitutionReady(true); });
    return () => { active = false; };
  }, []);

  return <AppShell name={user.name} role={user.role}>
    <main className="mx-auto max-w-5xl px-3 py-5 sm:px-5 sm:py-8">
      <CareerRoadmapExplorer user={user} assessment={assessment} report={report} institution={institution} institutionReady={institutionReady} graduateProfile={report.graduateProfile} />
    </main>
  </AppShell>;
}
