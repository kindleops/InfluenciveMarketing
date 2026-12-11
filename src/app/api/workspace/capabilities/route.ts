import { getDb } from "@/server/db";
import { currentActor } from "@/server/next/auth";
import { capabilityCatalog } from "@/server/next/capabilities";

export const dynamic = "force-dynamic";

/**
 * The machine-readable capability catalog (JSON). Staff session required:
 * it includes pricing authority and, where approved, price ranges. When
 * AGNTEI gains a secured, scoped interface, its agents will read this same
 * document through a machine credential; until then it is for staff.
 */
export async function GET() {
  const actor = await currentActor();
  if (!actor || actor.kind !== "staff") return Response.json({ error: "Staff sign-in required." }, { status: 401 });
  const db = await getDb().catch(() => null);
  return Response.json(await capabilityCatalog(db), { headers: { "cache-control": "no-store" } });
}
