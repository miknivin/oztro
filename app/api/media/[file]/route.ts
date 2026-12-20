import { GridFSBucket } from "mongodb";
import { getDb } from "@/lib/db";

/* ── GET /api/media/<id>-<width>.webp ──────────────────────────
   Product photos uploaded in the admin panel. The admin stores each upload in
   MongoDB (GridFS bucket "media") as <id>-320.webp, <id>-640.webp and
   <id>-1200.webp. A file never changes once uploaded (a new photo gets a new
   id), so browsers and Vercel's CDN may keep it for a year.
   Same naming as oztro-admin/src/lib/media.ts. */

const MEDIA_FILE = /^[a-f0-9]{24}-(?:320|640|1200)\.webp$/;

type Ctx = { params: Promise<{ file: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { file } = await params;
  if (!MEDIA_FILE.test(file)) return new Response("Not found", { status: 404 });

  try {
    const bucket = new GridFSBucket(await getDb(), { bucketName: "media" });
    const [meta] = await bucket.find({ filename: file }).limit(1).toArray();
    if (!meta) return new Response("Not found", { status: 404 });

    const chunks: Buffer[] = [];
    for await (const chunk of bucket.openDownloadStream(meta._id)) chunks.push(chunk as Buffer);
    const data = Buffer.concat(chunks);

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(data.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error(`Photo ${file} couldn't be read from the database:`, err);
    return new Response("Unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
