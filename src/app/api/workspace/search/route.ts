import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { searchWorkspace } from "@/server/search";
import { listRecent } from "@/server/recent";

export const dynamic = "force-dynamic";

/**
 * Command palette search. Staff session required; results are scoped by
 * capability inside `searchWorkspace`. An empty query returns the person's
 * recently viewed records. Read-only, so no origin check is needed, and the
 * response is never cached.
 */
export async function GET(req: Request) {
  const actor = await currentActor();
  if (!actor || actor.kind !== "staff") return Response.json({ error: "Sign in to search." }, { status: 401 });
  const db = await getDb();
  if (!db) return Response.json({ hits: [], recent: [] }, { headers: { "cache-control": "no-store" } });
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 100);
  const [hits, recent] = await Promise.all([q.trim() ? searchWorkspace(db, actor, q) : Promise.resolve([]), q.trim() ? Promise.resolve([]) : listRecent(db, actor, 8)]);
  return Response.json({ hits, recent }, { headers: { "cache-control": "no-store" } });
}
