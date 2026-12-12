import type { Metadata } from "next";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { revenueCenter, type Slice } from "@/server/commercial/revenue-center";
import { COST_LABEL } from "@/server/commercial/state";
import { BAND_LABEL } from "@/server/commercial/margin";
import { Card, Notice, PageHeader, Stat, StatGrid, Table } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { money } from "@/components/workspace/format";
import { recordCostAction, setCapacityAction } from "../commercial/actions";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Revenue" };

const WINDOWS = [30, 90, 180, 365];
/** Below the minimum gross margin (floor) is flagged; between the floor and the target is a warning. */
const MARGIN_TONE = { below_floor: "critical", below_target: "attention", on_target: "positive", above_floor: "positive", policy_not_set: "quiet", not_measured: "quiet" } as const;
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "—");

function slices(rows: Slice[], empty: string) {
  return (
    <Table
      head={["", "Opportunities", "Won", "Win rate", "Contracted"]}
      rows={rows.map((r) => [r.label, r.opportunities, r.won, pct(r.won, r.opportunities), money(r.contractedCents)])}
      empty={<p>{empty}</p>}
    />
  );
}

/**
 * Commercial outcomes, not activity: what was discovered, qualified, sold,
 * signed, started, invoiced and collected, and what it cost. Every figure is
 * computed from records; costs nobody has entered are shown as not measured.
 */
export default async function Revenue({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const staff = await requireStaff("reports.read");
  const db = await requireDb();
  const days = WINDOWS.includes(Number((await searchParams).days)) ? Number((await searchParams).days) : 90;
  const r = await revenueCenter(db, { windowDays: days });
  const canCost = staffCan(staff.role, "invoice.write");
  const canPolicy = staffCan(staff.role, "policy.write");
  const e = r.economics;

  return (
    <div className={s.sections} style={{ gap: "1.5rem" }}>
      <PageHeader
        crumbs={[{ label: "Commercial" }, { label: "Revenue" }]}
        title="Revenue command center"
        lead={`Outcomes over the last ${days} days, from records only. Test companies and test records are excluded.`}
        actions={
          <nav aria-label="Time window" style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
            {WINDOWS.map((w) => (
              <a key={w} href={`/workspace/revenue?days=${w}`} aria-current={w === days ? "page" : undefined}>
                {w} days
              </a>
            ))}
          </nav>
        }
      />

      <StatGrid cols={4} label="Money">
        <Stat label="Collected in window" value={money(r.money.collectedInWindow)} emphasis />
        <Stat label="Monthly recurring revenue" value={money(r.money.recurring)} hint="From executed agreements" />
        <Stat label="Outstanding invoices" value={money(r.money.outstanding)} tone={r.money.overdueCount ? "attention" : "quiet"} hint={r.money.overdueCount ? `${r.money.overdueCount} overdue · ${money(r.money.overdueCents)}` : "None overdue"} />
        <Stat label="Contracted, all time" value={money(r.money.contracted)} hint={`Invoiced ${money(r.money.invoiced)}`} />
      </StatGrid>

      <Card title="From prospect to project" id="funnel" meta={`Since ${r.since}`}>
        <Table head={["Outcome", "Count", "Measured as"]} rows={r.funnel.map((f) => [<strong key="l">{f.label}</strong>, f.value, f.note])} />
      </Card>

      <StatGrid cols={4} label="Economics">
        <Stat
          label="Measured gross margin"
          value={e.grossMarginPct == null ? "Not measured" : `${e.grossMarginPct}%`}
          tone={MARGIN_TONE[e.marginStatus]}
          hint={
            e.marginStatus === "not_measured"
              ? e.costsRecorded
                ? "Nothing collected in the window yet"
                : "Record delivery costs to measure it"
              : `${BAND_LABEL[e.marginStatus]} · floor ${e.marginPolicy.minimumPct == null ? "not set" : `${e.marginPolicy.minimumPct}%`} · target ${e.marginPolicy.targetPct == null ? "not set" : `${e.marginPolicy.targetPct}%`}. Collected less delivery, contractor, inference, infrastructure and software costs.`
          }
        />
        <Stat label="Customer acquisition cost" value={e.cacCents == null ? "Not measured" : money(e.cacCents)} hint={`${e.newClients} new clients in window`} />
        <Stat label="Contribution" value={e.contributionCents == null ? "Not measured" : money(e.contributionCents)} hint="After acquisition costs" />
        <Stat label="AI inference in the app" value={money(e.appInferenceCents)} hint="From the AI run ledger" />
      </StatGrid>

      <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))" }}>
        <Card title="Costs recorded" id="costs">
          <Table head={["Category", "In window"]} rows={e.costs.map((c) => [c.label, money(c.cents)])} />
          {canCost && (
            <details>
              <summary>Record a cost</summary>
              <ActionForm action={recordCostAction} submit="Record cost">
                <Field label="Date" name="on" type="date" required />
                <Select label="Category" name="category" options={Object.entries(COST_LABEL).map(([value, label]) => ({ value, label }))} />
                <Field label="Amount (USD)" name="amount" required />
                <Field label="Acquisition channel (for acquisition costs)" name="channel" />
                <Field label="Note" name="note" />
              </ActionForm>
            </details>
          )}
        </Card>
        <Card title="Capacity, retention and expansion" id="capacity">
          <Table
            head={["", ""]}
            rows={[
              ["Delivery hours per week", r.capacity.hoursPerWeek == null ? "Not set" : r.capacity.hoursPerWeek],
              ["Active projects", r.capacity.activeProjects],
              ["Open milestones", r.capacity.openMilestones],
              ["Projects at risk or blocked", r.capacity.atRisk],
              ["Clients with an executed agreement", r.retention.clients],
              ["Retainer clients, last month / month before", `${r.retention.recurringClientsLastMonth} / ${r.retention.recurringClientsPriorMonth}`],
              ["Retainer clients lost last month", r.retention.churned],
              ["Open opportunities at existing clients", `${r.expansion.open} · ${money(r.expansion.valueLowCents)} – ${money(r.expansion.valueHighCents)}`],
            ]}
          />
          {canPolicy && (
            <details>
              <summary>Set delivery capacity</summary>
              <ActionForm action={setCapacityAction} submit="Save">
                <Field label="Hours available per week for delivery" name="hours" type="number" min={0} defaultValue={r.capacity.hoursPerWeek} required />
              </ActionForm>
            </details>
          )}
        </Card>
      </div>

      <Card title="By acquisition channel" id="channel">{slices(r.byChannel, "No opportunities in this window.")}</Card>
      <Card title="By service" id="service" meta="From executed agreements' approved price lines">
        <Table head={["Service", "Agreements", "Contracted"]} rows={r.byService.map((x) => [x.label, x.proposals, money(x.contractedCents)])} empty={<p>No executed agreements in this window.</p>} />
      </Card>
      <Card title="By engagement type" id="engagement">{slices(r.byEngagement, "No opportunities in this window.")}</Card>
      <Card title="By industry" id="industry">{slices(r.byIndustry, "No opportunities in this window.")}</Card>
      <Card title="By agent" id="agent" meta="Workforce assignments">
        <Notice title="No agent workforce yet">Assignments today go to the manual queue or the test adapter. Agent performance appears here once a verified workforce is connected.</Notice>
        <Table head={["Adapter · capability", "Assignments", "Completed", "Failed"]} rows={r.byAgent.map((a) => [a.label, a.assignments, a.completed, a.failed])} empty={<p>No assignments in this window.</p>} />
      </Card>
    </div>
  );
}
