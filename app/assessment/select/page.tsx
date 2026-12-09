"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type AssessmentView = "tests" | "results" | "guides";

export default function AssessmentSelectPage() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedView = params.get("view");
    const view: AssessmentView = requestedView === "results" || requestedView === "guides" ? requestedView : "tests";
    const assessmentId = params.get("assessmentId");

    const destination = view === "results"
      ? `/report${assessmentId ? `?assessmentId=${encodeURIComponent(assessmentId)}` : ""}`
      : view === "guides"
        ? `/guide${assessmentId ? `?assessmentId=${encodeURIComponent(assessmentId)}` : ""}`
        : "/assessment?track=student";

    router.replace(destination);
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center aptora-grid px-5 text-center">
      <p role="status" aria-live="polite" className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        Opening your student page…
      </p>
    </main>
  );
}
