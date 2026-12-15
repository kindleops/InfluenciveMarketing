import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import type { PolicyAction } from "./policy";
import { decide } from "./policy";
import { brand } from "../config/brand";
import { isTestRecord } from "./classification";
import { testOnly } from "./env-guard";
import { record } from "./activity";
import { claimWebhook, finishWebhook, recordWebhookFailure, verifySvixSignature } from "./webhooks";

/**
 * Communications. Every outbound message is a `communications` row with an
 * honest status:
 *
 *   sent      the provider accepted it (2xx) — and only then. Shown as
 *             "Submitted to provider": acceptance is not delivery.
 *   drafted   prepared for a person; policy says a human sends it
 *   skipped   no provider configured, outbound disabled, or a test company
 *   blocked   policy refused it
 *   failed    the provider refused or errored
 *
 * `delivery_state` follows the message after acceptance:
 *
 *   drafted     prepared, not sent
 *   queued      written, provider call in flight (a crash leaves it here,
 *               never as "sent")
 *   submitted   provider answered 2xx
 *   delivered   the provider's verified webhook reported delivery — the
 *               only way a message is ever shown as delivered
 *   bounced     the receiving server rejected it
 *   complained  the recipient marked it as spam
 *   failed      the provider refused, errored or later reported failure
 *
 * Outbound email requires three things: a provider (RESEND_API_KEY and
 * OUTBOUND_FROM_EMAIL), an explicit switch (OUTBOUND_EMAIL=on — an
 * integration existing is not consent to use it), and a policy that allows
 * the purpose. Test companies never receive real email.
 *
 * The 'marketing' purpose additionally passes consent.canSendMarketing (its
 * switch, policy, founder decision, a confirmed consent and no suppression)
 * inside sendEmail itself, and carries List-Unsubscribe and
 * List-Unsubscribe-Post (RFC 8058 one-click) headers plus an unsubscribe
 * link in the body. It is off.
 */
export type Purpose = "transactional" | "client_update" | "sales_followup" | "internal" | "marketing";
export type DeliveryState = "drafted" | "queued" | "submitted" | "delivered" | "bounced" | "complained" | "failed";

const POLICY: Record<Purpose, PolicyAction> = {
  transactional: "communication.transactional",
  client_update: "communication.client_update",
  sales_followup: "communication.sales_followup",
  internal: "communication.internal",
  // Off by default and never automatic; every send also passes consent.canSendMarketing.
  marketing: "communication.marketing",
};

export const DELIVERY_LABEL: Record<DeliveryState, string> = {
  drafted: "Drafted",
  queued: "Queued",
  submitted: "Submitted to provider",
  delivered: "Delivered",
  bounced: "Bounced",
  complained: "Marked as spam",
  failed: "Failed",
};

/** What to show for a communication row. "Delivered" only ever comes from a delivery event. */
export function deliveryLabel(row: { status: string; delivery_state?: string | null }): string {
  const ds = row.delivery_state as DeliveryState | null | undefined;
  if (ds && DELIVERY_LABEL[ds]) return DELIVERY_LABEL[ds];
  switch (row.status) {
    case "sent":
      return DELIVERY_LABEL.submitted;
    case "drafted":
      return DELIVERY_LABEL.drafted;
    case "failed":
      return DELIVERY_LABEL.failed;
    case "blocked":
      return "Blocked by policy";
    case "skipped":
      return "Not sent";
    default:
      return row.status;
  }
}

export function emailProvider(): { ready: boolean; reason: string } {
  if (!process.env.RESEND_API_KEY || !process.env.OUTBOUND_FROM_EMAIL) return { ready: false, reason: "No email provider configured (RESEND_API_KEY and OUTBOUND_FROM_EMAIL)." };
  if (process.env.OUTBOUND_EMAIL !== "on") return { ready: false, reason: "Outbound email is switched off (set OUTBOUND_EMAIL=on to enable)." };
  return { ready: true, reason: "Resend" };
}

/** Replaceable transport, so tests can assert the provider request without a network. */
export const emailTransport: { fetch: (url: string, init: RequestInit) => Promise<Response> } = {
  fetch: (url, init) => fetch(url, init),
};

/**
 * Single-use secrets (link tokens) are withheld from the recorded copy of a
 * message: the provider receives them, the communications row does not. A
 * development or test deployment (ALLOW_DEV_SEED, never honoured in
 * production) keeps them, because nothing is sent there and the recorded
 * copy is the only way to follow the link.
 */
export function withholdSecrets(text: string, secrets: readonly string[] | undefined) {
  if (!secrets?.length || testOnly("ALLOW_DEV_SEED") === "1") return text;
  let out = text;
  for (const x of secrets) if (x && x.length >= 16) out = out.split(x).join("[withheld]");
  return out;
}

export async function sendEmail(
  db: Db,
  actor: Actor,
  m: { purpose: Purpose; to: string; subject: string; body: string; html?: string | null; template?: string | null; companyId?: string | null; opportunityId?: string | null; projectId?: string | null; correlationId?: string | null; isTest?: boolean; secrets?: string[]; marketing?: { scope: string } },
) {
  const commId = id("com");
  let body = m.body;
  let listHeaders: Record<string, string> | null = null;
  let gateRefusal: string | null = null;
  if (m.purpose === "marketing") {
    const consent = await import("./consent");
    const gate = await consent.canSendMarketing(db, m.to, m.marketing?.scope, actor);
    if (!gate.allowed || !gate.consentId) gateRefusal = gate.reasons.join(" ") || "Marketing email is not allowed.";
    else {
      listHeaders = { "List-Unsubscribe": `<${consent.oneClickUrl(gate.consentId)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
      body = `${body}\n\nUnsubscribe from these emails: ${consent.unsubscribeUrl(gate.consentId)}`;
    }
  }
  const base = [commId, "email", m.purpose, m.to, withholdSecrets(m.subject.slice(0, 300), m.secrets), withholdSecrets(body.slice(0, 20000), m.secrets)];
  const test = Boolean(m.isTest) || (await isTestRecord(db, { companyId: m.companyId, opportunityId: m.opportunityId, projectId: m.projectId }));
  const refs = [m.companyId ?? null, m.opportunityId ?? null, m.projectId ?? null, m.correlationId ?? null, actor.id, now()];
  const write = (status: string, provider: string | null, decision: string, error: string | null, delivery: DeliveryState | null) =>
    db
      .run(
        "INSERT INTO communications (id, channel, purpose, to_address, subject, body, status, provider, decision, error, provider_ref, company_id, opportunity_id, project_id, correlation_id, created_by, created_at, sent_at, delivery_state, template, is_test) VALUES (?,?,?,?,?,?,?,?,?,?, NULL, ?,?,?,?,?,?, NULL, ?, ?, ?)",
        [...base, status, provider, decision, error, ...refs, delivery, m.template ?? null, test ? 1 : 0],
      );
  if (gateRefusal) return (await write("blocked", null, gateRefusal.slice(0, 500), null, null), { id: commId, status: "blocked" as const, deliveryState: null, reason: gateRefusal });
  const d = await decide(db, POLICY[m.purpose], actor.kind === "staff" ? actor.role : null);
  if (d.mode === "draft_only") return (await write("drafted", null, d.reason, null, "drafted"), { id: commId, status: "drafted" as const, deliveryState: "drafted" as DeliveryState, reason: d.reason });
  if (!d.allowed) return (await write("blocked", null, d.reason, null, null), { id: commId, status: "blocked" as const, deliveryState: null, reason: d.reason });
  if (test) return (await write("skipped", null, "Test company: real email is never sent.", null, null), { id: commId, status: "skipped" as const, deliveryState: null, reason: "Test company." });
  const p = emailProvider();
  if (!p.ready) return (await write("skipped", null, p.reason, null, null), { id: commId, status: "skipped" as const, deliveryState: null, reason: p.reason });
  // Write before calling out: if the process dies mid-call the row says
  // "queued" (and failed), never "sent". The Idempotency-Key is this row's id,
  // so a resend of the same row can never produce a second email.
  await write("failed", "resend", d.reason, "Awaiting the provider's answer.", "queued");
  const settle = (status: "sent" | "failed", delivery: DeliveryState, error: string | null, ref: string | null) =>
    db.run("UPDATE communications SET status = ?, delivery_state = ?, error = ?, provider_ref = ?, sent_at = ?, delivery_at = ? WHERE id = ?", [status, delivery, error, ref, status === "sent" ? now() : null, now(), commId]);
  try {
    const res = await emailTransport.fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": commId },
      body: JSON.stringify({
        from: process.env.OUTBOUND_FROM_EMAIL,
        to: [m.to],
        subject: m.subject,
        text: m.template ? body : `${body}\n\n— ${brand.name}`,
        ...(m.html ? { html: m.html } : {}),
        ...(listHeaders ? { headers: listHeaders } : {}),
        tags: [{ name: "communication_id", value: commId.replace(/[^A-Za-z0-9_-]/g, "_") }],
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      const reason = data.message ?? `HTTP ${res.status}`;
      await settle("failed", "failed", reason, null);
      return { id: commId, status: "failed" as const, deliveryState: "failed" as DeliveryState, reason };
    }
    await settle("sent", "submitted", null, data.id ?? null);
    return { id: commId, status: "sent" as const, deliveryState: "submitted" as DeliveryState, reason: "Submitted to Resend (accepted; delivery not yet confirmed)." };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await settle("failed", "failed", msg, null);
    return { id: commId, status: "failed" as const, deliveryState: "failed" as DeliveryState, reason: msg };
  }
}

/* ---- Resend delivery webhooks ----------------------------------------------- */

const RESEND_STATE: Record<string, DeliveryState | null> = {
  "email.sent": "submitted",
  "email.delivered": "delivered",
  "email.delivery_delayed": null,
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.failed": "failed",
};
/** A later event never downgrades a stronger one (a late "sent" cannot undo "delivered"). */
const RANK: Record<DeliveryState, number> = { drafted: 0, queued: 1, submitted: 2, delivered: 3, failed: 4, bounced: 4, complained: 5 };

/** Apply one verified provider delivery event to its communication. */
export async function applyDeliveryEvent(db: Db, e: { type: string; emailId: string; at?: string | null; reason?: string | null; bounceType?: string | null }): Promise<{ status: "processed" | "ignored"; detail: string }> {
  if (!(e.type in RESEND_STATE)) return { status: "ignored", detail: `unhandled type ${e.type}` };
  const next = RESEND_STATE[e.type];
  const c = await db.get<{ id: string; status: string; delivery_state: DeliveryState | null; to_address: string; subject: string; company_id: string | null; project_id: string | null; opportunity_id: string | null }>(
    "SELECT id, status, delivery_state, to_address, subject, company_id, project_id, opportunity_id FROM communications WHERE provider = 'resend' AND provider_ref = ?",
    [e.emailId],
  );
  if (!c) return { status: "ignored", detail: `no communication for ${e.emailId}` };
  if (!next) return { status: "processed", detail: `${e.type}: noted, state unchanged` };
  const cur = c.delivery_state ?? (c.status === "sent" ? "submitted" : null);
  if (cur && RANK[cur] >= RANK[next]) return { status: "processed", detail: `${e.type}: already ${cur}` };
  const failedNow = next === "bounced" || next === "complained" || next === "failed";
  await db.run("UPDATE communications SET delivery_state = ?, delivery_at = ?, error = ? WHERE id = ?", [next, e.at ?? now(), failedNow ? (e.reason ?? DELIVERY_LABEL[next]).slice(0, 500) : null, c.id]);
  if (next === "bounced" || next === "complained") {
    // Hard bounces and complaints block every future marketing send to the address (suppression scope 'all').
    const { suppressFromDelivery } = await import("./consent");
    await suppressFromDelivery(db, { email: c.to_address, state: next, bounceType: e.bounceType ?? null, source: `resend:${e.emailId}` });
  }
  if (failedNow) {
    await record(db, { kind: "workforce", id: null, name: "Email provider" }, {
      kind: `communication.${next}`,
      summary: `Email "${c.subject.slice(0, 120)}" to ${c.to_address}: ${DELIVERY_LABEL[next].toLowerCase()}.`,
      companyId: c.company_id,
      projectId: c.project_id,
      opportunityId: c.opportunity_id,
      entity: { kind: "communication", id: c.id },
    });
    await notifyStaff(db, ["founder", "executive", "operator"], { kind: "communication", title: `Email ${DELIVERY_LABEL[next].toLowerCase()}: ${c.to_address}`, body: `"${c.subject.slice(0, 160)}" was not delivered. Check the address or contact them another way.`, href: c.project_id ? `/workspace/projects/${c.project_id}` : "/workspace/automation" });
  }
  return { status: "processed", detail: `${cur ?? "none"} → ${next}` };
}

/** Verify (Svix), de-duplicate and apply one Resend webhook delivery. */
export async function receiveResendWebhook(
  db: Db,
  rawBody: string,
  headers: { id: string | null; timestamp: string | null; signature: string | null },
  opts: { secret?: string | null; nowSec?: number } = {},
): Promise<{ status: number; body: Record<string, unknown> }> {
  const secret = opts.secret === undefined ? process.env.RESEND_WEBHOOK_SECRET?.trim() : opts.secret;
  const v = verifySvixSignature(rawBody, headers, secret, { nowSec: opts.nowSec });
  if (!v.ok) return { status: v.reason === "not_configured" ? 503 : 400, body: { ok: false, error: v.reason } };
  let payload: { type?: string; created_at?: string; data?: { email_id?: string; bounce?: { message?: string; type?: string }; failed?: { reason?: string } } };
  try {
    payload = JSON.parse(rawBody);
    if (typeof payload?.type !== "string") throw new Error("shape");
  } catch {
    return { status: 400, body: { ok: false, error: "malformed" } };
  }
  const meta = { provider: "resend", externalId: headers.id!, type: payload.type!, signedAt: v.timestamp };
  try {
    const out = await db.tx(async (tx) => {
      const claim = await claimWebhook(tx, meta);
      if (claim.result === "duplicate") return { duplicate: true, status: "duplicate", detail: "already processed" };
      const r = payload.data?.email_id
        ? await applyDeliveryEvent(tx, { type: payload.type!, emailId: payload.data.email_id, at: payload.created_at ?? null, reason: payload.data.bounce?.message ?? payload.data.failed?.reason ?? null, bounceType: payload.data.bounce?.type ?? null })
        : { status: "ignored" as const, detail: "no email id" };
      await finishWebhook(tx, claim.ledgerId, r.status, r.detail);
      return { duplicate: false, ...r };
    });
    return { status: 200, body: { ok: true, ...out } };
  } catch (e) {
    await recordWebhookFailure(db, meta, e instanceof Error ? e.message : String(e)).catch(() => undefined);
    return { status: 500, body: { ok: false, error: "processing_failed" } };
  }
}

/** In-app notifications for staff. Always internal, always allowed. */
export async function notifyStaff(db: Db, roles: string[], n: { kind: string; title: string; body?: string; href?: string }, onlyUserId?: string | null) {
  // Delegates to the notification center (categories, aggregation, preferences).
  const { notify } = await import("./notifications");
  const category = ({ inquiry: "commercial", proposal: "commercial", approval: "client", escalation: "critical", "project.created": "routine", message: "client" } as const)[n.kind] ?? "info";
  const action = ({ inquiry: "Review and assign an owner", escalation: "Unblock the project", message: "Reply to the client" } as Record<string, string>)[n.kind] ?? null;
  const project = n.href?.match(/\/workspace\/projects\/([\w-]+)/)?.[1];
  const opportunity = n.href?.match(/\/workspace\/opportunities\/([\w-]+)/)?.[1];
  const r = await notify(db, {
    ...(onlyUserId ? { userIds: [onlyUserId] } : { roles }),
    category,
    kind: n.kind,
    title: n.title,
    body: n.body ?? null,
    href: n.href ?? null,
    action,
    reason: onlyUserId ? "You own this record." : `Sent to ${roles.join(", ")}.`,
    entity: project ? { kind: "project", id: project } : opportunity ? { kind: "opportunity", id: opportunity } : null,
    refs: { projectId: project ?? null, opportunityId: opportunity ?? null },
    dedupeKey: `${n.kind}:${n.href ?? ""}:${n.title}`,
    // A repeat of a client message, escalation or inquiry is new information; a repeat view is not.
    material: ["message", "escalation", "inquiry"].includes(n.kind),
  });
  return r.recipients.length;
}
