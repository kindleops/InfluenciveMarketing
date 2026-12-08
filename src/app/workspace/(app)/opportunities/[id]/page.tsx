import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { json, requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { opportunityWorkspace } from "@/server/crm";
import { checkStage, ENGAGEMENT_LABEL, nextStage, PATHS, STAGES } from "@/server/lifecycle";
import type { Stage } from "@/server/lifecycle";
import { MODULES, moduleFor } from "@/server/proposals";
import { AGREEMENT_LABEL, providerStatus } from "@/server/agreements";
import type { Provider } from "@/server/agreements";
import { adapterInUse, CAPABILITY_LABEL } from "@/server/workforce";
import type { Capability } from "@/server/workforce";
import { Empty, PageHead, Status } from "@/components/portal/ui";
import { Card, KV, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { ago, day, money, PROPOSAL_TONE, stamp, STAGE_TONE } from "@/components/workspace/format";
import { activeStaff, daysSince, isOverdue, num } from "@/components/workspace/crm/server";
import { ADAPTER_LABEL, AGREEMENT_TONE, ASSIGNMENT_TONE, AUDIT_TONE, words } from "@/components/workspace/crm/tones";
import { InquiryView } from "@/components/workspace/crm/InquiryView";
import { isQualification, QualificationView } from "@/components/workspace/crm/QualificationView";
import { BlueprintView } from "@/components/workspace/crm/BlueprintView";
import { Timeline } from "@/components/workspace/crm/Timeline";
import { completeTaskAction } from "../../tasks/actions";
import {
  addNoteAction,
  addTaskAction,
  closeOpportunityAction,
  draftProposalAction,
  moveStageAction,
  prepareAgreementAction,
  recordExecutionAction,
  requestAuditAction,
  rerunQualificationAction,
  sendForSignatureAction,
  testSignAction,
  updateOpportunityAction,
  voidAgreementAction,
} from "../actions";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Opportunity" };

type Evidence = { signedBy?: string; signedAt?: string; method?: string; reference?: string; note?: string };
const PROVIDER_LABEL: Record<Provider, string> = { manual: "Manual — studio's own process", test: "TEST ADAPTER", signpro: "SignPro" };

/**
 * The unified opportunity workspace: everything known about one
 * opportunity and every action that moves it, on one screen.
 */
export default async function OpportunityWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const ws = await opportunityWorkspace(db, staff, id);
  if (!ws) notFound();
  const [people, agreementDetail] = await Promise.all([
    activeStaff(db),
    db.all<{ id: string; evidence: string | null; signers: string | null }>("SELECT id, evidence, signers FROM agreements WHERE opportunity_id = ?", [id]),
  ]);

  const { opp, company, contact, owner, facts } = ws;
  const can = (c: Parameters<typeof staffCan>[1]) => staffCan(staff.role, c);
  const isTest = Number(opp.is_test) === 1 || Number(company.is_test) === 1;
  const path = PATHS[opp.engagement_type];
  const idx = path.indexOf(opp.stage);
  const next = opp.stage === "lost" ? null : nextStage(opp.engagement_type, opp.stage);
  const nextEntry = next ? STAGES[next].entry.map((c) => ({ label: c.label, ok: c.ok(facts) })) : [];
  const unmet = next ? checkStage(next, facts).unmet : [];
  const stageDays = daysSince(opp.stage_changed_at);
  const lo = num(opp.value_low);
  const hi = num(opp.value_high);
  const needs = json<string[]>(opp.needs, []);
  const staffName = new Map(people.map((p) => [p.id, p.name]));
  const notes = ws.activity.filter((a) => a.kind === "note" || a.kind === "discovery.notes");
  const detailOf = new Map(agreementDetail.map((a) => [a.id, { evidence: json<Evidence | null>(a.evidence, null), signers: json<{ name: string; email: string }[]>(a.signers, []) }]));
  const adapter = adapterInUse();
  const providers: Provider[] = ["manual", "test", "signpro"];
  const sendable = providers.filter((p) => providerStatus(p).ok);
  const auditPending = ws.audits.some((a) => a.status === "queued" || a.status === "running");
  const closed = opp.stage === "won" || opp.stage === "lost";
  const otherTargets = path.filter((st) => st !== opp.stage && st !== "won" && st !== next);
  const qual = ws.qualification && isQualification(ws.qualification.result) ? ws.qualification : null;

  return (
    <div className={s.page}>
      <PageHead
        eyebrow={
          <span className={s.headMeta}>
            <Link href="/workspace/opportunities" className={s.clear}>
              Opportunities
            </Link>
            <span aria-hidden="true">/</span>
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

      <Card title="Overview" id="overview-title">
        <KV
          rows={[
            ["Reference", opp.ref],
            ["Stage", <span key="st" className={s.row}><Status tone={STAGE_TONE[opp.stage]} label={STAGES[opp.stage].name} /><span className={s.sub}>since {day(opp.stage_changed_at)}{stageDays !== null ? ` (${stageDays} d)` : ""}</span></span>],
            ["Company", <Link key="co" href={`/workspace/companies/${company.id}`} className={s.link}>{company.name}</Link>],
            [
              "Contact",
              contact ? (
                <span key="ct">
                  {contact.name}
                  {contact.role_title ? `, ${contact.role_title}` : ""}
                  <span className={s.sub}>
                    <a href={`mailto:${contact.email}`} className={s.link}>{contact.email}</a>
                    {contact.phone ? ` · ${contact.phone}` : ""}
                  </span>
                </span>
              ) : (
                <span key="ct" className={s.muted}>No contact on record</span>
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
              "Value estimate",
              lo == null && hi == null ? (
                <span key="v" className={s.muted}>No estimate</span>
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

      {/* ---- Lifecycle ---------------------------------------------------------- */}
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
                    <ul className={s.checks} aria-label={`Entry checks for ${STAGES[next].name}`}>
                      {nextEntry.map((c) => (
                        <li key={c.label} data-ok={String(c.ok)}>
                          <span>
                            {c.label}
                            <span className="sr-only">{c.ok ? " — met" : " — not met"}</span>
                          </span>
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
                          hint="Moving without meeting the entry checks is recorded as an exception on the timeline."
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
                  <ActionForm action={moveStageAction} submit="Move" hidden={{ opportunityId: opp.id }}>
                    <Select label="Stage" name="target" options={otherTargets.map((st) => ({ value: st, label: `${STAGES[st].name}${checkStage(st, facts).unmet.length ? " (checks unmet)" : ""}` }))} />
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

      <div className={s.layout}>
        {/* ---- Main column -------------------------------------------------------- */}
        <div className={s.stack}>
          <Card title="Inquiry" id="inquiry-title" meta={ws.inquiries.length ? `${ws.inquiries.length} received` : undefined}>
            <InquiryView inquiries={ws.inquiries} opp={opp} />
          </Card>

          <Card
            title="Qualification"
            id="qualification-title"
            meta={qual ? `v${qual.version}` : undefined}
            action={
              can("crm.write") ? (
                <ActionForm action={rerunQualificationAction} submit={qual ? "Re-run qualification" : "Run qualification"} inline hidden={{ opportunityId: opp.id }} />
              ) : undefined
            }
          >
            {qual && isQualification(qual.result) ? (
              <QualificationView q={qual.result} version={qual.version} createdAt={qual.created_at} />
            ) : (
              <Empty icon="target" title="Not qualified yet" body="Qualification runs automatically when an inquiry arrives. Method: rules-v1 — no AI model." />
            )}
          </Card>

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
              <Empty icon="layers" title="No blueprint attached" body="Blueprints arrive with inquiries sent from the Project Architect. The architecture stage completes when one is attached." />
            )}
          </Card>

          <Card title="Business audit" id="audit-title" count={ws.audits.length}>
            <div className={s.stack}>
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
                <Empty icon="search" title="No audits yet" body="A public website audit reads robots.txt, the homepage and the sitemap. Nothing private is touched." />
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
                empty={<Empty icon="file" title="No proposals yet" body="Draft one from this opportunity's records below. Prices are entered and approved on the proposal itself." />}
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
                            {a.ref} · {a.title}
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
                <Empty icon="file" title="No agreements yet" body="A statement of work is prepared from an accepted proposal." />
              )}
              {can("agreement.write") && !closed && (
                <ActionForm action={prepareAgreementAction} submit="Prepare agreement" hidden={{ opportunityId: opp.id }}>
                  <Select label="Agreement type" name="kind" defaultValue={facts.proposalAccepted ? "sow" : "nda"} options={Object.entries(AGREEMENT_LABEL).map(([value, label]) => ({ value, label }))} />
                  <p className={s.resultMeta}>Statements of work and recurring agreements need an accepted proposal. Templates are starting points for review by counsel, not legal advice.</p>
                </ActionForm>
              )}
            </div>
          </Card>

          <Card title="Timeline" id="timeline">
            <Timeline items={ws.activity} />
          </Card>
        </div>

        {/* ---- Side column -------------------------------------------------------- */}
        <div className={s.stack}>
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

          <Card title="Tasks" id="tasks-title" count={ws.tasks.filter((t) => t.status === "open").length}>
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
                <Empty icon="check" title="No tasks" body="Add the next concrete step below." />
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
                <Empty icon="comment" title="No notes yet" />
              )}
            </div>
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
                <Empty icon="team" title="No assignments" body="Assignments are created by lifecycle automations when work is handed off." />
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
