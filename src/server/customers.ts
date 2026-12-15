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
 *   both paths (see signUp for what is equalised and what is not).
 * - Rate limits per visitor (IPv4 address or IPv6 /64) and per network
 *   (IPv4 /24, IPv6 /48), only when the IP is known (src/server/auth/client-ip.ts),
 *   and per email (keyed on rateKeyEmail, so +tags and Gmail dots don't
 *   multiply the allowance). A site-wide hourly volume of signup mail is an
 *   alert for the studio, never a stop: a limit everyone shares would let
 *   anyone silence verification mail for every visitor.
 * - Mail to an address nobody has confirmed (signup, email change, "already
 *   registered") never carries the name typed into the form, so the form
 *   can't be used to put someone else's words in front of a stranger.
 * - Tokens (verification, email change): 32 random bytes, stored only as
 *   SHA-256 in email_tokens, single use (consumed_at, conditional update),
 *   expiring, one live token per user and purpose (issuing invalidates the
 *   previous one), issuing rate limited. A password change or reset ends
 *   every live token (auth/users.setPassword); using one ends the user's
 *   others. An email-change link only works in a signed-in session of the
 *   same account, and the change ends the account's other sessions and
 *   password-reset links and tells the old address.
 * - IP and user-agent evidence is an HMAC (auth/evidence.ts), not a plain hash.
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
import { findUserByEmail, revokeSessions, SYSTEM } from "./auth/users";
import { hashPassword, passwordProblem, sha256, token, verifyPassword } from "./auth/password";
import { siteOrigin } from "./auth/recovery";
import { evidenceHash } from "./auth/evidence";
import { cleanIp, ipBucket, ipNetwork } from "./auth/client-ip";
import { Forbidden } from "./auth/roles";
import { hit } from "./ratelimit";
import { record } from "./activity";
import { notifyStaff, sendEmail } from "./comms";
import { brand } from "../config/brand";

export type Customer = Extract<Actor, { kind: "customer" }>;
export type TokenPurpose = "verify_email" | "change_email";

export const VERIFY_HOURS = 24;
export const CHANGE_EMAIL_MINUTES = 60;
const TOKEN_TTL_MS: Record<TokenPurpose, number> = { verify_email: VERIFY_HOURS * 3_600_000, change_email: CHANGE_EMAIL_MINUTES * 60_000 };

/** Rate limits: [max, window seconds]. */
export const LIMITS = {
  signupPerIp: [10, 3600],
  signupPerNetwork: [40, 3600],
  signupPerEmail: [3, 3600],
  tokenPerUser: [5, 3600],
  resendPerUser: [3, 3600],
  emailChangePerUser: [5, 3600],
  profilePerUser: [30, 3600],
  /** Site-wide signup mail per hour above which the studio is alerted (sending continues). */
  signupMailAlertPerHour: [300, 3600],
} as const;

export const SIGNUP_MESSAGE = `Check your inbox. If this address can be registered, we've sent a link to confirm it; it works for ${VERIFY_HOURS} hours. If you already have an account, the email explains how to sign in instead.`;
export const EMAIL_CHANGE_MESSAGE = `If that address can be used, a confirmation link is on its way to it. It works for ${CHANGE_EMAIL_MINUTES} minutes; your current address stays until you follow it.`;

/** An error whose message is written for the person using the form, so it may be shown to them. */
export class UserFacingError extends Error {}

export class TooManyAttempts extends UserFacingError {
  constructor() {
    super("Too many attempts. Wait a while and try again.");
  }
}

/**
 * What an account action may show for an error: the message of a
 * UserFacingError or Forbidden (fixed texts written for people), otherwise a
 * fixed sentence, with the real error logged on the server only.
 */
export function publicMessage(e: unknown, fallback = "That didn't work. Try again."): string {
  if (e instanceof UserFacingError || e instanceof Forbidden) return e.message;
  console.error("[account]", e);
  return fallback;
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

/**
 * Rate-limit key for an address (never stored as the address): lower case,
 * no +tag, and for Gmail no dots, so variants of one mailbox share a limit.
 */
export function rateKeyEmail(email: string): string {
  const [local0, domain0 = ""] = email.trim().toLowerCase().split("@");
  const domain = domain0 === "googlemail.com" ? "gmail.com" : domain0;
  let local = local0.split("+")[0];
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}

/**
 * Characters that look like a full stop but aren't one: punctuation, but
 * also modifier letters and combining marks, which the letter rule alone
 * would let in. Checked after NFKC, so a dot mark that composes with its
 * letter into an ordinary accented letter (as in Vietnamese or Yoruba names)
 * is allowed; a stand-alone one is not.
 */
const DOT_LOOKALIKES = /[\u00b7\u02d0\u02d1\u02d9\u0307\u0323\u0358\u0387\u05c5\u06d4\u0701\u0702\u1427\u16eb\u2022\u2024\u2027\u2219\u22c5\u2e31\u2e33\u30fb\ua4f8\ufe52\uff0e\uff61\u{1d16d}]/u;

/**
 * A display name: 1 to 120 characters, NFKC-normalised and single-spaced.
 * Letters, combining marks, spaces and . ' \u2019 - only: no digits and nothing
 * from the Unicode punctuation or symbol categories beyond those four, and
 * none of the dot lookalikes. Anything shaped like a link is refused: "://",
 * "www.", a digit-dot run, or a dot directly followed by 2 to 24 letters at
 * the end of a word, whatever comes before the dot ("x.co", "paypal .com").
 * One exception: St, Ste, Mt or Ft, a dot, then a capitalised word and
 * another word ("St.John Smith"). "J. Smith", "J.R. Smith" and "Dr. Who"
 * pass, and so does "paypal. com" (a space after the dot reads as an
 * abbreviation). Defence in depth only: mixed-script names may still pass,
 * and nothing here is shown as a link.
 */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const n = raw.normalize("NFKC").replace(/\s+/g, " ").trim();
  if (!n || n.length > 120 || CONTROL.test(n)) return null;
  if (!/^[\p{L}\p{M} .'\u2019-]+$/u.test(n) || DOT_LOOKALIKES.test(n)) return null;
  if (!/\p{L}/u.test(n)) return null;
  const checked = n.replace(/(?<![\p{L}\p{M}])(St|Ste|Mt|Ft)\.(?=\p{Lu}\p{Ll}+ [\p{L}])/gu, "$1 ");
  if (/:\/\/|www\.|\d\.\d/i.test(checked) || /\.[\p{L}\p{M}]{2,24}(?![\p{L}\p{M}])/u.test(checked)) return null;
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

type Issued = { raw: string; at: string; replaced: string[] };

/** Issue a token and say which live ones it replaced, and when (for putting them back). */
async function issueToken(db: Db, userId: string, purpose: TokenPurpose, email: string, meta: { ipHash?: string | null }): Promise<Issued | null> {
  const [max, windowS] = LIMITS.tokenPerUser;
  if (!(await hit(db, `email-token:${purpose}:${userId}`, max, windowS))) return null;
  const raw = token(32);
  const t = now();
  const replaced = await db.tx(async (tx) => {
    const live = await tx.all<{ id: string }>("SELECT id FROM email_tokens WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL", [userId, purpose]);
    for (const r of live) await tx.run("UPDATE email_tokens SET consumed_at = ? WHERE id = ? AND consumed_at IS NULL", [t, r.id]);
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
    return live.map((r) => r.id);
  });
  return { raw, at: t, replaced };
}

/**
 * A new single-use token for a user and purpose. Invalidates the previous
 * live one. Null when the user has asked for too many in the last hour.
 */
export async function issueEmailToken(db: Db, userId: string, purpose: TokenPurpose, email: string, meta: { ipHash?: string | null } = {}): Promise<string | null> {
  return (await issueToken(db, userId, purpose, email, meta))?.raw ?? null;
}

/** The live token behind a raw value, without consuming it (for pages that show a confirm button). */
export async function peekEmailToken(db: Db, raw: string): Promise<{ purpose: TokenPurpose; email: string; userId: string } | null> {
  const r = await liveToken(db, raw);
  return r ? { purpose: r.purpose, email: r.email, userId: r.user_id } : null;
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

/**
 * Count signup mail site-wide. Past the hourly threshold the studio is told
 * once an hour (an activity row and a staff notification); mail keeps going.
 */
async function noteSignupMail(db: Db) {
  if (await hit(db, "signup-mail:site", ...LIMITS.signupMailAlertPerHour)) return;
  if (!(await hit(db, "signup-mail:site:alerted", 1, LIMITS.signupMailAlertPerHour[1]))) return;
  const summary = `More than ${LIMITS.signupMailAlertPerHour[0]} signup emails in the last hour. Sending continues; check the sign-up activity for a flood.`;
  await record(db, SYSTEM, { kind: "customer.signup_volume", summary });
  await notifyStaff(db, ["founder", "executive", "operator"], { kind: "customer.signup_volume", title: "Unusual number of sign-ups", body: summary });
}

/** To an address nobody has confirmed yet, so no name from the form. */
async function sendVerification(db: Db, u: { id: string; email: string }, companyId: string | null, raw: string) {
  const link = accountLink(`/account/verify/${raw}`);
  await noteSignupMail(db);
  return mail(db, u.email, companyId, `Confirm your email for ${brand.name}`, `Hi,\n\nConfirm this address to finish setting up your ${brand.name} account:\n${link}\n\nThe link works for ${VERIFY_HOURS} hours, once. If you didn't create an account, ignore this email and nothing happens.`, [raw]);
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

  // No known IP: no per-IP or per-network limit (a shared bucket would let one
  // visitor lock out every signup); the per-email limit remains.
  const ip = cleanIp(input.ip);
  const bucket = ipBucket(ip);
  const network = ipNetwork(ip);
  const ipOk =
    (bucket ? await hit(db, `signup:ip:${sha256(bucket)}`, ...LIMITS.signupPerIp) : true) &&
    (network ? await hit(db, `signup:net:${sha256(network)}`, ...LIMITS.signupPerNetwork) : true);
  // A request refused for its IP never counts against the address it names.
  if (!ipOk) return { ok: false, error: new TooManyAttempts().message, internal: "limited" };
  const emailOk = await hit(db, `signup:email:${sha256(rateKeyEmail(email))}`, ...LIMITS.signupPerEmail);
  // Over the per-email limit the answer stays the same, but nothing is sent.
  if (!emailOk) return { ok: true, message: SIGNUP_MESSAGE, internal: "limited" };
  const ipHash = evidenceHash(ip);

  /*
   * Both paths do comparable work so the response time says little about
   * whether the address is registered: the password is always hashed (the
   * dominant cost), both take a rate-limit write, a write transaction on
   * email_tokens, an activity row and one email. What remains: the new
   * path's transaction inserts three more rows (user, organisation,
   * membership), a difference of a few milliseconds that network jitter
   * mostly hides; the per-IP and per-email limits bound how often anyone
   * can sample it.
   */
  const passwordHash = await hashPassword(password);
  const existing = await findUserByEmail(db, email);
  if (existing) {
    await hit(db, `email-token:verify_email:${existing.id}:signup`, ...LIMITS.tokenPerUser);
    await db.tx(async (tx) => {
      await tx.run("UPDATE email_tokens SET consumed_at = consumed_at WHERE user_id = ? AND purpose = 'verify_email' AND consumed_at IS NULL", [existing.id]);
    });
    await record(db, SYSTEM, { kind: "customer.signup_repeated", summary: "Signup with an address that already has an account; nothing created.", entity: { kind: "user", id: existing.id } });
    await noteSignupMail(db);
    await alreadyRegistered(db, existing, "signup");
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
  if (raw) await sendVerification(db, { id: userId, email }, companyId, raw);
  return { ok: true, message: SIGNUP_MESSAGE, internal: "created" };
}

const isReservedEmail = (email: string) => {
  const d = email.split("@")[1] ?? "";
  return /\.(invalid|test|example|localhost)$/.test(d) || /^(.+\.)?example\.(com|net|org)$/.test(d);
};

/** The address already has an account. No name: it may never have been confirmed. */
async function alreadyRegistered(db: Db, u: UserRow, why: "signup" | "email_change") {
  if (u.status !== "active" && u.status !== "invited") return;
  const where = u.kind === "customer" ? accountLink("/account/sign-in") : u.kind === "client" ? accountLink("/sign-in") : accountLink("/workspace/login");
  const what = why === "signup" ? `tried to create a new ${brand.name} account with this address` : `tried to move another ${brand.name} account to this address`;
  await mail(
    db,
    u.email,
    null,
    `You already have a ${brand.name} account`,
    `Hi,\n\nSomeone (probably you) ${what}. You already have an account here, so nothing was changed.\n\nSign in here: ${where}\nForgot your password? ${accountLink("/account/forgot")}\n\nIf this wasn't you, you can ignore this email.`,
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

export const SIGN_IN_TO_CHANGE = "Sign in to the account this link belongs to, then open the link again.";

/**
 * Follow a link from an email: verify the address, or confirm an email
 * change. An email change only completes in a signed-in session of the same
 * account (`session`): a link parked by whoever asked for it is useless once
 * that session has ended, for example after a password reset.
 */
export async function confirmEmailToken(
  db: Db,
  raw: unknown,
  session: { actor: Actor | null; raw?: string | null } = { actor: null },
): Promise<{ ok: true; purpose: TokenPurpose; email: string } | { ok: false; error: string }> {
  const r = await liveToken(db, raw);
  const dead = { ok: false as const, error: "This link has expired or was already used." };
  if (!r) return dead;
  const a = session.actor;
  if (r.purpose === "change_email" && (!a || a.kind !== "customer" || a.id !== r.user_id)) return { ok: false, error: SIGN_IN_TO_CHANGE };
  if (!(await consume(db, r.id))) return dead;
  const t = now();
  // Using one link ends the user's other live links (a parked email-change link included).
  await db.run("UPDATE email_tokens SET consumed_at = ? WHERE user_id = ? AND consumed_at IS NULL", [t, r.user_id]);
  if (r.purpose === "verify_email") {
    await db.run("UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ? AND email = ?", [t, r.user_id, r.email]);
    await record(db, SYSTEM, { kind: "customer.email_verified", summary: "Customer email address verified.", entity: { kind: "user", id: r.user_id } });
    return { ok: true, purpose: r.purpose, email: r.email };
  }
  // change_email: the new address must still be free.
  try {
    const changed = await db.run("UPDATE users SET email = ?, email_verified_at = ? WHERE id = ? AND kind = 'customer' AND email = ?", [r.email, t, r.user_id, r.user_email]);
    if (changed.changes !== 1) return dead;
  } catch {
    return { ok: false, error: "That address is already in use, so it couldn't be moved to this account." };
  }
  // Other sessions and any password-reset link sent to the old address end here.
  await revokeSessions(db, r.user_id, session.raw ?? null);
  await db.run("UPDATE password_resets SET used_at = ? WHERE user_id = ? AND used_at IS NULL", [t, r.user_id]);
  await record(db, SYSTEM, { kind: "customer.email_changed", summary: "Customer email address changed and verified; other sessions ended.", entity: { kind: "user", id: r.user_id } });
  await mail(db, r.user_email, null, `Your ${brand.name} email address was changed`, `Hi,\n\nThe email address on your ${brand.name} account was changed from this address to another one, and every other session on the account was signed out. If you didn't do this, contact us and reply to this email.`);
  return { ok: true, purpose: r.purpose, email: r.email };
}

export const RESEND_MESSAGE = `If a new link can be sent, it is on its way to your inbox. It works for ${VERIFY_HOURS} hours, once, and replaces the earlier link; if nothing arrives, the earlier link still works.`;

/**
 * A fresh verification link for a signed-in, unverified customer. One answer
 * for every outcome (sent, limited, not sent, or an internal error, which is
 * logged and never shown): it never claims a link went out. The live link
 * is only replaced when the new one actually left (or was recorded in a
 * deployment that records instead of sending). If the email was blocked or
 * failed, the earlier link is put back, but only if nothing else touched it
 * meanwhile: not a newer link, not a password change, not a use.
 */
export async function resendVerification(db: Db, actor: Customer, meta: { ip?: string | null } = {}): Promise<{ message: string; internal?: "sent" | "limited" | "not_sent" | "error" }> {
  assertCustomer(actor);
  if (actor.verified) return { message: "Your email address is already confirmed." };
  try {
    const [max, w] = LIMITS.resendPerUser;
    if (!(await hit(db, `verify-resend:${actor.id}`, max, w))) return { message: RESEND_MESSAGE, internal: "limited" };
    const started = now();
    const issued = await issueToken(db, actor.id, "verify_email", actor.email, { ipHash: evidenceHash(cleanIp(meta.ip)) });
    if (!issued) return { message: RESEND_MESSAGE, internal: "limited" };
    const r = await sendVerification(db, actor, actor.companyId, issued.raw);
    if (r.status === "blocked" || r.status === "failed" || r.status === "drafted") {
      await putBack(db, actor.id, issued, started);
      return { message: RESEND_MESSAGE, internal: "not_sent" };
    }
    return { message: RESEND_MESSAGE, internal: "sent" };
  } catch (e) {
    console.error("[account] resend verification", e);
    return { message: RESEND_MESSAGE, internal: "error" };
  }
}

/** Undo an issue whose email never left, if the state is still exactly what the issue left. */
async function putBack(db: Db, userId: string, issued: Issued, started: string) {
  try {
    await db.tx(async (tx) => {
      const t = now();
      // Our own link: only if it is still live (a newer link or a use already ended it otherwise).
      const mine = await tx.run("UPDATE email_tokens SET consumed_at = ? WHERE token_hash = ? AND consumed_at IS NULL", [t, sha256(issued.raw)]);
      if (mine.changes !== 1) return;
      const pw = await tx.get<{ password_changed_at: string | null }>("SELECT password_changed_at FROM users WHERE id = ?", [userId]);
      if (pw?.password_changed_at && pw.password_changed_at >= started) return;
      for (const prev of issued.replaced) {
        await tx.run("UPDATE email_tokens SET consumed_at = NULL WHERE id = ? AND consumed_at = ? AND expires_at > ?", [prev, issued.at, t]);
      }
    });
  } catch (e) {
    // A newer link exists (the one-live-link index): leave things as they are.
    console.error("[account] verification link not restored", e);
  }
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
  if (!name) throw new UserFacingError("Enter your name (up to 120 characters).");
  const [max, w] = LIMITS.profilePerUser;
  if (!(await hit(db, `profile:${actor.id}`, max, w))) throw new TooManyAttempts();
  await db.run("UPDATE users SET name = ? WHERE id = ? AND kind = 'customer'", [name, actor.id]);
  // The organisation of one carries the person's name; only the self-serve one.
  await db.run("UPDATE companies SET name = ?, updated_at = ? WHERE id = ? AND origin = 'self_serve'", [name, now(), actor.companyId]);
  return { name };
}

/**
 * Ask to move the account to a new address. Same answer, and the same
 * notice to the current address, whether or not the new one is taken.
 */
export async function requestEmailChange(db: Db, actor: Customer, input: { email: unknown; password: unknown; ip?: string | null }): Promise<{ message: string }> {
  assertCustomer(actor);
  const next = normaliseEmail(input.email);
  if (!next) throw new UserFacingError("Enter a valid email address.");
  if (next === actor.email) throw new UserFacingError("That is already your address.");
  const [max, w] = LIMITS.emailChangePerUser;
  if (!(await hit(db, `email-change:${actor.id}`, max, w))) throw new TooManyAttempts();
  const row = await db.get<{ password_hash: string | null }>("SELECT password_hash FROM users WHERE id = ?", [actor.id]);
  if (!(await verifyPassword(typeof input.password === "string" ? input.password.slice(0, 200) : "", row?.password_hash))) throw new UserFacingError("Your current password didn't match.");
  // The current address hears about every request, before anything depends on the new address.
  await mail(db, actor.email, actor.companyId, `An email change was requested on your ${brand.name} account`, `Hi,\n\nSomeone signed in to your account asked to move it to a new email address. Nothing changes until the new address is confirmed from a signed-in session. If this wasn't you, reset your password at ${accountLink("/account/forgot")}; that also cancels the request.`);
  const taken = await findUserByEmail(db, next);
  if (taken) {
    await alreadyRegistered(db, taken, "email_change");
    return { message: EMAIL_CHANGE_MESSAGE };
  }
  const raw = await issueEmailToken(db, actor.id, "change_email", next, { ipHash: evidenceHash(cleanIp(input.ip)) });
  if (!raw) throw new TooManyAttempts();
  await mail(db, next, actor.companyId, `Confirm your new email for ${brand.name}`, `Hi,\n\nConfirm this as the new address for your ${brand.name} account:\n${accountLink(`/account/verify/${raw}`)}\n\nOpen the link in a browser where you are signed in to the account. It works for ${CHANGE_EMAIL_MINUTES} minutes, once. If you didn't ask for this, ignore this email.`, [raw]);
  return { message: EMAIL_CHANGE_MESSAGE };
}
