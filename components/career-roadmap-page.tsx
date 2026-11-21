"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CareerRoadmapExplorer } from "@/components/career-roadmap-explorer";
import type { Assessment, CareerReport, User } from "@/lib/types";

const juniorRoadmaps: Record<string, { title: string; src: string }> = {
  Science: { title: "Science career guide", src: "/roadmaps/brainorax_science_animated_career_roadmap_2026.html" },
  Commerce: { title: "Commerce career guide", src: "/roadmaps/class_9_10_commerce_career_guide_15_pathways_12_month_plan.html" },
  Arts: { title: "Arts career guide", src: "/roadmaps/class_9_10_arts_career_guide_15_pathways_12_month_plan.html" },
  Diploma: { title: "Diploma career guide", src: "/roadmaps/class_9_10_diploma_career_guide_15_pathways_12_month_plan.html" },
};

const seniorRoadmaps: Record<string, { title: string; src: string }> = {
  Science: { title: "Class 11–12 Science career guide", src: "/roadmaps/class_11_12_science_career_guide_15_pathways_12_month_plan.html" },
  Commerce: { title: "Class 11–12 Commerce career guide", src: "/roadmaps/class_11_12_commerce_career_guide_15_pathways_12_month_plan_same_style.html" },
  Arts: { title: "Class 11–12 Arts and humanities career guide", src: "/roadmaps/class_11_12_arts_humanities_career_guide_15_pathways_12_month_plan_revised.html" },
  "Vocational & Professional": { title: "Class 11–12 Vocational and Professional career guide", src: "/roadmaps/class_11_12_vocational_professional_career_guide_15_pathways_12_month_plan_same_style.html" },
};

export function CareerRoadmapPage({ user, assessment, report }: { user: User; assessment: Assessment; report: CareerReport }) {
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null } | null>(null);
  const [institutionReady, setInstitutionReady] = useState(false);
  const [selectedJuniorDirection, setSelectedJuniorDirection] = useState<string | null>(assessment.track === "junior" ? "Science" : null);
  const [selectedSeniorDirection, setSelectedSeniorDirection] = useState<string | null>(assessment.track === "senior" ? "Science" : null);
  useEffect(() => {
    let active = true;
    fetch("/api/account/institution").then((response) => response.ok ? response.json() : null).then((data) => {
      if (active) setInstitution(data?.institution ? { name: data.institution.name, logoUrl: data.institution.logoUrl || null } : null);
    }).catch(() => { if (active) setInstitution(null); }).finally(() => { if (active) setInstitutionReady(true); });
    return () => { active = false; };
  }, []);

  return <AppShell name={user.name} role={user.role} fullHeight>
    <div className="flex h-full min-h-0 w-full flex-col gap-2">
      {assessment.track === "junior" ? <>
        <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Class 9–10 study directions">
          {["Science", "Commerce", "Arts", "Diploma"].map((direction) => <button
            key={direction}
            type="button"
            aria-pressed={selectedJuniorDirection === direction}
            onClick={() => setSelectedJuniorDirection(direction)}
            className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-extrabold transition-colors ${selectedJuniorDirection === direction ? "border-indigo-500 bg-indigo-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"}`}
          >{direction}</button>)}
        </div>
        {selectedJuniorDirection ? <iframe
          key={selectedJuniorDirection}
          title={juniorRoadmaps[selectedJuniorDirection].title}
          src={juniorRoadmaps[selectedJuniorDirection].src}
          loading="lazy"
          className="min-h-0 w-full flex-1 rounded-2xl border border-slate-200 bg-white dark:border-slate-700"
        /> : null}
      </> : assessment.track === "senior" ? <>
        <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Class 11–12 study directions">
          {["Science", "Commerce", "Arts", "Vocational & Professional"].map((direction) => <button
            key={direction}
            type="button"
            aria-pressed={selectedSeniorDirection === direction}
            onClick={() => setSelectedSeniorDirection(direction)}
            className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-extrabold transition-colors ${selectedSeniorDirection === direction ? "border-indigo-500 bg-indigo-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"}`}
          >{direction}</button>)}
        </div>
        {selectedSeniorDirection ? <iframe
          key={selectedSeniorDirection}
          title={seniorRoadmaps[selectedSeniorDirection].title}
          src={seniorRoadmaps[selectedSeniorDirection].src}
          loading="lazy"
          className="min-h-0 w-full flex-1 rounded-2xl border border-slate-200 bg-white dark:border-slate-700"
        /> : null}
      </> : <CareerRoadmapExplorer user={user} assessment={assessment} report={report} institution={institution} institutionReady={institutionReady} graduateProfile={report.graduateProfile} />}
    </div>
  </AppShell>;
}
