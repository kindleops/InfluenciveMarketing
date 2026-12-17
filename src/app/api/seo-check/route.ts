import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/server/next/auth";
import { ERROR_TEXT, admit, clientAddress, liveCheckEnabled, runLiveCheck, statusFor, validateTarget, type CheckError, type CheckEvent } from "@/server/seo-live-check";

/**
 * "Check your own site" on /services/seo (src/server/seo-live-check.ts).
 *
 *   GET  → { live }  whether the check is on (SEO_LIVE_CHECK=on)
 *   POST { url } → application/x-ndjson, one event per line:
 *          { type: "read", read }    as each of robots.txt, the homepage and the sitemap is read
 *          { type: "result", result } or { type: "error", error, message }
 *        Refusals before any read are plain JSON with a status:
 *          403 cross-origin · 413 body too large · 400 not JSON · 404 off ·
 *          429 this address is over its limit · 503 the site is busy · 422 not an address we can check
 *
 * The address is reduced to its site and read at "/" (src/server/seo-live-check.ts).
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

/** Reads at most `limit` bytes of the body; null when it is longer. */
async function readBody(req: Request, limit: number): Promise<string | null> {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.length;
  }
  return new TextDecoder().decode(all);
}

export async function POST(req: Request) {
  if (!liveCheckEnabled()) return refuse("disabled");
  if (!(await sameOrigin(req))) return refuse("forbidden", 403);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return refuse("too_large", 413);
  const text = await readBody(req, MAX_BODY);
  if (text === null) return refuse("too_large", 413);
  let raw: unknown;
  try {
    const body: unknown = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("not an object");
    raw = (body as Record<string, unknown>).url;
  } catch {
    return refuse("invalid_json", 400);
  }

  // Every attempt from an address counts, valid or not, before any lookup or read.
  const key = createHash("sha256").update(`seo-check:${clientAddress(req.headers)}`).digest("hex").slice(0, 32);
  const gate = await admit(key);
  if (!gate.ok) return refuse(gate.error);

  let target: Awaited<ReturnType<typeof validateTarget>>;
  try {
    target = await validateTarget(raw);
  } catch {
    target = { ok: false, error: "cannot_check" };
  }
  if (!target.ok) {
    gate.release();
    return refuse(target.error);
  }
  const url = target.url;

  // Stop the reads when the visitor goes away, whether the request is aborted or the stream is cancelled.
  const leave = new AbortController();
  req.signal?.addEventListener("abort", () => leave.abort(), { once: true });
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: CheckEvent) => {
        if (!leave.signal.aborted) controller.enqueue(enc.encode(`${JSON.stringify(e)}\n`));
      };
      try {
        const r = await runLiveCheck(url, (read) => send({ type: "read", read }), leave.signal);
        if (r.ok) send({ type: "result", result: r.result });
        else if (r.error !== "stopped") send({ type: "error", error: r.error, message: ERROR_TEXT[r.error] });
      } finally {
        gate.release();
        try {
          controller.close();
        } catch {}
      }
    },
    cancel() {
      leave.abort();
    },
  });
  return new Response(stream, { headers: { ...NO_STORE, "content-type": "application/x-ndjson; charset=utf-8", "x-content-type-options": "nosniff" } });
}
