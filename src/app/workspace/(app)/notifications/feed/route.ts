import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { CATEGORY_LABEL, listNotifications, notificationCounts } from "@/server/notifications";

export const dynamic = "force-dynamic";

/** The bell's feed: counts and the newest open notifications, actionable first. Own notifications only. */
export async function GET() {
  const actor = await currentActor();
  if (!actor || actor.kind !== "staff") return Response.json({ error: "Sign in." }, { status: 401 });
  const db = await getDb();
  if (!db) return Response.json({ counts: { unread: 0, actionable: 0, open: 0 }, items: [] });
  const [counts, list] = await Promise.all([notificationCounts(db, actor), listNotifications(db, actor, { view: "open", limit: 8 })]);
  const items = list.items.map((n) => ({
    id: n.id,
    category: n.category,
    categoryLabel: CATEGORY_LABEL[n.category],
    priority: n.priority,
    title: n.title,
    body: n.body,
    href: n.href && n.href.startsWith("/workspace") ? n.href : null,
    action: n.action,
    occurrences: n.occurrences,
    updatedAt: n.updated_at,
    read: Boolean(n.read_at),
    test: n.is_test > 0,
  }));
  return Response.json({ counts, items }, { headers: { "cache-control": "no-store" } });
}
