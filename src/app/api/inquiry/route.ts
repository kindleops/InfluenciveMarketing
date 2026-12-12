import { NextResponse, after } from "next/server";
import { getDb } from "@/server/db";
import { notify } from "@/server/notifications";
import { ingestInquiry } from "@/server/crm";
import { hit } from "@/server/ratelimit";
import { sha256 } from "@/server/auth/password";
import { drainAll } from "@/server/handlers";
import { sendInquiryWebhook } from "@/server/inquiry-alert";
import { siteUrl } from "@/server/email/layout";
import { brand } from "@/config/brand";
import { FLOWS } from "@/content/flows";
import { PILLARS, type PillarId } from "@/content/pillars";
import {
  MIN_SUBMIT_MS,
  blueprintLines,
  clean,
  cleanText,
  companySizes,
  labelOf,
  needs,
  sanitizeAttribution,
  sanitizeBlueprint,
  sanitizeCarryIn,
  sanitizeDetails,
  scopes,
  stackOptions,
  timelines,
  validIds,
} from "@/content/intake";

/**
 * Project inquiry endpoint.
 *
 * Delivery (configure at least one in production):
 *   INQUIRY_WEBHOOK_URL   Slack, Discord, Microsoft Teams (Workflows) and
 *                         Google Chat webhooks get that service's message
 *                         format with the name, company and a link to the
 *                         opportunity only; any other URL gets the inquiry
 *                         as JSON (Zapier, Make, a CRM webhook, …). See
 *                         src/server/inquiry-alert.ts for the guards.
 *   RESEND_API_KEY +
 *   INQUIRY_TO_EMAIL      sends a formatted email through Resend
 *   INQUIRY_FROM_EMAIL    optional sender (defaults to onboarding@resend.dev)
 *
 * Persistence (Phase III): when a database is configured, every valid
 * inquiry is saved into the CRM first (duplicate detection, company,
 * contact, opportunity, attribution, blueprint) and the follow-up
 * automation (qualification, audit, notifications) runs after the response.
 * A saved inquiry is never lost even if the inbox notification fails, and
 * the response says which of the two happened: { persisted, delivered }.
 * Repeated submissions from one address are rate limited (429).
 *
 * With no database and nothing configured, development logs the inquiry and returns
 * { ok: true, delivered: false }; production returns 503 not_configured so
 * the visitor is told to email instead — a lead is never silently dropped,
 * and the page never says "sent" when nothing was.
 *
 * Request body (unknown keys are dropped, every field is capped):
 *   building, needs[], size, scope, timeline,          required answers
 *   name, email, company, role?, website?,             contact
 *   details: { stack[], stackOther, challenges, outcomes, notes }
 *   context: { need, pillar, service, flow, from, blueprint }
 *   attribution: { utm_*, referrer, landingPath }
 *   elapsedMs                                          time on the form
 *   _hp                                                honeypot
 * A legacy string `context` is accepted as details.notes.
 */

const MAX_BODY = 64 * 1024;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FLOW_IDS = FLOWS.map((f) => f.id);
const flowTitle = (id: string) => FLOWS.find((f) => f.id === id)?.title ?? id;
const pillarName = (id: PillarId) => PILLARS.find((p) => p.id === id)?.name ?? id;

export async function POST(req: Request) {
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

  // Honeypot: pretend success, deliver nothing.
  if (clean(body._hp, 200)) return NextResponse.json({ ok: true });

  // Time on the form. The intake never sends before MIN_SUBMIT_MS, so a
  // faster submission is a script. Older clients that don't send it pass.
  const elapsed = typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs) ? Math.max(0, Math.round(body.elapsedMs)) : null;
  if (elapsed !== null && elapsed < MIN_SUBMIT_MS) return NextResponse.json({ ok: false, error: "too_fast" }, { status: 422 });

  const rawContext = body.context && typeof body.context === "object" ? (body.context as Record<string, unknown>) : {};
  const details = sanitizeDetails(body.details);
  if (!details.notes && typeof body.context === "string") details.notes = cleanText(body.context, 4000);

  const inquiry = {
    building: cleanText(body.building, 600),
    needs: Array.isArray(body.needs) ? [...new Set(body.needs.filter((n): n is string => typeof n === "string" && validIds.needs.includes(n)))] : [],
    size: clean(body.size, 40),
    scope: clean(body.scope, 40),
    timeline: clean(body.timeline, 40),
    name: clean(body.name, 200),
    email: clean(body.email, 200),
    company: clean(body.company, 200),
    role: clean(body.role, 200),
    website: clean(body.website, 200),
    details,
    context: {
      ...sanitizeCarryIn(rawContext, { flows: FLOW_IDS }),
      blueprint: sanitizeBlueprint(rawContext.blueprint, { flows: FLOW_IDS }),
      // Sending the brief is consent to be contacted about it, nothing more.
      // Marketing updates only with the explicit, default-off opt-in.
      consent: { reply: true, updates: body.updates === true, recordedAt: new Date().toISOString() },
    },
    attribution: sanitizeAttribution(body.attribution),
  };

  const errors: string[] = [];
  if (inquiry.building.length < 3) errors.push("building");
  if (!inquiry.needs.length) errors.push("needs");
  if (!validIds.size.includes(inquiry.size)) errors.push("size");
  if (!validIds.scope.includes(inquiry.scope)) errors.push("scope");
  if (!validIds.timeline.includes(inquiry.timeline)) errors.push("timeline");
  if (!inquiry.name) errors.push("name");
  if (!EMAIL.test(inquiry.email)) errors.push("email");
  if (!inquiry.company) errors.push("company");
  if (errors.length) return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 422 });

  // Persist first. The CRM is the source of truth; the inbox is a notification.
  const db = await getDb().catch((e) => {
    console.error("[inquiry] database unavailable", e);
    return null;
  });
  let persisted = false;
  let inquiryId: string | null = null;
  let opportunityId: string | null = null;
  if (db) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
    const ipHash = sha256(`inquiry:${ip}`);
    if (!(await hit(db, `inquiry:${ipHash}`, 6, 600))) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    try {
      const r = await ingestInquiry(db, inquiry, { ipHash });
      inquiryId = r.inquiryId;
      opportunityId = r.opportunityId;
      persisted = true;
      after(() => drainAll(db).catch((e) => console.error("[inquiry] follow-up automation failed; the runner will retry", e)));
    } catch (e) {
      console.error("[inquiry] could not persist", e);
    }
  }

  const { context, attribution } = inquiry;
  const bp = context.blueprint;
  const pillars = [...new Set(inquiry.needs.map((n) => needs.find((x) => x.id === n)?.pillar).filter((p): p is PillarId => Boolean(p)))];

  // What the webhook receives: labels a person can read, plus the raw ids.
  const readable = {
    building: inquiry.building,
    needs: inquiry.needs.map((n) => labelOf(needs, n)),
    pillars: pillars.map(pillarName),
    size: labelOf(companySizes, inquiry.size),
    scope: labelOf(scopes, inquiry.scope),
    timeline: labelOf(timelines, inquiry.timeline),
    name: inquiry.name,
    email: inquiry.email,
    company: inquiry.company,
    role: inquiry.role,
    website: inquiry.website,
    details: {
      stack: [...details.stack.map((s) => labelOf(stackOptions, s)), ...(details.stackOther ? [details.stackOther] : [])],
      challenges: details.challenges,
      outcomes: details.outcomes,
      notes: details.notes,
    },
    context: {
      ...context,
      flowTitle: context.flow ? flowTitle(context.flow) : undefined,
      blueprint: bp ? { ...bp, pillars: bp.pillars.map(pillarName), flows: bp.flows.map(flowTitle) } : null,
    },
    attribution,
    ids: { needs: inquiry.needs, size: inquiry.size, scope: inquiry.scope, timeline: inquiry.timeline, stack: details.stack },
    elapsedSeconds: elapsed === null ? null : Math.round(elapsed / 1000),
    receivedAt: new Date().toISOString(),
  };
  // Back-compat for existing webhook consumers that read a flat `context` string.
  const webhookPayload = { ...readable, notes: details.notes };

  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL;
  const deliveries: Promise<{ ok: boolean; status: number }>[] = [];

  if (webhook) {
    const link = siteUrl(opportunityId ? `/workspace/opportunities/${opportunityId}` : "/workspace/opportunities");
    deliveries.push(sendInquiryWebhook(webhook, { name: readable.name, company: readable.company, link }, webhookPayload));
  }
  if (resendKey && to) {
    const dash = (s: string | undefined | null) => s || "—";
    const startedFrom = [
      context.from && `From: ${context.from}`,
      `Marketing updates: ${(context.consent as { updates?: boolean } | undefined)?.updates ? "opted in" : "not opted in (reply about this brief only)"}`,
      context.need && `Need link: ${labelOf(needs, context.need)}`,
      context.pillar && `Pillar link: ${pillarName(context.pillar)}`,
      context.service && `Service page: /services/${context.service}`,
      context.flow && `Automation example: ${flowTitle(context.flow)}`,
    ].filter(Boolean) as string[];
    const attr = Object.entries(attribution).map(([k, v]) => `${k}: ${v}`);
    const lines = [
      `Building: ${readable.building}`,
      `Needs: ${readable.needs.join(", ")}${readable.pillars.length ? ` (${readable.pillars.join(", ")})` : ""}`,
      `Company size: ${readable.size}`,
      `Scope: ${readable.scope}`,
      `Timeline: ${readable.timeline}`,
      "",
      `Current stack: ${dash(readable.details.stack.join(", "))}`,
      "",
      `Current challenges:\n${dash(details.challenges)}`,
      "",
      `Desired outcomes:\n${dash(details.outcomes)}`,
      "",
      `Anything else:\n${dash(details.notes)}`,
      "",
      `${readable.name} · ${dash(readable.role)} · ${readable.company}`,
      `${readable.email} · ${dash(readable.website)}`,
      ...(startedFrom.length ? ["", "— Started from —", ...startedFrom] : []),
      ...(bp ? ["", bp.origin === "consultant" ? "— Solutions consultant summary (rules-based, from the visitor's conversation; unverified) —" : `— Project Architect blueprint (${bp.source === "ai" ? "AI-generated preliminary draft, from the visitor's description; unverified" : "rules-based, from the visitor's answers"}) —`, ...blueprintLines({ ...bp, flows: bp.flows.map(flowTitle) }, pillarName)] : []),
      ...(attr.length ? ["", "— Attribution —", ...attr] : []),
      ...(elapsed !== null ? ["", `Time on form: ${readable.elapsedSeconds}s`] : []),
    ];
    deliveries.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.INQUIRY_FROM_EMAIL ?? `${brand.name} <onboarding@resend.dev>`,
          to: [to],
          reply_to: readable.email,
          subject: `New project inquiry — ${readable.company} (${readable.scope})${bp ? " · blueprint attached" : ""}`,
          text: lines.join("\n"),
        }),
        signal: AbortSignal.timeout(8000),
      }),
    );
  }

  if (!deliveries.length) {
    if (persisted) return NextResponse.json({ ok: true, persisted: true, delivered: false });
    if (process.env.NODE_ENV !== "production") {
      console.info("[inquiry] (no delivery configured — development only)", JSON.stringify(webhookPayload, null, 2));
      return NextResponse.json({ ok: true, delivered: false });
    }
    console.error("[inquiry] No delivery configured. Set INQUIRY_WEBHOOK_URL or RESEND_API_KEY + INQUIRY_TO_EMAIL.");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const results = await Promise.allSettled(deliveries);
  const delivered = results.some((r) => r.status === "fulfilled" && r.value.ok);
  // Record the alert outcome on the inquiry; a failure is surfaced to operators, never silent.
  if (db && inquiryId) {
    const outcome = results.map((r) => (r.status === "fulfilled" ? `${r.value.status}` : r.reason instanceof Error ? r.reason.name : "error"));
    await db.run("UPDATE inquiries SET delivery = ? WHERE id = ?", [JSON.stringify({ delivered, outcome, at: new Date().toISOString() }), inquiryId]).catch(() => undefined);
    if (!delivered)
      await notify(db, {
        roles: ["founder", "executive", "sales"],
        category: "critical",
        title: "An inquiry alert could not be delivered",
        body: `${readable.company}: saved in the CRM, but the email/webhook alert failed (${outcome.join(", ")}).`,
        href: opportunityId ? `/workspace/opportunities/${opportunityId}` : "/workspace/opportunities",
        entity: opportunityId ? { kind: "opportunity", id: opportunityId } : undefined,
        reason: "Inquiry alerts are how the team hears about new leads.",
        action: "Open the opportunity, then check the alert configuration on Integrations",
        dedupeKey: "inquiry-alert-failed",
      }).catch((e) => console.error("[inquiry] could not notify operators", e));
  }
  if (!delivered) {
    console.error("[inquiry] Delivery failed", results);
    if (persisted) return NextResponse.json({ ok: true, persisted: true, delivered: false });
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, persisted, delivered: true });
}
