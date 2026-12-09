import { IntentLink as Link } from "@/components/portal/ui/IntentLink";
import { requirePortal } from "@/portal/server";
import { can } from "@/portal/access";
import { fmtDate, money } from "@/portal/format";
import { hrefFor } from "@/portal/nav";
import { PROJECT_STAGE, PROJECT_TONE } from "@/portal/status";
import { STATUS_DEFS, STATUS_ORDER } from "@/server/projects";
import { Empty, PageHead, Panel, PanelHead, PLink, Segments, Status } from "@/components/portal/ui";
import { RequestChange } from "@/components/portal/files/ChangeControls";
import s from "@/components/portal/overview/overview.module.css";

export const metadata = { title: "Projects" };

const CHANGE_STATE = { proposed: "Awaiting decision", approved: "Approved", rejected: "Declined", withdrawn: "Withdrawn" } as const;

/**
 * Every project on the account: status (with what it means), milestones in
 * order with dates, what was delivered and any scope changes. Progress is
 * milestones completed out of the total — nothing else.
 */
export default async function ProjectsPage() {
  const { session, source } = await requirePortal();
  const now = Date.now();
  const tz = session.client.timezone;
  if (!source.projects)
    return (
      <>
        <PageHead title="Projects" />
        <Panel>
          <Empty center icon="layers" title="Projects aren’t part of the demo." body="Real accounts see each project’s milestones, status and deliverables here. The demo’s workstreams are on the overview." action={<PLink href="/portal" size="sm" variant="secondary">Back to the overview</PLink>} />
        </Panel>
      </>
    );
  const [projects, deliverables, changes] = await Promise.all([source.projects(), source.deliverables(), source.changes ? source.changes() : Promise.resolve([])]);
  const canRequest = can(session.user.role, "comment");

  return (
    <>
      <PageHead
        title="Projects"
        lead={projects.length ? "Where each project stands: milestones in order, what’s been delivered, and any change in scope." : "Your projects appear here once the agreement is in place."}
      />
      {!projects.length ? (
        <Panel>
          <Empty center icon="layers" title="No projects yet." body="A project opens automatically when the agreement is executed, with its milestones and your onboarding checklist." />
        </Panel>
      ) : (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          {projects.map((p) => {
            const dels = deliverables.filter((d) => d.project === p.name);
            const crs = changes.filter((c) => c.projectId === p.id);
            return (
              <Panel key={p.id} id={p.id} aria-labelledby={`p-${p.id}`}>
                <PanelHead title={p.name} id={`p-${p.id}`} meta={`${p.kind} · ${PROJECT_STAGE[p.stage] ?? p.stage}`} />
                <div className={s.pad} style={{ display: "grid", gap: "1rem" }}>
                  {p.isTest && <span className={s.test}>Test project — not a real engagement</span>}
                  <div className={s.statusLine}>
                    <span title={p.status.definition}>
                      <Status tone={PROJECT_TONE[p.status.key]} label={p.status.label} />
                    </span>
                    <span className={s.definition}>{p.status.definition}</span>
                    <ul className={s.reasons} role="list">
                      {p.status.reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  {p.total > 0 && (
                    <div className={s.progressRow}>
                      <Segments done={p.done} total={p.total} tone={p.done === p.total ? "done" : "progress"} label={`${p.done} of ${p.total} milestones complete`} />
                      <span>
                        {p.done} of {p.total} milestones complete
                      </span>
                    </div>
                  )}
                  {p.milestones.length > 0 ? (
                    <ol className={s.rail} role="list" aria-label={`Milestones for ${p.name}`}>
                      {p.milestones.map((m, i) => (
                        <li key={m.id} className={s.step} data-status={m.status}>
                          <span className={s.node} aria-hidden="true">
                            {m.status === "done" ? "✓" : i + 1}
                          </span>
                          <span className={s.stepName}>
                            {m.name}
                            <span className="sr-only"> — {m.status === "done" ? "complete" : m.status === "active" ? "current" : "not started"}</span>
                          </span>
                          <span className={s.when}>{m.status === "done" && m.completedAt ? `Done ${fmtDate(m.completedAt, tz, "dayShort")}` : m.dueAt ? `Due ${fmtDate(m.dueAt, tz, "dayShort")}` : m.status === "active" ? "Current" : ""}</span>
                          {(m.description || m.workstream) && <span className={s.stepMeta}>{[m.workstream, m.description].filter(Boolean).join(" · ")}</span>}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className={s.kind}>Milestones are being planned with you.</p>
                  )}
                </div>

                <PanelHead title="Delivered for review" as="h3" id={`d-${p.id}`} count={dels.length} />
                {dels.length ? (
                  <ul className={s.rows} role="list" aria-labelledby={`d-${p.id}`}>
                    {dels.map((d) => (
                      <li key={d.id}>
                        <span className={s.rowTitle}>
                          <Link href={hrefFor({ kind: d.status === "in_review" ? "approval" : "deliverable", id: d.id })}>{d.title}</Link>
                        </span>
                        <Status tone={d.status === "final" ? "done" : d.status === "in_review" ? "attention" : "progress"} label={d.status === "final" ? "Approved" : d.status === "in_review" ? "Awaiting you" : "Being revised"} />
                        <span className={s.rowMeta}>{fmtDate(d.deliveredAt, tz, "day")}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className={s.pad}>
                    <p className={s.kind}>Nothing has been submitted for your review on this project yet.</p>
                  </div>
                )}

                <PanelHead title="Scope changes" as="h3" id={`c-${p.id}`} count={crs.length} />
                <div className={s.pad} style={{ display: "grid", gap: "0.75rem" }}>
                  {crs.length > 0 && (
                    <ul className={s.rows} role="list" aria-labelledby={`c-${p.id}`} style={{ margin: "0 -1.25rem" }}>
                      {crs.map((c) => (
                        <li key={c.id}>
                          <span className={s.rowTitle}>
                            {c.awaitingYou ? <Link href={`/portal/approvals#change-${c.id}`}>{c.title}</Link> : c.title}
                          </span>
                          <Status tone={c.status === "proposed" ? "attention" : c.status === "approved" ? "done" : "quiet"} label={c.awaitingYou ? "Awaiting you" : c.status === "proposed" ? "With the team" : CHANGE_STATE[c.status]} />
                          <span className={s.rowMeta}>
                            {c.ref} · {c.side === "client" ? `Requested by ${c.requestedBy ?? "your team"}` : "Proposed by the studio"}
                            {c.amount ? ` · ${money(c.amount, c.currency ?? session.client.currency)}` : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {canRequest && p.stage !== "closed" && <RequestChange projects={[{ id: p.id, name: p.name }]} />}
                </div>
              </Panel>
            );
          })}

          <Panel aria-labelledby="legend-title">
            <PanelHead title="What each status means" id="legend-title" as="h2" />
            <dl className={s.legend}>
              {STATUS_ORDER.filter((k) => k !== "awaiting_review").map((k) => (
                <div key={k}>
                  <dt>
                    <Status tone={PROJECT_TONE[k]} label={STATUS_DEFS[k].label} />
                  </dt>
                  <dd>{STATUS_DEFS[k].definition}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      )}
    </>
  );
}
