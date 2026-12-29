"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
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
  const [language, setLanguage] = useState(searchParams.get("lang") === "hi" ? "hi" : "en");
  const [schoolName, setSchoolName] = useState("Zodark University");
  const [studentName, setStudentName] = useState("Student");
  const [classGrade, setClassGrade] = useState("");
  const [demoAccount, setDemoAccount] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api<{ institution?: { schoolName?: string; name?: string; demoOnly?: boolean; logoUrl?: string | null } | null }>("/api/account/institution", { cache: "no-store" }),
      api<{ user?: { name?: string; classGrade?: string } | null }>("/api/me?view=identity", { cache: "no-store" }),
    ])
      .then(([{ institution }, { user }]) => {
        const name = institution?.schoolName || institution?.name;
        if (active && name && name !== "Brainorax") setSchoolName(name);
        if (active) setDemoAccount(Boolean(institution?.demoOnly));
        if (active && user?.name) setStudentName(user.name);
        if (active && user?.classGrade) setClassGrade(user.classGrade);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleDownload = async (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === "ai-career-guidebook-language") {
        const nextLanguage = event.data.language === "hi" ? "hi" : "en";
        setLanguage(nextLanguage);
        window.localStorage.setItem("brainorax-ai-career-guide-language", nextLanguage);
        return;
      }
      if (event.data?.type !== "ai-career-guidebook-download") return;
      if (pdfLoading) return;
      const documentInFrame = iframeRef.current?.contentDocument;
      const guide = documentInFrame?.querySelector<HTMLElement>(".main");
      if (!documentInFrame || !guide) return;
      setPdfLoading(true);
      try {
        await documentInFrame.fonts?.ready;
        const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
          import("html2canvas-pro"),
          import("jspdf"),
        ]);
        const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const scale = mobile ? 1.25 : 1.7;
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 9;
        const language = event.data.language === "hi" ? "hi" : "en";
        const title = String(documentInFrame.querySelector("#detailTitle")?.textContent || "Career_Pathway");
        const safePart = (value: string, fallback: string) => value.normalize("NFKC").trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || fallback;
        const filename = `${safePart(schoolName, "School")}_${safePart(studentName, "Student")}_${safePart(title, "Career_Pathway")}_AI_Career_Guide_${language}.pdf`;

        const clonedStyle = (clonedDocument: Document) => {
          clonedDocument.querySelectorAll(".language-control, .top-download").forEach((control) => control.remove());
          if (!demoAccount) return;
          const header = clonedDocument.querySelector<HTMLElement>(".university");
          if (!header || header.querySelector(".pdf-brainorax-logo")) return;
          const logo = clonedDocument.createElement("img");
          logo.className = "pdf-brainorax-logo";
          logo.src = "/brainorax-network-icon.webp";
          logo.alt = "Brainorax";
          logo.style.cssText = "width:36px;height:36px;object-fit:contain;flex:0 0 36px;margin-right:10px";
          header.insertBefore(logo, header.firstChild);
        };
        const blocks: HTMLElement[] = [];
        const university = guide.querySelector<HTMLElement>(":scope > .university");
        if (university) blocks.push(university);
        const detail = guide.querySelector<HTMLElement>(":scope > #career-detail");
        if (detail) {
          Array.from(detail.children).forEach((child) => {
            if (child.nodeType === 1) blocks.push(child as HTMLElement);
          });
        }
        if (!blocks.length) throw new Error("No guide sections were found to export.");

        const availableWidth = pageWidth - margin * 2;
        const availableHeight = pageHeight - margin * 2;
        let cursorY = margin;
        for (let index = 0; index < blocks.length; index++) {
          const block = blocks[index];
          const canvas = await html2canvas(block, {
            scale,
            useCORS: true,
            backgroundColor: "#f2f5fb",
            logging: false,
            windowWidth: Math.max(900, guide.scrollWidth),
            onclone: clonedStyle,
          });
          const fit = Math.min(availableWidth / canvas.width, availableHeight / canvas.height);
          const imageWidth = canvas.width * fit;
          const imageHeight = canvas.height * fit;
          if (cursorY > margin && cursorY + imageHeight > pageHeight - margin) {
            pdf.addPage();
            cursorY = margin;
          }
          pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", (pageWidth - imageWidth) / 2, cursorY, imageWidth, imageHeight);
          cursorY += imageHeight + 3;
          canvas.width = 0;
          canvas.height = 0;
        }
        pdf.save(filename);
      } catch (error) {
        console.error("Could not generate AI Career Guidebook PDF", error);
      } finally {
        setPdfLoading(false);
      }
    };
    window.addEventListener("message", handleDownload);
    return () => window.removeEventListener("message", handleDownload);
  }, [pdfLoading, schoolName, studentName, demoAccount]);

  const navigation = () => (
    <div className="grid grid-cols-2 gap-1.5 py-1">
      {categories.map((item) => (
        <Link
          key={item.id}
          href={`/ai-career-guidebook?category=${item.id}&lang=${language}`}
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
    <AppShell name={studentName} role="student" schoolMember aiGuideNavigation={navigation}>
      <section aria-label="AI Career Guidebook" className="-mx-3 -my-3 min-h-[calc(100dvh-4rem)] overflow-hidden sm:-mx-4 sm:-my-6 md:-my-8">
        <iframe
          ref={iframeRef}
          key={category}
          title="AI Career Guidebook: Science, Commerce, Arts and Diploma"
          src={`/ai-career-guidebook-content-60-v6.html?embed=1&ui=selection-emphasis-v1&school=${encodeURIComponent(schoolName)}&student=${encodeURIComponent(studentName)}&class=${encodeURIComponent(classGrade)}&category=${category}&lang=${searchParams.get("lang") === "hi" ? "hi" : "en"}`}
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
