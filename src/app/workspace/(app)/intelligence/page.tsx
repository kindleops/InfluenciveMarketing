import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { integrationHealth, HEALTH_LABEL } from "@/server/config";
import { aiOverview } from "@/server/ai/ledger";
import { aiStatus } from "@/server/ai";
import { formatUsd, PRICING } from "@/server/ai/pricing";
import { Badge, BarRow, Card, Empty, KV, Notice, PageHeader, Stat, StatGrid, Table, TestMark } from "@/components/workspace/ui";
import type { StatusTone } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import s from "@/components/workspace/intelligence/intelligence.module.css";

export const metadata: Metadata = { title: "Intelligence" };

const STATUSES = ["ok", "invalid_output", "failed", "refused", "budget_blocked", "unavailable"] as const;
const STATUS_TONE: Record<string, StatusTone> = { ok: "positive", invalid_output: "attention", failed: "critical", refused: "attention", budget_blocked: "attention", unavailable: "quiet" };
const TASKS = ["architect.blueprint", "opportunity.brief", "proposal.draft"];
const words = (x: string) => x.replace(/_/g, " ");

export default async function IntelligencePage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string; task?: string }> }) {
  const staff = await requireStaff("intelligence.run");
  const sp = await searchParams;
  const db = await requireDb();
  const page = Math.max(1, Number(sp.page) || 1);
  const status = STATUSES.includes(sp.status as (typeof STATUSES)[number]) ? sp.status : undefined;
  const task = TASKS.includes(sp.task ?? "") ? sp.task : undefined;
  const [ov, st, health] = await Promise.all([
    aiOverview(db, staff, { page, pageSize: 25, status, task }),
    aiStatus(db),
    staffCan(staff.role, "integrations.read") ? integrationHealth(db, staff).then((h) => h.integrations.find((i) => i.key === "ai") ?? null) : Promise.resolve(null),
  ]);
  const b = ov.budget;
  const used = b.budgetMicros > 0 ? b.spentMicros / b.budgetMicros : 0;
  const pages = Math.max(1, Math.ceil(ov.total / ov.pageSize));
  const qs = (patch: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams();
    const merged = { status, task, page: undefined as number | undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") q.set(k, String(v));
    const str = q.toString();
    return `/workspace/intelligence${str ? `?${str}` : ""}`;
  };
  const maxOpp = Math.max(0, ...ov.byOpportunity.map((o) => o.costMicros));
  const monthRuns = ov.monthByStatus.reduce((a, x) => a + x.runs, 0);

  return (
    <div className={s.stack}>
      <PageHeader
        title="Intelligence"
        lead="The AI layer: provider status, this month's spend against the budget, every run with its prompt version, tokens, cost and outcome, and where the cost went. Model output is always a draft for a person; nothing here acts on its own."
      />

      {st.provider === "none" && <Notice title="No AI provider configured">{st.detail} Briefs, AI proposal drafts and Project Architect 2.0 are unavailable; rules-based qualification, drafting and planning still run, labelled as rules.</Notice>}
      {st.provider === "test" && (
        <Notice tone="test" title="Test provider">
          {st.detail}
        </Notice>
      )}

      <StatGrid cols={4} label="This month">
        <Stat label="Provider" value={st.label} hint={st.provider === "anthropic" ? `${st.models.fast} · ${st.models.reasoning}` : st.provider === "test" ? "Fixtures only" : "Rules-based only"} tone={st.state === "connected" ? "positive" : st.state === "degraded" ? "critical" : st.state === "test" ? "test" : "attention"} />
        <Stat label="Spent this month" value={<span className={s.num}>{formatUsd(b.spentMicros)}</span>} hint={`of ${formatUsd(b.budgetMicros)} budget (AI_MONTHLY_BUDGET_USD)`} tone={used >= 1 ? "critical" : used >= 0.8 ? "attention" : "quiet"} emphasis />
        <Stat label="Runs this month" value={<span className={s.num}>{monthRuns}</span>} hint={ov.monthByStatus.map((x) => `${x.runs} ${words(x.status)}`).join(" · ") || "None yet"} />
        <Stat label="Public planner today" value={<span className={s.num}>{b.publicToday}</span>} hint={`of ${b.publicDailyLimit} per day (AI_PUBLIC_DAILY_LIMIT)`} tone={b.publicToday >= b.publicDailyLimit ? "attention" : "quiet"} />
      </StatGrid>

      <Card title="Budget" id="budget-title">
        <div className={s.meter}>
          <div className={s.track} data-tone={used >= 1 ? "critical" : used >= 0.8 ? "attention" : undefined} role="img" aria-label={`${formatUsd(b.spentMicros)} of ${formatUsd(b.budgetMicros)} used this month`}>
            <i style={{ width: `${Math.min(100, Math.round(used * 100))}%` }} />
          </div>
          <p className={s.muted}>
            {formatUsd(b.spentMicros)} recorded of {formatUsd(b.budgetMicros)} since {stamp(b.since)} (UTC month)
            {b.committedMicros > b.spentMicros ? `; ${formatUsd(b.committedMicros - b.spentMicros)} more is held for calls in flight or attempts whose cost the provider did not report` : ""}. A call reserves its worst-case cost before it starts and is refused (status budget blocked) when that would pass the budget, so concurrent calls cannot overspend it together. This is an application limit, not a provider spending cap: set a limit in the provider console as well. Costs use the price table in src/server/ai/pricing.ts; test-provider runs cost nothing.
          </p>
        </div>
        {health && (
          <div style={{ marginTop: "0.75rem" }}>
            <KV
              rows={[
                ["Integration health", `${HEALTH_LABEL[health.status]} — ${health.summary}`],
                ["Last live check", health.lastCheck ? `${health.lastCheck.status} · ${stamp(health.lastCheck.checkedAt)}${health.lastCheck.detail ? ` · ${health.lastCheck.detail}` : ""}` : "None recorded (run it from Settings → Integrations)"],
              ]}
            />
          </div>
        )}
      </Card>

      <Card
        title="Runs"
        id="runs-title"
        count={ov.total}
        flush
        meta={
          <span className={s.toc}>
            <Link href={qs({ status: undefined, task: undefined })} aria-current={!status && !task ? "page" : undefined}>
              All
            </Link>
            {STATUSES.map((x) => (
              <Link key={x} href={qs({ status: x })} aria-current={status === x ? "page" : undefined}>
                {words(x)}
              </Link>
            ))}
          </span>
        }
      >
        <Table
          head={["When", "Task", "Prompt", "Model", "Tokens in / out", "Cost", "Status", "Latency", "Subject"]}
          rows={ov.runs.map((r) => [
            <span key="w" className={s.muted}>
              {stamp(r.created_at)}
            </span>,
            <Link key="t" href={qs({ task: r.task })} className={s.code}>
              {r.task}
            </Link>,
            <span key="p" className={s.code}>
              {r.prompt_version}
            </span>,
            <span key="m" className={s.code}>
              {r.provider === "none" ? "—" : r.model}
            </span>,
            <span key="k" className={s.num}>
              {r.input_tokens.toLocaleString("en-US")} / {r.output_tokens.toLocaleString("en-US")}
            </span>,
            <span key="c" className={s.num}>
              {formatUsd(r.cost_micros)}
            </span>,
            <span key="s">
              <Badge tone={STATUS_TONE[r.status] ?? "quiet"}>{words(r.status)}</Badge>
              {r.attempts > 1 && <span className={s.muted}> · {r.attempts} attempts</span>}
              {r.error && <span className={s.err}>{r.error}</span>}
            </span>,
            <span key="l" className={s.num}>
              {r.latency_ms != null ? `${(r.latency_ms / 1000).toFixed(1)} s` : "—"}
            </span>,
            <span key="j" className={s.row}>
              {r.opportunity_id ? (
                <Link href={`/workspace/opportunities/${r.opportunity_id}/intelligence`} className={s.link}>
                  {r.opp_ref ?? "Opportunity"}
                </Link>
              ) : r.subject_kind === "public" ? (
                <span className={s.muted}>Public planner</span>
              ) : (
                <span className={s.muted}>—</span>
              )}
              {r.subject_kind === "proposal" && r.subject_id && (
                <Link href={`/workspace/proposals/${r.subject_id}`} className={s.link}>
                  proposal
                </Link>
              )}
              {r.is_test === 1 && <TestMark />}
            </span>,
          ])}
          empty={
            <div style={{ padding: "0 1.25rem 1rem" }}>
              <Empty compact title="No runs recorded" guidance={status || task ? "Nothing matches this filter." : "Runs appear here when a brief, a proposal draft or the public planner is used, including attempts that were refused or blocked."} />
            </div>
          }
        />
        {pages > 1 && (
          <nav className={s.pager} aria-label="Runs pages">
            {page > 1 ? <Link href={qs({ page: page - 1 })}>Newer</Link> : <span />}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages ? <Link href={qs({ page: page + 1 })}>Older</Link> : <span />}
          </nav>
        )}
      </Card>

      <div className={s.grid2}>
        <Card title="Cost by opportunity" id="by-opp-title" count={ov.byOpportunity.length}>
          {ov.byOpportunity.length ? (
            <div className={s.stack} style={{ gap: "0.35rem" }}>
              {ov.byOpportunity.map((o) => (
                <BarRow
                  key={o.id}
                  href={`/workspace/opportunities/${o.id}/intelligence`}
                  label={
                    <span className={s.row}>
                      {o.ref} · {o.title.slice(0, 60)}
                      {o.is_test === 1 && <TestMark />}
                    </span>
                  }
                  value={o.costMicros}
                  max={maxOpp}
                  display={
                    <span className={s.num}>
                      {formatUsd(o.costMicros)} · {o.runs} run{o.runs === 1 ? "" : "s"}
                    </span>
                  }
                />
              ))}
            </div>
          ) : (
            <Empty compact title="No opportunity has AI runs yet" />
          )}
        </Card>
        <div className={s.stack}>
          <Card title="Cost by project" id="by-project-title" count={ov.byProject.length} flush>
            <Table
              head={["Project", "Runs", "Cost"]}
              rows={ov.byProject.map((p) => [
                <Link key="p" href={`/workspace/projects/${p.id}`} className={s.link}>
                  {p.ref} · {p.name}
                </Link>,
                <span key="r" className={s.num}>
                  {p.runs}
                </span>,
                <span key="c" className={s.num}>
                  {formatUsd(p.costMicros)}
                </span>,
              ])}
              empty={<p className={s.muted} style={{ padding: "0 1.25rem 0.75rem" }}>No AI runs are attached to projects yet.</p>}
            />
          </Card>
          <Card title="Cost by company" id="by-company-title" count={ov.byCompany.length} flush>
            <Table
              head={["Company", "Runs", "Cost"]}
              rows={ov.byCompany.map((c) => [
                <Link key="c" href={`/workspace/companies/${c.id}`} className={s.link}>
                  {c.name}
                  {c.is_test === 1 && (
                    <>
                      {" "}
                      <TestMark />
                    </>
                  )}
                </Link>,
                <span key="r" className={s.num}>
                  {c.runs}
                </span>,
                <span key="m" className={s.num}>
                  {formatUsd(c.costMicros)}
                </span>,
              ])}
              empty={<p className={s.muted} style={{ padding: "0 1.25rem 0.75rem" }}>No company has AI runs yet.</p>}
            />
          </Card>
        </div>
      </div>

      <Card title="Prompt versions" id="prompts-title" count={ov.prompts.length} flush>
        <Table
          head={["Prompt", "Purpose", "Tier", "Runs (ok)", "Cost", "Last run"]}
          rows={ov.prompts.map((p) => [
            <span key="r" className={s.row}>
              <span className={s.code}>{p.ref}</span>
              {!p.current && <Badge tone="quiet">Retired</Badge>}
            </span>,
            <span key="d" className={s.muted}>
              {p.purpose || "—"}
            </span>,
            <span key="t" className={s.code}>
              {p.tier}
              {p.tier && p.current ? ` · ${p.tier === "fast" ? ov.config.models.fast : ov.config.models.reasoning}` : ""}
            </span>,
            <span key="n" className={s.num}>
              {p.runs} ({p.ok})
            </span>,
            <span key="c" className={s.num}>
              {formatUsd(p.costMicros)}
            </span>,
            <span key="l" className={s.muted}>
              {p.last ? stamp(p.last) : "Never"}
            </span>,
          ])}
        />
      </Card>

      <Card title="Price table" id="pricing-title" flush meta={<span className={s.muted}>USD per million tokens · edit src/server/ai/pricing.ts</span>}>
        <Table
          head={["Model", "Input", "Output"]}
          rows={Object.entries(PRICING).map(([m, p]) => [
            <span key="m" className={s.code}>
              {m}
            </span>,
            <span key="i" className={s.num}>
              ${p.input.toFixed(2)}
              {p.longAbove ? ` ($${p.longInput?.toFixed(2)} above ${(p.longAbove / 1000).toFixed(0)}K)` : ""}
            </span>,
            <span key="o" className={s.num}>
              ${p.output.toFixed(2)}
              {p.longAbove ? ` ($${p.longOutput?.toFixed(2)})` : ""}
            </span>,
          ])}
        />
      </Card>
    </div>
  );
}
