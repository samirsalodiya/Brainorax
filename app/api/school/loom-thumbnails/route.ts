import { NextResponse } from "next/server";

const VIDEO_IDS = [
  "4e77f4449a7d49d082cbade73805a1a5",
  "6ae633a33826487f8fb299ddabc31541",
  "e259d12882e44647a8f0a4a38963587f",
  "0902f33b699d4a4ea8bd02bcd9a0de56",
  "ebb3d7e1f1024cb1825799e7e1ce0a1e",
  "4b5b80f43a524e0b9089a0760433650d",
  "4b345462516345aebd40bd615d04dd0d",
  "967a94851cde4093b8f275283f23294c",
  "1119b6f1d60a4cb39d6fd84d8eb17918",
  "fe2a724f99654a8e8bde72e4b84c066f",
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
