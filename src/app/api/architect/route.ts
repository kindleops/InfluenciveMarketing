import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { sameOrigin } from "@/server/next/auth";
import { sha256 } from "@/server/auth/password";
import { architectAvailability, cleanArchitectInput, generatePublicBlueprint } from "@/server/ai/architect";
import { MIN_SUBMIT_MS, clean } from "@/content/intake";

/**
 * Project Architect 2.0 — public endpoint.
 *
 *   GET   → { available, mode: "ai" | "test" | "none" }  (no configuration values)
 *   POST  → { ok, blueprint, runId, mode } or { ok: false, error }
 *
 * POST guards, in order: same origin; body size; honeypot (_hp → pretend
 * success with no blueprint) and time on form (elapsedMs < MIN_SUBMIT_MS →
 * too_fast); input length caps; provider configured; per-visitor rate limit
 * (hashed IP); global daily cap (AI_PUBLIC_DAILY_LIMIT); monthly budget.
 * The model has no tools and the blueprint is a draft for a first call.
 */
export const maxDuration = 60;

const MAX_BODY = 16 * 1024;

export async function GET() {
  const a = architectAvailability();
  return NextResponse.json({ available: a.available, mode: a.mode }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // Honeypot: a script filled the hidden field. Say nothing useful.
  if (clean(body._hp, 200)) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  const elapsed = typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs) ? body.elapsedMs : null;
  if (elapsed === null || elapsed < MIN_SUBMIT_MS) return NextResponse.json({ ok: false, error: "too_fast" }, { status: 422 });

  const { input, errors } = cleanArchitectInput(body);
  if (errors.length) return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 422 });

  const db = await getDb().catch(() => null);
  // Without a database there is no rate limit, no budget and no ledger: refuse rather than run unmetered.
  if (!db) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  try {
    const r = await generatePublicBlueprint(db, input, { ipHash: sha256(`architect:${ip}`) });
    if (!r.ok) return NextResponse.json({ ok: false, error: r.error }, { status: r.status });
    return NextResponse.json({ ok: true, blueprint: r.blueprint, runId: r.runId, mode: r.mode });
  } catch (e) {
    console.error("[architect] generation failed", e);
    return NextResponse.json({ ok: false, error: "failed" }, { status: 500 });
  }
}
