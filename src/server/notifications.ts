import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import type { StaffRole } from "./auth/roles";
import { Forbidden } from "./auth/roles";
import { classify, type Refs } from "./classification";

/**
 * The notification center.
 *
 * A notification tells one staff member that something happened that they
 * may need to act on. Each one carries a category (what kind of thing), a
 * priority, the record it concerns, why the person is receiving it, the
 * action expected of them and who is responsible.
 *
 * Aggregation: a repeat of the same condition (same `dedupeKey` for the same
 * person, still unresolved) does not create another row. It increments
 * `occurrences` and touches `updated_at`. It re-surfaces as unread only when
 * the caller says the status changed materially, or when the priority rises
 * (an escalation). A resolved notification that recurs opens a new one.
 *
 * Preferences (per person, per category): `all`, `actionable` (only those
 * that ask for an action or are high priority), or `off`. Critical and
 * security notifications cannot be switched off — at most reduced to
 * actionable — because they report conditions someone must own.
 */

export const CATEGORIES = ["critical", "security", "executive", "approval", "client", "commercial", "routine", "info"] as const;
export type Category = (typeof CATEGORIES)[number];
export type PrefMode = "all" | "actionable" | "off";

export const CATEGORY_LABEL: Record<Category, string> = {
  critical: "Critical",
  security: "Security",
  executive: "Executive authority",
  approval: "Approvals",
  client: "Client activity",
  commercial: "Commercial",
  routine: "Routine operations",
  info: "Information",
};

export const CATEGORY_HINT: Record<Category, string> = {
  critical: "Blocked engagements, failed automations, anything that stops work.",
  security: "Sign-in, MFA and access changes.",
  executive: "Decisions that need founder or executive authority.",
  approval: "Approvals requested from you or received from clients.",
  client: "Client messages, views and onboarding answers.",
  commercial: "New inquiries, proposal responses and agreements.",
  routine: "Projects created, assignments completed and other routine changes.",
  info: "Everything else worth knowing, nothing to do.",
};

/** Default priority by category: 0 quiet · 1 normal · 2 high · 3 critical. */
const DEFAULT_PRIORITY: Record<Category, number> = { critical: 3, security: 2, executive: 2, approval: 2, client: 1, commercial: 1, routine: 0, info: 0 };
const UNMUTABLE = new Set<Category>(["critical", "security"]);

export const isCategory = (v: unknown): v is Category => typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);

export type NotifyInput = {
  userIds?: (string | null | undefined)[];
  roles?: (StaffRole | string)[];
  category: Category;
  title: string;
  body?: string | null;
  href?: string | null;
  entity?: { kind: string; id: string } | null;
  /** Why this person receives it ("You own OPP-0007", "Founder authority"). */
  reason?: string | null;
  /** What is expected ("Approve or return the proposal"). Present = actionable. */
  action?: string | null;
  /** Who is responsible for resolving it (a name or a role). */
  responsible?: string | null;
  dedupeKey?: string | null;
  priority?: number;
  /** Repeat of an existing condition whose status changed materially: re-surface as unread. */
  material?: boolean;
  /** Legacy free-form kind; defaults to the category. */
  kind?: string;
  /** Records this concerns, for test classification. */
  refs?: Refs;
};

export type NotifyResult = { delivered: number; aggregated: number; suppressed: number; recipients: string[] };

async function prefsFor(db: Db, userIds: string[], category: Category): Promise<Map<string, PrefMode>> {
  const out = new Map<string, PrefMode>();
  if (!userIds.length) return out;
  const rows = await db.all<{ user_id: string; mode: PrefMode }>(
    `SELECT user_id, mode FROM notification_prefs WHERE category = ? AND user_id IN (${userIds.map(() => "?").join(",")})`,
    [category, ...userIds],
  );
  for (const r of rows) out.set(r.user_id, UNMUTABLE.has(category) && r.mode === "off" ? "actionable" : r.mode);
  return out;
}

/** Deliver (or aggregate) one notification to the named people and/or everyone active in the named roles. */
export async function notify(db: Db, n: NotifyInput): Promise<NotifyResult> {
  if (!isCategory(n.category)) throw new Error(`notify: unknown category ${String(n.category)}`);
  const ids = new Set<string>();
  const explicit = (n.userIds ?? []).filter((x): x is string => Boolean(x));
  if (explicit.length)
    for (const r of await db.all<{ id: string }>(`SELECT id FROM users WHERE kind = 'staff' AND status = 'active' AND id IN (${explicit.map(() => "?").join(",")})`, explicit)) ids.add(r.id);
  const roles = (n.roles ?? []).filter(Boolean).map(String);
  if (roles.length)
    for (const r of await db.all<{ id: string }>(`SELECT id FROM users WHERE kind = 'staff' AND status = 'active' AND staff_role IN (${roles.map(() => "?").join(",")})`, roles)) ids.add(r.id);

  const priority = Math.max(0, Math.min(3, Math.round(n.priority ?? DEFAULT_PRIORITY[n.category])));
  const actionable = Boolean(n.action?.trim()) || priority >= 2;
  const recipients = [...ids];
  const prefs = await prefsFor(db, recipients, n.category);
  const result: NotifyResult = { delivered: 0, aggregated: 0, suppressed: 0, recipients: [] };
  const t = now();
  const title = n.title.trim().slice(0, 200);
  const body = n.body?.trim().slice(0, 1000) || null;
  const dedupe = n.dedupeKey?.trim().slice(0, 300) || null;

  for (const userId of recipients) {
    const mode = prefs.get(userId) ?? "all";
    if (mode === "off" || (mode === "actionable" && !actionable)) {
      result.suppressed++;
      continue;
    }
    await db.tx(async (tx) => {
      const existing = dedupe
        ? await tx.get<{ id: string; priority: number | string; read_at: string | null }>(
            "SELECT id, priority, read_at FROM notifications WHERE user_id = ? AND dedupe_key = ? AND resolved_at IS NULL ORDER BY created_at DESC LIMIT 1",
            [userId, dedupe],
          )
        : undefined;
      if (existing) {
        const escalated = priority > Number(existing.priority);
        const resurface = escalated || Boolean(n.material);
        await tx.run(
          `UPDATE notifications SET occurrences = occurrences + 1, updated_at = ?, priority = ?, title = ?, body = ?, href = COALESCE(?, href), action = COALESCE(?, action), reason = COALESCE(?, reason), responsible = COALESCE(?, responsible)${resurface ? ", read_at = NULL" : ""} WHERE id = ?`,
          [t, Math.max(priority, Number(existing.priority)), title, body, n.href ?? null, n.action ?? null, n.reason ?? null, n.responsible ?? null, existing.id],
        );
        result.aggregated++;
      } else {
        const nid = id("ntf");
        await tx.run(
          "INSERT INTO notifications (id, user_id, kind, title, body, href, created_at, category, priority, dedupe_key, occurrences, updated_at, entity_kind, entity_id, reason, action, responsible) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
          [nid, userId, (n.kind ?? n.category).slice(0, 60), title, body, n.href ?? null, t, n.category, priority, dedupe, 1, t, n.entity?.kind ?? null, n.entity?.id ?? null, n.reason ?? null, n.action ?? null, n.responsible ?? null],
        );
        await classify(tx, "notifications", nid, n.refs ?? {});
        result.delivered++;
      }
    });
    result.recipients.push(userId);
  }
  return result;
}

/* ---- Reading and state (always scoped to the signed-in person) ---------- */

function me(actor: Actor) {
  if (actor.kind !== "staff") throw new Forbidden("Notifications are for studio staff.");
  return actor.id;
}

export type NotificationRow = {
  id: string;
  kind: string;
  category: Category;
  priority: number;
  title: string;
  body: string | null;
  href: string | null;
  entity_kind: string | null;
  entity_id: string | null;
  reason: string | null;
  action: string | null;
  responsible: string | null;
  occurrences: number;
  created_at: string;
  updated_at: string;
  read_at: string | null;
  resolved_at: string | null;
  is_test: number;
};

export type NotificationFilter = { view?: "open" | "unread" | "actionable" | "resolved" | "all"; category?: Category | ""; limit?: number; offset?: number };

const COLS = "id, kind, category, priority, title, body, href, entity_kind, entity_id, reason, action, responsible, occurrences, created_at, COALESCE(updated_at, created_at) AS updated_at, read_at, resolved_at, is_test";

/** Actionable first (unresolved, with an action or high priority), then most recent. */
export async function listNotifications(db: Db, actor: Actor, f: NotificationFilter = {}) {
  const userId = me(actor);
  const where = ["user_id = ?"];
  const params: (string | number)[] = [userId];
  const view = f.view ?? "open";
  if (view === "open") where.push("resolved_at IS NULL");
  if (view === "unread") where.push("read_at IS NULL AND resolved_at IS NULL");
  if (view === "actionable") where.push("resolved_at IS NULL AND (action IS NOT NULL OR priority >= 2)");
  if (view === "resolved") where.push("resolved_at IS NOT NULL");
  if (f.category && isCategory(f.category)) (where.push("category = ?"), params.push(f.category));
  const limit = Math.max(1, Math.min(100, f.limit ?? 30));
  const offset = Math.max(0, f.offset ?? 0);
  const rows = await db.all<NotificationRow>(
    `SELECT ${COLS} FROM notifications WHERE ${where.join(" AND ")}
     ORDER BY CASE WHEN resolved_at IS NULL AND (action IS NOT NULL OR priority >= 2) THEN 0 ELSE 1 END, CASE WHEN read_at IS NULL THEN 0 ELSE 1 END, priority DESC, COALESCE(updated_at, created_at) DESC
     LIMIT ${limit + 1} OFFSET ${offset}`,
    params,
  );
  const items = rows.slice(0, limit).map(norm);
  return { items, more: rows.length > limit };
}

const norm = (r: NotificationRow): NotificationRow => ({ ...r, category: isCategory(r.category) ? r.category : "info", priority: Number(r.priority), occurrences: Number(r.occurrences), is_test: Number(r.is_test) });

export async function notificationCounts(db: Db, actor: Actor) {
  const userId = me(actor);
  const r = await db.get<{ unread: number | string | null; actionable: number | string | null; open: number | string | null }>(
    `SELECT SUM(CASE WHEN read_at IS NULL THEN 1 ELSE 0 END) AS unread,
            SUM(CASE WHEN action IS NOT NULL OR priority >= 2 THEN 1 ELSE 0 END) AS actionable,
            COUNT(*) AS open
       FROM notifications WHERE user_id = ? AND resolved_at IS NULL`,
    [userId],
  );
  return { unread: Number(r?.unread ?? 0), actionable: Number(r?.actionable ?? 0), open: Number(r?.open ?? 0) };
}

export async function markRead(db: Db, actor: Actor, ids: string[] | "all") {
  const userId = me(actor);
  if (ids === "all") return (await db.run("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL", [now(), userId])).changes;
  const list = ids.filter(Boolean).slice(0, 100);
  if (!list.length) return 0;
  return (await db.run(`UPDATE notifications SET read_at = COALESCE(read_at, ?) WHERE user_id = ? AND id IN (${list.map(() => "?").join(",")})`, [now(), userId, ...list])).changes;
}

export async function markUnread(db: Db, actor: Actor, notificationId: string) {
  const userId = me(actor);
  return (await db.run("UPDATE notifications SET read_at = NULL WHERE user_id = ? AND id = ? AND resolved_at IS NULL", [userId, notificationId])).changes;
}

/** Resolved = handled. Also marks it read. Reopening is allowed while the condition persists. */
export async function setResolved(db: Db, actor: Actor, notificationId: string, resolved: boolean) {
  const userId = me(actor);
  const t = now();
  return (
    await db.run(resolved ? "UPDATE notifications SET resolved_at = ?, read_at = COALESCE(read_at, ?) WHERE user_id = ? AND id = ?" : "UPDATE notifications SET resolved_at = NULL WHERE user_id = ? AND id = ?", resolved ? [t, t, userId, notificationId] : [userId, notificationId])
  ).changes;
}

export async function getPrefs(db: Db, actor: Actor): Promise<Record<Category, PrefMode>> {
  const userId = me(actor);
  const rows = await db.all<{ category: string; mode: PrefMode }>("SELECT category, mode FROM notification_prefs WHERE user_id = ?", [userId]);
  const out = Object.fromEntries(CATEGORIES.map((c) => [c, "all"])) as Record<Category, PrefMode>;
  for (const r of rows) if (isCategory(r.category)) out[r.category] = UNMUTABLE.has(r.category) && r.mode === "off" ? "actionable" : r.mode;
  return out;
}

export const canMute = (c: Category) => !UNMUTABLE.has(c);

export async function setPrefs(db: Db, actor: Actor, prefs: Partial<Record<string, string>>) {
  const userId = me(actor);
  const t = now();
  let changed = 0;
  await db.tx(async (tx) => {
    for (const [c, m] of Object.entries(prefs)) {
      if (!isCategory(c) || (m !== "all" && m !== "actionable" && m !== "off")) continue;
      const mode: PrefMode = m === "off" && UNMUTABLE.has(c) ? "actionable" : m;
      await tx.run(
        "INSERT INTO notification_prefs (user_id, category, mode, updated_at) VALUES (?,?,?,?) ON CONFLICT (user_id, category) DO UPDATE SET mode = excluded.mode, updated_at = excluded.updated_at",
        [userId, c, mode, t],
      );
      changed++;
    }
  });
  return changed;
}
