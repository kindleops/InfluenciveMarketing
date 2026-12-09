import Link from "next/link";
import { Empty, Icon, Meter, Status } from "@/components/portal/ui";
import { Card, KV, Notice, Pill } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { ago, day, stamp } from "@/components/workspace/format";
import type { ProjectDetail } from "@/components/workspace/delivery/queries";
import { ASSIGNMENT_STATUSES, assignmentStatus, deliverableStatus, milestoneStatus } from "@/components/workspace/delivery/tones";
import { CAPABILITY_LABEL, type Capability } from "@/server/workforce";
import { AGREEMENT_LABEL, type AgreementKind } from "@/server/agreements";
import s from "@/components/workspace/delivery/delivery.module.css";
import {
  addDeliverableAction,
  completeOnboardingAction,
  createAssignmentAction,
  decideReviewAction,
  requestReviewAction,
  issueInvitationAction,
  postMessageAction,
  setMilestoneAction,
  startThreadAction,
  submitDeliverableAction,
  testAssignmentAction,
} from "../actions";

type D = NonNullable<ProjectDetail>;
type Can = { write: boolean; invite: boolean; assign: boolean };

const MILESTONE_OPTIONS = [
  { value: "pending", label: "Not started" },
  { value: "active", label: "In progress" },
  { value: "done", label: "Done" },
];

/* ---- Milestones: the ordered phase rail -------------------------------------- */
export function Milestones({ d, can }: { d: D; can: Can }) {
  const done = d.milestones.filter((m) => m.status === "done").length;
  return (
    <Card title="Milestones" meta={d.milestones.length ? `${done} of ${d.milestones.length} done` : undefined} id="milestones">
      {d.milestones.length ? (
        <ol className={s.rail} role="list">
          {d.milestones.map((m, i) => {
            const st = milestoneStatus(m.status);
            const items = d.deliverables.filter((x) => x.milestone_id === m.id);
            const approved = items.filter((x) => x.status === "approved").length;
            return (
              <li key={m.id} data-status={m.status}>
                <span className={s.node} aria-hidden="true">
                  {m.status === "done" ? <Icon name="check" size={14} /> : i + 1}
                </span>
                <div className={s.phase}>
                  <div className={s.row}>
                    <span className={s.rowMain}>
                      <span className={s.title}>{m.name}</span>
                      <Status tone={st.tone} label={st.label} />
                    </span>
                    {can.write && (
                      <ActionForm action={setMilestoneAction} submit="Set" inline hidden={{ projectId: d.project.id, milestoneId: m.id }}>
                        <Select label="Status" name="status" options={MILESTONE_OPTIONS} defaultValue={m.status} />
                      </ActionForm>
                    )}
                  </div>
                  <span className={`${s.small} ${s.muted}`}>
                    {items.length ? `${approved} of ${items.length} deliverables approved` : "No deliverables linked"}
                    {m.completed_at ? ` · completed ${day(m.completed_at)}` : ""}
                    {m.due_at ? ` · due ${day(m.due_at)}` : ""}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <Empty title="No milestones" body="Milestones come from the engagement template when the project is created." />
      )}
      <p className={s.note}>When the client approves every deliverable linked to a milestone, it completes and the next one starts automatically.</p>
    </Card>
  );
}

/* ---- Deliverables --------------------------------------------------------------- */
export function Deliverables({ d, can }: { d: D; can: Can }) {
  const awaiting = d.deliverables.filter((x) => x.status === "submitted").length;
  const msName = new Map(d.milestones.map((m) => [m.id, m.name]));
  return (
    <Card title="Deliverables" count={d.deliverables.length} meta={awaiting ? `${awaiting} awaiting client` : undefined} id="deliverables">
      {can.write && (
        <details className={s.disclose}>
          <summary>Add a deliverable</summary>
          <div>
            <ActionForm action={addDeliverableAction} submit="Add deliverable" variant="primary" hidden={{ projectId: d.project.id }}>
              <Field label="Title" name="title" required />
              <Area label="Description" name="description" rows={3} hint="What the client is looking at and what you need from them." />
              <Select label="Milestone" name="milestoneId" options={[{ value: "", label: "No milestone" }, ...d.milestones.map((m) => ({ value: m.id, label: m.name }))]} defaultValue={d.milestones.find((m) => m.status === "active")?.id ?? ""} />
              <Field label="Link (optional)" name="link" type="url" placeholder="https://" hint="Must be https. Figma, a staging site, a document." />
            </ActionForm>
          </div>
        </details>
      )}
      {d.deliverables.length ? (
        <ul className={s.list} role="list">
          {d.deliverables.map((x) => {
            const st = deliverableStatus(x.status);
            const submittable = ["planned", "in_progress", "changes_requested"].includes(x.status);
            return (
              <li key={x.id}>
                <div className={s.row}>
                  <span className={s.rowMain}>
                    <span className={s.title}>{x.title}</span>
                    <Status tone={st.tone} label={st.label} />
                    {x.review_state === "pending" && submittable && <Pill tone="progress">Internal review</Pill>}
                    {x.review_state === "changes_requested" && submittable && <Pill tone="attention">Review: changes needed</Pill>}
                    {x.review_state === "approved" && <Pill tone="quiet">Reviewed internally</Pill>}
                  </span>
                  {x.milestone_id && <Pill tone="quiet">{msName.get(x.milestone_id) ?? "Milestone"}</Pill>}
                </div>
                {x.description && <p className={s.body}>{x.description}</p>}
                {x.link && (
                  <a className={`${s.link} ${s.small}`} href={x.link} target="_blank" rel="noopener noreferrer">
                    {x.link.replace(/^https:\/\//, "").slice(0, 80)}
                  </a>
                )}
                <span className={`${s.small} ${s.faint}`}>
                  Added {day(x.created_at)}
                  {x.submitted_at ? ` · submitted ${stamp(x.submitted_at)}${x.submitted_by_name ? ` by ${x.submitted_by_name}` : ""}` : ""}
                </span>
                {x.status === "submitted" && <span className={s.small}>Waiting for the client&apos;s decision in the portal.</span>}
                {x.decided_at && (
                  <blockquote className={s.quote}>
                    <b>
                      {x.status === "approved" ? "Client approved" : x.status === "changes_requested" ? "Client requested changes" : "Client decision"}
                      {x.decided_by_name ? ` · ${x.decided_by_name}` : ""} · {stamp(x.decided_at)}
                    </b>
                    {x.decision_note || <span className={s.muted}>No note.</span>}
                  </blockquote>
                )}
                {x.review_state === "pending" && submittable && <span className={s.small}>Awaiting internal review before it goes to the client.</span>}
                {x.review_state === "changes_requested" && submittable && <span className={s.small}>Internal review asked for changes. Request another review once they&apos;re made.</span>}
                {can.write && submittable && x.review_state !== "pending" && x.review_state !== "changes_requested" && (
                  <ActionForm action={submitDeliverableAction} submit={x.status === "changes_requested" ? "Resubmit for client review" : "Submit for client review"} inline hidden={{ projectId: d.project.id, deliverableId: x.id }} confirm="Submit this deliverable to the client for review?" />
                )}
                {can.write && submittable && x.review_state !== "pending" && (
                  <ActionForm action={requestReviewAction} submit={x.review_state === "changes_requested" ? "Request another internal review" : "Request internal review"} variant="ghost" inline hidden={{ projectId: d.project.id, deliverableId: x.id }} />
                )}
                {can.write && x.review_state === "pending" && submittable && (
                  <details className={s.disclose}>
                    <summary>Record the internal review</summary>
                    <div>
                      <ActionForm action={decideReviewAction} submit="Record review" hidden={{ projectId: d.project.id, deliverableId: x.id }}>
                        <Select
                          label="Outcome"
                          name="decision"
                          defaultValue="approved"
                          options={[
                            { value: "approved", label: "Ready for the client" },
                            { value: "changes_requested", label: "Changes needed first" },
                          ]}
                        />
                        <Area label="Note" name="note" rows={2} hint="Required when changes are needed. Internal only." />
                      </ActionForm>
                    </div>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty title="No deliverables yet" body="Add what the client will review. They approve or request changes in their portal." />
      )}
    </Card>
  );
}

/* ---- Onboarding ----------------------------------------------------------------- */
export function Onboarding({ d, can }: { d: D; can: Can }) {
  const done = d.onboarding.filter((o) => o.status !== "todo").length;
  return (
    <Card title="Onboarding" meta={d.onboarding.length ? `${done} of ${d.onboarding.length} complete` : undefined} id="onboarding">
      {d.onboarding.length ? (
        <>
          <Meter value={done} max={d.onboarding.length} tone={done === d.onboarding.length ? "done" : "progress"} label={`${done} of ${d.onboarding.length} onboarding items complete`} />
          <ul className={`${s.list} ${s.gapTop}`} role="list">
            {d.onboarding.map((o) => (
              <li key={o.id}>
                <div className={s.row}>
                  <span className={s.rowMain}>
                    <span className={s.title}>{o.label}</span>
                    <Pill tone={o.owner === "client" ? "accent" : "quiet"}>{o.owner === "client" ? "Client" : "Studio"}</Pill>
                  </span>
                  <Status tone={o.status === "done" ? "done" : o.status === "not_needed" ? "quiet" : o.owner === "client" ? "attention" : "progress"} label={o.status === "done" ? "Done" : o.status === "not_needed" ? "Not needed" : o.owner === "client" ? "Waiting on client" : "To do"} />
                </div>
                {o.detail && <span className={`${s.small} ${s.muted}`}>{o.detail}</span>}
                {o.text && (
                  <blockquote className={s.quote}>
                    {o.prefilled && o.status === "todo" && <b>Pre-filled from what the client told us</b>}
                    {o.text}
                  </blockquote>
                )}
                {o.completed_at && (
                  <span className={`${s.small} ${s.faint}`}>
                    Completed {stamp(o.completed_at)}
                    {o.completed_by_name ? ` by ${o.completed_by_name}` : ""}
                  </span>
                )}
                {can.write && o.owner === "studio" && o.status === "todo" && (
                  <details className={s.disclose}>
                    <summary>Complete this item</summary>
                    <div>
                      <ActionForm action={completeOnboardingAction} submit="Mark done" hidden={{ projectId: d.project.id, itemId: o.id }}>
                        <Area label="Note for the record" name="text" rows={2} defaultValue={o.text} hint="The client sees this item and note in their portal." />
                      </ActionForm>
                    </div>
                  </details>
                )}
              </li>
            ))}
          </ul>
          <p className={s.note}>Client items are completed by the client in their portal. When every item is done, the project moves from onboarding to active.</p>
        </>
      ) : (
        <Empty title="No onboarding items" body="Onboarding items come from the engagement template." />
      )}
    </Card>
  );
}

/* ---- Portal users & invitations --------------------------------------------------- */
export function Portal({ d, can, mail }: { d: D; can: Can; mail: { ready: boolean; reason: string } }) {
  const isClient = d.company.status === "client";
  return (
    <Card title="Portal access" count={d.portalUsers.length} id="portal">
      {d.portalUsers.length ? (
        <ul className={s.list} role="list">
          {d.portalUsers.map((u) => (
            <li key={u.id}>
              <div className={s.row}>
                <span className={s.rowMain}>
                  <span className={s.title}>{u.name}</span>
                  <Pill tone="quiet">{u.role}</Pill>
                  {u.status !== "active" && <Pill>{u.status}</Pill>}
                </span>
                <span className={`${s.small} ${s.faint}`}>{u.last_login_at ? `Signed in ${ago(u.last_login_at)}` : "Never signed in"}</span>
              </div>
              <span className={`${s.small} ${s.muted} ${s.mono}`}>{u.email}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No portal users yet" body="People join by accepting an invitation link." />
      )}

      {d.invitations.length > 0 && (
        <>
          <h3 className={`${s.h3} ${s.subhead}`}>
            Invitations
          </h3>
          <ul className={s.list} role="list">
            {d.invitations.map((i, k) => {
              const expired = !i.accepted_at && Date.parse(i.expires_at) < Date.now();
              return (
                <li key={k}>
                  <div className={s.row}>
                    <span className={s.rowMain}>
                      <span className={`${s.mono}`}>{i.email}</span>
                      <Pill tone="quiet">{i.role}</Pill>
                    </span>
                    <Status tone={i.accepted_at ? "done" : expired ? "quiet" : "attention"} label={i.accepted_at ? `Accepted ${day(i.accepted_at)}` : expired ? "Expired" : `Open until ${day(i.expires_at)}`} />
                  </div>
                  <span className={`${s.small} ${s.faint}`}>
                    Issued {stamp(i.created_at)}
                    {i.created_by_name ? ` by ${i.created_by_name}` : " automatically at onboarding"}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {can.invite && (
        <details className={`${s.disclose} ${s.gapTop}`}>
          <summary>Invite someone to the portal</summary>
          <div className={s.stack}>
            {isClient ? (
              <>
                <Notice tone={mail.ready ? "info" : "warn"} title={mail.ready ? "Emailed and shown once" : "Not emailed"}>
                  The invitation link is shown here once. {mail.ready ? "It is also emailed with the invitation template, unless this is a test company or the communications policy holds it." : `${mail.reason} Send the link to the person yourself.`}
                </Notice>
                <ActionForm action={issueInvitationAction} submit="Create invitation link" variant="primary" hidden={{ projectId: d.project.id }}>
                  <Field label="Email" name="email" type="email" required />
                  <Field label="Name" name="name" />
                  <Select
                    label="Portal role"
                    name="role"
                    defaultValue="member"
                    options={[
                      { value: "owner", label: "Owner — everything, including billing" },
                      { value: "admin", label: "Admin — everything, including billing" },
                      { value: "member", label: "Member — approve, comment, onboarding" },
                      { value: "viewer", label: "Viewer — read and download only" },
                    ]}
                  />
                </ActionForm>
              </>
            ) : (
              <Notice tone="warn">Only client organizations can have portal users. This company is recorded as “{d.company.status}”.</Notice>
            )}
          </div>
        </details>
      )}
    </Card>
  );
}

/* ---- Messages ----------------------------------------------------------------------- */
const SHOW = 8;

export function Messages({ d, can }: { d: D; can: Can }) {
  return (
    <Card title="Messages" count={d.threads.length} id="messages">
      {can.write && (
        <details className={s.disclose}>
          <summary>Start a thread</summary>
          <div>
            <ActionForm action={startThreadAction} submit="Send to client" variant="primary" hidden={{ projectId: d.project.id }}>
              <Field label="Subject" name="subject" required />
              <Area label="Message" name="body" rows={4} required />
            </ActionForm>
          </div>
        </details>
      )}
      {d.threads.length ? (
        <ul className={s.list} role="list">
          {d.threads.map((t) => {
            const hidden = Math.max(0, t.messages.length - SHOW);
            return (
              <li key={t.id} className={s.thread}>
                <div className={s.row}>
                  <span className={s.rowMain}>
                    <span className={s.title}>{t.subject}</span>
                    {t.status === "resolved" && <Pill tone="quiet">Resolved</Pill>}
                    {!t.project_id && <Pill tone="quiet">Company-wide</Pill>}
                    {t.ref_label && <Pill>{t.ref_label}</Pill>}
                  </span>
                  <span className={`${s.small} ${s.faint}`}>{ago(t.updated_at)}</span>
                </div>
                {hidden > 0 && <span className={`${s.small} ${s.faint}`}>{hidden} earlier {hidden === 1 ? "message" : "messages"} not shown</span>}
                <ol className={s.msgs} role="list">
                  {t.messages.slice(-SHOW).map((m) => (
                    <li key={m.id} className={s.msg} data-side={m.author_side}>
                      <span className={s.msgHead}>
                        <b>{m.author_side === "system" ? "System" : (m.author_name ?? (m.author_side === "studio" ? "Studio" : "Client"))}</b>
                        <span>{m.author_side === "studio" ? "Studio" : m.author_side === "client" ? "Client" : "Automated"}</span>
                        <time dateTime={m.created_at}>{stamp(m.created_at)}</time>
                      </span>
                      <p className={s.body}>{m.body}</p>
                    </li>
                  ))}
                </ol>
                {can.write && (
                  <details className={s.disclose}>
                    <summary>Reply as the studio</summary>
                    <div>
                      <ActionForm action={postMessageAction} submit="Post reply" hidden={{ projectId: d.project.id, threadId: t.id }}>
                        <Area label="Reply" name="body" rows={3} required />
                      </ActionForm>
                    </div>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty title="No messages" body="Threads with the client appear here and in their portal." />
      )}
    </Card>
  );
}

/* ---- Workforce ------------------------------------------------------------------------ */
export function Workforce({ d, can, adapter }: { d: D; can: Can; adapter: { id: string; label: string; connected: boolean; note: string } }) {
  const isTest = adapter.id === "test";
  return (
    <Card title="Workforce assignments" count={d.assignments.length} id="workforce">
      <div className={s.stack}>
        <div className={s.adapter} data-adapter={adapter.id} role="note">
          <b>{isTest ? "Test adapter — no agents run" : adapter.id === "none" ? "Manual queue — no automated workforce" : `${adapter.label} — not connected`}</b>
          <span>{adapter.note}</span>
        </div>

        {can.assign && adapter.id !== "agntei" && (
          <details className={s.disclose}>
            <summary>Create an assignment</summary>
            <div>
              <ActionForm action={createAssignmentAction} submit={isTest ? "Record on test adapter" : "Queue assignment"} variant="primary" hidden={{ projectId: d.project.id }}>
                <Select label="Capability" name="capability" options={(Object.keys(CAPABILITY_LABEL) as Capability[]).map((c) => ({ value: c, label: CAPABILITY_LABEL[c] }))} defaultValue="engineering" />
                <Field label="Title" name="title" required />
                <Area label="Brief" name="brief" rows={4} required hint="What is needed, the context to read first, and what done looks like." />
              </ActionForm>
            </div>
          </details>
        )}

        {d.assignments.length ? (
          <ul className={s.list} role="list">
            {d.assignments.map((a) => {
              const st = assignmentStatus(a.status);
              return (
                <li key={a.id}>
                  <div className={s.row}>
                    <span className={s.rowMain}>
                      <span className={s.title}>{a.title}</span>
                      <Status tone={st.tone} label={st.label} />
                    </span>
                    <span className={s.rowMain}>
                      <Pill tone="quiet">{CAPABILITY_LABEL[a.capability as Capability] ?? a.capability}</Pill>
                      {a.adapter === "test" ? <Pill tone="test">Test adapter</Pill> : <Pill>{a.adapter === "none" ? "Manual queue" : a.adapter}</Pill>}
                    </span>
                  </div>
                  {a.brief && <p className={`${s.body} ${s.small}`}>{a.brief}</p>}
                  {a.result && (
                    <blockquote className={s.quote}>
                      <b>Result</b>
                      {a.result}
                    </blockquote>
                  )}
                  <span className={`${s.small} ${s.faint}`}>
                    Created {stamp(a.created_at)}
                    {a.created_by_name ? ` by ${a.created_by_name}` : " by the system"}
                    {a.updated_at !== a.created_at ? ` · updated ${ago(a.updated_at)}` : ""}
                  </span>
                  {isTest && can.assign && a.adapter === "test" && (
                    <details className={s.disclose}>
                      <summary>TEST — simulate a status report</summary>
                      <div className={s.testBox}>
                        <span className={s.testLabel}>Test only · no agent is doing this work</span>
                        <ActionForm action={testAssignmentAction} submit="Record test status" hidden={{ projectId: d.project.id, assignmentId: a.id }}>
                          <Select label="Status" name="status" defaultValue={a.status} options={ASSIGNMENT_STATUSES.map((v) => ({ value: v, label: assignmentStatus(v).label }))} />
                          <Field label="Result note (optional)" name="result" />
                        </ActionForm>
                      </div>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty title="No assignments" body="Assignments record work for people (or, once one is connected, a workforce adapter) to pick up." />
        )}
      </div>
    </Card>
  );
}

/* ---- Linked records --------------------------------------------------------------------- */
export function Linked({ d }: { d: D }) {
  return (
    <Card title="Agreement & opportunity">
      <KV
        rows={[
          [
            "Opportunity",
            d.opportunity ? (
              <Link className={s.link} href={`/workspace/opportunities/${d.opportunity.id}`}>
                {d.opportunity.ref} · {d.opportunity.title}
              </Link>
            ) : (
              "None linked"
            ),
          ],
          [
            "Agreement",
            d.agreement ? (
              <span>
                <Link className={s.link} href={`/workspace/agreements/${d.agreement.id}`}>
                  {d.agreement.ref} · {AGREEMENT_LABEL[d.agreement.kind as AgreementKind] ?? d.agreement.kind}
                </Link>
                <br />
                <span className={`${s.small} ${s.muted}`}>
                  {d.agreement.status === "executed" ? `Executed ${day(d.agreement.executed_at)}` : d.agreement.status} · {d.agreement.provider === "test" ? "test signature adapter" : d.agreement.provider === "manual" ? "signed outside the system, evidence recorded" : d.agreement.provider}
                </span>
              </span>
            ) : (
              "None linked"
            ),
          ],
        ]}
      />
    </Card>
  );
}

/* ---- Timeline -------------------------------------------------------------------------------- */
export function Timeline({ d }: { d: D }) {
  return (
    <Card title="Project timeline" meta={d.timeline.length >= 60 ? "Latest 60" : undefined} id="timeline">
      {d.timeline.length ? (
        <ol className={s.feed} role="list">
          {d.timeline.map((a) => (
            <li key={a.id}>
              <time dateTime={a.at}>{stamp(a.at)}</time>
              <span>
                {a.summary} <em>— {a.actor_label}</em> {a.visibility === "client" && <Pill tone="quiet">Client sees this</Pill>}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <Empty title="Nothing recorded yet" body="Every change to this project is written here." />
      )}
    </Card>
  );
}
