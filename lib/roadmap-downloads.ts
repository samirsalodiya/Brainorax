"use client";

export type SavedRoadmapPdf = {
  userId: string;
  categoryId: string;
  categoryName: string;
  filename: string;
  createdAt: string;
};

type SaveRoadmapPdfInput = Omit<SavedRoadmapPdf, "createdAt"> & { blob: Blob };

async function readError(response: Response, fallback: string): Promise<Error> {
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === "string" && body.error.trim()) return new Error(body.error);
  } catch { /* Keep the fallback for non-JSON responses. */ }
  return new Error(fallback);
}

export async function saveRoadmapPdf(item: SaveRoadmapPdfInput): Promise<void> {
  const form = new FormData();
  form.set("categoryId", item.categoryId);
  form.set("categoryName", item.categoryName);
  form.set("filename", item.filename);
  form.set("file", new File([item.blob], item.filename, { type: "application/pdf" }));
  const response = await fetch("/api/account/roadmap-pdfs", { method: "POST", body: form, cache: "no-store" });
  if (!response.ok) throw await readError(response, "Could not save this PDF to your account.");
  window.dispatchEvent(new CustomEvent("brainorax:roadmap-saved", { detail: { userId: item.userId } }));
}

export async function deleteSavedRoadmapPdf(userId: string, categoryId: string): Promise<void> {
  const response = await fetch(`/api/account/roadmap-pdfs?categoryId=${encodeURIComponent(categoryId)}`, { method: "DELETE", cache: "no-store" });
  if (!response.ok) throw await readError(response, "Could not delete the saved roadmap PDF.");
  window.dispatchEvent(new CustomEvent("brainorax:roadmap-saved", { detail: { userId } }));
}

export async function listSavedRoadmapPdfs(): Promise<SavedRoadmapPdf[]> {
  const response = await fetch("/api/account/roadmap-pdfs", { cache: "no-store" });
  if (!response.ok) throw await readError(response, "Could not load saved roadmap PDFs.");
  const body = await response.json() as { roadmaps?: SavedRoadmapPdf[] };
  return Array.isArray(body.roadmaps) ? body.roadmaps : [];
}

export async function downloadRoadmapPdf(item: SavedRoadmapPdf): Promise<void> {
  const response = await fetch(`/api/account/roadmap-pdfs?categoryId=${encodeURIComponent(item.categoryId)}`, { cache: "no-store" });
  if (!response.ok) throw await readError(response, "Could not download this saved PDF. Please try again.");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = item.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
