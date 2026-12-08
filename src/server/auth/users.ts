import type { Db } from "../db";
import { id, now } from "../db";
import { hashPassword, sha256, token, verifyPassword } from "./password";
import type { ClientRole, StaffRole } from "./roles";

export type UserRow = {
  id: string;
  email: string;
  name: string;
  kind: "staff" | "client";
  staff_role: StaffRole | null;
  status: "active" | "invited" | "disabled";
  password_hash: string | null;
  created_at: string;
  last_login_at: string | null;
};

export type Membership = { company_id: string; company_name: string; role: ClientRole; title: string | null };

export type Actor =
  | { kind: "staff"; id: string; name: string; email: string; role: StaffRole }
  | { kind: "client"; id: string; name: string; email: string; companyId: string; role: ClientRole; memberships: Membership[] }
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

export async function setPassword(db: Db, userId: string, password: string) {
  await db.run("UPDATE users SET password_hash = ?, status = 'active' WHERE id = ?", [await hashPassword(password), userId]);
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

/** Resolve a session token to an actor. `companyId` picks among a client's memberships. */
export async function actorFromSession(db: Db, raw: string | undefined, companyId?: string | null): Promise<Actor | null> {
  if (!raw || raw.length > 100) return null;
  const row = await db.get<UserRow & { expires_at: string; last_seen_at: string; sid: string }>(
    "SELECT u.*, s.expires_at, s.last_seen_at, s.id AS sid FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?",
    [sha256(raw)],
  );
  if (!row || row.status !== "active" || Date.parse(row.expires_at) < Date.now()) return null;
  if (Date.now() - Date.parse(row.last_seen_at) > 5 * 60_000) await db.run("UPDATE sessions SET last_seen_at = ? WHERE id = ?", [now(), row.sid]);
  if (row.kind === "staff") return { kind: "staff", id: row.id, name: row.name, email: row.email, role: row.staff_role ?? "operator" };
  const ms = await memberships(db, row.id);
  const m = ms.find((x) => x.company_id === companyId) ?? ms[0];
  if (!m) return null;
  return { kind: "client", id: row.id, name: row.name, email: row.email, companyId: m.company_id, role: m.role, memberships: ms };
}

export async function staffCount(db: Db) {
  const r = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM users WHERE kind = 'staff'");
  return Number(r?.n ?? 0);
}
