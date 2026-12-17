import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/server/next/auth";
import { ERROR_TEXT, admit, liveCheckEnabled, runLiveCheck, statusFor, validateTarget, type CheckError, type CheckEvent } from "@/server/seo-live-check";

/**
 * "Check your own site" on /services/seo (src/server/seo-live-check.ts).
 *
 *   GET  → { live }  whether the check is on (SEO_LIVE_CHECK=on)
 *   POST { url } → application/x-ndjson, one event per line:
 *          { type: "read", read }    as each of robots.txt, the homepage and the sitemap is read
 *          { type: "result", result } or { type: "error", error, message }
 *        Refusals before any read are plain JSON with a status:
 *          403 cross-origin · 413 body too large · 400 not JSON · 404 off ·
 *          429 this address is over its limit · 503 the site is busy · 422 not a public web address
 *
 * Anonymous and read-only: no session, no database, no AI, no paid API.
 * The address is used for this request only and is never stored or logged.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 20;

const MAX_BODY = 1024;
const NO_STORE = { "cache-control": "no-store" };

const refuse = (error: CheckError | "forbidden" | "too_large" | "invalid_json", status?: number) =>
  NextResponse.json({ ok: false, error, message: error in ERROR_TEXT ? ERROR_TEXT[error as CheckError] : "The request was refused." }, { status: status ?? statusFor(error as CheckError), headers: NO_STORE });

export async function GET() {
  return NextResponse.json({ live: liveCheckEnabled() }, { headers: NO_STORE });
}

export async function POST(req: Request) {
  if (!liveCheckEnabled()) return refuse("disabled");
  if (!(await sameOrigin(req))) return refuse("forbidden", 403);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return refuse("too_large", 413);
  let raw: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return refuse("too_large", 413);
    const body: unknown = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("not an object");
    raw = (body as Record<string, unknown>).url;
  } catch {
    return refuse("invalid_json", 400);
  }

  // Every attempt from an address counts, valid or not, before any DNS lookup or read.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const key = createHash("sha256").update(`seo-check:${ip}`).digest("hex").slice(0, 32);
  const gate = await admit(key);
  if (gate) return refuse(gate);

  const target = await validateTarget(raw);
  if (!target.ok) return refuse(target.error);

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: CheckEvent) => controller.enqueue(enc.encode(`${JSON.stringify(e)}\n`));
      const r = await runLiveCheck(target.url, (read) => send({ type: "read", read }));
      send(r.ok ? { type: "result", result: r.result } : { type: "error", error: r.error, message: ERROR_TEXT[r.error] });
      controller.close();
    },
  });
  return new Response(stream, { headers: { ...NO_STORE, "content-type": "application/x-ndjson; charset=utf-8", "x-content-type-options": "nosniff" } });
}
