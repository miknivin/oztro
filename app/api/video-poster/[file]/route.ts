import { getProducts } from "@/lib/catalogue";

/* ── GET /api/video-poster/<youtubeId>-<width>.jpg ─────────────
   The cover image of a product's YouTube video. This server fetches it from
   YouTube, so visitors' browsers contact YouTube only once they press play,
   as the privacy policy says. Only videos of live products are served, so the
   route can't be used to fetch anything else. Widths: 320, 640 and 1280. */

const FILE = /^([A-Za-z0-9_-]{11})-(320|640|1280)\.jpg$/;

/* YouTube's cover sizes for a wide video, best first. sddefault and hqdefault
   are 4:3 with black bars above and below; the page crops them off. */
const WIDE: Record<string, string[]> = {
  "320": ["mqdefault"],
  "640": ["sddefault", "hqdefault"],
  "1280": ["maxresdefault", "hq720", "sddefault", "hqdefault"],
};
/* A Short's tall cover, at any width */
const TALL = ["oardefault", "hqdefault"];

const DAY = 86_400;

type Ctx = { params: Promise<{ file: string }> };

async function fetchCover(youtubeId: string, names: string[]) {
  for (const name of names) {
    try {
      const res = await fetch(`https://i.ytimg.com/vi/${youtubeId}/${name}.jpg`, { next: { revalidate: DAY } });
      // A missing size is a 404 (with a grey placeholder image): try the next one
      if (res.ok && res.headers.get("content-type")?.startsWith("image/")) return new Uint8Array(await res.arrayBuffer());
    } catch {
      /* try the next size */
    }
  }
  return null;
}

export async function GET(_req: Request, { params }: Ctx) {
  const { file } = await params;
  const match = FILE.exec(file);
  if (!match) return new Response("Not found", { status: 404 });
  const [, youtubeId, width] = match;

  const products = await getProducts().catch(() => []);
  const video = products.find((p) => p.video?.youtubeId === youtubeId)?.video;
  if (!video) return new Response("Not found", { status: 404 });

  const data = await fetchCover(youtubeId, video.vertical ? TALL : WIDE[width]);
  if (!data) {
    console.error(`The cover of video ${youtubeId} couldn't be fetched from YouTube.`);
    return new Response("Unavailable", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(data, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(data.length),
      // A day in browsers, a week on Vercel's CDN. A new video has a new id, so a new address.
      "Cache-Control": `public, max-age=${DAY}, s-maxage=${7 * DAY}, stale-while-revalidate=${7 * DAY}`,
    },
  });
}
