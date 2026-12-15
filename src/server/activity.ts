import type { Db } from "./db";
import { id, now, str } from "./db";
import type { Actor } from "./auth/users";

/**
 * The single timeline. Every change to a commercial or delivery record, every
 * automation step and every authorization decision lands here. `visibility:
 * client` entries also appear in that client's portal feed.
 */
export type ActivityInput = {
  kind: string;
  summary: string;
  detail?: unknown;
  companyId?: string | null;
  opportunityId?: string | null;
  projectId?: string | null;
  entity?: { kind: string; id: string };
  visibility?: "internal" | "client";
  correlationId?: string | null;
};

export type ActivityActor = Actor | { kind: "workforce" | "client"; id: string | null; name: string };

export async function record(db: Db, actor: ActivityActor, a: ActivityInput) {
  // activities.actor_kind has no 'customer' (0001's CHECK): a customer's own
  // actions are recorded as the system acting for them, with their id.
  const actorKind = actor.kind === "staff" ? "user" : actor.kind === "customer" ? "system" : actor.kind;
  await db.run(
    "INSERT INTO activities (id, at, actor_kind, actor_id, actor_label, kind, summary, detail, company_id, opportunity_id, project_id, entity_kind, entity_id, visibility, correlation_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      id("act"),
      now(),
      actorKind,
      actor.id,
      actor.name,
      a.kind,
      a.summary.slice(0, 500),
      a.detail === undefined ? null : str(a.detail),
      a.companyId ?? null,
      a.opportunityId ?? null,
      a.projectId ?? null,
      a.entity?.kind ?? null,
      a.entity?.id ?? null,
      a.visibility ?? "internal",
      a.correlationId ?? null,
    ],
  );
}

export type ActivityRow = {
  id: string;
  at: string;
  actor_kind: string;
  actor_label: string;
  kind: string;
  summary: string;
  detail: string | null;
  opportunity_id: string | null;
  project_id: string | null;
  company_id: string | null;
  visibility: string;
};
