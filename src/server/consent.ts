/**
 * Marketing consent and suppression (migration 0011; Phase II commerce
 * design §3.7 and phase 0; Labs doc 40).
 *
 * - One ledger for every brand: purpose 'marketing', scope = brand.
 * - Double opt-in: a request is 'pending' until the person follows the
 *   confirmation link; only then is it 'granted' (confirmed_at).
 * - Every row keeps the wording's version and SHA-256, the method, the
 *   source and evidence as keyed hashes only (IP, user agent; HMAC from
 *   auth/evidence.ts; rows written earlier keep plain SHA-256 values).
 * - Consents and suppressions are keyed to the address that gave them, not
 *   to an account: an unsubscribe or a bounce must still hold after the
 *   account changes its email or is deleted (user_id is set null then), and
 *   consent given for one address never carries over to another. An account
 *   that moves to a new address starts with no marketing consent there.
 * - Withdrawal is immediate, works signed out from a link (and by RFC 8058
 *   one-click POST from the List-Unsubscribe header), and adds an
 *   'unsubscribe' suppression for that scope. Hard bounces and complaints
 *   (the Resend webhook) suppress 'all'.
 * - Link tokens are signed, not stored: HMAC-SHA256 with a subkey derived
 *   from APP_ENCRYPTION_KEY, naming only a consent id (no address in URLs).
 *
 * Marketing email is OFF. canSendMarketing() needs every one of:
 *   1. the switch MARKETING_EMAIL=on (a test-only switch: it reads as unset
 *      in a production deployment, so production needs a reviewed code
 *      change on top of the locks below);
 *   2. the policy action communication.marketing allowing this person; it is
 *      'deny' by default and can never be set to 'auto' (policy.setPolicy);
 *   3. the founder decision act.promotional_email recorded as approved;
 *   4. a granted, confirmed consent for the address and scope;
 *   5. no suppression for the address in that scope or in 'all'.
 * comms.sendEmail calls it for every 'marketing' message, so no caller can
 * skip it. The provider switch (OUTBOUND_EMAIL) and test-company rules apply
 * as well.
 */
import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";
import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import { SYSTEM } from "./auth/users";
import { sha256 } from "./auth/password";
import { appEncryptionKey } from "./auth/mfa";
import { siteOrigin } from "./auth/recovery";
import { decide } from "./policy";
import { testOnly } from "./env-guard";
import { hit } from "./ratelimit";
import { record } from "./activity";
import { sendEmail } from "./comms";
import { normaliseEmail, assertVerified, rateKeyEmail, UserFacingError } from "./customers";
import { evidenceHash } from "./auth/evidence";
import { cleanIp, ipBucket } from "./auth/client-ip";
import { brand } from "../config/brand";

export const SCOPES = ["labs", "studio", "intelligence", "marketplace", "academy", "consulting"] as const;
export type Scope = (typeof SCOPES)[number];
export type SuppressionScope = Scope | "all";
export type ConsentMethod = "form" | "account" | "staff";
export type ConsentStatus = "pending" | "granted" | "withdrawn";
export type SuppressionReason = "unsubscribe" | "hard_bounce" | "complaint" | "manual";

export const isScope = (s: unknown): s is Scope => typeof s === "string" && (SCOPES as readonly string[]).includes(s);

export const SCOPE_LABEL: Record<Scope, string> = {
  labs: `${brand.name} Labs`,
  studio: `${brand.name} Studio`,
  intelligence: `${brand.name} Intelligence`,
  marketplace: `${brand.name} Marketplace`,
  academy: `${brand.name} Academy`,
  consulting: `${brand.name} consulting`,
};

/**
 * The words a person agrees to, per scope. A change of wording is a new
 * version; rows keep the version and the hash of the exact text shown.
 * Draft wording for counsel review (COUNSEL-BRIEF.md); nothing is sent.
 */
export const WORDING_VERSION = "2026-12-15.v1";
export function consentWording(scope: Scope) {
  return `Email me about new resources and products from ${SCOPE_LABEL[scope]}, at most twice a month. I can unsubscribe at any time from any email or from my account.`;
}
export const wordingHash = (scope: Scope) => sha256(consentWording(scope));

export const CONFIRM_DAYS = 7;
export const LIMITS = { requestPerEmail: [3, 3600], requestPerIp: [20, 3600] } as const;

/* ---- Signed links ------------------------------------------------------------------- */

type LinkKind = "c" | "u"; // confirm, unsubscribe

function linkKey(): Buffer {
  return Buffer.from(hkdfSync("sha256", appEncryptionKey(), Buffer.alloc(0), Buffer.from("consent-links:v1"), 32));
}

function sign(kind: LinkKind, consentId: string, exp: number) {
  return createHmac("sha256", linkKey()).update(`${kind}.${consentId}.${exp}`).digest("base64url");
}

/** A link token: kind, consent id, expiry (0 = none), signature. */
export function linkToken(kind: LinkKind, consentId: string, ttlMs?: number) {
  const exp = ttlMs ? Math.floor((Date.now() + ttlMs) / 1000) : 0;
  return `${kind}.${consentId}.${exp}.${sign(kind, consentId, exp)}`;
}

export function readLinkToken(raw: unknown, kind: LinkKind): string | null {
  if (typeof raw !== "string" || raw.length > 200) return null;
  const m = /^([cu])\.(cns_[A-Za-z0-9_-]{8,40})\.(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(raw);
  if (!m || m[1] !== kind) return null;
  const exp = Number(m[3]);
  const want = Buffer.from(sign(kind, m[2], exp));
  const got = Buffer.from(m[4]);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  if (exp && exp * 1000 < Date.now()) return null;
  return m[2];
}

export const unsubscribeUrl = (consentId: string) => `${siteOrigin()}/account/unsubscribe/${linkToken("u", consentId)}`;
/** The RFC 8058 one-click endpoint for the List-Unsubscribe header (POST, no page). */
export const oneClickUrl = (consentId: string) => `${siteOrigin()}/api/commerce/unsubscribe/${linkToken("u", consentId)}`;

/* ---- Rows ---------------------------------------------------------------------------- */

export type ConsentRow = {
  id: string;
  email: string;
  user_id: string | null;
  contact_id: string | null;
  purpose: "marketing";
  scope: Scope;
  status: ConsentStatus;
  wording_version: string;
  wording_hash: string;
  method: ConsentMethod;
  source: string | null;
  evidence: string | null;
  requested_at: string;
  confirmed_at: string | null;
  withdrawn_at: string | null;
  withdrawn_via: string | null;
};

/** The current consent for an address and scope (the latest row). */
export async function currentConsent(db: Db, email: string, scope: Scope): Promise<ConsentRow | null> {
  return (await db.get<ConsentRow>("SELECT * FROM consents WHERE email = ? AND purpose = 'marketing' AND scope = ? ORDER BY requested_at DESC, id DESC LIMIT 1", [email, scope])) ?? null;
}

export async function suppressionsFor(db: Db, email: string) {
  return db.all<{ scope: SuppressionScope; reason: SuppressionReason; created_at: string }>("SELECT scope, reason, created_at FROM suppressions WHERE email = ? ORDER BY created_at", [email]);
}

/** Add a suppression (idempotent per address and scope; the first reason stands). */
export async function suppress(db: Db, emailRaw: string, scope: SuppressionScope, reason: SuppressionReason, source: string) {
  const email = normaliseEmail(emailRaw) ?? emailRaw.trim().toLowerCase();
  await db.run("INSERT INTO suppressions (id, email, scope, reason, source, created_at) VALUES (?,?,?,?,?,?) ON CONFLICT (email, scope) DO NOTHING", [id("sup"), email, scope, reason, source.slice(0, 200), now()]);
  if (scope === "all") {
    await db.run("UPDATE consents SET status = 'withdrawn', withdrawn_at = ?, withdrawn_via = ? WHERE email = ? AND status <> 'withdrawn'", [now(), reason, email]);
  }
}

/* ---- Request, confirm, withdraw ---------------------------------------------------- */

export type ConsentRequest = {
  email: unknown;
  scope: unknown;
  method: ConsentMethod;
  source: string;
  userId?: string | null;
  contactId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
};

export const REQUEST_MESSAGE = "Check your inbox to confirm. Nothing is sent to you until you do.";

/**
 * Record a pending consent and email a confirmation link (double opt-in).
 * The answer is the same whatever the state of the address. A suppression
 * for complaints or hard bounces ('all') is never lifted from here.
 */
export async function requestConsent(db: Db, r: ConsentRequest): Promise<{ ok: true; message: string; internal?: string } | { ok: false; error: string }> {
  const email = normaliseEmail(r.email);
  if (!email) return { ok: false, error: "Enter a valid email address." };
  if (!isScope(r.scope)) return { ok: false, error: "Unknown subscription." };
  const scope = r.scope;
  const ip = cleanIp(r.ip);
  // Per-IP only when the IP is known; the per-address limit always applies.
  const bucket = ipBucket(ip);
  const ipOk = bucket ? await hit(db, `consent:ip:${sha256(bucket)}`, ...LIMITS.requestPerIp) : true;
  const emailOk = await hit(db, `consent:email:${sha256(rateKeyEmail(email))}`, ...LIMITS.requestPerEmail);
  if (!ipOk) return { ok: false, error: "Too many attempts. Try again later." };
  if (!emailOk) return { ok: true, message: REQUEST_MESSAGE, internal: "limited" };
  const blocked = (await suppressionsFor(db, email)).some((s) => s.scope === "all" && s.reason !== "unsubscribe" && s.reason !== "manual");
  if (blocked) return { ok: true, message: REQUEST_MESSAGE, internal: "suppressed" };
  const cur = await currentConsent(db, email, scope);
  if (cur?.status === "granted") return { ok: true, message: REQUEST_MESSAGE, internal: "already" };
  const t = now();
  const consentId = id("cns");
  const evidence = { ipHash: evidenceHash(ip), userAgentHash: evidenceHash(r.userAgent ? r.userAgent.slice(0, 300) : null) };
  await db.tx(async (tx) => {
    // A newer request replaces an unconfirmed one: only the latest pending link works.
    await tx.run("UPDATE consents SET status = 'withdrawn', withdrawn_at = ?, withdrawn_via = 'superseded' WHERE email = ? AND purpose = 'marketing' AND scope = ? AND status = 'pending'", [t, email, scope]);
    await tx.run(
      "INSERT INTO consents (id, email, user_id, contact_id, purpose, scope, status, wording_version, wording_hash, method, source, evidence, requested_at) VALUES (?,?,?,?, 'marketing', ?, 'pending', ?,?,?,?,?,?)",
      [consentId, email, r.userId ?? null, r.contactId ?? null, scope, WORDING_VERSION, wordingHash(scope), r.method, r.source.slice(0, 200), JSON.stringify(evidence), t],
    );
  });
  const token = linkToken("c", consentId, CONFIRM_DAYS * 86_400_000);
  const link = `${siteOrigin()}/account/email/confirm/${token}`;
  await sendEmail(db, SYSTEM, {
    purpose: "transactional",
    to: email,
    subject: `Confirm your subscription to ${SCOPE_LABEL[scope]}`,
    body: `You asked to receive email from ${SCOPE_LABEL[scope]}. You agreed to this:\n\n"${consentWording(scope)}"\n\nConfirm within ${CONFIRM_DAYS} days:\n${link}\n\nIf you didn't ask for this, ignore this email: nothing will be sent.`,
    secrets: [token],
  });
  await record(db, SYSTEM, { kind: "consent.requested", summary: `Marketing consent requested for ${scope} (${r.method}).`, entity: { kind: "consent", id: consentId } });
  return { ok: true, message: REQUEST_MESSAGE, internal: "pending" };
}

/** The confirmation link (double opt-in). Only a pending, unexpired request is granted. */
export async function confirmConsent(db: Db, token: unknown): Promise<{ ok: true; scope: Scope } | { ok: false; error: string }> {
  const consentId = readLinkToken(token, "c");
  const dead = { ok: false as const, error: "This confirmation link has expired or was already used." };
  if (!consentId) return dead;
  const c = await db.get<ConsentRow>("SELECT * FROM consents WHERE id = ?", [consentId]);
  if (!c || c.status !== "pending") return dead;
  const t = now();
  const claimed = await db.run("UPDATE consents SET status = 'granted', confirmed_at = ? WHERE id = ? AND status = 'pending'", [t, consentId]);
  if (claimed.changes !== 1) return dead;
  // Their own, newer choice lifts their earlier unsubscribe for this scope (never a bounce or complaint).
  await db.run("DELETE FROM suppressions WHERE email = ? AND scope = ? AND reason = 'unsubscribe'", [c.email, c.scope]);
  await record(db, SYSTEM, { kind: "consent.granted", summary: `Marketing consent confirmed for ${c.scope}.`, entity: { kind: "consent", id: consentId } });
  return { ok: true, scope: c.scope };
}

/** What an unsubscribe link points at, for the page that shows the button. */
export async function unsubscribeTarget(db: Db, token: unknown): Promise<{ scope: Scope; withdrawn: boolean } | null> {
  const consentId = readLinkToken(token, "u");
  if (!consentId) return null;
  const c = await db.get<{ scope: Scope; status: ConsentStatus }>("SELECT scope, status FROM consents WHERE id = ?", [consentId]);
  return c ? { scope: c.scope, withdrawn: c.status === "withdrawn" } : null;
}

/** Withdraw by link (signed out, or one-click). Idempotent; suppresses the scope. */
export async function withdrawByToken(db: Db, token: unknown, via: "link" | "one_click"): Promise<{ ok: true; scope: Scope } | { ok: false }> {
  const consentId = readLinkToken(token, "u");
  if (!consentId) return { ok: false };
  const c = await db.get<ConsentRow>("SELECT * FROM consents WHERE id = ?", [consentId]);
  if (!c) return { ok: false };
  await withdraw(db, c.email, c.scope, via);
  return { ok: true, scope: c.scope };
}

async function withdraw(db: Db, email: string, scope: Scope, via: string) {
  const t = now();
  await db.run("UPDATE consents SET status = 'withdrawn', withdrawn_at = ?, withdrawn_via = ? WHERE email = ? AND purpose = 'marketing' AND scope = ? AND status <> 'withdrawn'", [t, via, email, scope]);
  await suppress(db, email, scope, "unsubscribe", `consent:${via}`);
  await record(db, SYSTEM, { kind: "consent.withdrawn", summary: `Marketing consent withdrawn for ${scope} (${via}).`, detail: { scope, via } });
}

/* ---- The signed-in account ----------------------------------------------------------- */

export type Preference = { scope: Scope; label: string; wording: string; status: ConsentStatus | "none"; suppressed: SuppressionReason | null; since: string | null };

export async function preferences(db: Db, actor: Actor): Promise<Preference[]> {
  if (actor.kind !== "customer") throw new UserFacingError("Email preferences are for customer accounts.");
  const sup = await suppressionsFor(db, actor.email);
  const out: Preference[] = [];
  for (const scope of SCOPES) {
    const c = await currentConsent(db, actor.email, scope);
    const s = sup.find((x) => x.scope === scope) ?? sup.find((x) => x.scope === "all");
    out.push({ scope, label: SCOPE_LABEL[scope], wording: consentWording(scope), status: c?.status ?? "none", suppressed: s?.reason ?? null, since: c?.confirmed_at ?? c?.requested_at ?? null });
  }
  return out;
}

/** A verified customer asks to subscribe from the account: still double opt-in. */
export async function requestFromAccount(db: Db, actor: Actor, scope: unknown, meta: { ip?: string | null; userAgent?: string | null } = {}) {
  assertVerified(actor);
  return requestConsent(db, { email: actor.email, scope, method: "account", source: "account:/account/email", userId: actor.id, ip: meta.ip, userAgent: meta.userAgent });
}

export async function withdrawFromAccount(db: Db, actor: Actor, scope: unknown) {
  if (actor.kind !== "customer") throw new UserFacingError("Email preferences are for customer accounts.");
  if (!isScope(scope)) throw new UserFacingError("Unknown subscription.");
  await withdraw(db, actor.email, scope, "account");
}

/* ---- The send gate ------------------------------------------------------------------- */

export const MARKETING_DECISION = "act.promotional_email";
export const marketingSwitchOn = () => testOnly("MARKETING_EMAIL") === "on";

export type MarketingGate = { allowed: boolean; reasons: string[]; consentId: string | null };

/**
 * May this person (a staff actor sending a campaign) send marketing email to
 * this address in this scope now? Every lock is checked and every missing
 * one named.
 */
export async function canSendMarketing(db: Db, emailRaw: string, scope: unknown, actor: Actor = SYSTEM): Promise<MarketingGate> {
  const reasons: string[] = [];
  const email = normaliseEmail(emailRaw);
  if (!email) return { allowed: false, reasons: ["Not a valid email address."], consentId: null };
  if (!isScope(scope)) return { allowed: false, reasons: ["Unknown scope."], consentId: null };
  if (!marketingSwitchOn()) reasons.push("Marketing email is switched off (MARKETING_EMAIL).");
  const d = await decide(db, "communication.marketing", actor.kind === "staff" ? actor.role : null);
  if (!d.allowed || d.mode === "auto") reasons.push(`Policy: ${d.reason}`);
  const fd = await db.get<{ status: string }>("SELECT status FROM founder_decisions WHERE key = ?", [MARKETING_DECISION]);
  if (fd?.status !== "approved") reasons.push(`The founder decision ${MARKETING_DECISION} is not approved.`);
  const c = await currentConsent(db, email, scope);
  if (!c || c.status !== "granted" || !c.confirmed_at) reasons.push("No confirmed consent for this address and scope.");
  const sup = (await suppressionsFor(db, email)).filter((s) => s.scope === scope || s.scope === "all");
  if (sup.length) reasons.push(`Suppressed (${sup.map((s) => `${s.scope}: ${s.reason}`).join(", ")}).`);
  return { allowed: reasons.length === 0, reasons, consentId: c?.status === "granted" ? c.id : null };
}

/** Delivery problems reported by the provider's verified webhook. */
export async function suppressFromDelivery(db: Db, e: { email: string; state: "bounced" | "complained"; bounceType?: string | null; source: string }) {
  if (e.state === "complained") return suppress(db, e.email, "all", "complaint", e.source);
  // Resend reports permanent bounces as email.bounced; a type saying temporary is not suppressed.
  if (e.bounceType && /transient|temporary|soft/i.test(e.bounceType)) return;
  return suppress(db, e.email, "all", "hard_bounce", e.source);
}

export const consentEvidence = (row: ConsentRow) => json<{ ipHash: string | null; userAgentHash: string | null }>(row.evidence, { ipHash: null, userAgentHash: null });
