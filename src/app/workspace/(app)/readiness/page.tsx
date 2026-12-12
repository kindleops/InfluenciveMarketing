import type { Metadata } from "next";
import { getDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { GATE_LABEL, readiness, type GateStatus } from "@/server/readiness";
import { Card, Notice, Pill, Table } from "@/components/workspace/ui";

export const metadata: Metadata = { title: "Launch readiness" };
export const dynamic = "force-dynamic";

const TONE: Record<GateStatus, "accent" | "quiet" | "test" | undefined> = {
  verified: "accent",
  manual: "accent",
  unverified: undefined,
  blocked_config: "test",
  blocked_external: "test",
  founder: "test",
  post_launch: "quiet",
};

export default async function Readiness() {
  const me = await requireStaff("integrations.read");
  const db = await getDb();
  const r = await readiness(db, me);
  const groups = [...new Set(r.gates.map((g) => g.group))];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
      <header>
        <h1 style={{ margin: 0 }}>Launch readiness</h1>
        <p style={{ margin: "6px 0 0", opacity: 0.7, maxWidth: 760 }}>
          What must be true at each launch level. Statuses come from configuration and recorded evidence in this environment ({r.env}); nothing here is self-declared. A level is ready when every gate it needs is verified or covered by a documented manual process.
        </p>
      </header>

      <Card title="Launch levels">
        <Table
          head={["Level", "Means", "State", "Still open"]}
          rows={r.levels.map((l) => [
            <b key="n">{l.name}</b>,
            l.meaning,
            <Pill key="s" tone={l.ready ? "accent" : "test"}>
              {l.ready ? "Ready" : `${l.open.length} open`}
            </Pill>,
            l.ready ? "—" : (
              <ul key="o" style={{ margin: 0, paddingLeft: 18 }}>
                {l.open.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            ),
          ])}
        />
      </Card>

      <Notice tone="info" title="Status counts">
        {(Object.keys(GATE_LABEL) as GateStatus[]).map((k) => `${r.summary[k]} ${GATE_LABEL[k].toLowerCase()}`).join(" · ")}
      </Notice>

      {groups.map((group) => (
        <Card key={group} title={group}>
          <Table
            head={["Gate", "Status", "Evidence", "Next step / manual process"]}
            rows={r.gates
              .filter((g) => g.group === group)
              .map((g) => [
                g.name,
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
