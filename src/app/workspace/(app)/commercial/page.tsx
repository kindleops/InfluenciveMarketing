import { brand } from "@/config/brand";
import type { Metadata } from "next";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { isPriceApprover } from "@/server/catalog";
import { CLASSIFICATIONS, DELIVERABILITY_LABEL, PATHWAYS, PATHWAY_KEYS, RECURRING, SERVICES, type Deliverability } from "@/server/commercial/register";
import { DIVISIONS, HARD_LIMITS, LEVELS, type Level } from "@/server/commercial/authority";
import { agentWorkforceConnected, listBands, listDeliverability, listGrants } from "@/server/commercial/state";
import { getMarginPolicy, MARGIN_HELP, MARGIN_LABEL } from "@/server/commercial/margin";
import { Badge, Card, Notice, PageHeader, Stat, StatGrid, Table } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { money, stamp } from "@/components/workspace/format";
import { approveBandAction, grantStepAction, saveBandAction, setMarginPolicyAction, specifyGrantAction, verifyDeliverabilityAction, verifyGrantAction } from "./actions";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Commercial model" };

const TONE: Record<Deliverability, "positive" | "progress" | "attention" | "quiet"> = { ready: "positive", conditional: "progress", arrangement: "attention", not_ready: "quiet" };
const dollars = (c: number | null) => (c == null ? null : Math.round(c / 100));
const band = (lo: number | null, hi: number | null, monthly: boolean) => (lo == null ? "Not set" : `${money(lo)}${hi == null ? "+" : ` – ${money(hi)}`}${monthly ? " / month" : ""}`);

/**
 * The commercial model: one service register every system reads, engagement
 * classifications with founder-approved bands, ways in, recurring services,
 * and staged agent authority. Nothing here is public, and nothing is
 * approved until a person approves it.
 */
export default async function Commercial() {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const [bands, deliver, grants, margin] = await Promise.all([listBands(db), listDeliverability(db), listGrants(db), getMarginPolicy(db)]);
  const founder = staff.role === "founder";
  const approver = isPriceApprover(staff.role);
  const canEdit = staffCan(staff.role, "catalog.write");
  const canPolicy = staffCan(staff.role, "policy.write");
  const connected = agentWorkforceConnected();
  const verified = deliver.filter((d) => d.verified).length;
  const approvedBands = bands.filter((b) => b.status === "approved").length;
  const dOf = (k: string) => deliver.find((d) => d.key === k)!;

  return (
    <div className={s.sections} style={{ gap: "1.5rem" }}>
      <PageHeader
        crumbs={[{ label: "Admin" }, { label: "Commercial model" }]}
        title="Commercial model"
        lead={`The single register of what ${brand.name} sells, how each engagement is classified, the ways a customer can start, what each project grows into, and how much authority any agent may hold. The consultant, Project Architect, catalog, proposals and agents all read from this register.`}
      />

      <StatGrid cols={4} label="Commercial model status">
        <Stat label="Services in the register" value={SERVICES.length} hint={`${RECURRING.length} recurring services`} />
        <Stat label="Deliverability confirmed" value={`${verified} of ${deliver.length}`} tone={verified ? "positive" : "attention"} hint="A founder confirms each one" />
        <Stat label="Approved bands" value={`${approvedBands} of ${bands.length}`} tone={approvedBands ? "positive" : "attention"} hint="Unapproved bands are never quoted" />
        <Stat label="Agent authority in force" value={`${grants.filter((g) => g.effective > 0).length} roles`} tone="quiet" hint={connected ? "Agent workforce connected" : "No agent workforce connected: all roles at level 0"} />
      </StatGrid>

      <Card title="Margin policy" id="margin" meta="Two separate values. Internal only; set by a founder.">
        <Table
          head={["", "Value", "What it means"]}
          rows={(["minimumPct", "targetPct"] as const).map((k) => [
            <strong key="n">{MARGIN_LABEL[k]}</strong>,
            margin[k] == null ? <Badge key="v" tone="attention">Not set</Badge> : <strong key="v">{margin[k]}%</strong>,
            MARGIN_HELP[k],
          ])}
        />
        <p style={{ margin: ".75rem 0 0" }}>
          <small>
            Proposals with an estimated delivery cost are checked against both: below the floor cannot be approved or shared without a founder&apos;s margin exception; between the floor and the target is allowed with a warning. The revenue center compares measured gross margin with both. Until a value is set, nothing is compared with it.
          </small>
        </p>
        {founder && (
          <details>
            <summary>Set the margin policy</summary>
            <ActionForm action={setMarginPolicyAction} submit="Save margin policy" confirm="Save the margin policy? The change is recorded on the timeline with the old and new values.">
              <Field label={`${MARGIN_LABEL.minimumPct}, %`} name="minimum" defaultValue={margin.minimumPct} hint={`${MARGIN_HELP.minimumPct} Leave blank to keep the current value.`} />
              <Field label={`${MARGIN_LABEL.targetPct}, %`} name="target" defaultValue={margin.targetPct} hint={`${MARGIN_HELP.targetPct} Must be at or above the floor. Leave blank to keep the current value.`} />
            </ActionForm>
          </details>
        )}
      </Card>

      <Card title="Engagement classifications" id="bands" meta="Internal only. Bands are never shown publicly.">
        <Table
          head={["Classification", "Typical scope", "Band", "Status", ""]}
          rows={bands.map((b) => [
            <strong key="n">{b.label}</strong>,
            b.scope,
            band(b.minCents, b.maxCents, b.cadence === "monthly"),
            b.status === "approved" ? <Badge key="s" tone="positive">Approved {b.approvedAt ? stamp(b.approvedAt) : ""}</Badge> : <Badge key="s" tone="attention">Unapproved</Badge>,
            <div key="a" style={{ display: "grid", gap: ".5rem", minWidth: 220 }}>
              {canEdit && (
                <details>
                  <summary>Edit band</summary>
                  <ActionForm action={saveBandAction} submit="Save band" hidden={{ key: b.key }}>
                    <Field label="Minimum (USD)" name="min" defaultValue={dollars(b.minCents)} />
                    <Field label="Maximum (USD, blank for open-ended)" name="max" defaultValue={dollars(b.maxCents)} />
                    <Area label="Notes" name="notes" defaultValue={b.notes} rows={2} />
                  </ActionForm>
                </details>
              )}
              {approver && b.status !== "approved" && b.minCents != null && <ActionForm action={approveBandAction} submit="Approve band" variant="primary" hidden={{ key: b.key }} />}
            </div>,
          ])}
        />
      </Card>

      <Card title="Ways in" id="pathways" meta="Paid discovery only where uncertainty justifies it">
        <Table
          head={["Pathway", "Paid", "When", "Runs on", "Status"]}
          rows={PATHWAY_KEYS.map((k) => {
            const p = PATHWAYS[k];
            return [<strong key="n">{p.label}</strong>, p.paid ? "Paid" : "Free", p.when, p.system, <span key="s"><Badge tone={p.status === "operational" ? "positive" : p.status === "manual" ? "progress" : "attention"}>{p.status === "operational" ? "Operational" : p.status === "manual" ? "Manual" : "Missing"}</Badge>{p.gap ? <><br /><small>{p.gap}</small></> : null}</span>];
          })}
        />
      </Card>

      <Card title="Service register" id="register" meta={`${SERVICES.length} services across BUILD, AUTOMATE and GROW`}>
        <Notice title="Deliverability">Each status is a proposal from the evidence in the repository: public service pages, runnable demonstrations and published work. It counts as confirmed only when a founder confirms it here. Nothing marked by arrangement or not offered may be sold by an agent.</Notice>
        <Table
          head={["Service", "Classes", "First engagement", "Grows into", "Deliverability", ""]}
          rows={SERVICES.map((sv) => {
            const d = dOf(sv.key);
            return [
              <span key="n"><strong>{sv.name}</strong><br /><small>{sv.pillar.toUpperCase()}</small></span>,
              sv.classes.map((c) => CLASSIFICATIONS[c].label).join(", "),
              sv.starter ?? "—",
              sv.recurring.map((r) => RECURRING.find((x) => x.key === r)?.name ?? r).join(", ") || "—",
              <span key="d"><Badge tone={TONE[d.current]}>{DELIVERABILITY_LABEL[d.current]}</Badge> {d.verified ? <Badge tone="positive">Confirmed</Badge> : <Badge tone="quiet">Proposed</Badge>}<br /><small>{d.note ?? sv.basis}</small></span>,
              founder ? (
                <details key="v">
                  <summary>Confirm</summary>
                  <ActionForm action={verifyDeliverabilityAction} submit="Confirm" hidden={{ key: sv.key }}>
                    <Select label="Status" name="deliverability" defaultValue={d.current} options={Object.entries(DELIVERABILITY_LABEL).map(([value, label]) => ({ value, label }))} />
                    <Area label="Note" name="note" rows={2} defaultValue={d.note} />
                  </ActionForm>
                </details>
              ) : null,
            ];
          })}
        />
      </Card>

      <Card title="Recurring services" id="recurring" meta="Defined scope, never unlimited">
        <Table
          head={["Service", "Charges", "Covers", "Escalation", "Deliverability", ""]}
          rows={RECURRING.map((r) => {
            const d = dOf(r.key);
            return [
              <span key="n"><strong>{r.name}</strong><br /><small>From: {r.from.map((f) => SERVICES.find((x) => x.key === f)?.name ?? f).join(", ")}</small></span>,
              <span key="c">Setup: {r.setup}<br />Recurring: {r.recurring}{r.usage ? <><br />Usage: {r.usage}</> : null}</span>,
              <span key="b">{r.boundary}<br /><small>{r.commitments}</small></span>,
              r.escalation,
              <span key="d"><Badge tone={TONE[d.current]}>{DELIVERABILITY_LABEL[d.current]}</Badge> {d.verified ? <Badge tone="positive">Confirmed</Badge> : <Badge tone="quiet">Proposed</Badge>}</span>,
              founder ? (
                <details key="v">
                  <summary>Confirm</summary>
                  <ActionForm action={verifyDeliverabilityAction} submit="Confirm" hidden={{ key: r.key }}>
                    <Select label="Status" name="deliverability" defaultValue={d.current} options={Object.entries(DELIVERABILITY_LABEL).map(([value, label]) => ({ value, label }))} />
                    <Area label="Note" name="note" rows={2} defaultValue={d.note} />
                  </ActionForm>
                </details>
              ) : null,
            ];
          })}
        />
      </Card>

      <Card title="Agent authority" id="authority" meta="Specification is not activation">
        <Notice tone={connected ? "info" : "warn"} title={connected ? "Agent workforce connected" : "No agent workforce is connected"}>
          {connected
            ? "Grants take effect only when verified, approved by a founder, monitored and active."
            : "AGNTEI cannot receive assignments yet, so every role's effective level is 0 whatever is written below. Agents' work today is done by people on the same screens."}
        </Notice>
        <Table
          head={["Level", "May", "Requires"]}
          rows={([0, 1, 2, 3, 4] as Level[]).map((l) => [<strong key="l">L{l} · {LEVELS[l].name}</strong>, LEVELS[l].may, LEVELS[l].requires])}
        />
        <p style={{ margin: "1rem 0 .5rem" }}><strong>Always a founder decision, at every level:</strong> {HARD_LIMITS.map((h) => h.label).join("; ")}.</p>
        <Table
          head={["Role", "Division", "Ceiling", "Specified", "State", "Effective", ""]}
          rows={grants.map((g) => [
            <strong key="n">{g.name}</strong>,
            DIVISIONS[g.division as keyof typeof DIVISIONS],
            `L${g.ceiling}`,
            `L${g.level}`,
            <Badge key="s" tone={g.status === "active" ? "positive" : g.status === "suspended" ? "critical" : "quiet"}>{g.status}</Badge>,
            <span key="e"><strong>L{g.effective}</strong>{g.blockers.length ? <><br /><small>{g.blockers[0]}</small></> : null}</span>,
            canPolicy ? (
              <details key="a">
                <summary>Change</summary>
                <ActionForm action={specifyGrantAction} submit="Specify" hidden={{ role: g.role }}>
                  <Select label="Level" name="level" defaultValue={String(g.level)} options={Array.from({ length: g.ceiling + 1 }, (_, i) => ({ value: String(i), label: `L${i} · ${LEVELS[i as Level].name}` }))} />
                  <Area label="Written limits (required for L4)" name="limits" rows={2} defaultValue={g.limits} />
                </ActionForm>
                {approver && g.status === "specified" && g.level > 0 && (
                  <ActionForm action={verifyGrantAction} submit="Record verification" hidden={{ role: g.role }}>
                    <Area label="What was tested, on which cases, with what result" name="evidence" rows={3} required />
                    <Field label="How it is monitored" name="monitoring" required />
                  </ActionForm>
                )}
                {founder && g.status === "verified" && <ActionForm action={grantStepAction} submit="Approve (founder)" variant="primary" hidden={{ role: g.role, step: "approve" }} />}
                {founder && g.status === "approved" && <ActionForm action={grantStepAction} submit="Activate (founder)" variant="primary" hidden={{ role: g.role, step: "activate" }} />}
                {approver && g.status !== "suspended" && g.level > 0 && (
                  <ActionForm action={grantStepAction} submit="Suspend" variant="danger" hidden={{ role: g.role, step: "suspend" }}>
                    <Field label="Reason" name="reason" required />
                  </ActionForm>
                )}
              </details>
            ) : null,
          ])}
        />
      </Card>
    </div>
  );
}
