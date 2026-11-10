"use client";

export type SavedRoadmapPdf = {
  userId: string;
  categoryId: string;
  categoryName: string;
  filename: string;
  createdAt: string;
  blob: Blob;
};

const DATABASE_NAME = "brainorax-roadmap-downloads";
const STORE_NAME = "pdfs";
const MAX_SAVED_PER_USER = 12;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("Local PDF storage is unavailable."));
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local PDF storage."));
  });
}

export async function saveRoadmapPdf(item: Omit<SavedRoadmapPdf, "createdAt">): Promise<void> {
  const database = await openDatabase();
  const record = { ...item, key: `${item.userId}:${item.categoryId}`, createdAt: new Date().toISOString() };
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(record);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("Could not save the roadmap PDF."));
    transaction.onabort = () => reject(transaction.error || new Error("Could not save the roadmap PDF."));
  });
  const records = await listSavedRoadmapPdfs(item.userId);
  const expired = records.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(MAX_SAVED_PER_USER);
  if (expired.length) {
    const cleanup = database.transaction(STORE_NAME, "readwrite");
    for (const old of expired) cleanup.objectStore(STORE_NAME).delete(`${old.userId}:${old.categoryId}`);
  }
  database.close();
  window.dispatchEvent(new CustomEvent("brainorax:roadmap-saved", { detail: { userId: item.userId } }));
}

export async function listSavedRoadmapPdfs(userId: string): Promise<SavedRoadmapPdf[]> {
  const database = await openDatabase();
  const records = await new Promise<SavedRoadmapPdf[]>((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result as Array<SavedRoadmapPdf & { key: string }>).filter((item) => item.userId === userId));
    request.onerror = () => reject(request.error || new Error("Could not read saved roadmap PDFs."));
  });
  database.close();
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function downloadRoadmapPdf(item: SavedRoadmapPdf): void {
  const url = URL.createObjectURL(item.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = item.filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
