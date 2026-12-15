import type { Db } from "../db";
import { id, now } from "../db";
import { hashPassword, sha256, token, verifyPassword } from "./password";
import type { ClientRole, StaffRole } from "./roles";

export type UserRow = {
  id: string;
  email: string;
  name: string;
  kind: "staff" | "client" | "customer";
  staff_role: StaffRole | null;
  status: "active" | "invited" | "disabled";
  password_hash: string | null;
  created_at: string;
  last_login_at: string | null;
  mfa_enabled_at?: string | null;
  email_verified_at?: string | null;
};

export type Membership = { company_id: string; company_name: string; role: ClientRole; title: string | null };

export type Actor =
  | { kind: "staff"; id: string; name: string; email: string; role: StaffRole; mfa?: boolean }
  | { kind: "client"; id: string; name: string; email: string; companyId: string; role: ClientRole; memberships: Membership[] }
  /**
   * A self-serve buyer (src/server/customers.ts): one self-serve organisation,
   * no access to the workspace or the client portal. `verified` is false until
   * the email address is confirmed.
   */
  | { kind: "customer"; id: string; name: string; email: string; companyId: string; verified: boolean }
  | { kind: "system"; id: null; name: string };

export const SYSTEM: Actor = { kind: "system", id: null, name: "System" };

export const SESSION_DAYS = 14;

export async function findUserByEmail(db: Db, email: string) {
  return db.get<UserRow>("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
}

export async function createUser(
  db: Db,
  input: { email: string; name: string; kind: "staff" | "client"; staffRole?: StaffRole; password?: string; status?: UserRow["status"] },
) {
  const userId = id("usr");
  await db.run("INSERT INTO users (id, email, name, kind, staff_role, password_hash, status, created_at) VALUES (?,?,?,?,?,?,?,?)", [
    userId,
    input.email.trim().toLowerCase(),
    input.name.trim(),
    input.kind,
    input.kind === "staff" ? (input.staffRole ?? "operator") : null,
    input.password ? await hashPassword(input.password) : null,
    input.status ?? "active",
    now(),
  ]);
  return userId;
}

/** Sets the password and ends every existing session for the user. */
/**
 * New password (change, reset or invitation). Ends every session and every
 * live email link (verification, email change) for the user: a link issued
 * before the password changed must not outlive it.
 */
export async function setPassword(db: Db, userId: string, password: string) {
  const t = now();
  await db.run("UPDATE users SET password_hash = ?, status = 'active', password_changed_at = ? WHERE id = ?", [await hashPassword(password), t, userId]);
  await db.run("UPDATE email_tokens SET consumed_at = ? WHERE user_id = ? AND consumed_at IS NULL", [t, userId]);
  await revokeSessions(db, userId);
}

/** End sessions for a user, optionally keeping the current one. */
export async function revokeSessions(db: Db, userId: string, keepRaw?: string | null) {
  if (keepRaw) await db.run("DELETE FROM sessions WHERE user_id = ? AND id <> ?", [userId, sha256(keepRaw)]);
  else await db.run("DELETE FROM sessions WHERE user_id = ?", [userId]);
}

export async function listSessions(db: Db, userId: string, currentRaw?: string | null) {
  const cur = currentRaw ? sha256(currentRaw) : null;
  const rows = await db.all<{ id: string; created_at: string; last_seen_at: string; expires_at: string; user_agent: string | null; mfa_at: string | null }>(
    "SELECT id, created_at, last_seen_at, expires_at, user_agent, mfa_at FROM sessions WHERE user_id = ? ORDER BY last_seen_at DESC",
    [userId],
  );
  return rows.map((r) => ({ handle: r.id.slice(0, 10), current: r.id === cur, createdAt: r.created_at, lastSeenAt: r.last_seen_at, expiresAt: r.expires_at, userAgent: r.user_agent, mfa: Boolean(r.mfa_at) }));
}

export async function revokeSessionByHandle(db: Db, userId: string, handle: string) {
  if (!/^[\w-]{10}$/.test(handle)) return 0;
  const rows = await db.all<{ id: string }>("SELECT id FROM sessions WHERE user_id = ?", [userId]);
  const hit = rows.find((r) => r.id.slice(0, 10) === handle);
  if (!hit) return 0;
  return (await db.run("DELETE FROM sessions WHERE id = ? AND user_id = ?", [hit.id, userId])).changes;
}

/** A signed-in session still waiting for its second factor. */
export async function pendingMfaUser(db: Db, raw: string | undefined) {
  if (!raw || raw.length > 100) return null;
  const row = await db.get<{ user_id: string; email: string; name: string; expires_at: string; mfa_at: string | null; mfa_enabled_at: string | null; status: string }>(
    "SELECT s.user_id, u.email, u.name, s.expires_at, s.mfa_at, u.mfa_enabled_at, u.status FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?",
    [sha256(raw)],
  );
  if (!row || row.status !== "active" || Date.parse(row.expires_at) < Date.now() || !row.mfa_enabled_at || row.mfa_at) return null;
  return { userId: row.user_id, email: row.email, name: row.name };
}

export async function markSessionMfa(db: Db, raw: string) {
  await db.run("UPDATE sessions SET mfa_at = ? WHERE id = ?", [now(), sha256(raw)]);
}

/** Null on any failure, with the same cost either way. */
export async function authenticate(db: Db, email: string, password: string): Promise<UserRow | null> {
  const user = await findUserByEmail(db, email);
  const ok = await verifyPassword(password, user?.password_hash);
  if (!user || !ok || user.status !== "active") return null;
  await db.run("UPDATE users SET last_login_at = ? WHERE id = ?", [now(), user.id]);
  return user;
}

export async function createSession(db: Db, userId: string, meta: { ip?: string | null; userAgent?: string | null } = {}) {
  const raw = token();
  const t = now();
  await db.run("INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at, ip_hash, user_agent) VALUES (?,?,?,?,?,?,?)", [
    sha256(raw),
    userId,
    t,
    new Date(Date.now() + SESSION_DAYS * 864e5).toISOString(),
    t,
    meta.ip ? sha256(meta.ip) : null,
    meta.userAgent?.slice(0, 200) ?? null,
  ]);
  return raw;
}

export async function destroySession(db: Db, raw: string) {
  await db.run("DELETE FROM sessions WHERE id = ?", [sha256(raw)]);
}

export async function memberships(db: Db, userId: string): Promise<Membership[]> {
  return db.all<Membership>(
    "SELECT m.company_id, c.name AS company_name, m.role, m.title FROM memberships m JOIN companies c ON c.id = m.company_id WHERE m.user_id = ? AND c.status = 'client' ORDER BY c.name",
    [userId],
  );
}

/** The self-serve organisation a customer owns (origin 'self_serve'), or null. */
export async function customerCompany(db: Db, userId: string) {
  const r = await db.get<{ company_id: string }>(
    "SELECT m.company_id FROM memberships m JOIN companies c ON c.id = m.company_id WHERE m.user_id = ? AND c.origin = 'self_serve' ORDER BY m.created_at, m.company_id LIMIT 1",
    [userId],
  );
  return r?.company_id ?? null;
}

/** Resolve a session token to an actor. `companyId` picks among a client's memberships. */
export async function actorFromSession(db: Db, raw: string | undefined, companyId?: string | null): Promise<Actor | null> {
  if (!raw || raw.length > 100) return null;
  const row = await db.get<UserRow & { expires_at: string; last_seen_at: string; sid: string; mfa_at: string | null; mfa_enabled_at: string | null }>(
    "SELECT u.*, s.expires_at, s.last_seen_at, s.id AS sid, s.mfa_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?",
    [sha256(raw)],
  );
  if (!row || row.status !== "active" || Date.parse(row.expires_at) < Date.now()) return null;
  // A user with MFA on gets nothing until this session has passed the second factor.
  if (row.mfa_enabled_at && !row.mfa_at) return null;
  if (Date.now() - Date.parse(row.last_seen_at) > 5 * 60_000) await db.run("UPDATE sessions SET last_seen_at = ? WHERE id = ?", [now(), row.sid]);
  if (row.kind === "staff") return { kind: "staff", id: row.id, name: row.name, email: row.email, role: row.staff_role ?? "operator", mfa: Boolean(row.mfa_enabled_at) };
  if (row.kind === "customer") {
    const companyId = await customerCompany(db, row.id);
    if (!companyId) return null;
    return { kind: "customer", id: row.id, name: row.name, email: row.email, companyId, verified: Boolean(row.email_verified_at) };
  }
  if (row.kind !== "client") return null;
  const ms = await memberships(db, row.id);
  const m = ms.find((x) => x.company_id === companyId) ?? ms[0];
  if (!m) return null;
  return { kind: "client", id: row.id, name: row.name, email: row.email, companyId: m.company_id, role: m.role, memberships: ms };
}

export async function staffCount(db: Db) {
  const r = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM users WHERE kind = 'staff'");
  return Number(r?.n ?? 0);
}
