import type { Metadata } from "next";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { CATEGORIES, CATEGORY_ORDER, DESK_FORMAT, IMPORT_MAX_BYTES, NOTE_REQUIRED, STATUS_LABEL, listDecisions, type DecisionEvent, type DecisionStatus } from "@/server/commercial/decisions";
import { Badge, Card, Notice, PageHeader, Stat, StatGrid, Table } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { day, stamp } from "@/components/workspace/format";
import { importDecisionsAction, recordDecisionAction, resolveImportAction } from "./actions";
import s from "@/components/workspace/crm/commercial.module.css";

export const metadata: Metadata = { title: "Founder decisions" };

const TONE: Record<DecisionStatus, "positive" | "progress" | "attention" | "critical" | "quiet"> = {
  unrecorded: "quiet",
  approved: "positive",
  approved_in_principle: "progress",
  changes_requested: "attention",
  deferred: "quiet",
  rejected: "critical",
};

const label = (s: string) => STATUS_LABEL[s as DecisionStatus] ?? s;

/** One line of the audit, in words. */
function eventText(e: DecisionEvent) {
  const [kind, status] = e.toStatus.includes(":") ? e.toStatus.split(":", 2) : [null, e.toStatus];
  if (kind === "pending") return `Desk export proposed: ${label(status)}`;
  if (kind === "discarded") return `Desk proposal discarded (${label(status)})`;
  if (kind === "superseded") return `Desk proposal replaced by a newer export (${label(status)})`;
  return `${label(e.fromStatus ?? "unrecorded")} → ${label(status)}${e.source === "desk_import" ? " (confirmed from a desk export)" : ""}`;
}

/**
 * The founder decisions register: what a founder decided, where it is
 * activated, and the full audit. Founders record and import; executives
 * read; every other role is refused by the domain. Recording activates
 * nothing.
 */
export default async function Decisions() {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const all = await listDecisions(db, staff); // refuses anyone but a founder or executive
  const founder = staff.role === "founder";
  const recorded = all.filter((d) => d.status !== "unrecorded").length;
  const pending = all.filter((d) => d.pending).length;

  return (
    <div className={s.sections} style={{ gap: "1.5rem" }}>
      <PageHeader
        crumbs={[{ label: "Admin" }, { label: "Founder decisions" }]}
        title="Founder decisions"
        lead="The register of decisions a founder has taken, carried over from the private desk with a full audit. Each entry says where it is put into effect."
      />

      <Notice tone="warn" title="Recording a decision activates nothing">
        This register only records. It does not deploy, provision, buy, charge, send email or change any setting. Each entry names where its activation happens: the margin policy in the Commercial model fields, bands and prices in the Commercial model band approvals and the Catalog, spending and activation in the deployment runbook steps done by a person.
      </Notice>
      {!founder && <Notice title="Read-only">Only a founder records decisions or imports them from the desk. You can read the register and its history.</Notice>}

      <StatGrid cols={4} label="Register status">
        <Stat label="Recorded" value={`${recorded} of ${all.length}`} tone={recorded ? "positive" : "quiet"} />
        <Stat label="Waiting for confirmation" value={pending} tone={pending ? "attention" : "quiet"} hint="Proposals from a desk export" />
        <Stat label="Approved" value={all.filter((d) => d.status === "approved").length} />
        <Stat label="Changes requested" value={all.filter((d) => d.status === "changes_requested").length} tone={all.some((d) => d.status === "changes_requested") ? "attention" : "quiet"} />
      </StatGrid>

      {founder && (
        <Card title="Import from the private desk" id="import" meta={`Format ${DESK_FORMAT}, at most ${IMPORT_MAX_BYTES / 1024} KB`}>
          <p style={{ marginTop: 0 }}>
            An import changes no status. Each entry becomes a proposal on its decision, shown as &ldquo;From desk export&rdquo;, for you to confirm or discard one at a time. Unknown keys, unknown statuses, extra fields or notes over 1,000 characters are refused with the reason.
          </p>
          <ActionForm action={importDecisionsAction} submit="Import export">
            <Field label="Export file (.json)" name="file" type="file" />
            <Area label="Or paste the export" name="json" rows={4} />
          </ActionForm>
        </Card>
      )}

      {CATEGORY_ORDER.map((cat) => {
        const items = all.filter((d) => d.category === cat);
        return (
          <Card key={cat} title={CATEGORIES[cat].label} id={`cat-${cat}`} meta={CATEGORIES[cat].about}>
            <Table
              head={["Decision", "Status", "Where it is activated", ""]}
              rows={items.map((d) => [
                <span key="t">
                  <strong>{d.title}</strong>
                  <br />
                  <small>
                    <code>{d.key}</code>
                  </small>
                </span>,
                <span key="s">
                  <Badge tone={TONE[d.status]}>{STATUS_LABEL[d.status]}</Badge>
                  {d.decidedAt && (
                    <>
                      <br />
                      <small>
                        {d.decidedByName ?? "Former staff"} · {stamp(d.decidedAt)}
                        {d.source === "desk_import" ? " · from a desk export" : ""}
                      </small>
                    </>
                  )}
                  {d.note && (
                    <>
                      <br />
                      <small>{d.note}</small>
                    </>
                  )}
                  {d.pending && (
                    <div style={{ marginTop: ".5rem" }}>
                      <Badge tone="attention">
                        From desk export ({d.pending.exportedAt ? day(d.pending.exportedAt) : "undated"}): {STATUS_LABEL[d.pending.status]}
                        {founder ? " — confirm or discard" : " — waiting for the founder"}
                      </Badge>
                      {d.pending.note && (
                        <>
                          <br />
                          <small>{d.pending.note}</small>
                        </>
                      )}
                      {founder && (
                        <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", marginTop: ".25rem" }}>
                          <ActionForm action={resolveImportAction} inline submit={`Confirm: ${STATUS_LABEL[d.pending.status]}`} variant="primary" hidden={{ pending: d.pending.id, choice: "confirm" }} />
                          <ActionForm action={resolveImportAction} inline submit="Discard" variant="ghost" hidden={{ pending: d.pending.id, choice: "discard" }} />
                        </div>
                      )}
                    </div>
                  )}
                </span>,
                <small key="a">{d.activation}</small>,
                <div key="r" style={{ display: "grid", gap: ".5rem", minWidth: 220 }}>
                  {founder && (
                    <details>
                      <summary>Record</summary>
                      <ActionForm action={recordDecisionAction} submit="Record decision" hidden={{ key: d.key }}>
                        <Select label="Status" name="status" defaultValue={d.status === "unrecorded" ? d.allowed[0] : d.status} options={d.allowed.map((v) => ({ value: v, label: STATUS_LABEL[v] }))} />
                        <Area label="Note" name="note" rows={2} hint={`Required for ${NOTE_REQUIRED.filter((x) => d.allowed.includes(x)).map((x) => STATUS_LABEL[x].toLowerCase()).join(", ")}. At most 1,000 characters.`} />
                      </ActionForm>
                    </details>
                  )}
                  {d.events.length > 0 && (
                    <details>
                      <summary>History ({d.events.length})</summary>
                      <ol role="list" style={{ margin: ".5rem 0 0", paddingLeft: "1rem", display: "grid", gap: ".35rem" }}>
                        {d.events.map((e) => (
                          <li key={e.id}>
                            <small>
                              {stamp(e.createdAt)} · {e.actorName ?? "Former staff"}: {eventText(e)}
                              {e.note ? ` — ${e.note}` : ""}
                            </small>
                          </li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>,
              ])}
            />
          </Card>
        );
      })}
    </div>
  );
}
