import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import type { Param } from "@/server/db/driver";
import { requireStaff } from "@/server/next/auth";
import { ENGAGEMENT_LABEL, PATHS, STAGES } from "@/server/lifecycle";
import type { EngagementType, Stage } from "@/server/lifecycle";
import { Empty, PageHead, PButton, Status } from "@/components/portal/ui";
import { Card, Pill } from "@/components/workspace/ui";
import { Select } from "@/components/workspace/forms";
import { day, STAGE_TONE } from "@/components/workspace/format";
import { activeStaff, daysSince, isOverdue, num, one } from "@/components/workspace/crm/server";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Pipeline" };

type Row = {
  id: string;
  ref: string;
  title: string;
  stage: Stage;
  engagement_type: EngagementType;
  next_action: string | null;
  next_action_due: string | null;
  stage_changed_at: string;
  opp_test: number | string;
  co_test: number | string;
  company: string;
  owner: string | null;
};

const OPEN_STAGES: Stage[] = ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement"];

/**
 * The board: one column per open stage (on the selected engagement's path
 * when filtered), closed work collapsed. Cards are links, so the board is
 * operable from the keyboard; on small screens the board scrolls inside its
 * own region rather than the page.
 */
export default async function Pipeline({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const typeParam = one(sp.type);
  const type = typeParam in PATHS ? (typeParam as EngagementType) : null;
  const ownerParam = one(sp.owner);
  const hideTest = one(sp.test) === "hide";
  const people = await activeStaff(db);
  const owner = ownerParam === "me" || ownerParam === "none" || people.some((p) => p.id === ownerParam) ? ownerParam : "";

  const where: string[] = [];
  const params: Param[] = [];
  if (type) (where.push("o.engagement_type = ?"), params.push(type));
  if (owner === "me") (where.push("o.owner_id = ?"), params.push(staff.id));
  else if (owner === "none") where.push("o.owner_id IS NULL");
  else if (owner) (where.push("o.owner_id = ?"), params.push(owner));
  if (hideTest) where.push("o.is_test = 0 AND c.is_test = 0");
  const filter = where.length ? ` AND ${where.join(" AND ")}` : "";

  const [rows, lost] = await Promise.all([
    db.all<Row>(
      `SELECT o.id, o.ref, o.title, o.stage, o.engagement_type, o.next_action, o.next_action_due, o.stage_changed_at, o.is_test AS opp_test, c.is_test AS co_test, c.name AS company, u.name AS owner
       FROM opportunities o JOIN companies c ON c.id = o.company_id LEFT JOIN users u ON u.id = o.owner_id
       WHERE o.stage <> 'lost'${filter}
       ORDER BY o.stage_changed_at ASC`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.stage = 'lost'${filter}`, params),
  ]);
  const lostCount = num(lost?.n) ?? 0;
  const columns = type ? PATHS[type].filter((st) => st !== "won") : OPEN_STAGES;
  const byStage = new Map<Stage, Row[]>();
  for (const r of rows) byStage.set(r.stage, [...(byStage.get(r.stage) ?? []), r]);
  const won = byStage.get("won") ?? [];
  const openCount = rows.length - won.length;
  const filtered = Boolean(type || owner || hideTest);
  const lostHref = `/workspace/opportunities?stage=lost${type ? `&type=${type}` : ""}`;

  return (
    <div className={s.page}>
      <PageHead
        eyebrow="Commercial"
        title="Pipeline"
        lead="Every open opportunity by stage. Days are counted from the last stage change. Select a card to open the opportunity workspace."
      />

      <Card title="Filter">
        <form method="get" className={s.filters} aria-label="Filter the pipeline">
          <Select label="Engagement type" name="type" defaultValue={type ?? ""} options={[{ value: "", label: "All types" }, ...Object.entries(ENGAGEMENT_LABEL).map(([value, label]) => ({ value, label }))]} />
          <Select
            label="Owner"
            name="owner"
            defaultValue={owner}
            options={[{ value: "", label: "Anyone" }, { value: "me", label: "Me" }, { value: "none", label: "Unassigned" }, ...people.map((p) => ({ value: p.id, label: p.name }))]}
          />
          <Select label="Test records" name="test" defaultValue={hideTest ? "hide" : ""} options={[{ value: "", label: "Show, labelled" }, { value: "hide", label: "Hide" }]} />
          <div className={s.filterActions}>
            <PButton type="submit" size="sm" variant="secondary">
              Apply
            </PButton>
            {filtered && (
              <Link href="/workspace/pipeline" className={s.clear}>
                Clear
              </Link>
            )}
          </div>
        </form>
      </Card>

      <p className={s.resultMeta} role="status">
        {openCount} open{type ? ` · ${ENGAGEMENT_LABEL[type]} path` : ""}
        {owner === "me" ? " · mine" : owner === "none" ? " · unassigned" : owner ? ` · ${people.find((p) => p.id === owner)?.name}` : ""}
      </p>

      {!rows.length && !lostCount ? (
        <Empty
          icon="columns"
          title={filtered ? "No opportunities match these filters" : "No opportunities yet"}
          body={filtered ? "Clear the filters to see the whole pipeline." : "Inquiries from the website create opportunities here automatically."}
          action={
            filtered ? (
              <Link href="/workspace/pipeline" className={s.clear}>
                Clear filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <section className={s.boardWrap} aria-label="Pipeline board" tabIndex={0}>
            <div className={s.board}>
              {columns.map((st) => {
                const list = byStage.get(st) ?? [];
                const headId = `col-${st}`;
                return (
                  <section key={st} className={s.col} aria-labelledby={headId}>
                    <h2 className={s.colHead} id={headId}>
                      <span>{STAGES[st].name}</span>
                      <b>{list.length}</b>
                    </h2>
                    {list.length ? (
                      <ul className={s.cards} role="list">
                        {list.map((r) => (
                          <li key={r.id}>
                            <OppCard r={r} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={s.colEmpty}>Nothing here.</p>
                    )}
                  </section>
                );
              })}
            </div>
          </section>

          <details className={s.closed}>
            <summary>
              <b>Closed</b>
              <Status tone="positive" label={`${won.length} won`} />
              <Status tone="quiet" label={`${lostCount} not pursued`} />
            </summary>
            <div className={s.closedBody}>
              {won.length ? (
                won.map((r) => <OppCard key={r.id} r={r} />)
              ) : (
                <p className={s.colEmpty}>No won opportunities{filtered ? " match these filters" : " yet"}.</p>
              )}
            </div>
            {lostCount > 0 && (
              <p className={s.p} style={{ padding: "0 1rem 1rem" }}>
                <Link href={lostHref} className={s.link}>
                  See {lostCount} closed — not pursued
                </Link>
              </p>
            )}
          </details>
        </>
      )}
    </div>
  );
}

function OppCard({ r }: { r: Row }) {
  const days = daysSince(r.stage_changed_at);
  const test = Number(r.opp_test) === 1 || Number(r.co_test) === 1;
  const overdue = isOverdue(r.next_action_due);
  return (
    <Link href={`/workspace/opportunities/${r.id}`} className={s.card}>
      <span className={s.cardTop}>
        <span>
          {r.ref}
          {r.stage === "won" && (
            <>
              {" "}
              <Status tone={STAGE_TONE.won} label="Won" />
            </>
          )}
        </span>
        <span className={s.row} style={{ gap: "0.35rem" }}>
          {test && <Pill tone="test">Test</Pill>}
          <span title="Days in this stage">{days === null ? "—" : days === 0 ? "today" : `${days} d`}</span>
        </span>
      </span>
      <span className={s.cardTitle}>{r.company}</span>
      <span>{r.title}</span>
      <span className={s.cardMeta}>
        <span>{r.owner ?? "Unassigned"}</span>
        <span>{ENGAGEMENT_LABEL[r.engagement_type]}</span>
      </span>
      {r.next_action && (
        <span className={s.cardNext}>
          Next: {r.next_action}
          {r.next_action_due && <span className={overdue ? s.overdue : s.muted}> · {overdue ? "overdue " : "due "}{day(r.next_action_due)}</span>}
        </span>
      )}
    </Link>
  );
}
