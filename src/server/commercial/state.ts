/**
 * Approval state for the commercial architecture: classification bands,
 * deliverability verification, agent authority grants, the cost ledger and
 * capacity settings. Every approval is a founder (or, for prices, founder or
 * executive) action recorded on the timeline. Nothing is approved by default.
 */
import type { Db } from "../db";
import type { Param } from "../db/driver";
import { id, json, now } from "../db";
import type { Actor } from "../auth/users";
import { Forbidden } from "../auth/roles";
import { record } from "../activity";
import { assertStaff } from "../crm";
import { isPriceApprover } from "../catalog";
import { adapterInUse } from "../workforce";
import { CLASSIFICATION_KEYS, CLASSIFICATIONS, SERVICES, RECURRING, type Classification, type Deliverability } from "./register";
import { effectiveLevel, ROLES, roleByKey, type GrantState, type Level } from "./authority";

const isFounder = (a: Actor) => a.kind === "staff" && a.role === "founder";
const requireFounder = (a: Actor, what: string) => {
  if (!isFounder(a)) throw new Forbidden(`${what} is a founder decision.`);
};

/* ---- Classification bands ------------------------------------------------------ */

export type Band = { key: Classification; label: string; cadence: "one_time" | "monthly"; scope: string; minCents: number | null; maxCents: number | null; notes: string; status: "unapproved" | "approved"; approvedBy: string | null; approvedAt: string | null };
type BandRow = { key: string; min_cents: number | string | null; max_cents: number | string | null; notes: string | null; status: "unapproved" | "approved"; approved_by: string | null; approved_at: string | null };
const num = (v: number | string | null) => (v == null || v === "" ? null : Number(v));

export async function listBands(db: Db): Promise<Band[]> {
  const rows = await db.all<BandRow>("SELECT key, min_cents, max_cents, notes, status, approved_by, approved_at FROM engagement_bands");
  return CLASSIFICATION_KEYS.map((k) => {
    const r = rows.find((x) => x.key === k);
    return { key: k, ...CLASSIFICATIONS[k], minCents: num(r?.min_cents ?? null), maxCents: num(r?.max_cents ?? null), notes: r?.notes ?? "", status: r?.status ?? "unapproved", approvedBy: r?.approved_by ?? null, approvedAt: r?.approved_at ?? null };
  });
}

/** Editing a band always returns it to unapproved. */
export async function saveBand(db: Db, actor: Actor, key: Classification, v: { minCents: number | null; maxCents: number | null; notes?: string }) {
  assertStaff(actor, "catalog.write");
  if (!CLASSIFICATION_KEYS.includes(key)) throw new Error("Unknown classification.");
  for (const c of [v.minCents, v.maxCents]) if (c != null && (!Number.isInteger(c) || c < 0)) throw new Error("Amounts must be whole, non-negative cents.");
  if (v.minCents != null && v.maxCents != null && v.maxCents < v.minCents) throw new Error("The maximum is below the minimum.");
  const t = now();
  await db.tx(async (tx) => {
    const exists = await tx.get<{ key: string }>("SELECT key FROM engagement_bands WHERE key = ?", [key]);
    if (exists) await tx.run("UPDATE engagement_bands SET min_cents = ?, max_cents = ?, notes = ?, status = 'unapproved', approved_by = NULL, approved_at = NULL, updated_by = ?, updated_at = ? WHERE key = ?", [v.minCents, v.maxCents, v.notes ?? null, actor.id, t, key]);
    else await tx.run("INSERT INTO engagement_bands (key, min_cents, max_cents, notes, status, updated_by, updated_at) VALUES (?,?,?,?, 'unapproved', ?, ?)", [key, v.minCents, v.maxCents, v.notes ?? null, actor.id, t]);
    await record(tx, actor, { kind: "commercial.band_saved", summary: `${CLASSIFICATIONS[key].label} band edited; it needs approval again.`, entity: { kind: "band", id: key } });
  });
}

/** A band needs a minimum; a missing maximum means open-ended ("and above"). */
export async function approveBand(db: Db, actor: Actor, key: Classification) {
  assertStaff(actor, "catalog.write");
  if (actor.kind !== "staff" || !isPriceApprover(actor.role)) throw new Forbidden("Approving a price band needs founder or executive authority.");
  const b = (await listBands(db)).find((x) => x.key === key);
  if (!b || b.minCents == null) throw new Error("Set at least a minimum before approving.");
  await db.tx(async (tx) => {
    await tx.run("UPDATE engagement_bands SET status = 'approved', approved_by = ?, approved_at = ? WHERE key = ?", [actor.id, now(), key]);
    await record(tx, actor, { kind: "commercial.band_approved", summary: `${b.label} band approved.`, entity: { kind: "band", id: key } });
  });
}

/* ---- Deliverability ------------------------------------------------------------ */

export type DeliverabilityState = { key: string; name: string; kind: "service" | "recurring"; proposed: Deliverability; current: Deliverability; verified: boolean; verifiedAt: string | null; note: string | null };

export async function listDeliverability(db: Db): Promise<DeliverabilityState[]> {
  const rows = await db.all<{ key: string; deliverability: Deliverability; note: string | null; verified_by: string | null; verified_at: string | null }>("SELECT key, deliverability, note, verified_by, verified_at FROM register_status");
  const one = (key: string, name: string, kind: "service" | "recurring", proposed: Deliverability): DeliverabilityState => {
    const r = rows.find((x) => x.key === key);
    return { key, name, kind, proposed, current: r?.deliverability ?? proposed, verified: Boolean(r?.verified_at), verifiedAt: r?.verified_at ?? null, note: r?.note ?? null };
  };
  return [...SERVICES.map((s) => one(s.key, s.name, "service", s.deliverability)), ...RECURRING.map((r) => one(r.key, r.name, "recurring", r.deliverability))];
}

/** Only a founder confirms what the company can deliver. */
export async function verifyDeliverability(db: Db, actor: Actor, key: string, deliverability: Deliverability, note: string) {
  requireFounder(actor, "Confirming deliverability");
  if (!SERVICES.some((s) => s.key === key) && !RECURRING.some((r) => r.key === key)) throw new Error("Unknown service.");
  if (!["ready", "conditional", "arrangement", "not_ready"].includes(deliverability)) throw new Error("Unknown status.");
  const t = now();
  await db.tx(async (tx) => {
    const exists = await tx.get<{ key: string }>("SELECT key FROM register_status WHERE key = ?", [key]);
    if (exists) await tx.run("UPDATE register_status SET deliverability = ?, note = ?, verified_by = ?, verified_at = ?, updated_at = ? WHERE key = ?", [deliverability, note || null, actor.id, t, t, key]);
    else await tx.run("INSERT INTO register_status (key, deliverability, note, verified_by, verified_at, updated_at) VALUES (?,?,?,?,?,?)", [key, deliverability, note || null, actor.id, t, t]);
    await record(tx, actor, { kind: "commercial.deliverability_verified", summary: `Deliverability of ${key} confirmed as ${deliverability}.`, entity: { kind: "service", id: key } });
  });
}

/* ---- Authority grants ---------------------------------------------------------- */

export type Grant = GrantState & { role: string; name: string; division: string; ceiling: Level; limits: string | null; verification: string | null; suspendedReason: string | null; effective: Level; blockers: string[] };
type GrantRow = { role: string; level: number | string; status: GrantState["status"]; limits: string | null; verification: string | null; verified_at: string | null; monitoring: string | null; approved_by: string | null; approved_at: string | null; suspended_reason: string | null };

/** True only when a real agent workforce (AGNTEI) is connected; the manual queue and test adapter are not agents. */
export function agentWorkforceConnected(): boolean {
  const a = adapterInUse();
  return a.id === "agntei" && a.connected;
}

export async function listGrants(db: Db): Promise<Grant[]> {
  const rows = await db.all<GrantRow>("SELECT role, level, status, limits, verification, verified_at, monitoring, approved_by, approved_at, suspended_reason FROM authority_grants");
  const connected = agentWorkforceConnected();
  return ROLES.map((r) => {
    const row = rows.find((x) => x.role === r.key);
    const state: GrantState = { level: Number(row?.level ?? 0) as Level, status: row?.status ?? "specified", verifiedAt: row?.verified_at ?? null, approvedBy: row?.approved_by ?? null, approvedAt: row?.approved_at ?? null, monitoring: row?.monitoring ?? null };
    const eff = effectiveLevel(r.key, state, connected);
    return { ...state, role: r.key, name: r.name, division: r.division, ceiling: r.ceiling, limits: row?.limits ?? null, verification: row?.verification ?? null, suspendedReason: row?.suspended_reason ?? null, effective: eff.level, blockers: eff.reasons };
  });
}

async function upsertGrant(db: Db, role: string, set: Record<string, Param>, actor: Actor) {
  const t = now();
  const exists = await db.get<{ role: string }>("SELECT role FROM authority_grants WHERE role = ?", [role]);
  const cols = Object.keys(set);
  if (exists) await db.run(`UPDATE authority_grants SET ${cols.map((c) => `${c} = ?`).join(", ")}, updated_by = ?, updated_at = ? WHERE role = ?`, [...cols.map((c) => set[c]), actor.id, t, role]);
  else await db.run(`INSERT INTO authority_grants (role, ${cols.join(", ")}, updated_by, updated_at) VALUES (?, ${cols.map(() => "?").join(", ")}, ?, ?)`, [role, ...cols.map((c) => set[c]), actor.id, t]);
}

/** Write or change a grant's specification. Any change returns it to "specified". */
export async function specifyGrant(db: Db, actor: Actor, role: string, level: Level, limits: string) {
  assertStaff(actor, "policy.write");
  const r = roleByKey(role);
  if (!r) throw new Error("Unknown role.");
  if (!Number.isInteger(level) || level < 0 || level > r.ceiling) throw new Error(`Level must be between 0 and ${r.ceiling} for this role.`);
  if (level === 4 && !limits.trim()) throw new Error("Level 4 needs written limits.");
  await db.tx(async (tx) => {
    await upsertGrant(tx, role, { level, status: "specified", limits: limits.trim() || null, verification: null, verified_by: null, verified_at: null, approved_by: null, approved_at: null, suspended_reason: null }, actor);
    await record(tx, actor, { kind: "authority.specified", summary: `${r.name}: level ${level} specified (not in force).`, entity: { kind: "authority", id: role } });
  });
}

/** Record the evidence that the capability works and how it is monitored. */
export async function verifyGrant(db: Db, actor: Actor, role: string, evidence: string, monitoring: string) {
  if (actor.kind !== "staff" || !isPriceApprover(actor.role)) throw new Forbidden("Verifying agent capability needs founder or executive authority.");
  const g = (await listGrants(db)).find((x) => x.role === role);
  if (!g) throw new Error("Unknown role.");
  if (g.status !== "specified") throw new Error("Only a specified grant can be verified.");
  if (evidence.trim().length < 20) throw new Error("Describe the verification: what was tested, on what cases, with what result.");
  if (!monitoring.trim()) throw new Error("Say how the role is monitored.");
  await db.tx(async (tx) => {
    await upsertGrant(tx, role, { status: "verified", verification: evidence.trim(), verified_by: actor.id, verified_at: now(), monitoring: monitoring.trim() }, actor);
    await record(tx, actor, { kind: "authority.verified", summary: `${g.name}: capability verification recorded.`, entity: { kind: "authority", id: role } });
  });
}

/** A founder approves a verified grant. Approval is not activation. */
export async function approveGrant(db: Db, actor: Actor, role: string) {
  requireFounder(actor, "Approving agent authority");
  const g = (await listGrants(db)).find((x) => x.role === role);
  if (!g) throw new Error("Unknown role.");
  if (g.status !== "verified") throw new Error("Only a verified grant can be approved.");
  await db.tx(async (tx) => {
    await upsertGrant(tx, role, { status: "approved", approved_by: actor.id, approved_at: now() }, actor);
    await record(tx, actor, { kind: "authority.approved", summary: `${g.name}: level ${g.level} approved by a founder.`, entity: { kind: "authority", id: role } });
  });
}

/** Activation is a separate founder step; it still has no effect until an agent workforce is connected. */
export async function activateGrant(db: Db, actor: Actor, role: string) {
  requireFounder(actor, "Activating agent authority");
  const g = (await listGrants(db)).find((x) => x.role === role);
  if (!g || g.status !== "approved") throw new Error("Only an approved grant can be activated.");
  await db.tx(async (tx) => {
    await upsertGrant(tx, role, { status: "active" }, actor);
    await record(tx, actor, { kind: "authority.activated", summary: `${g.name}: level ${g.level} activated.`, entity: { kind: "authority", id: role } });
  });
}

export async function suspendGrant(db: Db, actor: Actor, role: string, reason: string) {
  if (actor.kind !== "staff" || !isPriceApprover(actor.role)) throw new Forbidden("Suspending agent authority needs founder or executive authority.");
  if (!roleByKey(role)) throw new Error("Unknown role.");
  if (!reason.trim()) throw new Error("Give a reason.");
  await db.tx(async (tx) => {
    await upsertGrant(tx, role, { status: "suspended", suspended_reason: reason.trim() }, actor);
    await record(tx, actor, { kind: "authority.suspended", summary: `${roleByKey(role)!.name}: authority suspended.`, detail: reason.trim(), entity: { kind: "authority", id: role } });
  });
}

/* ---- Cost ledger and settings --------------------------------------------------- */

export type CostCategory = "acquisition" | "delivery" | "contractor" | "inference" | "infrastructure" | "software";
export const COST_LABEL: Record<CostCategory, string> = {
  acquisition: "Customer acquisition",
  delivery: "Delivery labour",
  contractor: "Contractors",
  inference: "AI inference (outside the app)",
  infrastructure: "Infrastructure",
  software: "Third-party software",
};

export async function recordCost(db: Db, actor: Actor, c: { incurredOn: string; category: CostCategory; amountCents: number; channel?: string | null; companyId?: string | null; projectId?: string | null; note?: string | null; isTest?: boolean }) {
  assertStaff(actor, "invoice.write");
  if (!(c.category in COST_LABEL)) throw new Error("Unknown category.");
  if (!Number.isInteger(c.amountCents) || c.amountCents < 0) throw new Error("Amount must be whole, non-negative cents.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.incurredOn)) throw new Error("Date must be YYYY-MM-DD.");
  const cid = id("cost");
  await db.run("INSERT INTO commercial_costs (id, incurred_on, category, channel, company_id, project_id, amount_cents, note, is_test, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)", [
    cid, c.incurredOn, c.category, c.channel?.trim() || null, c.companyId || null, c.projectId || null, c.amountCents, c.note?.trim() || null, c.isTest ? 1 : 0, actor.id, now(),
  ]);
  return cid;
}

const SETTINGS = { delivery_hours_per_week: { label: "Delivery hours available per week", min: 0, max: 2000 } } as const;
export type SettingKey = keyof typeof SETTINGS;

export async function getSetting(db: Db, key: SettingKey): Promise<number | null> {
  const r = await db.get<{ value: string }>("SELECT value FROM commercial_settings WHERE key = ?", [key]);
  const v = json<number | null>(r?.value, null);
  return typeof v === "number" ? v : null;
}

export async function setSetting(db: Db, actor: Actor, key: SettingKey, value: number) {
  assertStaff(actor, "policy.write");
  const d = SETTINGS[key];
  if (!d || !Number.isFinite(value) || value < d.min || value > d.max) throw new Error("Value out of range.");
  const t = now();
  const exists = await db.get<{ key: string }>("SELECT key FROM commercial_settings WHERE key = ?", [key]);
  if (exists) await db.run("UPDATE commercial_settings SET value = ?, updated_by = ?, updated_at = ? WHERE key = ?", [JSON.stringify(value), actor.id, t, key]);
  else await db.run("INSERT INTO commercial_settings (key, value, updated_by, updated_at) VALUES (?,?,?,?)", [key, JSON.stringify(value), actor.id, t]);
}
