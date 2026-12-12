import { NextResponse } from "next/server";
import { brand } from "@/config/brand";
import { getDb } from "@/server/db";
import { sameOrigin } from "@/server/next/auth";
import { sha256 } from "@/server/auth/password";
import { hit } from "@/server/ratelimit";
import { cleanTurns, respond, type Reply } from "@/server/consultant/engine";
import { approvedRanges, offers, publicWork } from "@/server/next/consultant-knowledge";
import { aiConfig } from "@/server/ai/config";
import { runTask } from "@/server/ai/run";
import { consultantPrompt } from "@/server/ai/prompts/consultant";

/**
 * The public solutions consultant.
 *
 * POST { turns: [{ role, text }], page }  →  { ok, reply, mode }
 *
 * Stateless: the conversation lives in the visitor's browser and is never
 * stored here. Guards: same origin, body size, honeypot, bounded and typed
 * turns, a per-visitor rate limit (hashed address) and a turn limit per
 * conversation. Rules mode is the default and costs nothing. A model is used
 * only when CONSULTANT_AI=on and an AI provider is configured; it then runs
 * through the metered runTask (monthly budget reservation, ledger with an
 * input digest — never the text) under a daily cap, and any failure falls
 * back to the rules reply. Nothing here creates records, books meetings or
 * sends messages; the visitor continues to the project intake to do that.
 */
const MAX_BODY = 32 * 1024;
const PER_VISITOR = { max: 60, windowSeconds: 3600 };

/** Up to three published work items sharing a discipline with the candidate services. */
function relatedWork(work: { title: string; kind: string; summary: string; disciplines: string[]; href: string }[], slugs: string[]) {
  const words = slugs.flatMap((s) => s.split("-")).filter((w) => w.length > 2);
  return work
    .filter((w) => w.disciplines.some((d) => words.some((x) => d.toLowerCase().includes(x))))
    .slice(0, 3)
    .map((w) => ({ title: w.title, kind: w.kind, summary: w.summary.split(/(?<=\.)\s/)[0], href: w.href }));
}

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("bad");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (typeof body._hp === "string" && body._hp) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  const turns = cleanTurns(body.turns);
  if (!turns) return NextResponse.json({ ok: false, error: "invalid_turns" }, { status: 422 });
  const page = typeof body.page === "string" ? body.page.slice(0, 120) : "/";
  const service = page.match(/^\/services\/([a-z0-9-]{2,80})/)?.[1];

  const db = await getDb().catch(() => null);
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  if (db && !(await hit(db, `consultant:${sha256(ip)}`, PER_VISITOR.max, PER_VISITOR.windowSeconds))) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const knowledge = { offers: offers(), work: publicWork(), ranges: await approvedRanges(db) };
  const reply: Reply = respond(turns, knowledge, { service, brand: brand.name });
  let mode: "rules" | "ai" | "test" = "rules";

  const ai = aiConfig();
  const wantAi = process.env.CONSULTANT_AI?.trim() === "on" && ai.provider !== "none" && db && turns.some((t) => t.role === "visitor");
  const daily = Number(process.env.CONSULTANT_DAILY_LIMIT ?? 300);
  const perVisitor = Number(process.env.CONSULTANT_VISITOR_DAILY_LIMIT ?? 20);
  // Two caps, both required: one per visitor per day, then one for everyone per day.
  // Past either, the visitor still gets the full rules-engine answer.
  if (
    wantAi &&
    db &&
    (await hit(db, `consultant:ai:v:${sha256(ip)}`, Number.isFinite(perVisitor) ? perVisitor : 20, 86_400)) &&
    (await hit(db, "consultant:ai:day", Number.isFinite(daily) ? daily : 300, 86_400))
  ) {
    const candidates = (reply.recommendations.length ? reply.recommendations.map((r) => knowledge.offers.find((o) => o.slug === r.slug)!) : knowledge.offers.slice(0, 6)).filter(Boolean);
    const pricing = knowledge.ranges.length ? JSON.stringify(knowledge.ranges) : "No approved pricing. Do not give any number; say pricing follows a short scoped review.";
    const prompt = consultantPrompt(candidates.map((c) => c.slug));
    const out = await runTask(
      db,
      { kind: "public", id: null, name: "Website visitor" },
      prompt,
      {
        brand: brand.name,
        page,
        turns: turns.slice(-10),
        candidates: candidates.map((c) => ({ slug: c.slug, name: c.name, summary: c.summary, engagement: c.engagement.model, demo: c.demo?.title ?? "" })),
        pricing,
        rulesReply: reply.text,
        ask: reply.ask ?? "",
        work: relatedWork(knowledge.work, candidates.map((c) => c.slug)),
        scope: reply.summary ?? undefined,
      },
      { kind: "consultant", id: null },
    ).catch(() => null);
    if (out?.status === "ok" && out.output) {
      mode = out.provider === "test" ? "test" : "ai";
      const order = out.output.recommend;
      reply.text = out.output.reply;
      reply.recommendations = order.map((slug) => reply.recommendations.find((r) => r.slug === slug)).filter((r): r is NonNullable<typeof r> => Boolean(r)).concat(reply.recommendations.filter((r) => !order.includes(r.slug))).slice(0, 3);
    }
  }
  return NextResponse.json({ ok: true, reply, mode }, { headers: { "cache-control": "no-store" } });
}
