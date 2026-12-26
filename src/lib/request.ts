import "server-only";
import { NextResponse } from "next/server";

/* ── Reading a JSON post from this site's own pages ────────────
   Refuses other websites' pages (a browser always sends Origin on a
   cross-site POST), bodies over maxChars and anything that isn't JSON. */

type Read = { ok: true; body: unknown } | { ok: false; res: NextResponse };

const fail = (error: string, status: number): Read => ({ ok: false, res: NextResponse.json({ error }, { status }) });

export async function readJsonBody(req: Request, maxChars: number): Promise<Read> {
  const origin = req.headers.get("origin");
  if (origin) {
    let host = "";
    try {
      host = new URL(origin).host;
    } catch {
      /* "null" and other unreadable origins */
    }
    if (host !== req.headers.get("host")) return fail("Forbidden", 403);
  }

  const raw = await req.text();
  if (raw.length > maxChars) return fail("Request too large", 413);
  try {
    return { ok: true, body: JSON.parse(raw) };
  } catch {
    return fail("Invalid request", 400);
  }
}

/* The visitor's IP, for rate limits. Vercel sets both headers itself. */
export const clientIp = (req: Request) =>
  req.headers.get("x-real-ip")?.trim() || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
