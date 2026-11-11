"use client";

export type SavedRoadmapPdf = {
  userId: string;
  assessmentId: string;
  categoryId: string;
  categoryName: string;
  createdAt: string;
  expiresAt: string;
};

async function responseError(response: Response, fallback: string): Promise<Error> {
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === "string" && body.error.trim()) return new Error(body.error);
  } catch { /* Use the fallback for non-JSON responses. */ }
  return new Error(fallback);
}

export async function saveRoadmapPdf(item: Omit<SavedRoadmapPdf, "createdAt" | "expiresAt">): Promise<void> {
  const response = await fetch("/api/account/roadmap-pdfs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assessmentId: item.assessmentId, categoryId: item.categoryId, categoryName: item.categoryName }),
    cache: "no-store",
  });
  if (!response.ok) throw await responseError(response, "Could not save this roadmap link to your account.");
  window.dispatchEvent(new CustomEvent("brainorax:roadmap-saved", { detail: { userId: item.userId } }));
}

export async function deleteSavedRoadmapPdf(userId: string, assessmentId: string, categoryId: string): Promise<void> {
  const params = new URLSearchParams({ assessmentId, categoryId });
  const response = await fetch(`/api/account/roadmap-pdfs?${params}`, { method: "DELETE", cache: "no-store" });
  if (!response.ok) throw await responseError(response, "Could not delete the saved roadmap link.");
  window.dispatchEvent(new CustomEvent("brainorax:roadmap-saved", { detail: { userId } }));
}

export async function listSavedRoadmapPdfs(): Promise<SavedRoadmapPdf[]> {
  const response = await fetch("/api/account/roadmap-pdfs", { cache: "no-store" });
  if (!response.ok) throw await responseError(response, "Could not load saved roadmaps.");
  const body = await response.json() as { roadmaps?: SavedRoadmapPdf[] };
  return Array.isArray(body.roadmaps) ? body.roadmaps : [];
}
