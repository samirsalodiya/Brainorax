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

const graduateCareerCategories = [
  { name: "Job & Corporate Careers", scope: "Private jobs, MNCs, management, HR, finance, operations", src: "/roadmaps/after_graduation_job_corporate_careers_15_pathways_12_month_plan_same_style.html" },
  { name: "Government Jobs & Competitive Exams", scope: "UPSC, State PSC, SSC, Banking, Railways, Defence", src: "/roadmaps/after_graduation_government_jobs_competitive_exams_15_pathways_12_month_plan_same_style.html" },
  { name: "IT, Technology & AI", scope: "Software, Data Science, AI/ML, Cybersecurity, Cloud", src: "/roadmaps/after_graduation_it_technology_ai_15_pathways_12_month_plan_same_style.html" },
  { name: "Business, Entrepreneurship & Freelancing", scope: "Startup, business, consulting, freelancing", src: "/roadmaps/after_graduation_business_entrepreneurship_freelancing_15_pathways_12_month_plan_same_style.html" },
  { name: "Higher Education & Professional Qualifications", scope: "MBA, master's degrees, PhD, CA, CFA, professional certifications", src: "/roadmaps/after_graduation_higher_education_professional_qualifications_15_pathways_12_month_plan_same_style.html" },
  { name: "Healthcare & Life Sciences", scope: "Healthcare careers, research, pharma, biotechnology", src: "/roadmaps/after_graduation_healthcare_life_sciences_15_pathways_12_month_plan_same_style.html" },
  { name: "Creative, Media & Design", scope: "Design, animation, media, content, filmmaking", src: "/roadmaps/after_graduation_creative_media_design_15_pathways_12_month_plan_same_style.html" },
  { name: "International Careers & Study Abroad", scope: "Overseas jobs, foreign education, global career pathways", src: "/roadmaps/after_graduation_international_careers_study_abroad_15_pathways_12_month_plan_same_style.html" },
];

export function CareerRoadmapPage({ user, assessment, report }: { user: User; assessment: Assessment; report: CareerReport }) {
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null } | null>(null);
  const [institutionReady, setInstitutionReady] = useState(false);
  const [selectedJuniorDirection, setSelectedJuniorDirection] = useState<string | null>(assessment.track === "junior" ? "Science" : null);
  const [selectedSeniorDirection, setSelectedSeniorDirection] = useState<string | null>(assessment.track === "senior" ? "Science" : null);
  const [selectedGraduateCategory, setSelectedGraduateCategory] = useState<string | null>(assessment.track === "graduate" ? graduateCareerCategories[0].name : null);
  const selectedGraduateRoadmap = graduateCareerCategories.find(({ name }) => name === selectedGraduateCategory);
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
      </> : assessment.track === "graduate" ? <>
        <section className="shrink-0 rounded-2xl border border-white/80 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/90 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black text-slate-900 dark:text-white sm:text-base">Choose a career direction</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{selectedGraduateRoadmap?.scope || "Explore a complete 15-pathway guide with a 12-month plan."}</p>
            </div>
            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">8 categories</span>
          </div>
          <div className="flex snap-x gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4" aria-label="After Graduation career categories">
          {graduateCareerCategories.map(({ name, scope }) => <button
            key={name}
            type="button"
            aria-pressed={selectedGraduateCategory === name}
            onClick={() => setSelectedGraduateCategory(name)}
            className={`min-h-14 w-48 shrink-0 snap-start rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:min-h-24 sm:w-full sm:rounded-2xl sm:p-4 ${selectedGraduateCategory === name ? "border-indigo-500 bg-indigo-600 text-white shadow-md" : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"}`}
          ><span className="flex items-start justify-between gap-2 text-xs font-extrabold sm:text-sm"><span>{name}</span><span aria-hidden="true" className={`shrink-0 text-sm ${selectedGraduateCategory === name ? "text-white" : "text-indigo-500"}`}>→</span></span><span className={`mt-2 hidden text-xs leading-relaxed sm:block ${selectedGraduateCategory === name ? "text-indigo-100" : "text-slate-500 dark:text-slate-400"}`}>{scope}</span></button>)}
          </div>
        </section>
        {selectedGraduateRoadmap ? <iframe
          key={selectedGraduateRoadmap.name}
          title={`${selectedGraduateRoadmap.name} career guide`}
          src={selectedGraduateRoadmap.src}
          loading="lazy"
          className="min-h-0 w-full flex-1 rounded-2xl border border-slate-200 bg-white dark:border-slate-700"
        /> : null}
      </> : <CareerRoadmapExplorer user={user} assessment={assessment} report={report} institution={institution} institutionReady={institutionReady} graduateProfile={report.graduateProfile} />}
    </div>
  </AppShell>;
}
