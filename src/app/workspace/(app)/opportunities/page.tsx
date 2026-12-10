import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { ENGAGEMENT_LABEL, STAGES } from "@/server/lifecycle";
import { enrichOpportunities, listOpportunities, OPP_SORTS, oppQueryString, opportunitySources, parseOppQuery, potentialOf } from "@/server/crm";
import type { OppSort } from "@/server/crm";
import { listViews } from "@/server/views";
import { Status } from "@/components/portal/ui";
import { Badge, Card, Empty, PageHeader, Table, TestMark } from "@/components/workspace/ui";
import { ago, day, money, STAGE_TONE } from "@/components/workspace/format";
import { activeStaff } from "@/components/workspace/crm/server";
import { OppFilters, Pager } from "@/components/workspace/crm/OppFilters";
import { SavedViews } from "@/components/workspace/crm/SavedViews";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Opportunities" };

/**
 * Every opportunity in a dense, sortable table: 50 per page, filtered in
 * SQL, with per-row derived data (qualification, next-stage blockers, risk)
 * computed for the visible page only.
 */
export default async function Opportunities({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const [people, sources, views] = await Promise.all([activeStaff(db), opportunitySources(db), listViews(db, staff, "opportunities")]);
  const q = parseOppQuery(sp, { staffIds: people.map((p) => p.id) });
  const { rows, total, page, pages, pageSize } = await listOpportunities(db, staff, q);
  const info = await enrichOpportunities(db, rows);
  const current = oppQueryString(q, { page: false });
  const filtered = Boolean(q.stage || q.type || q.source || q.owner || q.q || q.test || q.risk);
  const href = (over: Partial<typeof q>) => {
    const str = oppQueryString({ ...q, ...over });
    return `/workspace/opportunities${str ? `?${str}` : ""}`;
  };
  const sortHead = (key: OppSort) => {
    const active = q.sort === key;
    const nextDir = active ? (q.dir === "asc" ? "desc" : "asc") : OPP_SORTS[key].dir;
    return (
      <Link href={href({ sort: key, dir: nextDir, page: 1 })} className={s.sort} aria-current={active ? "true" : undefined} aria-label={`Sort by ${OPP_SORTS[key].label.toLowerCase()}${active ? `, currently ${q.dir === "asc" ? "ascending" : "descending"}` : ""}`}>
        {OPP_SORTS[key].label}
        {active && <span aria-hidden="true">{q.dir === "asc" ? "↑" : "↓"}</span>}
      </Link>
    );
  };

  return (
    <div className={s.sections} style={{ gap: "1.25rem" }}>
      <PageHeader
        crumbs={[{ label: "Commercial" }, { label: "Opportunities" }]}
        title="Opportunities"
        lead="Every opportunity, filterable and sortable. Potential is what an operator recorded, with its basis, never a forecast."
        actions={
          <>
            <Link href="/workspace/opportunities/new" className={s.quiet}>
              New opportunity
            </Link>
            <Link href={`/workspace/pipeline${current ? `?${current}` : ""}`} className={s.quiet}>
              Board view
            </Link>
          </>
        }
      />

      <div className={s.toolbar}>
        <OppFilters q={q} base="/workspace/opportunities" people={people} sources={sources} />
        <SavedViews scope="opportunities" base="/workspace/opportunities" views={views} current={current} />
      </div>

      <Card title="Results" count={total} meta={pages > 1 ? `Page ${page} of ${pages}` : undefined} flush>
        <Table
          head={[sortHead("ref"), sortHead("company"), "Contact", sortHead("stage"), "Next stage needs", "Owner", sortHead("due"), sortHead("value"), "Last activity", sortHead("idle")]}
          rows={rows.map((r) => {
            const e = info.get(r.id)!;
            const test = e.risks.some((x) => x.code === "test");
            const risks = e.risks.filter((x) => x.code !== "test");
            const pot = potentialOf(r);
            const overdue = r.next_action_due && Date.parse(r.next_action_due) < Date.now();
            const days = Math.max(0, Math.floor((Date.now() - Date.parse(r.stage_changed_at)) / 864e5));
            return [
              <span key="ref" className={s.nowrap}>
                <Link href={`/workspace/opportunities/${r.id}`}>{r.ref}</Link>
                {test && (
                  <>
                    {" "}
                    <TestMark />
                  </>
                )}
              </span>,
              <span key="t" className={s.cellTitle}>
                <Link href={`/workspace/opportunities/${r.id}`}>{r.title}</Link>
                <span className={s.sub}>
                  <Link href={`/workspace/companies/${r.company_id}`}>{r.company}</Link> · {ENGAGEMENT_LABEL[r.engagement_type]} · {r.source}
                </span>
              </span>,
              r.contact ? (
                <span key="c">
                  {r.contact_id ? <Link href={`/workspace/contacts/${r.contact_id}`}>{r.contact}</Link> : r.contact}
                  <span className={s.sub}>{r.contact_email}</span>
                </span>
              ) : (
                <Badge key="c" tone="attention">
                  No contact
                </Badge>
              ),
              <span key="st" className={s.nowrap}>
                <Status tone={STAGE_TONE[r.stage]} label={STAGES[r.stage]?.name ?? r.stage} />
                {risks.length > 0 && <span className={s.sub}>{risks.map((x) => x.label).join(" · ")}</span>}
              </span>,
              e.next && e.gate ? (
                e.gate.blockers.length ? (
                  <span key="g" className={s.sub} style={{ minWidth: "10rem" }}>
                    {STAGES[e.next].name}: {e.gate.blockers.map((b) => b.label).join("; ")}
                  </span>
                ) : (
                  <span key="g" className={s.sub}>
                    Ready for {STAGES[e.next].name}
                  </span>
                )
              ) : (
                <span key="g" className={s.sub}>
                  —
                </span>
              ),
              r.owner ?? <span className={s.sub}>Unassigned</span>,
              r.next_action ? (
                <span key="n">
                  {r.next_action}
                  {r.next_action_due && <span className={overdue ? s.overdue : s.sub}>{overdue ? " Overdue · " : " Due "}{day(r.next_action_due)}</span>}
                </span>
              ) : (
                <span key="n" className={s.sub}>
                  —
                </span>
              ),
              pot ? (
                <span key="v" className={s.num} title={pot.basis ? `Basis: ${pot.basis}` : undefined}>
                  {pot.low != null && pot.high != null && pot.low !== pot.high ? `${money(pot.low)} – ${money(pot.high)}` : money(pot.low ?? pot.high)}
                </span>
              ) : (
                <span key="v" className={s.sub}>
                  —
                </span>
              ),
              <span key="a" className={s.nowrap}>
                {e.lastActivity ? ago(e.lastActivity.at) : `Created ${ago(r.created_at)}`}
              </span>,
              <span key="d" className={s.num}>
                {days} d
              </span>,
            ];
          })}
          empty={
            <Empty
              icon="target"
              title={filtered ? "No opportunities match" : "No opportunities yet"}
              guidance={filtered ? "Try a broader search or clear the filters." : "Inquiries from the website create opportunities here automatically."}
              action={filtered ? { href: "/workspace/opportunities", label: "Clear filters" } : undefined}
            />
          }
        />
        <Pager page={page} pages={pages} total={total} pageSize={pageSize} href={(n) => href({ page: n })} label="Opportunities" />
      </Card>
    </div>
  );
}
