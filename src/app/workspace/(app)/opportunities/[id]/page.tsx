import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { json, requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { opportunityWorkspace } from "@/server/crm";
import { ENGAGEMENT_LABEL, nextStage, PATHS, STAGES, stageGate } from "@/server/lifecycle";
import type { Stage } from "@/server/lifecycle";
import { MODULES, moduleFor } from "@/server/proposals";
import { AGREEMENT_LABEL, providerStatus } from "@/server/agreements";
import type { Provider } from "@/server/agreements";
import { adapterInUse, CAPABILITY_LABEL } from "@/server/workforce";
import type { Capability } from "@/server/workforce";
import { trackRecent } from "@/server/recent";
import { deliveryLabel } from "@/server/comms";
import { companySizes, labelOf } from "@/content/intake";
import { Status } from "@/components/portal/ui";
import { Badge, Card, Empty, KV, Notice, PageHeader, Pill, Table, TestMark } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { ago, day, money, PROPOSAL_TONE, stamp, STAGE_TONE } from "@/components/workspace/format";
import { activeStaff, daysSince, isOverdue, num } from "@/components/workspace/crm/server";
import { ADAPTER_LABEL, AGREEMENT_TONE, ASSIGNMENT_TONE, AUDIT_TONE, words } from "@/components/workspace/crm/tones";
import { InquiryView } from "@/components/workspace/crm/InquiryView";
import { isQualification, QualificationView } from "@/components/workspace/crm/QualificationView";
import { BlueprintView } from "@/components/workspace/crm/BlueprintView";
import { Timeline } from "@/components/workspace/crm/Timeline";
import { OpportunityIntelligence } from "@/components/workspace/intelligence/OpportunityIntelligence";
import { completeTaskAction } from "../../tasks/actions";
import {
  addContactAction,
  addNoteAction,
  addTaskAction,
  closeOpportunityAction,
  draftProposalAction,
  editFactAction,
  moveStageAction,
  prepareAgreementAction,
  recordExecutionAction,
  requestAuditAction,
  rerunQualificationAction,
  sendForSignatureAction,
  setContactAction,
  testSignAction,
  updateOpportunityAction,
  voidAgreementAction,
} from "../actions";
import s from "@/components/workspace/crm/crm.module.css";
import c from "@/components/workspace/crm/commercial.module.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const o = await db.get<{ ref: string }>("SELECT ref FROM opportunities WHERE id = ?", [id]);
  return { title: o ? `Opportunity ${o.ref}` : "Opportunity" };
}

type Evidence = { signedBy?: string; signedAt?: string; method?: string; reference?: string; note?: string };
const PROVIDER_LABEL: Record<Provider, string> = { manual: "Manual — studio's own process", test: "TEST ADAPTER", signpro: "SignPro" };

/** Tone for a message's state; the words come from deliveryLabel() so they match everywhere. */
const commTone = (m: { status: string; delivery_state: string | null }): "positive" | "attention" | "critical" | "quiet" =>
  m.delivery_state === "delivered" ? "positive" : m.status === "failed" || m.delivery_state === "bounced" || m.delivery_state === "complained" || m.delivery_state === "failed" ? "critical" : m.status === "blocked" ? "attention" : m.status === "sent" ? "positive" : "quiet";

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <div id={id} className={c.section}>
      <div className={c.sectionHead}>
        <h2>{title}</h2>
        {lead && <p>{lead}</p>}
      </div>
      {children}
    </div>
  );
}

/**
 * The opportunity workspace: one record, organised into sections with an
 * in-page index. Every action is a server action that re-checks authority;
 * stage moves go through the same entry checks as everywhere else and a
 * blocked move says which action unblocks it.
 */
export default async function OpportunityWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const ws = await opportunityWorkspace(db, staff, id);
  if (!ws) notFound();
  const [people, agreementDetail, siblings] = await Promise.all([
    activeStaff(db),
    db.all<{ id: string; evidence: string | null; signers: string | null }>("SELECT id, evidence, signers FROM agreements WHERE opportunity_id = ?", [id]),
    db.all<{ id: string; ref: string; title: string; stage: Stage }>("SELECT id, ref, title, stage FROM opportunities WHERE company_id = ? AND id <> ? ORDER BY created_at DESC LIMIT 10", [ws.company.id, id]),
  ]);
  await trackRecent(db, staff, { kind: "opportunity", id, label: `${ws.opp.ref} · ${ws.opp.title}`, href: `/workspace/opportunities/${id}` });

  const { opp, company, contact, owner, facts } = ws;
  const can = (cap: Parameters<typeof staffCan>[1]) => staffCan(staff.role, cap);
  const isTest = Number(opp.is_test) === 1 || Number(company.is_test) === 1;
  const path = PATHS[opp.engagement_type];
  const idx = path.indexOf(opp.stage);
  const next = opp.stage === "lost" ? null : nextStage(opp.engagement_type, opp.stage);
  const gate = next ? stageGate(opp.engagement_type, next, facts) : null;
  const nextEntry = next ? STAGES[next].entry.map((ch) => ({ label: ch.label, ok: ch.ok(facts), remedy: ch.remedy, section: ch.section })) : [];
  const unmet = gate?.blockers.map((b) => b.label) ?? [];
  const stageDays = daysSince(opp.stage_changed_at);
  const lo = num(opp.value_low);
  const hi = num(opp.value_high);
  const needs = json<string[]>(opp.needs, []);
  const staffName = new Map(people.map((p) => [p.id, p.name]));
  const notes = ws.activity.filter((a) => a.kind === "note" || a.kind === "discovery.notes");
  const discoveryNotes = notes.filter((n) => n.kind === "discovery.notes").length;
  const detailOf = new Map(agreementDetail.map((a) => [a.id, { evidence: json<Evidence | null>(a.evidence, null), signers: json<{ name: string; email: string }[]>(a.signers, []) }]));
  const adapter = adapterInUse();
  const providers: Provider[] = ["manual", "test", "signpro"];
  const sendable = providers.filter((p) => providerStatus(p).ok);
  const auditPending = ws.audits.some((a) => a.status === "queued" || a.status === "running");
  const latestAudit = ws.audits.find((a) => a.status === "completed");
  const closed = opp.stage === "won" || opp.stage === "lost";
  const otherTargets = path.filter((st) => st !== opp.stage && st !== "won" && st !== next);
  const qual = ws.qualification && isQualification(ws.qualification.result) ? ws.qualification : null;
  const openTasks = ws.tasks.filter((t) => t.status === "open").length;
  const sectionHref = (sec: string | undefined | null) => (sec ? `#${sec}` : "#lifecycle-title");

  const nav: { id: string; label: string; count?: number; flag?: boolean }[] = [
    { id: "overview", label: "Overview", flag: unmet.length > 0 },
    { id: "qualification", label: "Qualification", flag: !qual },
    { id: "company", label: "Company intelligence", flag: !contact },
    { id: "discovery", label: "Discovery", count: notes.length },
    { id: "audit", label: "Business audit", count: ws.audits.length },
    { id: "architecture", label: "Architecture", count: ws.blueprints.length },
    { id: "intelligence", label: "Intelligence" },
    { id: "communications", label: "Communications", count: ws.communications.length },
    { id: "proposals", label: "Proposals", count: ws.proposals.length },
    { id: "agreements", label: "Agreements", count: ws.agreements.length },
    { id: "activity", label: "Activity", count: ws.activity.length },
  ];

  return (
    <div className={s.page}>
      <PageHeader
        crumbs={[{ label: "Opportunities", href: "/workspace/opportunities" }, { label: opp.ref }]}
        eyebrow={
          <span className={s.headMeta}>
            <span>{opp.ref}</span>
            {isTest && <Pill tone="test">Test record</Pill>}
          </span>
        }
        title={opp.title}
        lead={
          <>
            <Link href={`/workspace/companies/${company.id}`} className={s.link}>
              {company.name}
            </Link>
            {contact ? ` · ${contact.name}` : ""} · {ENGAGEMENT_LABEL[opp.engagement_type]}
          </>
        }
        actions={<Status tone={STAGE_TONE[opp.stage]} label={STAGES[opp.stage].name} />}
      />

      {isTest && (
        <Notice tone="test" title="Test record">
          This opportunity or its company is marked as test data. It is excluded from live reporting by default.
        </Notice>
      )}

      <div className={c.workspace}>
        <nav className={c.sectionNav} aria-label="Opportunity sections">
          <p>On this page</p>
          <ol role="list">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} data-flag={n.flag ? "" : undefined}>
                  <span>
                    {n.label}
                    {n.flag && <span className="sr-only"> (needs attention)</span>}
                  </span>
                  {n.count !== undefined && <b>{n.count}</b>}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className={c.sections}>
          {/* ---- Overview --------------------------------------------------------- */}
          <Section id="overview" title="Overview" lead={`${ENGAGEMENT_LABEL[opp.engagement_type]} path · ${stageDays ?? 0} d in stage`}>
            <Card title="Lifecycle" id="lifecycle-title" meta={`${ENGAGEMENT_LABEL[opp.engagement_type]} path`}>
              <ol className={s.rail} aria-label="Stages on this engagement's path">
                {path.map((st, i) => {
                  const state = opp.stage === "lost" ? "upcoming" : i < idx ? "done" : i === idx ? "current" : i === idx + 1 ? "next" : "upcoming";
                  return (
                    <li key={st} data-state={state} aria-current={state === "current" ? "step" : undefined}>
                      {STAGES[st].name}
                      {state === "done" && <span className="sr-only"> (passed)</span>}
                      {state === "next" && <span className="sr-only"> (next)</span>}
                    </li>
                  );
                })}
              </ol>

              {opp.stage === "lost" ? (
                <div className={s.railGrid}>
                  <div>
                    <Notice tone="warn" title="Closed — not pursued">
                      {opp.lost_reason ?? "No reason recorded."}
                    </Notice>
                  </div>
                  <div>
                    {can("crm.write") && (
                      <ActionForm action={moveStageAction} submit="Reopen" hidden={{ opportunityId: opp.id }}>
                        <Select label="Reopen at stage" name="target" defaultValue="new" options={path.filter((st) => st !== "won").map((st) => ({ value: st, label: STAGES[st].name }))} />
                        <Area label="Exception reason (needed if the stage's entry checks are unmet)" name="reason" rows={2} />
                      </ActionForm>
                    )}
                  </div>
                </div>
              ) : (
                <div className={s.railGrid}>
                  <div>
                    <h3 className={s.h3}>Now: {STAGES[opp.stage].name}</h3>
                    <p className={s.p}>{STAGES[opp.stage].purpose}</p>
                    <p className={s.p}>
                      <b>Done when:</b> {STAGES[opp.stage].completion}
                    </p>
                    {STAGES[opp.stage].required.length > 0 && (
                      <>
                        <h3 className={s.h3}>Information this stage needs</h3>
                        <ul className={s.ul}>
                          {STAGES[opp.stage].required.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </>
                    )}
                    {STAGES[opp.stage].actions.length > 0 && (
                      <>
                        <h3 className={s.h3}>Typical actions</h3>
                        <ul className={s.ul}>
                          {STAGES[opp.stage].actions.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                  <div>
                    {opp.stage === "won" ? (
                      <>
                        <Notice tone="ok" title="Won">
                          Contracted. Onboarding and delivery continue on the project.
                        </Notice>
                        {ws.projects.length > 0 && (
                          <ul className={s.ul} style={{ marginTop: "0.75rem" }}>
                            {ws.projects.map((p) => (
                              <li key={p.id}>
                                <Link href={`/workspace/projects/${p.id}`} className={s.link}>
                                  {p.ref} · {p.name}
                                </Link>{" "}
                                <span className={s.muted}>({words(p.status)})</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : next ? (
                      <>
                        <h3 className={s.h3}>Next: {STAGES[next].name}</h3>
                        {nextEntry.length ? (
                          <ul className={c.blockers} aria-label={`Entry checks for ${STAGES[next].name}`}>
                            {nextEntry.map((ch) => (
                              <li key={ch.label} data-ok={String(ch.ok)}>
                                <b>
                                  {ch.ok ? "✓ " : "✕ "}
                                  {ch.label}
                                  <span className="sr-only">{ch.ok ? " — met" : " — not met"}</span>
                                </b>
                                {!ch.ok && ch.remedy && (
                                  <small>
                                    To unblock: <a href={sectionHref(ch.section)}>{ch.remedy}</a>
                                  </small>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className={s.p}>No entry checks for this stage.</p>
                        )}
                        {next === "won" ? (
                          <Notice title="Won is set by execution">An opportunity becomes won when an authorized person records an executed agreement (see Agreements). It can&apos;t be forced.</Notice>
                        ) : can("crm.write") ? (
                          <ActionForm action={moveStageAction} submit={`Move to ${STAGES[next].name}`} variant="primary" hidden={{ opportunityId: opp.id, target: next }}>
                            {unmet.length > 0 && (
                              <Area
                                label={`Exception reason (required: ${unmet.length} check${unmet.length === 1 ? "" : "s"} unmet)`}
                                name="reason"
                                rows={2}
                                required
                                hint="Better: complete the actions above. Moving without meeting the entry checks is recorded as an exception on the timeline."
                              />
                            )}
                          </ActionForm>
                        ) : (
                          <p className={s.sub}>Your role can view but not move opportunities.</p>
                        )}
                      </>
                    ) : null}

                    {can("crm.write") && !closed && otherTargets.length > 0 && (
                      <details className={s.details}>
                        <summary>Move to another stage</summary>
                        <ul className={c.blockers} style={{ marginBottom: "0.6rem" }}>
                          {otherTargets
                            .map((st) => ({ st, g: stageGate(opp.engagement_type, st, facts) }))
                            .filter((x) => x.g.blockers.length)
                            .map((x) => (
                              <li key={x.st}>
                                <b>{STAGES[x.st].name} needs:</b>
                                <small>
                                  {x.g.blockers.map((b, i) => (
                                    <span key={b.label}>
                                      {i > 0 && "; "}
                                      {b.label} — <a href={sectionHref(b.section)}>{b.remedy}</a>
                                    </span>
                                  ))}
                                </small>
                              </li>
                            ))}
                        </ul>
                        <ActionForm action={moveStageAction} submit="Move" hidden={{ opportunityId: opp.id }}>
                          <Select label="Stage" name="target" options={otherTargets.map((st) => ({ value: st, label: `${STAGES[st].name}${stageGate(opp.engagement_type, st, facts).blockers.length ? " (checks unmet)" : ""}` }))} />
                          <Area label="Exception reason (needed if the stage's entry checks are unmet)" name="reason" rows={2} />
                        </ActionForm>
                      </details>
                    )}
                    {can("crm.write") && !closed && (
                      <details className={s.details}>
                        <summary>Close (not pursued)</summary>
                        <ActionForm action={closeOpportunityAction} submit="Close opportunity" variant="danger" hidden={{ opportunityId: opp.id }} confirm="Close this opportunity as not pursued?">
                          <Area label="Reason for closing" name="lostReason" rows={2} required hint="Required. Kept for history and reporting; the opportunity can be reopened." />
                        </ActionForm>
                      </details>
                    )}
                  </div>
                </div>
              )}
            </Card>

            <div className={c.split}>
              <Card title="Summary" id="overview-title">
                <KV
                  rows={[
                    ["Reference", opp.ref],
                    ["Stage", <span key="st" className={s.row}><Status tone={STAGE_TONE[opp.stage]} label={STAGES[opp.stage].name} /><span className={s.sub}>since {day(opp.stage_changed_at)}{stageDays !== null ? ` (${stageDays} d)` : ""}</span></span>],
                    ["Company", <Link key="co" href={`/workspace/companies/${company.id}`} className={s.link}>{company.name}</Link>],
                    [
                      "Contact",
                      contact ? (
                        <span key="ct">
                          <Link href={`/workspace/contacts/${contact.id}`} className={s.link}>
                            {contact.name}
                          </Link>
                          {contact.role_title ? `, ${contact.role_title}` : ""}
                          <span className={s.sub}>
                            <a href={`mailto:${contact.email}`} className={s.link}>{contact.email}</a>
                            {contact.phone ? ` · ${contact.phone}` : ""}
                          </span>
                        </span>
                      ) : (
                        <span key="ct">
                          <Badge tone="attention">No contact on record</Badge> <a href="#company" className={s.link}>Add one</a>
                        </span>
                      ),
                    ],
                    ["Owner", owner?.name ?? <span key="o" className={s.muted}>Unassigned</span>],
                    ["Source", opp.source],
                    ["Engagement type", ENGAGEMENT_LABEL[opp.engagement_type]],
                    [
                      "Next action",
                      opp.next_action ? (
                        <span key="na">
                          {opp.next_action}
                          {opp.next_action_due && <span className={isOverdue(opp.next_action_due) ? s.overdue : s.sub}>{isOverdue(opp.next_action_due) ? " Overdue · " : " Due "}{day(opp.next_action_due)}</span>}
                        </span>
                      ) : (
                        <span key="na" className={s.muted}>None set</span>
                      ),
                    ],
                    [
                      "Commercial potential",
                      lo == null && hi == null ? (
                        <span key="v" className={s.muted}>Not recorded</span>
                      ) : (
                        <span key="v">
                          {lo != null && hi != null && lo !== hi ? `${money(lo)} – ${money(hi)}` : money(lo ?? hi)}
                          <span className={s.sub}>Operator estimate, not a forecast{opp.value_basis ? `. Basis: ${opp.value_basis}` : ""}</span>
                        </span>
                      ),
                    ],
                    ["Created", stamp(opp.created_at)],
                  ]}
                />
              </Card>

              <div className={s.stack}>
                <div id="edit">
                  <Card title="Edit" id="edit-title">
                    {can("crm.write") ? (
                      <ActionForm action={updateOpportunityAction} submit="Save changes" hidden={{ opportunityId: opp.id }}>
                        <Field label="Title" name="title" defaultValue={opp.title} required />
                        <Select label="Owner" name="ownerId" defaultValue={opp.owner_id ?? ""} options={[{ value: "", label: "Unassigned" }, ...people.map((p) => ({ value: p.id, label: p.name }))]} />
                        <Select
                          label="Engagement type"
                          name="engagementType"
                          defaultValue={opp.engagement_type}
                          options={Object.entries(ENGAGEMENT_LABEL).map(([value, label]) => ({ value, label: `${label}${opp.stage !== "lost" && !PATHS[value as keyof typeof PATHS].includes(opp.stage as Stage) ? " (no such stage — move first)" : ""}` }))}
                        />
                        <Field label="Next action" name="nextAction" defaultValue={opp.next_action} />
                        <Field label="Next action due" name="nextActionDue" type="date" defaultValue={opp.next_action_due?.slice(0, 10)} />
                        <hr className={s.divider} />
                        <p className={s.p} style={{ margin: 0 }}>
                          <b>Value estimate</b> — Operator estimate, not a forecast.
                        </p>
                        <div className={s.formGrid}>
                          <Field label="Low (USD)" name="valueLow" type="number" min={0} step="1" defaultValue={lo != null ? Math.round(lo / 100) : null} />
                          <Field label="High (USD)" name="valueHigh" type="number" min={0} step="1" defaultValue={hi != null ? Math.round(hi / 100) : null} />
                        </div>
                        <Area label="Basis for the estimate" name="valueBasis" rows={2} defaultValue={opp.value_basis} hint="Required with an estimate: what it is based on (e.g. stated range, comparable work)." />
                      </ActionForm>
                    ) : (
                      <p className={s.sub}>Your role can view this opportunity but not edit it.</p>
                    )}
                  </Card>
                </div>

                <Card title="Tasks" id="tasks-title" count={openTasks}>
                  <div className={s.stack}>
                    {ws.tasks.length ? (
                      <ul className={s.items} role="list">
                        {ws.tasks.map((t) => {
                          const overdue = t.status === "open" && isOverdue(t.due_at);
                          return (
                            <li key={t.id}>
                              <span className={s.itemHead}>
                                <b style={t.status !== "open" ? { textDecoration: "line-through", color: "var(--text-muted)" } : undefined}>{t.title}</b>
                                {t.status !== "open" && <Pill tone="quiet">{words(t.status)}</Pill>}
                              </span>
                              <span className={s.sub}>
                                {t.assignee_id ? staffName.get(t.assignee_id) ?? "Former staff" : "Unassigned"}
                                {t.due_at && (
                                  <>
                                    {" · "}
                                    <span className={overdue ? s.overdue : undefined}>
                                      {overdue ? "Overdue, " : "Due "}
                                      {day(t.due_at)}
                                    </span>
                                  </>
                                )}
                                {t.source !== "operator" ? ` · ${words(t.source)}` : ""}
                              </span>
                              {t.status === "open" && <ActionForm action={completeTaskAction} submit="Complete" inline variant="ghost" hidden={{ taskId: t.id }} />}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <Empty compact icon="check" title="No tasks" guidance="Add the next concrete step below." />
                    )}
                    {can("crm.write") && (
                      <ActionForm action={addTaskAction} submit="Add task" hidden={{ opportunityId: opp.id }}>
                        <Field label="Task" name="title" required />
                        <div className={s.formGrid}>
                          <Field label="Due" name="dueAt" type="date" />
                          <Select label="Assignee" name="assigneeId" defaultValue={staff.id} options={[{ value: "", label: "Unassigned" }, ...people.map((p) => ({ value: p.id, label: p.name }))]} />
                        </div>
                      </ActionForm>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </Section>

          {/* ---- Qualification ------------------------------------------------------ */}
          <Section id="qualification" title="Qualification" lead="Every statement says where it came from: provided, verified, inference or unknown.">
            <Card
              title="Qualification"
              id="qualification-title"
              meta={qual ? `v${qual.version}` : undefined}
              action={can("crm.write") ? <ActionForm action={rerunQualificationAction} submit={qual ? "Re-run qualification" : "Run qualification"} inline hidden={{ opportunityId: opp.id }} /> : undefined}
            >
              {qual && isQualification(qual.result) ? (
                <QualificationView q={qual.result} version={qual.version} createdAt={qual.created_at} />
              ) : (
                <Empty icon="target" title="Not qualified yet" guidance="Qualification runs automatically when an inquiry arrives. Method: rules-v1 — no AI model." />
              )}
            </Card>

            {qual && isQualification(qual.result) && can("crm.write") && (
              <Card title="Correct or confirm a fact" id="fact-edit-title">
                <ActionForm action={editFactAction} submit="Record fact" hidden={{ opportunityId: opp.id }}>
                  <div className={c.factEdit}>
                    <Select label="Fact" name="fact" options={[...qual.result.facts.map((f) => ({ value: f.label, label: `${f.label} (${f.provenance})` })), { value: "__new", label: "Add a new fact…" }]} />
                    <Field label="New fact name (when adding)" name="newLabel" />
                    <Field label="Value" name="value" required />
                    <Select
                      label="Source"
                      name="provenance"
                      defaultValue="provided"
                      options={[
                        { value: "provided", label: "Provided — the prospect told us" },
                        { value: "verified", label: "Verified — we checked a source" },
                        { value: "unknown", label: "Unknown — still to find out" },
                      ]}
                    />
                  </div>
                  <Field label="Evidence" name="evidence" placeholder="e.g. Discovery call, 3 Dec; their pricing page" hint="Required unless the fact is unknown. Saved as a new qualification version; nothing is overwritten." />
                </ActionForm>
              </Card>
            )}

            <Card title="Inquiry" id="inquiry-title" meta={ws.inquiries.length ? `${ws.inquiries.length} received` : undefined}>
              <InquiryView inquiries={ws.inquiries} opp={opp} />
            </Card>
          </Section>

          {/* ---- Company intelligence ------------------------------------------------- */}
          <Section id="company" title="Company intelligence" lead="What is on record about the company, and who we talk to.">
            <div className={c.split}>
              <Card title={company.name} id="company-title" action={<Link href={`/workspace/companies/${company.id}`} className={s.clear}>Commercial history</Link>}>
                <KV
                  rows={[
                    ["Website", company.website ? <a key="w" href={/^https?:\/\//i.test(company.website) ? company.website : `https://${company.website}`} className={s.link} target="_blank" rel="noopener noreferrer">{company.website}</a> : <span key="w" className={s.muted}>Not on record — add it on the company profile (needed for the audit stage)</span>],
                    ["Industry", company.industry],
                    ["Business model", company.business_model],
                    ["Size", company.size_band ? `${labelOf(companySizes, company.size_band)} (self-reported)` : null],
                    ["Status", words(company.status)],
                    ["Audit technology", latestAudit?.summary ?? <span key="a" className={s.muted}>No completed audit</span>],
                    [
                      "Other opportunities",
                      siblings.length ? (
                        <span key="sib">
                          {siblings.map((o, i) => (
                            <span key={o.id}>
                              {i > 0 && ", "}
                              <Link href={`/workspace/opportunities/${o.id}`} className={s.link}>
                                {o.ref}
                              </Link>{" "}
                              <span className={s.muted}>({STAGES[o.stage]?.name ?? o.stage})</span>
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span key="sib" className={s.muted}>None</span>
                      ),
                    ],
                  ]}
                />
              </Card>
              <Card title="Contact" id="contact-title" count={ws.companyContacts.length}>
                <div className={s.stack}>
                  {ws.companyContacts.length ? (
                    <ul className={s.items} role="list">
                      {ws.companyContacts.map((p) => (
                        <li key={p.id}>
                          <span className={s.itemHead}>
                            <Link href={`/workspace/contacts/${p.id}`} className={s.link}>
                              {p.name}
                            </Link>
                            {p.id === opp.contact_id && <Pill tone="accent">On this opportunity</Pill>}
                          </span>
                          <span className={s.sub}>
                            {p.role_title ? `${p.role_title} · ` : ""}
                            {p.email}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty compact icon="team" title="No contacts at this company" guidance="Add the person you are talking to below." />
                  )}
                  {can("crm.write") && ws.companyContacts.length > 0 && (
                    <ActionForm action={setContactAction} submit="Set as contact" hidden={{ opportunityId: opp.id }}>
                      <Select label="Opportunity contact" name="contactId" defaultValue={opp.contact_id ?? ws.companyContacts[0].id} options={ws.companyContacts.map((p) => ({ value: p.id, label: `${p.name} <${p.email}>` }))} />
                    </ActionForm>
                  )}
                  {can("crm.write") && (
                    <details className={s.details}>
                      <summary>Add a contact</summary>
                      <ActionForm action={addContactAction} submit="Add contact" hidden={{ opportunityId: opp.id, companyId: company.id }}>
                        <div className={s.formGrid}>
                          <Field label="Contact name" name="name" required />
                          <Field label="Contact email" name="email" type="email" required />
                          <Field label="Role" name="roleTitle" />
                          <Field label="Phone" name="phone" type="tel" />
                        </div>
                      </ActionForm>
                    </details>
                  )}
                </div>
              </Card>
            </div>
          </Section>

          {/* ---- Discovery ----------------------------------------------------------- */}
          <Section id="discovery" title="Discovery" lead={discoveryNotes ? `${discoveryNotes} discovery note${discoveryNotes === 1 ? "" : "s"} recorded` : "No discovery notes yet"}>
            <Card title="Notes" id="notes-title" count={notes.length}>
              <div className={s.stack}>
                <p className={s.resultMeta}>
                  Discovery notes satisfy the architecture stage&apos;s entry check. {facts.hasDiscoveryNotes ? "Recorded." : "None recorded yet."}
                </p>
                {can("crm.write") && (
                  <ActionForm action={addNoteAction} submit="Add note" hidden={{ opportunityId: opp.id }}>
                    <Select
                      label="Type"
                      name="kind"
                      defaultValue={opp.stage === "discovery" ? "discovery.notes" : "note"}
                      options={[
                        { value: "note", label: "Note" },
                        { value: "discovery.notes", label: "Discovery notes" },
                      ]}
                    />
                    <Area label="Note" name="body" rows={4} required />
                  </ActionForm>
                )}
                {notes.length ? (
                  <ul className={s.items} role="list">
                    {notes.map((n) => (
                      <li key={n.id}>
                        <span className={s.itemHead}>
                          <span className={s.row}>
                            <b>{n.actor_label}</b>
                            {n.kind === "discovery.notes" && <Pill tone="accent">Discovery notes</Pill>}
                          </span>
                          <span className={s.sub}>{stamp(n.at)}</span>
                        </span>
                        <span style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{json<{ body?: string }>(n.detail, {}).body ?? n.summary}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty compact icon="comment" title="No notes yet" guidance="Write up the discovery conversation here." />
                )}
              </div>
            </Card>
          </Section>

          {/* ---- Business audit -------------------------------------------------------- */}
          <Section id="audit" title="Business audit" lead="Public, read-only evidence about the current digital presence.">
            <Card title="Business audit" id="audit-title" count={ws.audits.length}>
              <div className={s.stack}>
                {latestAudit && (
                  <Notice tone="ok" title={`Latest completed audit · ${stamp(latestAudit.completed_at)}`}>
                    {latestAudit.summary ?? "Completed."}{" "}
                    <Link href={`/workspace/opportunities/${opp.id}/audit/${latestAudit.id}`} className={s.link}>
                      Open the latest report
                    </Link>
                  </Notice>
                )}
                {auditPending && <Notice title="Audit in progress">It runs in the background and usually finishes within half a minute. Reload to see the result.</Notice>}
                {ws.audits.length ? (
                  <ul className={s.items} role="list">
                    {ws.audits.map((a) => (
                      <li key={a.id}>
                        <span className={s.itemHead}>
                          <b style={{ overflowWrap: "anywhere" }}>{a.url}</b>
                          <Status tone={AUDIT_TONE[a.status] ?? "quiet"} label={words(a.status)} />
                        </span>
                        <span className={s.sub}>
                          Requested {stamp(a.requested_at)}
                          {a.completed_at ? ` · finished ${stamp(a.completed_at)}` : ""}
                        </span>
                        {a.summary && <span>{a.summary}</span>}
                        {a.error && <span className={s.overdue} style={{ whiteSpace: "normal" }}>{a.error}</span>}
                        {(a.status === "completed" || a.status === "blocked") && (
                          <Link href={`/workspace/opportunities/${opp.id}/audit/${a.id}`} className={s.link}>
                            Open the full report
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty compact icon="search" title="No audits yet" guidance="A public website audit reads robots.txt, the homepage and the sitemap. Nothing private is touched." />
                )}
                {can("audit.run") ? (
                  <ActionForm action={requestAuditAction} submit="Run public website audit" hidden={{ opportunityId: opp.id }}>
                    <Field
                      label="Website address (optional)"
                      name="url"
                      placeholder={company.website ?? "example.com"}
                      hint={company.website ? `Leave blank to audit ${company.website}.` : "No website on record for this company: enter one."}
                    />
                  </ActionForm>
                ) : (
                  <p className={s.sub}>Your role can&apos;t run audits.</p>
                )}
                <p className={s.resultMeta}>Public, read-only: robots.txt, homepage, sitemap. No login, no probing.</p>
              </div>
            </Card>
          </Section>

          {/* ---- Architecture ---------------------------------------------------------- */}
          <Section id="architecture" title="Architecture" lead="The proposed system, from the Project Architect or attached later.">
            <Card title="Blueprints" id="blueprints-title" count={ws.blueprints.length}>
              {ws.blueprints.length ? (
                <div className={s.stack}>
                  {ws.blueprints.map((b, i) => (
                    <div key={b.id}>
                      {i > 0 && <hr className={s.divider} />}
                      <BlueprintView bp={b} />
                    </div>
                  ))}
                </div>
              ) : (
                <Empty icon="layers" title="No blueprint attached" guidance="Blueprints arrive with inquiries sent from the Project Architect. The architecture stage completes when one is attached." />
              )}
            </Card>
          </Section>

          {/* ---- Intelligence ---------------------------------------------------------- */}
          <Section id="intelligence" title="Intelligence">
            <OpportunityIntelligence opportunityId={opp.id} />
          </Section>

          {/* ---- Communications -------------------------------------------------------- */}
          <Section id="communications" title="Communications" lead="Every message the system drafted, sent, skipped or was refused, with what actually happened.">
            <Card title="Communications" id="communications-title" count={ws.communications.length} flush>
              <Table
                head={["When", "Channel", "Purpose", "To", "Status", "Delivery"]}
                rows={ws.communications.map((m) => {
                  const st = { label: deliveryLabel(m), tone: commTone(m) };
                  return [
                    <span key="w" className={s.nowrap}>{stamp(m.created_at)}</span>,
                    words(m.channel),
                    <span key="p">
                      {words(m.purpose)}
                      {m.subject && <span className={s.sub}>{m.subject}</span>}
                      {Number(m.is_test) === 1 && (
                        <>
                          {" "}
                          <TestMark />
                        </>
                      )}
                    </span>,
                    m.to_address ?? <span key="t" className={s.muted}>—</span>,
                    <span key="s">
                      <Badge tone={st.tone}>{st.label}</Badge>
                      {(m.error || m.decision) && <span className={s.sub}>{m.error ?? m.decision}</span>}
                    </span>,
                    m.delivery_at ? <span key="d" className={s.nowrap}>{stamp(m.delivery_at)}</span> : m.status === "sent" ? <span key="d" className={s.muted}>No delivery report yet</span> : <span key="d" className={s.muted}>Not sent</span>,
                  ];
                })}
                empty={<Empty compact icon="messages" title="No communications" guidance="Messages appear here when the system drafts or sends them. Nothing is emailed without a configured provider." />}
              />
            </Card>
          </Section>

          {/* ---- Proposals ------------------------------------------------------------- */}
          <Section id="proposals" title="Proposals">
            <Card title="Proposals" id="proposals-title" count={ws.proposals.length}>
              <div className={s.stack}>
                <Table
                  head={["Ref", "Title", "Status", "Version", "Expires", "Updated"]}
                  rows={ws.proposals.map((p) => [
                    <Link key="r" href={`/workspace/proposals/${p.id}`}>{p.ref}</Link>,
                    <Link key="t" href={`/workspace/proposals/${p.id}`}>{p.title}</Link>,
                    <Status key="s" tone={PROPOSAL_TONE[p.status] ?? "quiet"} label={words(p.status)} />,
                    <span key="v" className={s.nowrap}>v{p.current_version}{p.approved_version ? ` · approved v${p.approved_version}` : ""}</span>,
                    day(p.expires_at),
                    <span key="u" className={s.nowrap}>{ago(p.updated_at)}</span>,
                  ])}
                  empty={<Empty compact icon="file" title="No proposals yet" guidance="Draft one from this opportunity's records below. Prices are entered and approved on the proposal itself." />}
                />
                {can("proposal.write") ? (
                  <ActionForm action={draftProposalAction} submit="Draft proposal" hidden={{ opportunityId: opp.id }}>
                    <Select label="Module" name="module" defaultValue={moduleFor(opp.engagement_type, needs)} options={Object.entries(MODULES).map(([value, m]) => ({ value, label: m.label }))} />
                    <p className={s.resultMeta}>Assembled by rules from the inquiry, qualification, audit and blueprint. Nothing is shared until someone with authority approves it.</p>
                  </ActionForm>
                ) : (
                  <p className={s.sub}>Your role can&apos;t draft proposals.</p>
                )}
              </div>
            </Card>
          </Section>

          {/* ---- Agreements ------------------------------------------------------------ */}
          <Section id="agreements" title="Agreements">
            <Card title="Agreements" id="agreements-title" count={ws.agreements.length}>
              <div className={s.stack}>
                <Notice title="Execution needs authority">
                  Recording an executed agreement is a material action: it requires founder or executive authority and signature evidence (who signed, when, how, and a reference). A proposal acceptance is not a signature.
                </Notice>
                {ws.agreements.length ? (
                  <div>
                    {ws.agreements.map((a) => {
                      const d = detailOf.get(a.id);
                      const ev = d?.evidence;
                      const provider = (a.provider in PROVIDER_LABEL ? a.provider : "manual") as Provider;
                      return (
                        <div key={a.id} className={s.agreement}>
                          <span className={s.itemHead}>
                            <b>
                              <Link href={`/workspace/agreements/${a.id}`} className={s.link}>
                                {a.ref}
                              </Link>{" "}
                              · {a.title}
                            </b>
                            <Status tone={AGREEMENT_TONE[a.status] ?? "quiet"} label={words(a.status)} />
                          </span>
                          <span className={s.sub}>
                            {AGREEMENT_LABEL[a.kind as keyof typeof AGREEMENT_LABEL] ?? a.kind} · Provider: {provider === "test" ? <Pill tone="test">TEST ADAPTER</Pill> : PROVIDER_LABEL[provider]}
                            {d?.signers.length ? ` · Signer: ${d.signers.map((x) => `${x.name} <${x.email}>`).join(", ")}` : ""}
                            {a.executed_at ? ` · Executed ${stamp(a.executed_at)}` : ""}
                          </span>

                          {ev && (
                            <KV
                              rows={[
                                ["Signed by", ev.signedBy ?? null],
                                ["Signed at", ev.signedAt ? stamp(ev.signedAt) : null],
                                ["Method", ev.method === "test-adapter" ? <Pill key="m" tone="test">test-adapter</Pill> : (ev.method ?? null)],
                                ["Reference", ev.reference ?? null],
                                ...(ev.note ? [["Note", ev.note] as [string, string]] : []),
                              ]}
                            />
                          )}

                          {(a.status === "draft" || a.status === "ready") && can("agreement.write") && (
                            <ActionForm action={sendForSignatureAction} submit="Send for signature" hidden={{ agreementId: a.id }}>
                              <div className={s.formGrid}>
                                <Select label="Signature provider" name="provider" defaultValue="manual" options={sendable.map((p) => ({ value: p, label: PROVIDER_LABEL[p] }))} />
                                <Field label="Client signer name" name="signerName" defaultValue={contact?.name} required />
                                <Field label="Client signer email" name="signerEmail" type="email" defaultValue={contact?.email} required />
                              </div>
                              <ul className={s.ul}>
                                {providers.map((p) => {
                                  const st = providerStatus(p);
                                  return (
                                    <li key={p}>
                                      {PROVIDER_LABEL[p]} — {st.ok ? "available" : "unavailable"}
                                      <small>{st.reason}</small>
                                    </li>
                                  );
                                })}
                              </ul>
                            </ActionForm>
                          )}

                          {a.status === "out_for_signature" && provider === "test" && !ev && can("agreement.write") && providerStatus("test").ok && (
                            <ActionForm action={testSignAction} submit="Test-adapter sign" hidden={{ agreementId: a.id }}>
                              <p className={s.resultMeta}>Simulates the counterparty signing and stores test evidence. Not a real signature; it does not execute the agreement.</p>
                            </ActionForm>
                          )}

                          {a.status === "out_for_signature" &&
                            (can("agreement.execute") ? (
                              provider === "test" ? (
                                ev ? (
                                  <ActionForm action={recordExecutionAction} submit="Record execution" variant="primary" hidden={{ agreementId: a.id }} confirm="Record this agreement as executed? This marks the opportunity won and starts onboarding.">
                                    <p className={s.resultMeta}>Uses the test adapter&apos;s evidence above.</p>
                                  </ActionForm>
                                ) : (
                                  <p className={s.sub}>Test agreements are executed with the test adapter&apos;s evidence: test-sign first.</p>
                                )
                              ) : (
                                <ActionForm action={recordExecutionAction} submit="Record execution" variant="primary" hidden={{ agreementId: a.id }} confirm="Record this agreement as executed? This marks the opportunity won and starts onboarding.">
                                  <div className={s.formGrid}>
                                    <Field label="Signed by" name="signedBy" required defaultValue={d?.signers[0]?.name} />
                                    <Field label="Signed at (UTC)" name="signedAt" type="datetime-local" required />
                                    <Field label="Method" name="method" required placeholder="e.g. e-signature via our provider, wet ink" />
                                    <Field label="Reference" name="reference" required placeholder="Envelope or document ID" />
                                  </div>
                                </ActionForm>
                              )
                            ) : (
                              <p className={s.sub}>Recording execution requires founder or executive authority. Your role can prepare and send agreements only.</p>
                            ))}

                          {a.status !== "executed" && a.status !== "void" && can("agreement.write") && (
                            <details className={s.details}>
                              <summary>Void this agreement</summary>
                              <ActionForm action={voidAgreementAction} submit="Void agreement" variant="danger" hidden={{ agreementId: a.id }} confirm="Void this agreement?">
                                <Field label="Reason" name="reason" required />
                              </ActionForm>
                            </details>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Empty compact icon="file" title="No agreements yet" guidance="A statement of work is prepared from an accepted proposal." />
                )}
                {can("agreement.write") && !closed && (
                  <ActionForm action={prepareAgreementAction} submit="Prepare agreement" hidden={{ opportunityId: opp.id }}>
                    <Select label="Agreement type" name="kind" defaultValue={facts.proposalAccepted ? "sow" : "nda"} options={Object.entries(AGREEMENT_LABEL).map(([value, label]) => ({ value, label }))} />
                    <p className={s.resultMeta}>Statements of work and recurring agreements need an accepted proposal. Templates are starting points for review by counsel, not legal advice.</p>
                  </ActionForm>
                )}
              </div>
            </Card>
          </Section>

          {/* ---- Activity ---------------------------------------------------------------- */}
          <Section id="activity" title="Activity timeline">
            <Card title="Timeline" id="timeline">
              <Timeline items={ws.activity} />
            </Card>
            <Card title="Workforce" id="workforce-title" count={ws.assignments.length}>
              <div className={s.stack}>
                <Notice tone={adapter.id === "test" ? "test" : adapter.connected ? "info" : "warn"} title={adapter.id === "test" ? "TEST ADAPTER" : adapter.label}>
                  {adapter.note}
                </Notice>
                {ws.assignments.length ? (
                  <ul className={s.items} role="list">
                    {ws.assignments.map((a) => (
                      <li key={a.id}>
                        <span className={s.itemHead}>
                          <b>{a.title}</b>
                          <Status tone={ASSIGNMENT_TONE[a.status] ?? "quiet"} label={words(a.status)} />
                        </span>
                        <span className={s.row}>
                          <span className={s.sub}>{CAPABILITY_LABEL[a.capability as Capability] ?? a.capability}</span>
                          <Pill tone={a.adapter === "test" ? "test" : "quiet"}>{ADAPTER_LABEL[a.adapter] ?? a.adapter}</Pill>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty compact icon="team" title="No assignments" guidance="Assignments are created by lifecycle automations when work is handed off." />
                )}
              </div>
            </Card>
          </Section>
        </div>
      </div>
    </div>
  );
}
