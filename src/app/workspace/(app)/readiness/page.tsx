import type { Metadata } from "next";
import { getDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { GATE_LABEL, readiness, type GateStatus } from "@/server/readiness";
import { Card, Notice, Pill, Table } from "@/components/workspace/ui";

export const metadata: Metadata = { title: "Launch readiness" };
export const dynamic = "force-dynamic";

const TONE: Record<GateStatus, "accent" | "quiet" | "test" | undefined> = { verified: "accent", unverified: undefined, blocked: "test", not_required: "quiet" };

export default async function Readiness() {
  const me = await requireStaff("integrations.read");
  const db = await getDb();
  const r = await readiness(db, me);
  const groups = [...new Set(r.gates.map((g) => g.group))];
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header>
        <h1 style={{ margin: 0 }}>Launch readiness</h1>
        <p style={{ margin: "6px 0 0", opacity: 0.7 }}>
          What must be true before taking a first paying client. Statuses come from configuration and recorded evidence in this environment ({r.env}); nothing here is self-declared.
        </p>
      </header>
      <Notice tone={r.essentialOpen ? "warn" : "ok"} title={r.essentialOpen ? `${r.essentialOpen} essential gate${r.essentialOpen === 1 ? "" : "s"} blocked with no manual fallback` : "No essential gate is blocked without a manual fallback"}>
        {r.summary.verified} verified · {r.summary.unverified} implemented but unverified · {r.summary.blocked} blocked · {r.summary.not_required} not required for launch. Gates with a documented manual process don&apos;t stop legitimate manual operation.
      </Notice>
      {groups.map((group) => (
        <Card key={group} title={group} count={r.gates.filter((g) => g.group === group && g.status === "blocked").length || undefined} countTone="attention">
          <Table
            head={["Gate", "Status", "Evidence", "Next step / manual process"]}
            rows={r.gates
              .filter((g) => g.group === group)
              .map((g) => [
                <span key="n">
                  {g.name}
                  {g.essential ? <> <Pill tone="quiet">Essential</Pill></> : null}
                </span>,
                <Pill key="s" tone={TONE[g.status]}>
                  {GATE_LABEL[g.status]}
                </Pill>,
                g.evidence,
                <span key="x">
                  {g.next}
                  {g.next && g.manual ? <br /> : null}
                  {g.manual ? <em>Manual: {g.manual}</em> : null}
                </span>,
              ])}
          />
        </Card>
      ))}
    </div>
  );
}
