import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { AGREEMENT_LABEL, AGREEMENT_STATUSES, listAgreements } from "@/server/agreements";
import { listViews } from "@/server/views";
import { PButton, Status } from "@/components/portal/ui";
import { Card, Empty, PageHeader, Pill, Table, TestMark } from "@/components/workspace/ui";
import { Field, Select } from "@/components/workspace/forms";
import { ago, day } from "@/components/workspace/format";
import { AGREEMENT_TONE, words } from "@/components/workspace/crm/tones";
import { Pager } from "@/components/workspace/crm/OppFilters";
import { SavedViews } from "@/components/workspace/crm/SavedViews";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Agreements" };

const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) ?? "").trim();

/** Every agreement: prepared from templates, sent through a signature provider, executed only with evidence. */
export default async function Agreements({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const statusP = one(sp.status);
  const status = statusP === "open" || (AGREEMENT_STATUSES as readonly string[]).includes(statusP) ? statusP : "";
  const kindP = one(sp.kind);
  const kind = kindP in AGREEMENT_LABEL ? kindP : "";
  const testP = one(sp.test);
  const test = testP === "hide" || testP === "only" ? testP : "";
  const q = one(sp.q).slice(0, 100);
  const page = Math.max(1, Math.floor(Number(one(sp.page)) || 1));
  const [data, views] = await Promise.all([listAgreements(db, staff, { status, kind, test, q, page }), listViews(db, staff, "agreements")]);
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (kind) params.set("kind", kind);
  if (test) params.set("test", test);
  if (q) params.set("q", q);
  const current = params.toString();
  const href = (n: number) => {
    const u = new URLSearchParams(params);
    if (n > 1) u.set("page", String(n));
    const str = u.toString();
    return `/workspace/agreements${str ? `?${str}` : ""}`;
  };
  const filtered = Boolean(status || kind || test || q);

  return (
    <div className={s.sections} style={{ gap: "1.25rem" }}>
      <PageHeader crumbs={[{ label: "Commercial" }, { label: "Agreements" }]} title="Agreements" lead="Statements of work and other agreements. Execution is recorded only with signature evidence, by someone with authority." />

      <div className={s.toolbar}>
        <form method="get" className={s.filters} role="search" aria-label="Filter agreements">
          <Field label="Search" name="q" type="search" defaultValue={q} placeholder="Ref, title or company" />
          <Select label="Status" name="status" defaultValue={status} options={[{ value: "", label: "Any status" }, { value: "open", label: "Open (not executed or void)" }, ...AGREEMENT_STATUSES.map((x) => ({ value: x, label: words(x) }))]} />
          <Select label="Type" name="kind" defaultValue={kind} options={[{ value: "", label: "Any type" }, ...Object.entries(AGREEMENT_LABEL).map(([value, label]) => ({ value, label }))]} />
          <Select label="Test records" name="test" defaultValue={test} options={[{ value: "", label: "Include, labelled" }, { value: "hide", label: "Exclude" }, { value: "only", label: "Only test records" }]} />
          <div className={s.filterButtons}>
            <PButton type="submit" size="sm">
              Apply
            </PButton>
            {filtered && (
              <Link href="/workspace/agreements" className={s.quiet}>
                Clear
              </Link>
            )}
          </div>
        </form>
        <SavedViews scope="agreements" base="/workspace/agreements" views={views} current={current} />
      </div>

      <Card title="Agreements" count={data.total} meta={data.pages > 1 ? `Page ${data.page} of ${data.pages}` : undefined} flush>
        <Table
          head={["Ref", "Title", "Type", "Status", "Provider", "Executed", "Updated"]}
          rows={data.rows.map((a) => {
            const isTest = Number(a.is_test) === 1 || Number(a.co_test) === 1;
            return [
              <span key="r" className={s.nowrap}>
                <Link href={`/workspace/agreements/${a.id}`}>{a.ref}</Link>
                {isTest && (
                  <>
                    {" "}
                    <TestMark />
                  </>
                )}
              </span>,
              <span key="t" className={s.cellTitle}>
                <Link href={`/workspace/agreements/${a.id}`}>{a.title}</Link>
                <span className={s.sub}>
                  {a.company} · <Link href={`/workspace/opportunities/${a.opportunity_id}`}>{a.opp_ref}</Link>
                  {a.proposal_ref ? ` · from ${a.proposal_ref}` : ""}
                </span>
              </span>,
              AGREEMENT_LABEL[a.kind] ?? a.kind,
              <Status key="s" tone={AGREEMENT_TONE[a.status] ?? "quiet"} label={words(a.status)} />,
              a.provider === "test" ? <Pill key="p" tone="test">TEST ADAPTER</Pill> : words(a.provider),
              day(a.executed_at),
              <span key="u" className={s.nowrap}>{ago(a.updated_at)}</span>,
            ];
          })}
          empty={
            <Empty
              icon="file"
              title={filtered ? "No agreements match" : "No agreements yet"}
              guidance={filtered ? "Try a broader search or clear the filters." : "Agreements are prepared from an opportunity once a proposal is accepted."}
              action={filtered ? { href: "/workspace/agreements", label: "Clear filters" } : undefined}
            />
          }
        />
        <Pager page={data.page} pages={data.pages} total={data.total} pageSize={50} href={href} label="Agreements" />
      </Card>
    </div>
  );
}
