import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { listProposals, MODULES, PROPOSAL_STATUSES, proposalTotal } from "@/server/proposals";
import { listViews } from "@/server/views";
import { PButton, Status } from "@/components/portal/ui";
import { Card, Empty, PageHeader, Table, TestMark } from "@/components/workspace/ui";
import { Field, Select } from "@/components/workspace/forms";
import { ago, day, PROPOSAL_TONE } from "@/components/workspace/format";
import { amount, STATUS_LABEL } from "@/components/proposals/model";
import { Pager } from "@/components/workspace/crm/OppFilters";
import { SavedViews } from "@/components/workspace/crm/SavedViews";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Proposals" };

const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) ?? "").trim();

/** Every proposal across opportunities, by status. Totals are the current version's priced lines. */
export default async function Proposals({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const sp = await searchParams;
  const statusP = one(sp.status);
  const status = statusP === "open" || (PROPOSAL_STATUSES as readonly string[]).includes(statusP) ? statusP : "";
  const testP = one(sp.test);
  const test = testP === "hide" || testP === "only" ? testP : "";
  const q = one(sp.q).slice(0, 100);
  const page = Math.max(1, Math.floor(Number(one(sp.page)) || 1));
  const [data, views] = await Promise.all([listProposals(db, staff, { status, test, q, page }), listViews(db, staff, "proposals")]);
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (test) params.set("test", test);
  if (q) params.set("q", q);
  const current = params.toString();
  const href = (n: number) => {
    const u = new URLSearchParams(params);
    if (n > 1) u.set("page", String(n));
    const str = u.toString();
    return `/workspace/proposals${str ? `?${str}` : ""}`;
  };
  const filtered = Boolean(status || test || q);

  return (
    <div className={s.sections} style={{ gap: "1.25rem" }}>
      <PageHeader crumbs={[{ label: "Commercial" }, { label: "Proposals" }]} title="Proposals" lead="Every proposal, newest activity first. A client only ever sees an approved version, through a secure link." />

      <div className={s.toolbar}>
        <form method="get" className={s.filters} role="search" aria-label="Filter proposals">
          <Field label="Search" name="q" type="search" defaultValue={q} placeholder="Ref, title or company" />
          <Select label="Status" name="status" defaultValue={status} options={[{ value: "", label: "Any status" }, { value: "open", label: "Open (not closed)" }, ...PROPOSAL_STATUSES.map((x) => ({ value: x, label: STATUS_LABEL[x] ?? x }))]} />
          <Select label="Test records" name="test" defaultValue={test} options={[{ value: "", label: "Include, labelled" }, { value: "hide", label: "Exclude" }, { value: "only", label: "Only test records" }]} />
          <div className={s.filterButtons}>
            <PButton type="submit" size="sm">
              Apply
            </PButton>
            {filtered && (
              <Link href="/workspace/proposals" className={s.quiet}>
                Clear
              </Link>
            )}
          </div>
        </form>
        <SavedViews scope="proposals" base="/workspace/proposals" views={views} current={current} />
      </div>

      <Card title="Proposals" count={data.total} meta={data.pages > 1 ? `Page ${data.page} of ${data.pages}` : undefined} flush>
        <Table
          head={["Ref", "Title", "Status", "Version", "Current total", "Link", "Updated"]}
          rows={data.rows.map((p) => {
            const isTest = Number(p.is_test) === 1 || Number(p.co_test) === 1;
            const c = p.content;
            const t = c ? proposalTotal(c) : null;
            const cur = c?.investment.currency ?? "USD";
            const unpriced = c ? c.investment.lines.filter((l) => l.amountCents == null).length : 0;
            return [
              <span key="r" className={s.nowrap}>
                <Link href={`/workspace/proposals/${p.id}`}>{p.ref}</Link>
                {isTest && (
                  <>
                    {" "}
                    <TestMark />
                  </>
                )}
              </span>,
              <span key="t" className={s.cellTitle}>
                <Link href={`/workspace/proposals/${p.id}`}>{p.title}</Link>
                <span className={s.sub}>
                  {p.company} · <Link href={`/workspace/opportunities/${p.opportunity_id}`}>{p.opp_ref}</Link> · {MODULES[p.module]?.label ?? p.module}
                </span>
              </span>,
              <Status key="s" tone={PROPOSAL_TONE[p.status] ?? "quiet"} label={STATUS_LABEL[p.status] ?? p.status} />,
              <span key="v" className={s.nowrap}>
                v{p.current_version}
                {p.approved_version ? <span className={s.sub}>approved v{p.approved_version}</span> : <span className={s.sub}>not approved</span>}
              </span>,
              t ? (
                <span key="m" className={s.num}>
                  {amount(t.oneTime, cur)}
                  {t.monthly ? <span className={s.sub}>{amount(t.monthly, cur)} / month</span> : null}
                  {unpriced > 0 && <span className={s.sub}>{unpriced} unpriced</span>}
                </span>
              ) : (
                <span key="m" className={s.sub}>—</span>
              ),
              p.share_hash && p.status !== "withdrawn" ? (
                <span key="l" className={s.nowrap}>
                  {p.expires_at ? `Expires ${day(p.expires_at)}` : "Active"}
                  {p.first_viewed_at && <span className={s.sub}>Opened {ago(p.first_viewed_at)}</span>}
                </span>
              ) : (
                <span key="l" className={s.sub}>{p.status === "withdrawn" ? "Revoked" : "Not shared"}</span>
              ),
              <span key="u" className={s.nowrap}>{ago(p.updated_at)}</span>,
            ];
          })}
          empty={
            <Empty
              icon="file"
              title={filtered ? "No proposals match" : "No proposals yet"}
              guidance={filtered ? "Try a broader search or clear the filters." : "Draft a proposal from an opportunity's Proposals section."}
              action={filtered ? { href: "/workspace/proposals", label: "Clear filters" } : { href: "/workspace/opportunities?stage=open", label: "Open opportunities" }}
            />
          }
        />
        <Pager page={data.page} pages={data.pages} total={data.total} pageSize={50} href={href} label="Proposals" />
      </Card>
    </div>
  );
}
