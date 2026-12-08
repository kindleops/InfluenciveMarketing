import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import type { Param } from "@/server/db/driver";
import { requireStaff } from "@/server/next/auth";
import { ENGAGEMENT_LABEL, PATHS, STAGES } from "@/server/lifecycle";
import type { EngagementType, Stage } from "@/server/lifecycle";
import { Empty, PageHead, PButton, Status } from "@/components/portal/ui";
import { Card, Pill, Table } from "@/components/workspace/ui";
import { Field, Select } from "@/components/workspace/forms";
import { ago, day, money, STAGE_TONE } from "@/components/workspace/format";
import { activeStaff, isOverdue, likeParam, num, one } from "@/components/workspace/crm/server";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Opportunities" };

type Row = {
  id: string;
  ref: string;
  title: string;
  stage: Stage;
  engagement_type: EngagementType;
  source: string;
  next_action: string | null;
  next_action_due: string | null;
  value_low: number | string | null;
  value_high: number | string | null;
  updated_at: string;
  created_at: string;
  is_test: number | string;
  company_id: string;
  company: string;
  co_test: number | string;
  contact: string | null;
  contact_email: string | null;
  owner: string | null;
};

const STAGE_ORDER: Stage[] = ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement", "won", "lost"];
const STAGE_CASE = `CASE o.stage ${STAGE_ORDER.map((st, i) => `WHEN '${st}' THEN ${i}`).join(" ")} ELSE 99 END`;

/** Sort keys → SQL. Only these strings ever reach ORDER BY. */
const SORTS = {
  updated: { label: "Updated", sql: "o.updated_at", dir: "desc" },
  created: { label: "Created", sql: "o.created_at", dir: "desc" },
  ref: { label: "Ref", sql: "o.ref", dir: "desc" },
  company: { label: "Company", sql: "lower(c.name)", dir: "asc" },
  stage: { label: "Stage", sql: STAGE_CASE, dir: "asc" },
  value: { label: "Estimate", sql: "COALESCE(o.value_high, o.value_low, -1)", dir: "desc" },
  due: { label: "Next action", sql: "COALESCE(o.next_action_due, '9999')", dir: "asc" },
} as const;
type SortKey = keyof typeof SORTS;
const LIMIT = 200;

const range = (lo: number | null, hi: number | null) => (lo != null && hi != null ? (lo === hi ? money(lo) : `${money(lo)} – ${money(hi)}`) : lo != null ? money(lo) : hi != null ? money(hi) : "—");

export default async function Opportunities({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;

  const people = await activeStaff(db);
  const sources = (await db.all<{ source: string }>("SELECT DISTINCT source FROM opportunities ORDER BY source")).map((r) => r.source);

  const stageP = one(sp.stage);
  const stage = stageP === "open" || stageP in STAGES ? stageP : "";
  const typeP = one(sp.type);
  const type = typeP in PATHS ? (typeP as EngagementType) : "";
  const sourceP = one(sp.source);
  const source = sources.includes(sourceP) ? sourceP : "";
  const ownerP = one(sp.owner);
  const owner = ownerP === "me" || ownerP === "none" || people.some((p) => p.id === ownerP) ? ownerP : "";
  const q = one(sp.q).trim().slice(0, 100);
  const sortP = one(sp.sort);
  const sort: SortKey = sortP in SORTS ? (sortP as SortKey) : "updated";
  const dirP = one(sp.dir);
  const dir: "asc" | "desc" = dirP === "asc" || dirP === "desc" ? dirP : SORTS[sort].dir;

  const where: string[] = [];
  const params: Param[] = [];
  if (stage === "open") where.push("o.stage NOT IN ('won','lost')");
  else if (stage) (where.push("o.stage = ?"), params.push(stage));
  if (type) (where.push("o.engagement_type = ?"), params.push(type));
  if (source) (where.push("o.source = ?"), params.push(source));
  if (owner === "me") (where.push("o.owner_id = ?"), params.push(staff.id));
  else if (owner === "none") where.push("o.owner_id IS NULL");
  else if (owner) (where.push("o.owner_id = ?"), params.push(owner));
  if (q) {
    const like = likeParam(q);
    const cols = ["c.name", "ct.name", "ct.email", "o.title", "o.ref"];
    where.push(`(${cols.map((c) => `lower(${c}) LIKE ? ESCAPE '\\'`).join(" OR ")})`);
    params.push(...cols.map(() => like));
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [rows, total] = await Promise.all([
    db.all<Row>(
      `SELECT o.id, o.ref, o.title, o.stage, o.engagement_type, o.source, o.next_action, o.next_action_due, o.value_low, o.value_high, o.updated_at, o.created_at, o.is_test,
              c.id AS company_id, c.name AS company, c.is_test AS co_test, ct.name AS contact, ct.email AS contact_email, u.name AS owner
       FROM opportunities o
       JOIN companies c ON c.id = o.company_id
       LEFT JOIN contacts ct ON ct.id = o.contact_id
       LEFT JOIN users u ON u.id = o.owner_id
       ${whereSql}
       ORDER BY ${SORTS[sort].sql} ${dir === "asc" ? "ASC" : "DESC"}, o.created_at DESC
       LIMIT ${LIMIT}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM opportunities o JOIN companies c ON c.id = o.company_id LEFT JOIN contacts ct ON ct.id = o.contact_id ${whereSql}`, params),
  ]);
  const count = num(total?.n) ?? 0;
  const filtered = Boolean(stage || type || source || owner || q);

  const current: Record<string, string> = { stage, type, source, owner, q, sort, dir };
  const href = (over: Record<string, string>) => {
    const m = { ...current, ...over };
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(m)) {
      if (!v || (k === "sort" && v === "updated") || (k === "dir" && v === SORTS[m.sort as SortKey].dir)) continue;
      u.set(k, v);
    }
    const str = u.toString();
    return `/workspace/opportunities${str ? `?${str}` : ""}`;
  };
  const sortHead = (key: SortKey) => {
    const active = sort === key;
    const nextDir = active ? (dir === "asc" ? "desc" : "asc") : SORTS[key].dir;
    return (
      <Link href={href({ sort: key, dir: nextDir })} className={s.sort} aria-current={active ? "true" : undefined} aria-label={`Sort by ${SORTS[key].label.toLowerCase()}${active ? `, currently ${dir === "asc" ? "ascending" : "descending"}` : ""}`}>
        {SORTS[key].label}
        {active && <span aria-hidden="true">{dir === "asc" ? "↑" : "↓"}</span>}
      </Link>
    );
  };

  return (
    <div className={s.page}>
      <PageHead eyebrow="Commercial" title="Opportunities" lead="Every opportunity, filterable and sortable. Estimates are operator estimates, not forecasts." actions={<Link href="/workspace/pipeline" className={s.clear}>Board view</Link>} />

      <Card title="Filter">
        <form method="get" className={s.filters} aria-label="Filter opportunities" role="search">
          <Field label="Search" name="q" type="search" defaultValue={q} placeholder="Company, contact, title or ref" />
          <Select
            label="Stage"
            name="stage"
            defaultValue={stage}
            options={[{ value: "", label: "Any stage" }, { value: "open", label: "Open (not won or closed)" }, ...STAGE_ORDER.map((st) => ({ value: st, label: STAGES[st].name }))]}
          />
          <Select label="Engagement type" name="type" defaultValue={type} options={[{ value: "", label: "All types" }, ...Object.entries(ENGAGEMENT_LABEL).map(([value, label]) => ({ value, label }))]} />
          <Select label="Source" name="source" defaultValue={source} options={[{ value: "", label: "Any source" }, ...sources.map((x) => ({ value: x, label: x }))]} />
          <Select
            label="Owner"
            name="owner"
            defaultValue={owner}
            options={[{ value: "", label: "Anyone" }, { value: "me", label: "Me" }, { value: "none", label: "Unassigned" }, ...people.map((p) => ({ value: p.id, label: p.name }))]}
          />
          {sort !== "updated" && <input type="hidden" name="sort" value={sort} />}
          {dir !== SORTS[sort].dir && <input type="hidden" name="dir" value={dir} />}
          <div className={s.filterActions}>
            <PButton type="submit" size="sm">
              Apply
            </PButton>
            {filtered && (
              <Link href="/workspace/opportunities" className={s.clear}>
                Clear
              </Link>
            )}
          </div>
        </form>
      </Card>

      <Card title="Results" count={count} meta={count > LIMIT ? `Showing the first ${LIMIT}` : undefined} flush>
        <Table
          head={[sortHead("ref"), sortHead("company"), "Contact", sortHead("stage"), "Type", "Source", "Owner", sortHead("due"), sortHead("value"), sortHead("updated")]}
          rows={rows.map((r) => {
            const test = Number(r.is_test) === 1 || Number(r.co_test) === 1;
            const lo = num(r.value_low);
            const hi = num(r.value_high);
            return [
              <span key="ref" className={s.nowrap}>
                <Link href={`/workspace/opportunities/${r.id}`}>{r.ref}</Link>
                {test && (
                  <>
                    {" "}
                    <Pill tone="test">Test</Pill>
                  </>
                )}
              </span>,
              <span key="t" className={s.cellTitle}>
                <Link href={`/workspace/opportunities/${r.id}`}>{r.title}</Link>
                <span className={s.sub}>
                  <Link href={`/workspace/companies/${r.company_id}`}>{r.company}</Link>
                </span>
              </span>,
              r.contact ? (
                <span key="c">
                  {r.contact}
                  <span className={s.sub}>{r.contact_email}</span>
                </span>
              ) : (
                <span key="c" className={s.muted}>—</span>
              ),
              <Status key="st" tone={STAGE_TONE[r.stage]} label={STAGES[r.stage]?.name ?? r.stage} />,
              ENGAGEMENT_LABEL[r.engagement_type] ?? r.engagement_type,
              r.source,
              r.owner ?? <span className={s.muted}>Unassigned</span>,
              r.next_action ? (
                <span key="n">
                  {r.next_action}
                  {r.next_action_due && <span className={isOverdue(r.next_action_due) ? s.overdue : s.sub}>{isOverdue(r.next_action_due) ? " Overdue · " : " Due "}{day(r.next_action_due)}</span>}
                </span>
              ) : (
                <span key="n" className={s.muted}>—</span>
              ),
              <span key="v" className={s.num}>{range(lo, hi)}</span>,
              <span key="u" className={s.nowrap}>{ago(r.updated_at)}</span>,
            ];
          })}
          empty={
            <Empty
              icon="target"
              title={filtered ? "No opportunities match" : "No opportunities yet"}
              body={filtered ? "Try a broader search or clear the filters." : "Inquiries from the website create opportunities here automatically."}
              action={
                filtered ? (
                  <Link href="/workspace/opportunities" className={s.clear}>
                    Clear filters
                  </Link>
                ) : undefined
              }
            />
          }
        />
      </Card>
    </div>
  );
}
