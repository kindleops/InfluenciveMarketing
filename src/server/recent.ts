import type { Db } from "./db";
import { now } from "./db";
import type { Actor } from "./auth/users";

/**
 * Recently viewed records, per staff member, for the command palette.
 *
 * Call from a record page after authorization has passed (so only records
 * the person could open are remembered):
 *
 *   await trackRecent(db, staff, { kind: "opportunity", id: o.id, label: `${o.ref} · ${o.title}`, href: `/workspace/opportunities/${o.id}` });
 *
 * It never throws: remembering a view must not break the page. Only
 * same-site workspace paths are stored, and each person keeps the newest
 * KEEP entries.
 */
export const RECENT_KINDS = ["opportunity", "company", "contact", "proposal", "agreement", "project", "invoice", "audit"] as const;
export type RecentKind = (typeof RECENT_KINDS)[number];
export type RecentRecord = { kind: RecentKind; id: string; label: string; href: string; viewedAt: string };

const KEEP = 30;

export async function trackRecent(db: Db, actor: Actor, r: { kind: RecentKind | string; id: string; label: string; href: string }) {
  try {
    if (actor.kind !== "staff" || !r.id || !r.label) return;
    if (!(RECENT_KINDS as readonly string[]).includes(r.kind)) return;
    if (!/^\/workspace\/[\w\-/?=&%.]*$/.test(r.href) || r.href.startsWith("//")) return;
    const t = now();
    await db.run(
      "INSERT INTO recent_records (user_id, kind, record_id, label, href, viewed_at) VALUES (?,?,?,?,?,?) ON CONFLICT (user_id, kind, record_id) DO UPDATE SET label = excluded.label, href = excluded.href, viewed_at = excluded.viewed_at",
      [actor.id, r.kind, r.id.slice(0, 80), r.label.trim().slice(0, 160), r.href.slice(0, 300), t],
    );
    // Prune beyond the newest KEEP for this person.
    const cut = await db.get<{ viewed_at: string }>("SELECT viewed_at FROM recent_records WHERE user_id = ? ORDER BY viewed_at DESC LIMIT 1 OFFSET ?", [actor.id, KEEP]);
    if (cut) await db.run("DELETE FROM recent_records WHERE user_id = ? AND viewed_at <= ?", [actor.id, cut.viewed_at]);
  } catch {
    // Best effort by design.
  }
}

export async function listRecent(db: Db, actor: Actor, limit = 8): Promise<RecentRecord[]> {
  if (actor.kind !== "staff") return [];
  const rows = await db.all<{ kind: RecentKind; record_id: string; label: string; href: string; viewed_at: string }>(
    `SELECT kind, record_id, label, href, viewed_at FROM recent_records WHERE user_id = ? ORDER BY viewed_at DESC LIMIT ${Math.max(1, Math.min(30, limit))}`,
    [actor.id],
  );
  return rows.map((r) => ({ kind: r.kind, id: r.record_id, label: r.label, href: r.href, viewedAt: r.viewed_at }));
}
