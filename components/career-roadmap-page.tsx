"use client";

import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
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
  Diploma: { title: "Class 11–12 Vocational and Professional career guide", src: "/roadmaps/class_11_12_vocational_professional_career_guide_15_pathways_12_month_plan_same_style.html" },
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

type GuideCategory = { name: string; title?: string; src: string; scope?: string };

export function CareerRoadmapPage({ user, assessment }: { user: User; assessment: Assessment; report: CareerReport }) {
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null; schoolStudent: boolean; showSchoolLogo: boolean } | null>(null);
  const [institutionReady, setInstitutionReady] = useState(false);
  const roadmapFrame = useRef<HTMLIFrameElement>(null);
  const guideCategories: GuideCategory[] = assessment.track === "junior"
    ? Object.entries(juniorRoadmaps).map(([name, roadmap]) => ({ name, ...roadmap }))
    : assessment.track === "senior"
      ? Object.entries(seniorRoadmaps).map(([name, roadmap]) => ({ name, ...roadmap }))
      : assessment.track === "graduate" ? graduateCareerCategories : [];
  const completedAt = assessment.completedAt || assessment.createdAt;
  const completionDate = completedAt ? new Date(completedAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
  const guidePdfTitle = `${user.name.trim()} - Career Guide - ${completionDate}`;
  // Let learners choose a stream first. Automatically opening Science hid the
  // other school guidebooks and made the page look like it only had one guide.
  const [selectedCategory, setSelectedCategory] = useState<string | null>(guideCategories[0]?.name || null);
  const activeCategory = guideCategories.find(({ name }) => name === selectedCategory) || guideCategories[0];
  useEffect(() => {
    const previousTitle = window.document.title;
    window.document.title = guidePdfTitle;
    return () => { window.document.title = previousTitle; };
  }, [guidePdfTitle]);
  useEffect(() => {
    const requestedCategory = window.sessionStorage.getItem("brainorax-guide-category");
    const validCategoryNames = assessment.track === "junior"
      ? Object.keys(juniorRoadmaps)
      : assessment.track === "senior"
        ? Object.keys(seniorRoadmaps)
        : graduateCareerCategories.map(({ name }) => name);
    if (requestedCategory && validCategoryNames.includes(requestedCategory)) {
      setSelectedCategory(requestedCategory);
      window.sessionStorage.removeItem("brainorax-guide-category");
    }
  }, [assessment.track]);
  useEffect(() => {
    let active = true;
    fetch("/api/account/institution").then((response) => response.ok ? response.json() : null).then((data) => {
      if (active) setInstitution(data?.institution ? { name: data.institution.name, logoUrl: data.institution.logoUrl || null, schoolStudent: data.institution.schoolStudent === true, showSchoolLogo: data.institution.showSchoolLogo === true } : null);
    }).catch(() => { if (active) setInstitution(null); }).finally(() => { if (active) setInstitutionReady(true); });
    return () => { active = false; };
  }, []);

  const linkedSchoolName = institution?.name && institution.name.toLowerCase() !== "brainorax"
    ? institution.name.trim()
    : user.schoolName?.trim();
  const guideIdentity = user.role === "student" && Boolean(user.schoolId || user.schoolName?.trim())
    ? {
      type: "brainorax:guide-identity",
      showBranding: true,
      schoolName: linkedSchoolName || user.schoolName?.trim() || "SCHOOL",
      logoUrl: institution?.showSchoolLogo ? institution.logoUrl : null,
      studentName: user.name,
      classLabel: assessment.track === "junior" ? "Class 9–10" : assessment.track === "senior" ? "Class 11–12" : "After Graduate",
    }
    : { type: "brainorax:guide-identity", showBranding: false };

  const handleRoadmapLoad = (frame: HTMLIFrameElement) => {
    frame.contentWindow?.postMessage(guideIdentity, window.location.origin);

    // Roadmaps are standalone HTML documents. Keep their content scrollable
    // inside the mobile viewport and avoid a second fixed download bar above
    // the app's persistent mobile navigation.
    try {
      const document = frame.contentDocument;
      if (!document) return;
      // Chromium's Print / Save as PDF dialog uses the frame document title
      // as the suggested filename. Keep the learner's complete name here so
      // it is carried into the downloaded guide PDF.
      document.title = guidePdfTitle;
      if (!document.getElementById("brainorax-mobile-roadmap-layout")) {
        const style = document.createElement("style");
        style.id = "brainorax-mobile-roadmap-layout";
        style.textContent = `
          .student-sheet-head { display: none !important; }
          .actions #preview { display: none !important; }
          .guide-identity-school .guide-identity-name { font-size: 40px !important; }
          .career-list-scroll-toggle { display: none; }
          @media (max-width: 767px) {
            .guide-identity-school .guide-identity-name { font-size: 30px !important; }
            html, body { min-height: 100%; height: auto !important; overflow-x: hidden !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch; }
            .pdf-download-bottom { display: none !important; }
            body { padding-bottom: 16px !important; }
            .brainorax-route-list-shell { position: relative; }
            .route-list { position: relative; max-height: min(285px, 48vh) !important; overflow-x: hidden !important; overflow-y: auto !important; padding-bottom: 38px !important; }
            .route { position: relative; color: #202a3d !important; transition: transform .18s ease, box-shadow .18s ease, filter .18s ease; }
            .route:nth-child(8n + 1) { background: #fff0f1 !important; border-color: #f1b8c0 !important; }
            .route:nth-child(8n + 2) { background: #fff4e8 !important; border-color: #edc58f !important; }
            .route:nth-child(8n + 3) { background: #fff9df !important; border-color: #e5d17e !important; }
            .route:nth-child(8n + 4) { background: #ebf8ef !important; border-color: #aad8b2 !important; }
            .route:nth-child(8n + 5) { background: #eaf8fb !important; border-color: #9ed5df !important; }
            .route:nth-child(8n + 6) { background: #edf3ff !important; border-color: #aabfee !important; }
            .route:nth-child(8n + 7) { background: #f3efff !important; border-color: #c4b4ee !important; }
            .route:nth-child(8n) { background: #fff0f7 !important; border-color: #eab4d1 !important; }
            .route.active { z-index: 2; transform: scale(1.04); box-shadow: 0 7px 16px #35456a2e, 0 0 0 2px #ffffffd9; filter: saturate(1.12); }
            .career-list-scroll-toggle { position: absolute; right: 10px; bottom: 8px; z-index: 4; display: grid; place-items: center; width: 30px; height: 30px; border: 1px solid #aebcf4; border-radius: 50%; background: #ffffffed; color: #4858c9; font-size: 19px; font-weight: 800; box-shadow: 0 3px 10px #35456a24; animation: brainorax-route-scroll-down .9s ease-in-out infinite; }
            .career-list-scroll-toggle[data-direction="up"] { animation-name: brainorax-route-scroll-up; }
            .career-list-scroll-toggle[hidden] { display: none !important; }
            .career-title-band { scroll-margin-top: 68px; }
          }
          @keyframes brainorax-route-scroll-down { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(5px); } }
          @keyframes brainorax-route-scroll-up { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
          @media (prefers-reduced-motion: reduce) { .career-list-scroll-toggle { animation: none; } }
        `;
        document.head.appendChild(style);

        const routeList = document.querySelector<HTMLElement>(".route-list");
        if (routeList) {
          const listShell = document.createElement("div");
          listShell.className = "brainorax-route-list-shell";
          routeList.parentNode?.insertBefore(listShell, routeList);
          listShell.appendChild(routeList);

          const scrollToggle = document.createElement("button");
          scrollToggle.type = "button";
          scrollToggle.className = "career-list-scroll-toggle";
          scrollToggle.setAttribute("aria-label", "Scroll down for more career options");
          listShell.appendChild(scrollToggle);

          const updateScrollToggle = () => {
            const canScroll = routeList.scrollHeight > routeList.clientHeight + 2;
            const atEnd = routeList.scrollTop + routeList.clientHeight >= routeList.scrollHeight - 8;
            scrollToggle.hidden = !canScroll;
            scrollToggle.dataset.direction = atEnd ? "up" : "down";
            scrollToggle.textContent = atEnd ? "↑" : "↓";
            scrollToggle.setAttribute("aria-label", atEnd ? "Scroll to the first career option" : "Scroll down for more career options");
          };
          routeList.addEventListener("scroll", updateScrollToggle, { passive: true });
          scrollToggle.addEventListener("click", () => {
            const atEnd = routeList.scrollTop + routeList.clientHeight >= routeList.scrollHeight - 8;
            routeList.scrollTo({ top: atEnd ? 0 : routeList.scrollHeight, behavior: "smooth" });
          });
          window.setTimeout(updateScrollToggle, 0);
        }

        document.addEventListener("click", (event) => {
          const target = event.target;
          if (!target || typeof (target as Element).closest !== "function" || !window.matchMedia("(max-width: 767px)").matches) return;
          if (!(target as Element).closest(".route")) return;
          window.setTimeout(() => {
            document.querySelector<HTMLElement>("#content .career-title-band, .career-title-band")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 80);
        }, true);
      }

      // Chrome adds the page URL/date in the print margins when there is room.
      // Zero page margins suppress that browser-generated footer; the guide
      // panel receives its own padding so the actual content keeps clear edges.
      if (!document.getElementById("brainorax-clean-guide-print-margins")) {
        const printStyle = document.createElement("style");
        printStyle.id = "brainorax-clean-guide-print-margins";
        printStyle.textContent = `
          @media print {
            @page { size: A4 portrait; margin: 0; }
            html, body { margin: 0 !important; }
            body.printing-career > .wrap { max-width: none !important; width: 100% !important; margin: 0 !important; padding: 10mm !important; }
            body.printing-career #page-pathways { position: static !important; inset: auto !important; width: 100% !important; }
            body.printing-fraud > .wrap { max-width: none !important; width: 100% !important; margin: 0 !important; padding: 10mm !important; }
          }
        `;
        document.head.appendChild(printStyle);
      }

      // Legacy roadmaps send their PDF buttons to the browser print dialog.
      // Capture the selected guide content and download it directly instead.
      document.addEventListener("click", (event) => {
        const target = event.target;
        if (!target || typeof (target as Element).closest !== "function") return;
        const button = (target as Element).closest(".pdf-download-button");
        if (!button) return;
        event.preventDefault();
        event.stopImmediatePropagation();

        const roadmapWindow = frame.contentWindow;

        const printAfterAssetsLoad = async () => {
          try { await document.fonts?.ready; } catch { /* Keep PDF available if a font fails. */ }
          const images = Array.from(document.images).filter((image) => !image.complete);
          if (images.length) await Promise.race([
            Promise.all(images.map((image) => new Promise<void>((resolve) => {
              image.addEventListener("load", () => resolve(), { once: true });
              image.addEventListener("error", () => resolve(), { once: true });
            }))),
            new Promise<void>((resolve) => window.setTimeout(resolve, 4000)),
          ]);

          window.document.title = guidePdfTitle;
          roadmapWindow?.postMessage(guideIdentity, window.location.origin);
          await new Promise<void>((resolve) => window.setTimeout(resolve, 80));

          const activePage = document.querySelector<HTMLElement>(".guide-page.active");
          const captureTarget = document.querySelector<HTMLElement>("#content")
            || activePage?.querySelector<HTMLElement>(".content")
            || activePage
            || document.querySelector<HTMLElement>(".wrap");
          if (!captureTarget) throw new Error("Career guide content is unavailable");

          const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
            import("html2canvas-pro"),
            import("jspdf"),
          ]);
          const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
          const canvas = await html2canvas(captureTarget, {
            scale: isMobile ? 1.3 : 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            windowWidth: Math.max(900, captureTarget.scrollWidth),
          });
          const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
          const pageW = pdf.internal.pageSize.getWidth();
          const pageH = pdf.internal.pageSize.getHeight();
          const margin = 8;
          const imageW = pageW - margin * 2;
          const imageH = (canvas.height * imageW) / canvas.width;
          const pageContentH = pageH - margin * 2;
          const image = canvas.toDataURL("image/jpeg", 0.9);
          for (let offset = 0, page = 0; offset < imageH - 0.5; offset += pageContentH, page++) {
            if (page > 0) pdf.addPage();
            pdf.addImage(image, "JPEG", margin, margin - offset, imageW, imageH);
          }
          canvas.width = canvas.height = 0;

          const safeName = (user.name || "Student").trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || "Student";
          const dateStamp = new Date().toISOString().slice(0, 10);
          const categoryName = (activeCategory?.name || "Career").replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "");
          const blobUrl = URL.createObjectURL(pdf.output("blob"));
          const link = window.document.createElement("a");
          link.href = blobUrl;
          link.download = `BrainOrax_${categoryName}_Guide_${safeName}_${dateStamp}.pdf`;
          link.rel = "noopener";
          window.document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
        };
        void printAfterAssetsLoad().catch((error: unknown) => {
          console.error("Career guide PDF download failed:", error);
          window.alert("The PDF could not be generated. Please try again.");
        });
      }, true);
    } catch {
      // A cross-origin roadmap can still render normally; only same-origin
      // documents receive the mobile layout adjustments above.
    }
  };

  useEffect(() => {
    const sendIdentity = () => roadmapFrame.current?.contentWindow?.postMessage(guideIdentity, window.location.origin);
    let retryCount = 0;
    const retryTimer = window.setInterval(() => {
      if (retryCount >= 8) {
        window.clearInterval(retryTimer);
        return;
      }
      retryCount += 1;
      sendIdentity();
    }, 350);
    const handleGuideReady = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === roadmapFrame.current?.contentWindow && event.data?.type === "brainorax:guide-ready") sendIdentity();
      if (event.origin === window.location.origin && event.source === roadmapFrame.current?.contentWindow && event.data?.type === "brainorax:guide-identity-applied") window.clearInterval(retryTimer);
    };
    window.addEventListener("message", handleGuideReady);
    sendIdentity();
    return () => { window.clearInterval(retryTimer); window.removeEventListener("message", handleGuideReady); };
  }, [activeCategory?.src, guideIdentity.showBranding, institutionReady, institution?.name, institution?.logoUrl, institution?.schoolStudent, institution?.showSchoolLogo, user.name, user.schoolName, assessment.track]);

  useEffect(() => {
    const handleMobileCategorySelection = (event: Event) => {
      const categoryName = (event as CustomEvent<{ name?: unknown }>).detail?.name;
      if (typeof categoryName === "string") setSelectedCategory(categoryName);
    };
    window.addEventListener("brainorax:select-guide-category", handleMobileCategorySelection);
    return () => window.removeEventListener("brainorax:select-guide-category", handleMobileCategorySelection);
  }, []);

  const renderGuideNavigation = guideCategories.length ? (variant: "sidebar" | "mobile") => guideCategories.map(({ name, scope }) => <button
    key={name}
    type="button"
    title={scope}
    aria-pressed={activeCategory?.name === name}
    onClick={() => setSelectedCategory(name)}
    className={variant === "sidebar"
      ? `w-full rounded-lg px-2 py-2 text-left text-[11px] font-semibold leading-tight transition-colors ${activeCategory?.name === name ? "bg-indigo-100 text-indigo-800 dark:bg-cyan-950/60 dark:text-cyan-200" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`
      : `flex min-h-[48px] min-w-0 w-full items-center justify-center rounded-xl border px-2 py-2 text-center text-[11px] font-bold leading-tight whitespace-normal break-words transition-colors ${activeCategory?.name === name ? "border-indigo-500 bg-indigo-600 text-white shadow-sm" : "border-indigo-100 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>
    {name}
  </button>) : undefined;

  return <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)} fullHeight guideNavigation={renderGuideNavigation}>
    <div className="flex min-h-0 w-full flex-1 flex-col">
      {activeCategory ? <iframe
        ref={roadmapFrame}
        key={activeCategory.name}
        title={activeCategory.title || `${activeCategory.name} career guide`}
        src={activeCategory.src}
        onLoad={(event) => handleRoadmapLoad(event.currentTarget)}
        className="career-roadmap-frame block min-h-0 w-full rounded-2xl border border-slate-200 bg-white dark:border-slate-700"
      /> : <section className="m-3 rounded-2xl border border-indigo-100 bg-white/90 p-5 text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 sm:m-4">
        <h1 className="text-lg font-extrabold">Choose a career guide</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Open Career Guidebook in the learning menu and select Science, Commerce, Arts, or Diploma to view its subjects and pathways.</p>
      </section>}
    </div>
  </AppShell>;
}
