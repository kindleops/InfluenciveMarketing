import { Segments } from "@/components/portal/ui";
import { Badge, Card, Empty, Notice, Pill, Table, TestMark, type StatusTone } from "@/components/workspace/ui";
import { ActionForm, Area, Field, Select } from "@/components/workspace/forms";
import { day, money, stamp } from "@/components/workspace/format";
import { Uploader } from "@/components/portal/files/Uploader";
import { STATUS_DEFS, STATUS_ORDER, timelineConflicts, type DerivedStatus, type projectOS } from "@/server/projects";
import { CATEGORY_LABEL, FILE_CATEGORIES, type FileView } from "@/server/files";
import s from "@/components/workspace/delivery/delivery.module.css";
import o from "@/components/workspace/delivery/os.module.css";
import {
  addMilestoneAction,
  addRiskAction,
  addTaskAction,
  decideChangeAction,
  deleteFileAction,
  postUpdateAction,
  proposeChangeAction,
  rejectFileAction,
  releaseFileAction,
  setTaskStatusAction,
  updateMilestoneAction,
  updateRiskAction,
  withdrawChangeAction,
} from "../actions";

type OS = NonNullable<Awaited<ReturnType<typeof projectOS>>>;
type Can = { write: boolean; files: boolean; pricedChange: boolean };

export const STATUS_TONE: Record<DerivedStatus, StatusTone> = {
  on_track: "positive",
  at_risk: "attention",
  blocked: "critical",
  awaiting_client: "attention",
  awaiting_review: "progress",
  completed: "positive",
};

const dateInput = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : "");
const overdue = (iso: string | null, status: string) => !!iso && status !== "done" && Date.parse(iso) < Date.now();

/* ---- Status: derived, defined, with the evidence -------------------------- */
export function StatusCard({ os }: { os: OS }) {
  const st = os.status;
  return (
    <Card title="Status" id="status">
      <div className={o.statusRow}>
        <Badge tone={STATUS_TONE[st.key]} title={st.definition}>
          {st.label}
        </Badge>
        {st.signals.map((k) => (
          <Badge key={k} tone="quiet" title={STATUS_DEFS[k].definition}>
            Also: {STATUS_DEFS[k].label.toLowerCase()}
          </Badge>
        ))}
      </div>
      <p className={o.definition}>{st.definition}</p>
      <ul className={o.reasons} role="list" aria-label="Why">
        {st.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {os.progress.total > 0 && (
        <div className={`${o.progress} ${s.gapTop}`}>
          <Segments done={os.progress.done} total={os.progress.total} tone={os.progress.done === os.progress.total ? "done" : "progress"} label={`${os.progress.done} of ${os.progress.total} milestones done`} />
          <span>
            {os.progress.done} of {os.progress.total} milestones{os.progress.current ? ` · now: ${os.progress.current.name}` : ""}
          </span>
        </div>
      )}
      <details className={`${s.disclose} ${s.gapTop}`}>
        <summary>What the statuses mean</summary>
        <dl className={o.legend}>
          {STATUS_ORDER.map((k) => (
            <div key={k} data-current={k === st.key ? "" : undefined}>
              <dt>
                <Badge tone={STATUS_TONE[k]}>{STATUS_DEFS[k].label}</Badge>
              </dt>
              <dd>{STATUS_DEFS[k].definition}</dd>
            </div>
          ))}
        </dl>
        <p className={s.note}>The headline is the first that applies, in this order. Progress is milestones completed out of the total; task counts are never shown as a percentage.</p>
      </details>
    </Card>
  );
}

/* ---- Project update to the client ----------------------------------------------- */
export function UpdateCard({ projectId }: { projectId: string }) {
  return (
    <Card title="Update the client" id="client-update">
      <ActionForm action={postUpdateAction} submit="Post update" hidden={{ projectId }}>
        <Area label="Update" name="body" rows={3} required hint="Appears on the client's overview under Project updates, with your name." />
      </ActionForm>
    </Card>
  );
}

/* ---- Timeline: milestones by date, with dependencies ----------------------------- */
export function TimelineView({ os, projectId, can }: { os: OS; projectId: string; can: Can }) {
  const conflicts = timelineConflicts(os.milestones);
  const byId = new Map(os.milestones.map((m) => [m.id, m]));
  const ordered = [...os.milestones].sort((a, b) => (a.dueAt && b.dueAt ? a.dueAt.localeCompare(b.dueAt) : a.dueAt ? -1 : b.dueAt ? 1 : a.position - b.position));
  const undated = ordered.filter((m) => !m.dueAt && m.status !== "done").length;
  const msOptions = [{ value: "", label: "No dependency" }, ...os.milestones.map((m) => ({ value: m.id, label: m.name }))];
  return (
    <Card title="Timeline" id="timeline-view" meta={undated ? `${undated} without a date` : undefined}>
      {ordered.length ? (
        <ol className={o.timeline} role="list">
          {ordered.map((m) => (
            <li key={m.id} className={o.tlItem} data-overdue={overdue(m.dueAt, m.status) ? "" : undefined}>
              <span className={o.tlDate}>
                {m.status === "done" ? `Done ${day(m.completedAt)}` : m.dueAt ? day(m.dueAt) : "No date"}
                {overdue(m.dueAt, m.status) && <span className="sr-only"> (overdue)</span>}
              </span>
              <div className={o.tlMain}>
                <div className={o.tlHead}>
                  <span className={o.tlName}>{m.name}</span>
                  <Badge tone={m.status === "done" ? "positive" : m.status === "active" ? "progress" : overdue(m.dueAt, m.status) ? "attention" : "quiet"}>
                    {m.status === "done" ? "Done" : m.status === "active" ? "In progress" : overdue(m.dueAt, m.status) ? "Overdue" : "Not started"}
                  </Badge>
                  {m.workstream && <Pill tone="quiet">{m.workstream}</Pill>}
                </div>
                {m.dependsOn.length > 0 && <span className={o.tlMeta}>Depends on {m.dependsOn.map((d) => byId.get(d)?.name ?? "a removed milestone").join(", ")}</span>}
                {m.description && <span className={o.tlMeta}>{m.description}</span>}
                {conflicts.get(m.id) && <span className={o.warn}>{conflicts.get(m.id)}</span>}
                {can.write && (
                  <details className={s.disclose}>
                    <summary>Plan this milestone</summary>
                    <div>
                      <ActionForm action={updateMilestoneAction} submit="Save plan" hidden={{ projectId, milestoneId: m.id }}>
                        <Field label="Due date" name="dueAt" type="date" defaultValue={dateInput(m.dueAt)} hint="Changing the date is shown to the client." />
                        <Field label="Workstream" name="workstream" defaultValue={m.workstream} placeholder="e.g. Integrations" />
                        <Select label="Depends on" name="dependsOn" options={msOptions.filter((x) => x.value !== m.id)} defaultValue={m.dependsOn[0] ?? ""} />
                        <Area label="Description" name="description" rows={2} defaultValue={m.description} />
                      </ActionForm>
                    </div>
                  </details>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Empty title="No milestones" guidance="Milestones come from the engagement template; add more below." />
      )}
      {can.write && (
        <details className={`${s.disclose} ${s.gapTop}`}>
          <summary>Add a milestone</summary>
          <div>
            <ActionForm action={addMilestoneAction} submit="Add milestone" variant="primary" hidden={{ projectId }}>
              <Field label="Milestone name" name="name" required />
              <Field label="Due date" name="dueAt" type="date" />
              <Field label="Workstream" name="workstream" />
              <Select label="Depends on" name="dependsOn" options={msOptions} defaultValue="" />
              <Area label="Description" name="description" rows={2} />
            </ActionForm>
          </div>
        </details>
      )}
    </Card>
  );
}

/* ---- Board: deliverables and tasks by status --------------------------------------- */
const DELIVERABLE_COLUMNS: { key: string; label: string; match: (d: OS["deliverables"][number]) => boolean }[] = [
  { key: "planned", label: "Planned", match: (d) => d.status === "planned" && d.review_state !== "pending" },
  { key: "in_progress", label: "In progress", match: (d) => d.status === "in_progress" && d.review_state !== "pending" },
  { key: "review", label: "Internal review", match: (d) => d.review_state === "pending" && d.status !== "approved" && d.status !== "submitted" },
  { key: "client", label: "Awaiting client", match: (d) => d.status === "submitted" },
  { key: "changes", label: "Changes requested", match: (d) => d.status === "changes_requested" && d.review_state !== "pending" },
  { key: "approved", label: "Approved", match: (d) => d.status === "approved" },
];

export function BoardView({ os, projectId, can }: { os: OS; projectId: string; can: Can }) {
  const ms = new Map(os.milestones.map((m) => [m.id, m.name]));
  const taskCols = [
    { key: "open", label: "Open", rows: os.tasks.filter((t) => t.status === "open") },
    { key: "done", label: "Done", rows: os.tasks.filter((t) => t.status === "done") },
    { key: "cancelled", label: "Cancelled", rows: os.tasks.filter((t) => t.status === "cancelled") },
  ];
  return (
    <>
      <Card title="Deliverables board" id="board-deliverables">
        <div className={o.board} role="group" aria-label="Deliverables by status">
          {DELIVERABLE_COLUMNS.map((c) => {
            const rows = os.deliverables.filter(c.match);
            return (
              <section key={c.key} className={o.column} aria-labelledby={`col-${c.key}`}>
                <div className={o.columnHead}>
                  <h3 id={`col-${c.key}`}>{c.label}</h3>
                  <span>{rows.length}</span>
                </div>
                {rows.length ? (
                  <ul className={o.cards} role="list">
                    {rows.map((d) => (
                      <li key={d.id} className={o.card}>
                        {d.title}
                        <span className={o.cardMeta}>{d.milestone_id ? ms.get(d.milestone_id) : "No milestone"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className={o.none}>None</span>
                )}
              </section>
            );
          })}
        </div>
      </Card>
      <Card title="Tasks board" id="board-tasks">
        <div className={o.board} role="group" aria-label="Tasks by status">
          {taskCols.map((c) => (
            <section key={c.key} className={o.column} aria-labelledby={`tcol-${c.key}`}>
              <div className={o.columnHead}>
                <h3 id={`tcol-${c.key}`}>{c.label}</h3>
                <span>{c.rows.length}</span>
              </div>
              {c.rows.length ? (
                <ul className={o.cards} role="list">
                  {c.rows.slice(0, 50).map((t) => (
                    <li key={t.id} className={o.card}>
                      {t.title}
                      <span className={o.cardMeta}>
                        {[t.workstream, t.milestone_id ? ms.get(t.milestone_id) : null, t.assignee_name, t.due_at ? `due ${day(t.due_at)}` : null].filter(Boolean).join(" · ") || "Unassigned"}
                      </span>
                      {can.write && (
                        <ActionForm action={setTaskStatusAction} submit={t.status === "open" ? "Mark task done" : "Reopen"} inline hidden={{ projectId, taskId: t.id, status: t.status === "open" ? "done" : "open" }} />
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className={o.none}>None</span>
              )}
            </section>
          ))}
        </div>
        {!os.tasks.length && <p className={s.note}>No tasks yet. Add them in the List view, linked to a milestone and workstream.</p>}
      </Card>
    </>
  );
}

/* ---- List: tasks grouped by workstream ----------------------------------------------- */
export function ListView({ os, projectId, can }: { os: OS; projectId: string; can: Can }) {
  const ms = new Map(os.milestones.map((m) => [m.id, m.name]));
  const groups = [...os.workstreams, null].map((w) => ({ w, rows: os.tasks.filter((t) => (t.workstream ?? null) === w) })).filter((g) => g.rows.length);
  return (
    <Card title="Tasks" id="tasks-list" count={os.tasks.length} meta={os.workstreams.length ? `${os.workstreams.length} workstreams` : undefined}>
      {can.write && (
        <details className={s.disclose}>
          <summary>Add a task</summary>
          <div>
            <ActionForm action={addTaskAction} submit="Add task" variant="primary" hidden={{ projectId }}>
              <Field label="Task" name="title" required />
              <Select label="Milestone" name="milestoneId" options={[{ value: "", label: "No milestone" }, ...os.milestones.map((m) => ({ value: m.id, label: m.name }))]} defaultValue={os.progress.current?.id ?? ""} />
              <Field label="Workstream" name="workstream" placeholder={os.workstreams[0] ?? "e.g. Integrations"} />
              <Select label="Assignee" name="assigneeId" options={[{ value: "", label: "Unassigned" }, ...os.staff.map((u) => ({ value: u.id, label: u.name }))]} defaultValue="" />
              <Field label="Due date" name="dueAt" type="date" />
              <Area label="Detail" name="detail" rows={2} />
            </ActionForm>
          </div>
        </details>
      )}
      {groups.length ? (
        groups.map((g) => (
          <div key={g.w ?? "none"} className={o.group}>
            <h3 className={o.groupTitle}>{g.w ?? "No workstream"}</h3>
            <Table
              head={["Task", "Milestone", "Assignee", "Due", "Status", ""]}
              rows={g.rows.map((t) => [
                <span key="t">{t.title}</span>,
                <span key="m" className={s.muted}>
                  {t.milestone_id ? ms.get(t.milestone_id) : "—"}
                </span>,
                <span key="a" className={s.muted}>
                  {t.assignee_name ?? "Unassigned"}
                </span>,
                <span key="d" className={s.nowrap}>
                  {t.due_at ? day(t.due_at) : "—"}
                </span>,
                <Badge key="s" tone={t.status === "done" ? "positive" : t.status === "cancelled" ? "quiet" : t.due_at && Date.parse(t.due_at) < Date.now() ? "attention" : "progress"}>
                  {t.status === "done" ? "Done" : t.status === "cancelled" ? "Cancelled" : t.due_at && Date.parse(t.due_at) < Date.now() ? "Overdue" : "Open"}
                </Badge>,
                can.write ? (
                  <ActionForm key="x" action={setTaskStatusAction} submit={t.status === "open" ? "Done" : "Reopen"} inline hidden={{ projectId, taskId: t.id, status: t.status === "open" ? "done" : "open" }} />
                ) : (
                  <span key="x" />
                ),
              ])}
            />
          </div>
        ))
      ) : (
        <Empty title="No tasks yet" guidance="Tasks break a milestone into work. They're internal: the client sees milestones and deliverables, not tasks." />
      )}
    </Card>
  );
}

/* ---- Files ------------------------------------------------------------------------------ */
const FILE_TONE: Record<string, StatusTone> = { available: "positive", quarantined: "attention", rejected: "critical", deleted: "quiet" };
const FILE_LABEL: Record<string, string> = { available: "Available", quarantined: "Quarantined — not scanned", rejected: "Rejected", deleted: "Deleted" };

export function FilesView({ files, projectId, companyId, can, limits }: { files: FileView[]; projectId: string; companyId: string; can: Can; limits: { enabled: boolean; reason: string | null; maxBytes: number } }) {
  const live = files.filter((f) => f.status !== "deleted");
  const deleted = files.filter((f) => f.status === "deleted");
  const quarantined = live.filter((f) => f.status === "quarantined").length;
  return (
    <Card title="Files" id="files" count={live.length} countTone={quarantined ? "attention" : undefined} meta={quarantined ? `${quarantined} to review` : undefined}>
      <Notice tone="warn" title="No malware scanner is configured">
        Client uploads arrive quarantined. Review each one before releasing it; downloads of quarantined files show a warning first. Files always download as attachments and are never rendered in the browser.
      </Notice>
      {can.files && (
        <div className={s.gapTop}>
          {limits.enabled ? (
            <Uploader maxBytes={limits.maxBytes} projectId={projectId} companyId={companyId} allowInternal categories={FILE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABEL[c] }))} label="Upload a file to this project" />
          ) : (
            <p className={s.note}>{limits.reason}</p>
          )}
        </div>
      )}
      {live.length ? (
        <ul className={`${s.list} ${s.gapTop}`} role="list">
          {live.map((f) => (
            <li key={f.id} className={o.fileRow}>
              <div className={s.row}>
                <span className={s.rowMain}>
                  <span className={s.title}>{f.name}</span>
                  <Badge tone={FILE_TONE[f.status]}>{FILE_LABEL[f.status]}</Badge>
                  {f.visibility === "internal" && <Pill tone="quiet">Studio only</Pill>}
                  {f.unsafe && <Pill tone="attention">SVG — download only</Pill>}
                  {f.isTest && <TestMark />}
                </span>
                <span className={`${s.small} ${s.faint}`}>{(f.size / 1024).toFixed(f.size < 10240 ? 1 : 0)} KB</span>
              </div>
              <span className={`${s.small} ${s.muted}`}>
                {f.categoryLabel} · {f.uploadedSide === "client" ? "Client upload" : "Studio upload"}
                {f.uploadedByName ? ` by ${f.uploadedByName}` : ""} · {stamp(f.createdAt)}
                {f.deliverableTitle ? ` · for ${f.deliverableTitle}` : f.onboardingLabel ? ` · for onboarding: ${f.onboardingLabel}` : ""}
                {!f.projectId ? " · company-wide" : ""}
              </span>
              <span className={`${s.small} ${s.faint} ${s.mono}`}>SHA-256 {f.sha256.slice(0, 16)}…</span>
              {f.scan && <span className={`${s.small} ${s.faint}`}>{f.scan}</span>}
              <div className={o.actions}>
                {f.status === "available" && (
                  <a className={s.link} href={`/api/files/${f.id}`} download>
                    Download
                  </a>
                )}
                {f.status === "quarantined" && can.files && (
                  <a className={s.link} href={`/api/files/${f.id}`}>
                    Inspect (shows a warning first)
                  </a>
                )}
              </div>
              {can.files && f.status === "quarantined" && (
                <div className={o.actions}>
                  <ActionForm action={releaseFileAction} submit="Release" inline hidden={{ projectId, fileId: f.id }}>
                    <Field label="Review note (optional)" name="note" />
                  </ActionForm>
                  <ActionForm action={rejectFileAction} submit="Reject" variant="danger" inline hidden={{ projectId, fileId: f.id }}>
                    <Field label="Reason (the client sees it)" name="reason" required />
                  </ActionForm>
                </div>
              )}
              {can.files && f.status !== "quarantined" && (
                <ActionForm action={deleteFileAction} submit="Delete file" variant="danger" inline hidden={{ projectId, fileId: f.id }} confirm={`Delete ${f.name}? The record stays in the audit trail.`} />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No files" guidance="Files the client uploads (from onboarding or Documents) and files you share appear here." />
      )}
      {deleted.length > 0 && (
        <details className={`${s.disclose} ${s.gapTop}`}>
          <summary>Deleted files ({deleted.length})</summary>
          <ul className={s.list} role="list">
            {deleted.map((f) => (
              <li key={f.id}>
                <span className={s.small}>
                  {f.name} — deleted {stamp(f.deletedAt)}
                  {f.deletedByName ? ` by ${f.deletedByName}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}

/* ---- Risks ---------------------------------------------------------------------------------- */
const SEVERITY_TONE: Record<string, StatusTone> = { critical: "critical", high: "attention", medium: "progress", low: "quiet" };
const SEVERITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High — puts the project at risk" },
  { value: "critical", label: "Critical — blocks the project" },
];

export function RisksView({ os, projectId, can }: { os: OS; projectId: string; can: Can }) {
  const open = os.risks.filter((r) => r.status === "open").length;
  const owners = [{ value: "", label: "No owner" }, ...os.staff.map((u) => ({ value: u.id, label: u.name }))];
  return (
    <Card title="Risks" id="risks" count={open} countTone={open ? "attention" : undefined} meta="Internal — never shown to the client">
      {can.write && (
        <details className={s.disclose}>
          <summary>Record a risk</summary>
          <div>
            <ActionForm action={addRiskAction} submit="Record risk" variant="primary" hidden={{ projectId }}>
              <Field label="Risk" name="title" required />
              <Select label="Severity" name="severity" options={SEVERITY_OPTIONS} defaultValue="medium" />
              <Select label="Owner" name="ownerId" options={owners} defaultValue="" />
              <Area label="Detail" name="detail" rows={2} />
              <Area label="Mitigation" name="mitigation" rows={2} />
            </ActionForm>
          </div>
        </details>
      )}
      {os.risks.length ? (
        <ul className={`${s.list} ${s.gapTop}`} role="list">
          {os.risks.map((r) => (
            <li key={r.id}>
              <div className={s.row}>
                <span className={s.rowMain}>
                  <span className={s.title}>{r.title}</span>
                  <Badge tone={SEVERITY_TONE[r.severity]}>{r.severity[0].toUpperCase() + r.severity.slice(1)}</Badge>
                  <Pill tone="quiet">{r.status}</Pill>
                </span>
                <span className={`${s.small} ${s.faint}`}>{r.owner_name ? `Owner ${r.owner_name}` : "No owner"}</span>
              </div>
              {r.detail && <p className={s.body}>{r.detail}</p>}
              {r.mitigation && (
                <blockquote className={s.quote}>
                  <b>Mitigation</b>
                  {r.mitigation}
                </blockquote>
              )}
              <span className={`${s.small} ${s.faint}`}>
                Raised {stamp(r.created_at)}
                {r.created_by_name ? ` by ${r.created_by_name}` : ""}
                {r.resolved_at ? ` · ${r.status} ${day(r.resolved_at)}` : ""}
              </span>
              {can.write && (
                <details className={s.disclose}>
                  <summary>Update risk</summary>
                  <div>
                    <ActionForm action={updateRiskAction} submit="Save risk" hidden={{ projectId, riskId: r.id }}>
                      <Select label="Severity" name="severity" options={SEVERITY_OPTIONS} defaultValue={r.severity} />
                      <Select
                        label="Status"
                        name="status"
                        options={[
                          { value: "open", label: "Open" },
                          { value: "mitigated", label: "Mitigated" },
                          { value: "closed", label: "Closed" },
                        ]}
                        defaultValue={r.status}
                      />
                      <Select label="Owner" name="ownerId" options={owners} defaultValue={r.owner_id ?? ""} />
                      <Area label="Mitigation" name="mitigation" rows={2} defaultValue={r.mitigation} />
                    </ActionForm>
                  </div>
                </details>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No risks recorded" guidance="Open high risks mark the project at risk; open critical risks mark it blocked." />
      )}
    </Card>
  );
}

/* ---- Scope changes ------------------------------------------------------------------------------- */
const CHANGE_TONE: Record<string, StatusTone> = { proposed: "attention", approved: "positive", rejected: "quiet", withdrawn: "quiet" };

export function ScopeView({ os, projectId, can }: { os: OS; projectId: string; can: Can }) {
  const waiting = os.changes.filter((c) => c.awaitingViewer).length;
  return (
    <Card title="Scope changes" id="scope" count={os.changes.filter((c) => c.status === "proposed").length} meta={waiting ? `${waiting} for the studio to decide` : undefined}>
      <p className={s.note}>
        The other side decides: studio proposals go to the client&apos;s Approvals; client requests come to the studio. Putting a price in front of the client, or approving a priced
        request, needs scope authority under the authority policy{can.pricedChange ? " (you hold it)" : " (your role doesn't hold it)"}.
      </p>
      {can.write && (
        <details className={`${s.disclose} ${s.gapTop}`}>
          <summary>Propose a change to the client</summary>
          <div>
            <ActionForm action={proposeChangeAction} submit="Propose change" variant="primary" hidden={{ projectId }}>
              <Field label="Change" name="title" required />
              <Area label="What changes and why" name="detail" rows={3} />
              <Field label="Impact" name="impact" placeholder="e.g. Launch moves two weeks" />
              <Field label="Amount in dollars (optional)" name="amount" hint={can.pricedChange ? "Shown to the client. Invoice separately once approved." : "Needs scope authority. Leave empty to propose without a price."} />
            </ActionForm>
          </div>
        </details>
      )}
      {os.changes.length ? (
        <ul className={`${s.list} ${s.gapTop}`} role="list">
          {os.changes.map((c) => (
            <li key={c.id}>
              <div className={s.row}>
                <span className={s.rowMain}>
                  <span className={s.title}>
                    {c.ref} · {c.title}
                  </span>
                  <Badge tone={CHANGE_TONE[c.status]}>{c.status === "proposed" ? (c.side === "studio" ? "Awaiting client" : "Awaiting studio") : c.status[0].toUpperCase() + c.status.slice(1)}</Badge>
                </span>
                {c.amountCents ? <span className={o.amount}>{money(c.amountCents, c.currency)}</span> : <span className={`${s.small} ${s.faint}`}>No amount</span>}
              </div>
              {c.detail && <p className={s.body}>{c.detail}</p>}
              <span className={`${s.small} ${s.muted}`}>
                {c.side === "client" ? "Requested by the client" : "Proposed by the studio"}
                {c.requestedByName ? ` (${c.requestedByName})` : ""} · {stamp(c.createdAt)}
                {c.impact ? ` · impact: ${c.impact}` : ""}
                {c.decidedAt ? ` · ${c.status} ${stamp(c.decidedAt)}${c.decidedByName ? ` by ${c.decidedByName}` : ""}` : ""}
              </span>
              {can.write && c.awaitingViewer && (
                <div className={o.actions}>
                  <ActionForm action={decideChangeAction} submit="Approve request" inline hidden={{ projectId, changeId: c.id, decision: "approved" }}>
                    <Field label="Amount in dollars (optional)" name="amount" hint={can.pricedChange ? "Priced approvals are recorded against your scope authority." : "A priced approval needs scope authority."} />
                    <Field label="Note (optional)" name="note" />
                  </ActionForm>
                  <ActionForm action={decideChangeAction} submit="Decline request" variant="danger" inline hidden={{ projectId, changeId: c.id, decision: "rejected" }}>
                    <Field label="Reason" name="note" />
                  </ActionForm>
                </div>
              )}
              {can.write && c.status === "proposed" && c.side === "studio" && <ActionForm action={withdrawChangeAction} submit="Withdraw proposal" variant="ghost" inline hidden={{ projectId, changeId: c.id }} />}
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No scope changes" guidance="Anything outside the agreed scope is proposed here and decided on the record." />
      )}
    </Card>
  );
}
