import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import type { Param } from "@/server/db/driver";
import { requireStaff } from "@/server/next/auth";
import { Empty, PageHead, PButton } from "@/components/portal/ui";
import { Card, Pill, Table } from "@/components/workspace/ui";
import { Field } from "@/components/workspace/forms";
import { day } from "@/components/workspace/format";
import { likeParam, num, one } from "@/components/workspace/crm/server";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Contacts" };

const LIMIT = 200;

type Row = {
  id: string;
  name: string;
  email: string;
  role_title: string | null;
  phone: string | null;
  created_at: string;
  company_id: string | null;
  company: string | null;
  co_test: number | string | null;
  opps: number | string;
  latest_opp: string | null;
};

export default async function Contacts({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);

  const params: Param[] = [];
  let whereSql = "";
  if (q) {
    const like = likeParam(q);
    whereSql = "WHERE (lower(ct.name) LIKE ? ESCAPE '\\' OR lower(ct.email) LIKE ? ESCAPE '\\' OR lower(c.name) LIKE ? ESCAPE '\\')";
    params.push(like, like, like);
  }

  const [rows, total] = await Promise.all([
    db.all<Row>(
      `SELECT ct.id, ct.name, ct.email, ct.role_title, ct.phone, ct.created_at, c.id AS company_id, c.name AS company, c.is_test AS co_test,
              (SELECT COUNT(*) FROM opportunities o WHERE o.contact_id = ct.id) AS opps,
              (SELECT o.id FROM opportunities o WHERE o.contact_id = ct.id ORDER BY o.created_at DESC LIMIT 1) AS latest_opp
       FROM contacts ct LEFT JOIN companies c ON c.id = ct.company_id
       ${whereSql}
       ORDER BY ct.created_at DESC
       LIMIT ${LIMIT}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM contacts ct LEFT JOIN companies c ON c.id = ct.company_id ${whereSql}`, params),
  ]);
  const count = num(total?.n) ?? 0;

  return (
    <div className={s.page}>
      <PageHead eyebrow="Commercial" title="Contacts" lead="People who have contacted the studio, newest first." />

      <Card title="Search">
        <form method="get" className={s.filters} role="search" aria-label="Search contacts">
          <Field label="Search" name="q" type="search" defaultValue={q} placeholder="Name, email or company" />
          <div className={s.filterActions}>
            <PButton type="submit" size="sm">
              Search
            </PButton>
            {q && (
              <Link href="/workspace/contacts" className={s.clear}>
                Clear
              </Link>
            )}
          </div>
        </form>
      </Card>

      <Card title="Contacts" count={count} meta={count > LIMIT ? `Showing the first ${LIMIT}` : undefined} flush>
        <Table
          head={["Name", "Email", "Role", "Phone", "Company", "Opportunities", "Added"]}
          rows={rows.map((r) => {
            const opps = num(r.opps) ?? 0;
            return [
              <Link key="n" href={`/workspace/contacts/${r.id}`} style={{ fontWeight: 540 }}>{r.name}</Link>,
              <a key="e" href={`mailto:${r.email}`}>{r.email}</a>,
              r.role_title ?? <span className={s.muted}>—</span>,
              r.phone ?? <span className={s.muted}>—</span>,
              r.company_id ? (
                <span key="c" className={s.nowrap}>
                  <Link href={`/workspace/companies/${r.company_id}`}>{r.company}</Link>
                  {Number(r.co_test) === 1 && (
                    <>
                      {" "}
                      <Pill tone="test">Test</Pill>
                    </>
                  )}
                </span>
              ) : (
                <span key="c" className={s.muted}>—</span>
              ),
              opps && r.latest_opp ? (
                <Link key="o" href={opps === 1 ? `/workspace/opportunities/${r.latest_opp}` : `/workspace/opportunities?q=${encodeURIComponent(r.email)}`}>
                  {opps}
                </Link>
              ) : (
                <span key="o" className={s.muted}>0</span>
              ),
              <span key="d" className={s.nowrap}>{day(r.created_at)}</span>,
            ];
          })}
          empty={
            <Empty
              icon="team"
              title={q ? "No contacts match" : "No contacts yet"}
              body={q ? "Try a broader search." : "Contacts are created when inquiries arrive from the website."}
              action={
                q ? (
                  <Link href="/workspace/contacts" className={s.clear}>
                    Clear search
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
