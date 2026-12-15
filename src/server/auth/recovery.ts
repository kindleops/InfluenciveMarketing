/**
 * Password recovery.
 *
 * - Requests always produce the same response whether or not the account
 *   exists (no account enumeration); work is similar on both paths.
 * - Tokens: 32 random bytes, stored only as SHA-256, valid 30 minutes,
 *   single use (conditional update), and every outstanding token for the
 *   user is invalidated when one is used.
 * - A successful reset ends every session for the user. MFA stays on: a
 *   reset never removes the second factor.
 * - The link is emailed only through comms.sendEmail (policy, provider and
 *   test-record rules apply). Leadership can also issue a link to a staff
 *   member directly (shown once) when email is not configured.
 */
import type { Db } from "../db";
import { id, now } from "../db";
import { sha256, token, passwordProblem } from "./password";
import { findUserByEmail, setPassword, SYSTEM } from "./users";
import type { Actor } from "./users";
import { record } from "../activity";
import { sendEmail } from "../comms";
import { staffCan, Forbidden } from "./roles";

export const RESET_MINUTES = 30;

export function siteOrigin() {
  const vercel = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
}

async function createToken(db: Db, userId: string, ipHash: string | null) {
  const raw = token(32);
  await db.run("INSERT INTO password_resets (id, user_id, token_hash, created_at, expires_at, ip_hash) VALUES (?,?,?,?,?,?)", [
    id("pwr"),
    userId,
    sha256(raw),
    now(),
    new Date(Date.now() + RESET_MINUTES * 60_000).toISOString(),
    ipHash,
  ]);
  return raw;
}

/** Always resolves the same way to the caller. Returns internal detail for logging/tests only. */
export async function requestPasswordReset(db: Db, email: string, meta: { ipHash?: string | null } = {}): Promise<{ sent: boolean; status: string }> {
  const user = await findUserByEmail(db, email);
  if (!user || user.status !== "active") {
    // Spend comparable work so timing doesn't reveal account existence.
    sha256(token(32));
    return { sent: false, status: "no-account" };
  }
  const raw = await createToken(db, user.id, meta.ipHash ?? null);
  const link = `${siteOrigin()}/account/reset/${raw}`;
  const r = await sendEmail(db, SYSTEM, {
    purpose: "transactional",
    to: user.email,
    subject: "Reset your password",
    // A customer address nobody has confirmed gets no name (it was typed into a public form).
    body: `Hi${user.kind === "customer" && !user.email_verified_at ? "" : ` ${user.name}`},\n\nUse this link within ${RESET_MINUTES} minutes to choose a new password:\n${link}\n\nIf you didn't ask for this, ignore this email — your password stays the same.`,
    // The recorded copy never holds the live token (comms.withholdSecrets).
    secrets: [raw],
  });
  await record(db, SYSTEM, { kind: "security.reset_requested", summary: `Password reset requested for ${user.email}; email ${r.status}.`, entity: { kind: "user", id: user.id } });
  return { sent: r.status === "sent", status: r.status };
}

/** Leadership issues a one-time reset link for a staff member (shown once, never stored). */
export async function issueResetLink(db: Db, actor: Actor, userId: string) {
  if (actor.kind !== "staff" || !staffCan(actor.role, "users.manage")) throw new Forbidden();
  const u = await db.get<{ email: string; kind: string }>("SELECT email, kind FROM users WHERE id = ?", [userId]);
  if (!u) throw new Error("Unknown user.");
  const raw = await createToken(db, userId, null);
  await record(db, actor, { kind: "security.reset_issued", summary: `Reset link issued for ${u.email} by ${actor.name}.`, entity: { kind: "user", id: userId } });
  return `${siteOrigin()}/account/reset/${raw}`;
}

export async function resetTokenValid(db: Db, raw: string) {
  if (!raw || raw.length > 100) return null;
  const r = await db.get<{ id: string; user_id: string; expires_at: string; used_at: string | null; email: string }>(
    "SELECT r.id, r.user_id, r.expires_at, r.used_at, u.email FROM password_resets r JOIN users u ON u.id = r.user_id WHERE r.token_hash = ? AND u.status = 'active'",
    [sha256(raw)],
  );
  if (!r || r.used_at || Date.parse(r.expires_at) < Date.now()) return null;
  return r;
}

export async function resetPassword(db: Db, raw: string, password: string): Promise<{ email: string }> {
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  const r = await resetTokenValid(db, raw);
  if (!r) throw new Error("This reset link has expired or was already used. Request a new one.");
  const claimed = await db.run("UPDATE password_resets SET used_at = ? WHERE id = ? AND used_at IS NULL", [now(), r.id]);
  if (claimed.changes !== 1) throw new Error("This reset link has expired or was already used. Request a new one.");
  await db.run("UPDATE password_resets SET used_at = ? WHERE user_id = ? AND used_at IS NULL", [now(), r.user_id]);
  await setPassword(db, r.user_id, password); // also ends every session and every live email link (email_tokens)
  await record(db, SYSTEM, { kind: "security.password_reset", summary: `Password reset completed for ${r.email}; all sessions ended.`, entity: { kind: "user", id: r.user_id } });
  return { email: r.email };
}
