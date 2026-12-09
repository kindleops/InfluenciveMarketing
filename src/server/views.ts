import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import { assertStaff } from "./crm";

/**
 * Saved views: a named set of list filters, private to the person who saved
 * it. A view stores only allow-listed query keys as a search-param string; it
 * is parsed again (and validated again) every time it is applied, so a view
 * can never smuggle anything into a query.
 */
export type ViewScope = "pipeline" | "opportunities" | "proposals" | "agreements";
export const VIEW_SCOPES: ViewScope[] = ["pipeline", "opportunities", "proposals", "agreements"];

const KEYS: Record<ViewScope, readonly string[]> = {
  pipeline: ["stage", "type", "source", "owner", "q", "test", "risk", "sort", "dir"],
  opportunities: ["stage", "type", "source", "owner", "q", "test", "risk", "sort", "dir"],
  proposals: ["status", "test", "q"],
  agreements: ["status", "kind", "test", "q"],
};

export type SavedView = { id: string; scope: ViewScope; name: string; query: string; created_at: string };

const MAX_VIEWS = 30;

/** Keep only known keys with short values. */
export function cleanQuery(scope: ViewScope, raw: string): string {
  const src = new URLSearchParams(raw.slice(0, 2000));
  const out = new URLSearchParams();
  for (const k of KEYS[scope]) {
    const v = src.get(k);
    if (v && v.length <= 120) out.set(k, v);
  }
  return out.toString();
}

export async function listViews(db: Db, actor: Actor, scope: ViewScope): Promise<SavedView[]> {
  assertStaff(actor, "crm.read");
  if (!VIEW_SCOPES.includes(scope)) return [];
  return db.all<SavedView>("SELECT id, scope, name, query, created_at FROM saved_views WHERE user_id = ? AND scope = ? ORDER BY lower(name)", [actor.id, scope]);
}

/** Save (or replace, by name) a view for the acting user only. */
export async function saveView(db: Db, actor: Actor, v: { scope: ViewScope; name: string; query: string }) {
  assertStaff(actor, "crm.read");
  if (!VIEW_SCOPES.includes(v.scope)) throw new Error("Unknown view scope.");
  const name = v.name.trim().replace(/\s+/g, " ").slice(0, 60);
  if (name.length < 2) throw new Error("Give the view a name.");
  const query = cleanQuery(v.scope, v.query);
  return db.tx(async (tx) => {
    const existing = await tx.get<{ id: string }>("SELECT id FROM saved_views WHERE user_id = ? AND scope = ? AND lower(name) = ?", [actor.id, v.scope, name.toLowerCase()]);
    if (existing) {
      await tx.run("UPDATE saved_views SET query = ?, name = ? WHERE id = ? AND user_id = ?", [query, name, existing.id, actor.id]);
      return existing.id;
    }
    const n = Number((await tx.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM saved_views WHERE user_id = ? AND scope = ?", [actor.id, v.scope]))?.n ?? 0);
    if (n >= MAX_VIEWS) throw new Error(`You can keep up to ${MAX_VIEWS} views here. Delete one first.`);
    const viewId = id("svw");
    await tx.run("INSERT INTO saved_views (id, user_id, scope, name, query, created_at) VALUES (?,?,?,?,?,?)", [viewId, actor.id, v.scope, name, query, now()]);
    return viewId;
  });
}

/** Delete one of the acting user's views. Someone else's view id simply matches nothing. */
export async function deleteView(db: Db, actor: Actor, viewId: string) {
  assertStaff(actor, "crm.read");
  const r = await db.run("DELETE FROM saved_views WHERE id = ? AND user_id = ?", [viewId, actor.id]);
  if (!r.changes) throw new Error("View not found.");
}

/** Read one of the acting user's views (null for anyone else's). */
export async function getView(db: Db, actor: Actor, viewId: string): Promise<SavedView | null> {
  assertStaff(actor, "crm.read");
  return (await db.get<SavedView>("SELECT id, scope, name, query, created_at FROM saved_views WHERE id = ? AND user_id = ?", [viewId, actor.id])) ?? null;
}
