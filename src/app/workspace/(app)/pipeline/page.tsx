import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { ENGAGEMENT_LABEL, PATHS, STAGES } from "@/server/lifecycle";
import type { Stage } from "@/server/lifecycle";
import { enrichOpportunities, listOpportunities, oppQueryString, opportunitySources, parseOppQuery, potentialOf } from "@/server/crm";
import type { Enriched, OppListRow } from "@/server/crm";
import { listViews } from "@/server/views";
import { Badge, Card, Empty, PageHeader, Stat, StatGrid, TestMark } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { ago, day, money } from "@/components/workspace/format";
import { activeStaff } from "@/components/workspace/crm/server";
import { OppFilters } from "@/components/workspace/crm/OppFilters";
import { SavedViews } from "@/components/workspace/crm/SavedViews";
import { moveStageAction } from "../opportunities/actions";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Pipeline" };

const OPEN_STAGES: Stage[] = ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement"];
/** The board renders at most this many open cards; the list view pages through everything. */
const BOARD_LIMIT = 300;

/**
 * Pipeline 2.0: open work organised by movement toward revenue. Each card
 * says what the deal is worth (only values someone recorded, with their
 * basis), what last happened, what happens next, who owns it, what the
 * qualification says, what stands between it and the next stage, and what
 * is at risk. Moving a card is a button that goes through the same server
 * checks as the opportunity workspace; a blocked move shows why and which
 * action unblocks it. There is no drag-and-drop.
 */
export default async function Pipeline({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const [people, sources, views] = await Promise.all([activeStaff(db), opportunitySources(db), listViews(db, staff, "pipeline")]);
  const q = parseOppQuery(sp, { staffIds: people.map((p) => p.id) });
  // The board shows every open stage; a stage filter narrows to one column.
  const board = { ...q, stage: q.stage === "lost" || q.stage === "open" ? "" : q.stage, page: 1 } as typeof q;
  const { rows, total } = await listOpportunities(db, staff, board, { excludeLost: true, limit: BOARD_LIMIT });
  const info = await enrichOpportunities(db, rows);
  const canMove = staffCan(staff.role, "crm.write");

  const columns = board.stage ? ([board.stage] as Stage[]).filter((st) => st !== "won") : board.type ? PATHS[board.type].filter((st) => st !== "won") : OPEN_STAGES;
  const byStage = new Map<Stage, OppListRow[]>();
  for (const r of rows) byStage.set(r.stage, [...(byStage.get(r.stage) ?? []), r]);
  const won = byStage.get("won") ?? [];
  const open = rows.filter((r) => r.stage !== "won");
  const current = oppQueryString({ ...board, page: 1 }, { page: false });
  const filtered = current !== "";
  const atRisk = open.filter((r) => (info.get(r.id)?.risks ?? []).some((x) => x.code !== "test")).length;
  const recorded = open.filter((r) => potentialOf(r));
  const ready = open.filter((r) => info.get(r.id)?.gate && !info.get(r.id)!.gate!.blockers.length).length;

  return (
    <div className={s.sections} style={{ gap: "1.25rem" }}>
      <PageHeader
        crumbs={[{ label: "Commercial" }, { label: "Pipeline" }]}
        title="Pipeline"
        lead="Open opportunities by stage, organised around what moves each one toward revenue. Values are only what someone recorded, with the basis they gave."
        actions={
          <Link href={`/workspace/opportunities${current ? `?${current}` : ""}`} className={s.quiet}>
            List view
          </Link>
        }
      />

      <div className={s.toolbar}>
        <OppFilters q={board} base="/workspace/pipeline" people={people} sources={sources} board />
        <SavedViews scope="pipeline" base="/workspace/pipeline" views={views} current={current} />
      </div>

      <StatGrid cols={4} label="Pipeline summary">
        <Stat label="Open" value={open.length} hint={total > BOARD_LIMIT ? `First ${BOARD_LIMIT} of ${total} shown` : "Matching these filters"} />
        <Stat label="Ready to move" value={ready} hint="Next stage's entry checks all met" tone={ready ? "positive" : "quiet"} />
        <Stat label="At risk" value={atRisk} hint="Stale, overdue, no next action or no contact" tone={atRisk ? "attention" : "quiet"} />
        <Stat label="With a recorded value" value={`${recorded.length} of ${open.length}`} hint="Operator estimates, not a forecast" />
      </StatGrid>

      {!rows.length ? (
        <Card>
          <Empty
            icon="columns"
            title={filtered ? "No opportunities match these filters" : "No open opportunities"}
            guidance={filtered ? "Clear the filters to see the whole pipeline." : "Inquiries from the website create opportunities here automatically."}
            action={filtered ? { href: "/workspace/pipeline", label: "Clear filters" } : undefined}
          />
        </Card>
      ) : (
        <>
          <p className={s.meta} role="status">
            {open.length} open{board.type ? ` · ${ENGAGEMENT_LABEL[board.type]} path` : ""}
            {total > BOARD_LIMIT ? ` · showing the first ${BOARD_LIMIT}; narrow the filters or use the list view` : ""}
          </p>
          <section className={s.boardWrap} aria-label="Pipeline board" tabIndex={0}>
            <div className={s.board}>
              {columns.map((st) => {
                const list = byStage.get(st) ?? [];
                const headId = `col-${st}`;
                const valued = list.map((r) => potentialOf(r)).filter((p): p is NonNullable<ReturnType<typeof potentialOf>> => !!p);
                const low = valued.reduce((t, p) => t + (p.low ?? p.high ?? 0), 0);
                const high = valued.reduce((t, p) => t + (p.high ?? p.low ?? 0), 0);
                return (
                  <section key={st} className={s.col} aria-labelledby={headId}>
                    <header className={s.colHead}>
                      <h2 id={headId}>
                        <span>{STAGES[st].name}</span>
                        <b>{list.length}</b>
                      </h2>
                      <p>{valued.length ? `${low === high ? money(low) : `${money(low)} – ${money(high)}`} recorded on ${valued.length}` : "No recorded values"}</p>
                    </header>
                    {list.length ? (
                      <ul className={s.cards} role="list">
                        {list.map((r) => (
                          <li key={r.id}>
                            <OppCard r={r} e={info.get(r.id)!} canMove={canMove} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={s.colEmpty}>Nothing in {STAGES[st].name.toLowerCase()}.</p>
                    )}
                  </section>
                );
              })}
            </div>
          </section>

          <Card title="Won" count={won.length} meta="Contracted; delivery continues on the project">
            {won.length ? (
              <ul className={s.cards} role="list" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(17rem, 1fr))" }}>
                {won.map((r) => (
                  <li key={r.id}>
                    <OppCard r={r} e={info.get(r.id)!} canMove={false} />
                  </li>
                ))}
              </ul>
            ) : (
              <Empty compact icon="check" title={filtered ? "No won opportunities match these filters" : "Nothing won yet"} guidance="An opportunity is won when an authorized person records an executed agreement." />
            )}
          </Card>
          <p className={s.meta}>
            <Link href={`/workspace/opportunities?stage=lost${board.type ? `&type=${board.type}` : ""}`} className={s.quiet}>
              Closed — not pursued
            </Link>{" "}
            are kept on the list view.
          </p>
        </>
      )}
    </div>
  );
}

function OppCard({ r, e, canMove }: { r: OppListRow; e: Enriched; canMove: boolean }) {
  const test = e.risks.some((x) => x.code === "test");
  const risks = e.risks.filter((x) => x.code !== "test");
  const pot = potentialOf(r);
  const overdue = r.next_action_due && Date.parse(r.next_action_due) < Date.now();
  const href = `/workspace/opportunities/${r.id}`;
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(r.stage_changed_at)) / 864e5));
  const q = e.qualification;
  return (
    <article className={s.card} data-test={test ? "" : undefined} aria-labelledby={`card-${r.id}`}>
      <div className={s.cardTop}>
        <span>{r.ref}</span>
        <span style={{ display: "inline-flex", gap: "0.35rem", alignItems: "center" }}>
          {test && <TestMark />}
          <span title="Days in this stage">{days === 0 ? "today" : `${days} d in stage`}</span>
        </span>
      </div>
      <div>
        <h3 className={s.cardTitle} id={`card-${r.id}`} style={{ margin: 0 }}>
          <Link href={href}>{r.company}</Link>
        </h3>
        <span className={s.cardSub}>{r.title}</span>
      </div>
      <dl className={s.facts}>
        <dt>Potential</dt>
        <dd>
          {pot ? (
            <>
              <span className={s.num}>{pot.low != null && pot.high != null && pot.low !== pot.high ? `${money(pot.low)} – ${money(pot.high)}` : money(pot.low ?? pot.high)}</span>
              {pot.basis && <span className={s.basis}>Basis: {pot.basis}</span>}
            </>
          ) : (
            <span className={s.sub}>Not recorded</span>
          )}
        </dd>
        <dt>Last activity</dt>
        <dd>{e.lastActivity ? <span title={e.lastActivity.summary}>{ago(e.lastActivity.at)} · {e.lastActivity.summary.slice(0, 70)}{e.lastActivity.summary.length > 70 ? "…" : ""}</span> : <span className={s.sub}>None since created {day(r.created_at)}</span>}</dd>
        <dt>Next</dt>
        <dd>
          {r.next_action ? (
            <>
              {r.next_action}
              {r.next_action_due && <span className={overdue ? s.overdue : s.sub}>{overdue ? " Overdue · " : " Due "}{day(r.next_action_due)}</span>}
            </>
          ) : (
            <span className={s.sub}>None set</span>
          )}
        </dd>
        <dt>Owner</dt>
        <dd>{r.owner ?? <span className={s.sub}>Unassigned</span>}</dd>
        <dt>Qualified</dt>
        <dd>
          {q ? (
            <span title={`Facts: ${q.counts.provided} provided, ${q.counts.verified} verified, ${q.counts.inferred} inferred, ${q.counts.unknown} unknown`}>
              Fit {q.fit ?? "—"} (inference) · v{q.version}
              {q.edited ? " · edited" : ""}
              <span className={s.basis}>
                {q.counts.provided} provided · {q.counts.verified} verified · {q.counts.unknown} unknown
              </span>
            </span>
          ) : (
            <span className={s.sub}>Not yet</span>
          )}
        </dd>
        <dt>Type</dt>
        <dd>{ENGAGEMENT_LABEL[r.engagement_type]}</dd>
      </dl>
      {risks.length > 0 && (
        <ul className={s.risks} role="list" aria-label="Risks">
          {risks.map((x) => (
            <li key={x.code}>
              <Badge tone={x.code === "no_contact" || x.code === "overdue" ? "attention" : "quiet"}>{x.label}</Badge>
            </li>
          ))}
        </ul>
      )}
      {e.next && e.gate && (
        e.gate.blockers.length ? (
          <div className={s.requirements}>
            <p>
              <b>Before {STAGES[e.next].name}:</b>
            </p>
            <ul role="list">
              {e.gate.blockers.map((b) => (
                <li key={b.label}>
                  <span>{b.label}</span>
                  <Link href={`${href}${b.section ? `#${b.section}` : ""}`}>{b.remedy}</Link>
                </li>
              ))}
            </ul>
          </div>
        ) : e.next === "won" ? (
          <p className={s.sub}>Won is recorded with an executed agreement.</p>
        ) : canMove ? (
          <div className={s.cardFoot}>
            <span className={s.ready}>Ready for {STAGES[e.next].name}</span>
            <ActionForm action={moveStageAction} submit={`Move to ${STAGES[e.next].name}`} inline variant="ghost" hidden={{ opportunityId: r.id, target: e.next }} />
          </div>
        ) : (
          <p className={s.ready}>Ready for {STAGES[e.next].name}</p>
        )
      )}
    </article>
  );
}
