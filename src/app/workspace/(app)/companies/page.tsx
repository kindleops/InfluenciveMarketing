import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import type { Param } from "@/server/db/driver";
import { requireStaff } from "@/server/next/auth";
import { companySizes, labelOf } from "@/content/intake";
import { Empty, PageHead, PButton, Status } from "@/components/portal/ui";
import { Card, Pill, Table } from "@/components/workspace/ui";
import { Field, Select } from "@/components/workspace/forms";
import { ago } from "@/components/workspace/format";
import { likeParam, num, one } from "@/components/workspace/crm/server";
import { COMPANY_TONE, words } from "@/components/workspace/crm/tones";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Companies" };

const STATUSES = ["prospect", "client", "former", "disqualified"] as const;
const LIMIT = 200;

type Row = {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  size_band: string | null;
  status: string;
  is_test: number | string;
  updated_at: string;
  open_opps: number | string;
  contacts: number | string;
};

export default async function Companies({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const statusP = one(sp.status);
  const status = (STATUSES as readonly string[]).includes(statusP) ? statusP : "";
  const hideTest = one(sp.test) === "hide";

  const where: string[] = [];
  const params: Param[] = [];
  if (q) {
    const like = likeParam(q);
    where.push("(lower(c.name) LIKE ? ESCAPE '\\' OR lower(c.domain) LIKE ? ESCAPE '\\')");
    params.push(like, like);
  }
  if (status) (where.push("c.status = ?"), params.push(status));
  if (hideTest) where.push("c.is_test = 0");
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [rows, total] = await Promise.all([
    db.all<Row>(
      `SELECT c.id, c.name, c.domain, c.industry, c.size_band, c.status, c.is_test, c.updated_at,
              (SELECT COUNT(*) FROM opportunities o WHERE o.company_id = c.id AND o.stage NOT IN ('won','lost')) AS open_opps,
              (SELECT COUNT(*) FROM contacts ct WHERE ct.company_id = c.id) AS contacts
       FROM companies c ${whereSql}
       ORDER BY c.updated_at DESC
       LIMIT ${LIMIT}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM companies c ${whereSql}`, params),
  ]);
  const count = num(total?.n) ?? 0;
  const filtered = Boolean(q || status || hideTest);

  return (
    <div className={s.page}>
      <PageHead eyebrow="Commercial" title="Companies" lead="Prospects and clients, most recently updated first. Companies are created from inquiries and matched by domain." />

      <Card title="Filter">
        <form method="get" className={s.filters} role="search" aria-label="Filter companies">
          <Field label="Search" name="q" type="search" defaultValue={q} placeholder="Name or domain" />
          <Select label="Status" name="status" defaultValue={status} options={[{ value: "", label: "Any status" }, ...STATUSES.map((x) => ({ value: x, label: words(x) }))]} />
          <Select label="Test records" name="test" defaultValue={hideTest ? "hide" : ""} options={[{ value: "", label: "Show, labelled" }, { value: "hide", label: "Hide" }]} />
          <div className={s.filterActions}>
            <PButton type="submit" size="sm">
              Apply
            </PButton>
            {filtered && (
              <Link href="/workspace/companies" className={s.clear}>
                Clear
              </Link>
            )}
          </div>
        </form>
      </Card>

      <Card title="Companies" count={count} meta={count > LIMIT ? `Showing the first ${LIMIT}` : undefined} flush>
        <Table
          head={["Company", "Status", "Industry", "Size", "Open opportunities", "Contacts", "Updated"]}
          rows={rows.map((r) => [
            <span key="n" className={s.cellTitle}>
              <span>
                <Link href={`/workspace/companies/${r.id}`}>{r.name}</Link>
                {Number(r.is_test) === 1 && (
                  <>
                    {" "}
                    <Pill tone="test">Test</Pill>
                  </>
                )}
              </span>
              {r.domain && <span className={s.sub}>{r.domain}</span>}
            </span>,
            <Status key="s" tone={COMPANY_TONE[r.status] ?? "quiet"} label={words(r.status)} />,
            r.industry ?? <span className={s.muted}>—</span>,
            r.size_band ? labelOf(companySizes, r.size_band) : <span className={s.muted}>—</span>,
            <span key="o" className={s.num}>{num(r.open_opps) ?? 0}</span>,
            <span key="c" className={s.num}>{num(r.contacts) ?? 0}</span>,
            <span key="u" className={s.nowrap}>{ago(r.updated_at)}</span>,
          ])}
          empty={
            <Empty
              icon="layers"
              title={filtered ? "No companies match" : "No companies yet"}
              body={filtered ? "Try a broader search or clear the filters." : "Companies are created when inquiries arrive from the website."}
              action={
                filtered ? (
                  <Link href="/workspace/companies" className={s.clear}>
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
