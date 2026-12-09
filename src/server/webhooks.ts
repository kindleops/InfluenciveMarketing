import { createHmac, timingSafeEqual } from "node:crypto";
import type { Db } from "./db";
import { id, now } from "./db";

/**
 * Inbound webhook verification and the replay ledger.
 *
 * Every provider that calls us signs the raw request body. Nothing in a
 * webhook is trusted until its signature verifies against our secret, its
 * timestamp is inside the tolerance window, and its delivery id has not been
 * processed before (`webhook_events (provider, external_id)` is unique).
 *
 *   Stripe   `Stripe-Signature: t=<unix>,v1=<hex HMAC-SHA256(secret, "t.body")>`
 *            (several v1 entries may appear during secret rotation)
 *   Svix     (Resend) `svix-id`, `svix-timestamp`,
 *            `svix-signature: v1,<base64 HMAC-SHA256(key, "id.timestamp.body")>`
 *            where key is the base64-decoded part of `whsec_…`; space-separated
 *            entries during rotation.
 *
 * Comparisons are constant-time. A signature is never logged.
 */

export const DEFAULT_TOLERANCE_SECONDS = 300;

export type VerifyResult = { ok: true; timestamp: number; reason?: undefined } | { ok: false; reason: "not_configured" | "missing" | "malformed" | "stale" | "mismatch" };

export function hmacSha256(key: string | Buffer, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

/** Constant-time equality for two byte strings of any length. */
export function safeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) {
    // Still spend the comparison so length is the only thing that leaks.
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

function withinTolerance(ts: number, toleranceSec: number, nowSec: number) {
  return Number.isFinite(ts) && Math.abs(nowSec - ts) <= toleranceSec;
}

/** Generic: verify `HMAC-SHA256(secret, signedPayload)` against any of the given hex or base64 signatures. */
export function verifyHmac(secret: string | Buffer, signedPayload: string, candidates: string[], encoding: "hex" | "base64"): boolean {
  const expected = hmacSha256(secret, signedPayload);
  let match = false;
  for (const c of candidates) {
    let given: Buffer;
    try {
      given = Buffer.from(c, encoding);
    } catch {
      continue;
    }
    // Evaluate every candidate; never short-circuit on the first match.
    if (safeEqual(expected, given)) match = true;
  }
  return match;
}

export function verifyStripeSignature(rawBody: string, header: string | null | undefined, secret: string | null | undefined, opts: { toleranceSec?: number; nowSec?: number } = {}): VerifyResult {
  if (!secret) return { ok: false, reason: "not_configured" };
  if (!header) return { ok: false, reason: "missing" };
  let t = NaN;
  const v1: string[] = [];
  for (const part of header.split(",")) {
    const i = part.indexOf("=");
    if (i < 1) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k === "t") t = Number(v);
    else if (k === "v1" && /^[0-9a-f]{64}$/i.test(v)) v1.push(v);
  }
  if (!Number.isFinite(t) || !v1.length) return { ok: false, reason: "malformed" };
  const nowSec = opts.nowSec ?? Math.floor(Date.now() / 1000);
  if (!verifyHmac(secret, `${t}.${rawBody}`, v1, "hex")) return { ok: false, reason: "mismatch" };
  if (!withinTolerance(t, opts.toleranceSec ?? DEFAULT_TOLERANCE_SECONDS, nowSec)) return { ok: false, reason: "stale" };
  return { ok: true, timestamp: t };
}

/** The signing key inside a Svix `whsec_…` secret. */
export function svixKey(secret: string): Buffer {
  return Buffer.from(secret.startsWith("whsec_") ? secret.slice(6) : secret, "base64");
}

export function verifySvixSignature(
  rawBody: string,
  headers: { id: string | null | undefined; timestamp: string | null | undefined; signature: string | null | undefined },
  secret: string | null | undefined,
  opts: { toleranceSec?: number; nowSec?: number } = {},
): VerifyResult {
  if (!secret) return { ok: false, reason: "not_configured" };
  if (!headers.id || !headers.timestamp || !headers.signature) return { ok: false, reason: "missing" };
  const t = Number(headers.timestamp);
  const sigs = headers.signature
    .split(" ")
    .map((s) => s.trim())
    .filter((s) => s.startsWith("v1,"))
    .map((s) => s.slice(3));
  if (!/^\d+$/.test(headers.timestamp) || !sigs.length) return { ok: false, reason: "malformed" };
  const nowSec = opts.nowSec ?? Math.floor(Date.now() / 1000);
  if (!verifyHmac(svixKey(secret), `${headers.id}.${headers.timestamp}.${rawBody}`, sigs, "base64")) return { ok: false, reason: "mismatch" };
  if (!withinTolerance(t, opts.toleranceSec ?? DEFAULT_TOLERANCE_SECONDS, nowSec)) return { ok: false, reason: "stale" };
  return { ok: true, timestamp: t };
}

/* ---- Signing helpers (tests and local fixtures only) ---------------------- */

export function signStripe(rawBody: string, secret: string, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${hmacSha256(secret, `${t}.${rawBody}`).toString("hex")}`;
}

export function signSvix(rawBody: string, msgId: string, secret: string, t = Math.floor(Date.now() / 1000)) {
  return { id: msgId, timestamp: String(t), signature: `v1,${hmacSha256(svixKey(secret), `${msgId}.${t}.${rawBody}`).toString("base64")}` };
}

/* ---- Replay ledger -------------------------------------------------------- */

export type LedgerStatus = "processed" | "ignored" | "failed";

/**
 * Claim a delivery in the ledger. Call inside the same transaction as the
 * processing so a failure rolls the claim back and the provider's retry can
 * process it again.
 *
 *   new        first time seen (or a previous attempt failed): process it
 *   duplicate  already processed or ignored: acknowledge, change nothing
 */
export async function claimWebhook(db: Db, w: { provider: string; externalId: string; type: string; signedAt?: number | null }): Promise<{ result: "new" | "duplicate"; ledgerId: string }> {
  const ledgerId = id("whk");
  const signed = w.signedAt ? new Date(w.signedAt * 1000).toISOString() : null;
  const r = await db.run(
    "INSERT INTO webhook_events (id, provider, external_id, type, received_at, signed_at, status, detail) VALUES (?,?,?,?,?,?, 'processed', NULL) ON CONFLICT (provider, external_id) DO NOTHING",
    [ledgerId, w.provider, w.externalId.slice(0, 200), w.type.slice(0, 100), now(), signed],
  );
  if (r.changes) return { result: "new", ledgerId };
  const existing = await db.get<{ id: string; status: string }>("SELECT id, status FROM webhook_events WHERE provider = ? AND external_id = ?", [w.provider, w.externalId.slice(0, 200)]);
  if (existing?.status === "failed") {
    // A failed attempt may be retried by the provider: take it over.
    const took = await db.run("UPDATE webhook_events SET status = 'processed', detail = NULL, received_at = ? WHERE id = ? AND status = 'failed'", [now(), existing.id]);
    if (took.changes) return { result: "new", ledgerId: existing.id };
  }
  return { result: "duplicate", ledgerId: existing?.id ?? ledgerId };
}

export async function finishWebhook(db: Db, ledgerId: string, status: LedgerStatus, detail?: string | null) {
  await db.run("UPDATE webhook_events SET status = ?, detail = ? WHERE id = ?", [status, detail?.slice(0, 1000) ?? null, ledgerId]);
}

/** Record a delivery whose processing threw (outside the rolled-back transaction), so it is visible and retryable. */
export async function recordWebhookFailure(db: Db, w: { provider: string; externalId: string; type: string; signedAt?: number | null }, detail: string) {
  await db.run(
    "INSERT INTO webhook_events (id, provider, external_id, type, received_at, signed_at, status, detail) VALUES (?,?,?,?,?,?, 'failed', ?) ON CONFLICT (provider, external_id) DO UPDATE SET status = 'failed', detail = excluded.detail, received_at = excluded.received_at",
    [id("whk"), w.provider, w.externalId.slice(0, 200), w.type.slice(0, 100), now(), w.signedAt ? new Date(w.signedAt * 1000).toISOString() : null, detail.slice(0, 1000)],
  );
}

/** Last delivery per provider and outcome counts, for sync-status displays. */
export async function webhookStatus(db: Db, provider: string) {
  const [last, counts] = await Promise.all([
    db.get<{ type: string; status: string; received_at: string; detail: string | null }>("SELECT type, status, received_at, detail FROM webhook_events WHERE provider = ? ORDER BY received_at DESC LIMIT 1", [provider]),
    db.all<{ status: string; n: number | string }>("SELECT status, COUNT(*) AS n FROM webhook_events WHERE provider = ? GROUP BY status", [provider]),
  ]);
  const c = (s: string) => Number(counts.find((x) => x.status === s)?.n ?? 0);
  return { last: last ?? null, processed: c("processed"), ignored: c("ignored"), failed: c("failed") };
}
