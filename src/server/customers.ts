/**
 * Customer identity: the self-serve buyer of the one Ascervon platform
 * (Phase II commerce design §3.1, Labs doc 40). One users table: a customer
 * is a `users` row of kind 'customer' that owns one organisation of origin
 * 'self_serve'. Staff and client access stay invitation-only; nothing here
 * creates, upgrades to or touches a staff or client account.
 *
 * - Signup answers the same way whether or not the email already has an
 *   account. A new address gets a verification link; an existing one gets
 *   a "you already have an account" email instead. Work is comparable on
 *   both paths (the password is always hashed).
 * - Rate limits per address (IP hash) and per email, in the database.
 * - Tokens (verification, email change): 32 random bytes, stored only as
 *   SHA-256 in email_tokens, single use (consumed_at, conditional update),
 *   expiring, one live token per user and purpose (issuing invalidates the
 *   previous one), issuing rate limited.
 * - Email goes only through comms.sendEmail (policy, provider switch, test
 *   companies never emailed). With no provider configured it is recorded,
 *   not sent; the link token is withheld from the recorded copy outside
 *   development and test deployments.
 * - A registration is not a lead: no CRM contact or opportunity is created.
 *
 * What verification gates (decided here, enforced by requireCustomer({
 * verified: true }) and by the functions below): an unverified customer may
 * sign in, see the overview, change their name, resend the verification
 * link and change their email address (which verifies the new one). Saving
 * items, marketing consent from the account, downloads and checkout require
 * a verified address.
 */
import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor, UserRow } from "./auth/users";
import { findUserByEmail, SYSTEM } from "./auth/users";
import { hashPassword, passwordProblem, sha256, token, verifyPassword } from "./auth/password";
import { siteOrigin } from "./auth/recovery";
import { Forbidden } from "./auth/roles";
import { hit } from "./ratelimit";
import { record } from "./activity";
import { sendEmail } from "./comms";
import { brand } from "../config/brand";

export type Customer = Extract<Actor, { kind: "customer" }>;
export type TokenPurpose = "verify_email" | "change_email";

export const VERIFY_HOURS = 24;
export const CHANGE_EMAIL_MINUTES = 60;
const TOKEN_TTL_MS: Record<TokenPurpose, number> = { verify_email: VERIFY_HOURS * 3_600_000, change_email: CHANGE_EMAIL_MINUTES * 60_000 };

/** Rate limits: [max, window seconds]. */
export const LIMITS = {
  signupPerIp: [10, 3600],
  signupPerEmail: [3, 3600],
  tokenPerUser: [5, 3600],
  resendPerUser: [3, 3600],
  emailChangePerUser: [5, 3600],
  profilePerUser: [30, 3600],
} as const;

export const SIGNUP_MESSAGE = `Check your inbox. If this address can be registered, we've sent a link to confirm it; it works for ${VERIFY_HOURS} hours. If you already have an account, the email explains how to sign in instead.`;
export const EMAIL_CHANGE_MESSAGE = `If that address can be used, a confirmation link is on its way to it. It works for ${CHANGE_EMAIL_MINUTES} minutes; your current address stays until you follow it.`;

export class TooManyAttempts extends Error {
  constructor() {
    super("Too many attempts. Wait a while and try again.");
  }
}

/* ---- Input hygiene ------------------------------------------------------------ */

const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;

/** Lower-cased, NFKC, trimmed; null if it is not a plausible single address. */
export function normaliseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const e = raw.normalize("NFKC").trim().toLowerCase();
  if (e.length < 6 || e.length > 254 || CONTROL.test(e)) return null;
  if (!/^[^\s@"<>(),;:\\[\]]+@[^\s@"<>(),;:\\[\]]+\.[a-z0-9-]{2,}$/.test(e)) return null;
  if (e.split("@")[0].length > 64) return null;
  return e;
}

/** A display name: 1 to 120 characters, single-spaced, no control characters. */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const n = raw.normalize("NFKC").replace(/\s+/g, " ").trim();
  if (!n || n.length > 120 || CONTROL.test(n) || /[<>]/.test(n)) return null;
  return n;
}

/** Where a signup came from: a short key, or 'direct'. */
export function cleanSignupSource(raw: unknown): string {
  return typeof raw === "string" && /^[a-z0-9][a-z0-9_.-]{0,39}$/.test(raw) ? raw : "direct";
}

const DETAIL_TEXT = /^[\w .,:/+@-]{1,100}$/;
const DETAIL_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/**
 * Attribution for a signup: only known keys, each validated and length
 * limited; anything else is dropped. Returns null when nothing is left.
 *   path       the same-site page the signup started from
 *   referrer   the referring site's host name only (never the full URL)
 *   resource   the free resource that prompted it (a slug path)
 *   utm_*      campaign fields
 */
export function cleanSignupDetail(raw: unknown): Record<string, string> | null {
  let input: unknown = raw;
  if (typeof raw === "string") {
    if (raw.length > 2000) return null;
    try {
      input = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const o = input as Record<string, unknown>;
  const out: Record<string, string> = {};
  if (typeof o.path === "string" && /^\/(?!\/)[\w\-./~]{0,199}$/.test(o.path)) out.path = o.path;
  if (typeof o.referrer === "string" && o.referrer.length <= 500) {
    try {
      const host = new URL(o.referrer.includes("://") ? o.referrer : `https://${o.referrer}`).hostname.toLowerCase();
      if (/^[a-z0-9.-]{1,100}$/.test(host) && host.includes(".")) out.referrer = host;
    } catch {
      /* dropped */
    }
  }
  if (typeof o.resource === "string" && /^[a-z0-9][a-z0-9/-]{0,119}$/.test(o.resource)) out.resource = o.resource;
  for (const k of DETAIL_KEYS) {
    const v = o[k];
    if (typeof v === "string" && DETAIL_TEXT.test(v.trim())) out[k] = v.trim();
  }
  return Object.keys(out).length ? out : null;
}

/* ---- Tokens ---------------------------------------------------------------------- */

type TokenRow = { id: string; user_id: string; purpose: TokenPurpose; email: string; expires_at: string; consumed_at: string | null; user_email: string; status: string; kind: string };

/**
 * A new single-use token for a user and purpose. Invalidates the previous
 * live one. Null when the user has asked for too many in the last hour.
 */
export async function issueEmailToken(db: Db, userId: string, purpose: TokenPurpose, email: string, meta: { ipHash?: string | null } = {}): Promise<string | null> {
  const [max, windowS] = LIMITS.tokenPerUser;
  if (!(await hit(db, `email-token:${purpose}:${userId}`, max, windowS))) return null;
  const raw = token(32);
  const t = now();
  await db.tx(async (tx) => {
    await tx.run("UPDATE email_tokens SET consumed_at = ? WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL", [t, userId, purpose]);
    await tx.run("INSERT INTO email_tokens (id, user_id, purpose, token_hash, email, created_at, expires_at, ip_hash) VALUES (?,?,?,?,?,?,?,?)", [
      id("etk"),
      userId,
      purpose,
      sha256(raw),
      email,
      t,
      new Date(Date.now() + TOKEN_TTL_MS[purpose]).toISOString(),
      meta.ipHash ?? null,
    ]);
  });
  return raw;
}

/** The live token behind a raw value, without consuming it (for pages that show a confirm button). */
export async function peekEmailToken(db: Db, raw: string): Promise<{ purpose: TokenPurpose; email: string } | null> {
  const r = await liveToken(db, raw);
  return r ? { purpose: r.purpose, email: r.email } : null;
}

async function liveToken(db: Db, raw: unknown): Promise<TokenRow | null> {
  if (typeof raw !== "string" || raw.length < 20 || raw.length > 100 || !/^[A-Za-z0-9_-]+$/.test(raw)) return null;
  const r = await db.get<TokenRow>(
    "SELECT t.id, t.user_id, t.purpose, t.email, t.expires_at, t.consumed_at, u.email AS user_email, u.status, u.kind FROM email_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ?",
    [sha256(raw)],
  );
  if (!r || r.consumed_at || Date.parse(r.expires_at) < Date.now() || r.status !== "active" || r.kind !== "customer") return null;
  // A verification link is for the address it was sent to; it dies if the address changed since.
  if (r.purpose === "verify_email" && r.email !== r.user_email) return null;
  return r;
}

async function consume(db: Db, tokenId: string) {
  return (await db.run("UPDATE email_tokens SET consumed_at = ? WHERE id = ? AND consumed_at IS NULL", [now(), tokenId])).changes === 1;
}

/* ---- Email ---------------------------------------------------------------------- */

async function mail(db: Db, to: string, companyId: string | null, subject: string, body: string, secrets: string[] = []) {
  return sendEmail(db, SYSTEM, { purpose: "transactional", to, subject, body, companyId, secrets });
}

const accountLink = (path: string) => `${siteOrigin()}${path}`;

async function sendVerification(db: Db, u: { id: string; name: string; email: string }, companyId: string | null, raw: string) {
  const link = accountLink(`/account/verify/${raw}`);
  return mail(db, u.email, companyId, `Confirm your email for ${brand.name}`, `Hi ${u.name},\n\nConfirm this address to finish setting up your ${brand.name} account:\n${link}\n\nThe link works for ${VERIFY_HOURS} hours, once. If you didn't create an account, ignore this email and nothing happens.`, [raw]);
}

/* ---- Signup ----------------------------------------------------------------------- */

export type SignupInput = { email: unknown; name: unknown; password: unknown; ip?: string | null; source?: unknown; detail?: unknown };
export type SignupResult = { ok: true; message: string } | { ok: false; error: string };

/**
 * Self-signup. Creates only a customer, its self-serve organisation and an
 * owner membership. The answer never says whether the email was known.
 * `internal` (tests and logs only) says what actually happened.
 */
export async function signUp(db: Db, input: SignupInput): Promise<SignupResult & { internal?: "created" | "exists" | "limited" | "race" }> {
  const email = normaliseEmail(input.email);
  if (!email) return { ok: false, error: "Enter a valid email address." };
  const name = cleanName(input.name);
  if (!name) return { ok: false, error: "Enter your name (up to 120 characters)." };
  const password = typeof input.password === "string" ? input.password : "";
  const problem = passwordProblem(password);
  if (problem) return { ok: false, error: problem };

  const ipHash = sha256(input.ip || "unknown");
  const ipOk = await hit(db, `signup:ip:${ipHash}`, ...LIMITS.signupPerIp);
  const emailOk = await hit(db, `signup:email:${sha256(email)}`, ...LIMITS.signupPerEmail);
  if (!ipOk) return { ok: false, error: new TooManyAttempts().message, internal: "limited" };
  // Over the per-email limit the answer stays the same, but nothing is sent.
  if (!emailOk) return { ok: true, message: SIGNUP_MESSAGE, internal: "limited" };

  // Always hash: the existing-account path must cost about the same.
  const passwordHash = await hashPassword(password);
  const existing = await findUserByEmail(db, email);
  if (existing) {
    await alreadyRegistered(db, existing);
    return { ok: true, message: SIGNUP_MESSAGE, internal: "exists" };
  }

  const source = cleanSignupSource(input.source);
  const detail = cleanSignupDetail(input.detail);
  const userId = id("usr");
  const companyId = id("co");
  const t = now();
  try {
    await db.tx(async (tx) => {
      await tx.run("INSERT INTO users (id, email, name, kind, staff_role, password_hash, status, created_at, signup_source, signup_detail) VALUES (?,?,?, 'customer', NULL, ?, 'active', ?, ?, ?)", [
        userId,
        email,
        name,
        passwordHash,
        t,
        source,
        detail ? JSON.stringify(detail) : null,
      ]);
      await tx.run("INSERT INTO companies (id, name, status, origin, is_test, created_at, updated_at) VALUES (?, ?, 'prospect', 'self_serve', ?, ?, ?)", [companyId, name, isReservedEmail(email) ? 1 : 0, t, t]);
      await tx.run("INSERT INTO memberships (user_id, company_id, role, title, created_at) VALUES (?, ?, 'owner', NULL, ?)", [userId, companyId, t]);
    });
  } catch (e) {
    // A concurrent signup for the same address won the unique constraint: same answer.
    if (await findUserByEmail(db, email)) return { ok: true, message: SIGNUP_MESSAGE, internal: "race" };
    throw e;
  }
  await record(db, SYSTEM, { kind: "customer.signed_up", summary: `Self-serve account created (${source}).`, companyId, entity: { kind: "user", id: userId }, detail: { source, attribution: detail } });
  const raw = await issueEmailToken(db, userId, "verify_email", email, { ipHash });
  if (raw) await sendVerification(db, { id: userId, name, email }, companyId, raw);
  return { ok: true, message: SIGNUP_MESSAGE, internal: "created" };
}

const isReservedEmail = (email: string) => {
  const d = email.split("@")[1] ?? "";
  return /\.(invalid|test|example|localhost)$/.test(d) || /^(.+\.)?example\.(com|net|org)$/.test(d);
};

async function alreadyRegistered(db: Db, u: UserRow) {
  if (u.status !== "active" && u.status !== "invited") return;
  const where = u.kind === "customer" ? accountLink("/account/sign-in") : u.kind === "client" ? accountLink("/sign-in") : accountLink("/workspace/login");
  await mail(
    db,
    u.email,
    null,
    `You already have a ${brand.name} account`,
    `Hi ${u.name},\n\nSomeone (probably you) tried to create a new ${brand.name} account with this address. You already have one, so nothing was created.\n\nSign in here: ${where}\nForgot your password? ${accountLink("/account/forgot")}\n\nIf this wasn't you, you can ignore this email.`,
  );
}

/* ---- Sign-in ---------------------------------------------------------------------- */

/** Password check for the customer sign-in. Null on any failure, same cost either way; never signs in a staff or client account. */
export async function authenticateCustomer(db: Db, emailRaw: unknown, password: unknown): Promise<UserRow | null> {
  const email = normaliseEmail(emailRaw) ?? "";
  const user = email ? await findUserByEmail(db, email) : undefined;
  const ok = await verifyPassword(typeof password === "string" ? password.slice(0, 200) : "", user?.password_hash);
  if (!user || !ok || user.status !== "active" || user.kind !== "customer" || user.mfa_enabled_at) return null;
  await db.run("UPDATE users SET last_login_at = ? WHERE id = ?", [now(), user.id]);
  return user;
}

/* ---- Verification ---------------------------------------------------------------- */

/** Follow a link from an email: verify the address, or confirm an email change. */
export async function confirmEmailToken(db: Db, raw: unknown): Promise<{ ok: true; purpose: TokenPurpose; email: string } | { ok: false; error: string }> {
  const r = await liveToken(db, raw);
  const dead = { ok: false as const, error: "This link has expired or was already used." };
  if (!r || !(await consume(db, r.id))) return dead;
  if (r.purpose === "verify_email") {
    await db.run("UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ? AND email = ?", [now(), r.user_id, r.email]);
    await record(db, SYSTEM, { kind: "customer.email_verified", summary: "Customer email address verified.", entity: { kind: "user", id: r.user_id } });
    return { ok: true, purpose: r.purpose, email: r.email };
  }
  // change_email: the new address must still be free.
  try {
    const changed = await db.run("UPDATE users SET email = ?, email_verified_at = ? WHERE id = ? AND kind = 'customer'", [r.email, now(), r.user_id]);
    if (changed.changes !== 1) return dead;
  } catch {
    return { ok: false, error: "That address is already in use, so it couldn't be moved to this account." };
  }
  await db.run("UPDATE email_tokens SET consumed_at = ? WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [now(), r.user_id]);
  await record(db, SYSTEM, { kind: "customer.email_changed", summary: "Customer email address changed and verified.", entity: { kind: "user", id: r.user_id } });
  await mail(db, r.user_email, null, `Your ${brand.name} email address was changed`, `Hi,\n\nThe email address on your ${brand.name} account was changed from this address to another one. If you didn't do this, reset your password at ${accountLink("/account/forgot")} and contact us.`);
  return { ok: true, purpose: r.purpose, email: r.email };
}

/** A fresh verification link for a signed-in, unverified customer. */
export async function resendVerification(db: Db, actor: Customer, meta: { ip?: string | null } = {}): Promise<{ message: string }> {
  assertCustomer(actor);
  if (actor.verified) return { message: "Your email address is already confirmed." };
  const [max, w] = LIMITS.resendPerUser;
  if (!(await hit(db, `verify-resend:${actor.id}`, max, w))) throw new TooManyAttempts();
  const raw = await issueEmailToken(db, actor.id, "verify_email", actor.email, { ipHash: meta.ip ? sha256(meta.ip) : null });
  if (!raw) throw new TooManyAttempts();
  await sendVerification(db, actor, actor.companyId, raw);
  return { message: `A new link is on its way to ${actor.email}. It works for ${VERIFY_HOURS} hours; earlier links no longer work.` };
}

/* ---- Profile ---------------------------------------------------------------------- */

export function assertCustomer(actor: Actor | null | undefined): asserts actor is Customer {
  if (!actor || actor.kind !== "customer") throw new Forbidden("This is for customer accounts.");
}

/** Customer actions that need a confirmed address. */
export function assertVerified(actor: Actor | null | undefined): asserts actor is Customer {
  assertCustomer(actor);
  if (!actor.verified) throw new Forbidden("Confirm your email address first.");
}

export async function customerProfile(db: Db, actor: Customer) {
  assertCustomer(actor);
  const u = await db.get<{ name: string; email: string; email_verified_at: string | null; created_at: string; signup_source: string | null }>(
    "SELECT name, email, email_verified_at, created_at, signup_source FROM users WHERE id = ? AND kind = 'customer'",
    [actor.id],
  );
  if (!u) throw new Forbidden();
  return { name: u.name, email: u.email, verifiedAt: u.email_verified_at, createdAt: u.created_at, source: u.signup_source };
}

/** Name only. The email changes through a confirmation link (requestEmailChange). */
export async function updateProfile(db: Db, actor: Customer, input: { name: unknown }) {
  assertCustomer(actor);
  const name = cleanName(input.name);
  if (!name) throw new Error("Enter your name (up to 120 characters).");
  const [max, w] = LIMITS.profilePerUser;
  if (!(await hit(db, `profile:${actor.id}`, max, w))) throw new TooManyAttempts();
  await db.run("UPDATE users SET name = ? WHERE id = ? AND kind = 'customer'", [name, actor.id]);
  // The organisation of one carries the person's name; only the self-serve one.
  await db.run("UPDATE companies SET name = ?, updated_at = ? WHERE id = ? AND origin = 'self_serve'", [name, now(), actor.companyId]);
  return { name };
}

/** Ask to move the account to a new address. Same answer whether or not the address is taken. */
export async function requestEmailChange(db: Db, actor: Customer, input: { email: unknown; password: unknown; ip?: string | null }): Promise<{ message: string }> {
  assertCustomer(actor);
  const next = normaliseEmail(input.email);
  if (!next) throw new Error("Enter a valid email address.");
  if (next === actor.email) throw new Error("That is already your address.");
  const [max, w] = LIMITS.emailChangePerUser;
  if (!(await hit(db, `email-change:${actor.id}`, max, w))) throw new TooManyAttempts();
  const row = await db.get<{ password_hash: string | null }>("SELECT password_hash FROM users WHERE id = ?", [actor.id]);
  if (!(await verifyPassword(typeof input.password === "string" ? input.password.slice(0, 200) : "", row?.password_hash))) throw new Error("Your current password didn't match.");
  const taken = await findUserByEmail(db, next);
  if (taken) {
    await alreadyRegistered(db, taken);
    return { message: EMAIL_CHANGE_MESSAGE };
  }
  const raw = await issueEmailToken(db, actor.id, "change_email", next, { ipHash: input.ip ? sha256(input.ip) : null });
  if (!raw) throw new TooManyAttempts();
  await mail(db, next, actor.companyId, `Confirm your new email for ${brand.name}`, `Hi ${actor.name},\n\nConfirm this as the new address for your ${brand.name} account:\n${accountLink(`/account/verify/${raw}`)}\n\nThe link works for ${CHANGE_EMAIL_MINUTES} minutes, once. If you didn't ask for this, ignore this email.`, [raw]);
  await mail(db, actor.email, actor.companyId, `An email change was requested on your ${brand.name} account`, `Hi ${actor.name},\n\nSomeone signed in to your account asked to move it to a new email address. Nothing changes until the new address is confirmed. If this wasn't you, reset your password at ${accountLink("/account/forgot")}.`);
  return { message: EMAIL_CHANGE_MESSAGE };
}
