import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { listCompanies } from "@/server/crm";
import { requireStaff } from "@/server/next/auth";
import { companySizes, labelOf } from "@/content/intake";
import { Empty, PageHead, PButton, Status } from "@/components/portal/ui";
import { Card, Pill, Table } from "@/components/workspace/ui";
import { Field, Select } from "@/components/workspace/forms";
import { ago } from "@/components/workspace/format";
import { num, one } from "@/components/workspace/crm/server";
import { COMPANY_TONE, words } from "@/components/workspace/crm/tones";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Companies" };

const STATUSES = ["prospect", "client", "former", "disqualified"] as const;
const LIMIT = 200;

export default async function Companies({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const statusP = one(sp.status);
  const status = (STATUSES as readonly string[]).includes(statusP) ? statusP : "";
  const hideTest = one(sp.test) === "hide";

  // CRM organisations only (origin 'crm'): self-serve buyers are not prospects.
  const { rows, total: count } = await listCompanies(db, actor, { q, status, hideTest, limit: LIMIT });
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
