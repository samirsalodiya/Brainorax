import { NextResponse } from "next/server";

const VIDEO_IDS = [
  "d6b26059e8f84787888980f551fc09ec",
  "7bcfe452aa384dc49feac21637a19339",
  "bbae4e0d926c4b52b8695056f30a4e37",
  "ac62061f79624ad2ab325ed799b0c89b",
];

export const dynamic = "force-dynamic";

export async function GET() {
  const thumbnails = await Promise.all(VIDEO_IDS.map(async (id) => {
    try {
      const shareUrl = `https://www.loom.com/share/${id}`;
      const endpoint = `https://www.loom.com/v1/oembed?url=${encodeURIComponent(shareUrl)}`;
      const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!response.ok) return { id, url: null };
      const metadata = await response.json() as { thumbnail_url?: string };
      const thumbnailUrl = metadata.thumbnail_url || "";
      return { id, url: thumbnailUrl.startsWith("https://cdn.loom.com/") ? thumbnailUrl : null };
    } catch {
      return { id, url: null };
    }
  }));

  return NextResponse.json({ thumbnails }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
