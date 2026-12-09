import { IntentLink as Link } from "@/components/portal/ui/IntentLink";
import { brand } from "@/config/brand";
import type { Portal } from "@/portal/source";
import { can } from "@/portal/access";
import { ago, due, fmtDate, greeting, money, until } from "@/portal/format";
import { hrefFor } from "@/portal/nav";
import { PROJECT_STAGE, PROJECT_TONE } from "@/portal/status";
import type { PortalProject } from "@/portal/model";
import { ActivityStream } from "@/components/portal/ActivityStream";
import { Avatar, Empty, Icon, Panel, PanelHead, PLink, Segments, Status, TextLink } from "@/components/portal/ui";
import c from "@/components/portal/command/command.module.css";
import s from "./overview.module.css";

/**
 * The home screen for a real client account, built only from their
 * engagement records: where each project stands (milestones done / total and
 * the current milestone — never a percentage from task counts), what needs
 * the client, what the studio is handling, what was delivered and said.
 */
export async function AccountOverview({ portal }: { portal: Portal }) {
  const { session, source } = portal;
  const now = Date.now();
  const tz = session.client.timezone;
  const { user } = session;
  const [projects, approvals, changes, onboarding, deliverables, updates, activity, billing, threads, team, people] = await Promise.all([
    source.projects ? source.projects() : Promise.resolve([]),
    source.approvals(),
    source.changes ? source.changes() : Promise.resolve([]),
    source.onboarding(),
    source.deliverables(),
    source.updates ? source.updates() : Promise.resolve([]),
    source.activity(),
    source.billing(),
    source.threads(),
    source.team(),
    source.people(),
  ]);

  const live = projects.filter((p) => p.stage !== "delivered" && p.stage !== "closed");
  const pendingApprovals = approvals.filter((a) => a.state === "pending");
  const changesForYou = changes.filter((x) => x.awaitingYou);
  const yourSteps = onboarding.filter((o) => o.owner === "client" && o.status !== "done");
  const studioSteps = onboarding.filter((o) => o.owner === "studio" && o.status !== "done");
  const blockedSteps = onboarding.filter((o) => o.status !== "done" && o.blocked);
  const lead = team.find((t) => t.lead) ?? team[0];
  const firstName = user.name.split(" ")[0];
  const decisions = pendingApprovals.length + changesForYou.length;
  const openInvoices = (billing?.invoices ?? []).filter((i) => i.status !== "paid");
  const unread = threads.filter((t) => t.unread > 0);
  const focus = live[0];

  const statement = !projects.length ? (
    <>
      Your engagement <em>is being set up.</em>
    </>
  ) : !live.length ? (
    <>
      Everything we agreed <em>is delivered.</em>
    </>
  ) : decisions > 0 ? (
    <>
      {decisions === 1 ? "One decision" : `${decisions} decisions`} <em>{decisions === 1 ? "needs" : "need"} you.</em>
    </>
  ) : focus.stage === "onboarding" ? (
    yourSteps.length ? (
      <>
        Onboarding: <em>{yourSteps.length === 1 ? "one item is" : `${yourSteps.length} items are`} with you.</em>
      </>
    ) : (
      <>
        Onboarding is complete on your side. <em>We’re preparing kickoff.</em>
      </>
    )
  ) : focus.current ? (
    <>
      {live.length > 1 ? `${live.length} projects in delivery.` : "In delivery:"} <em>{focus.current.name}.</em>
    </>
  ) : (
    <>
      Your project <em>is in delivery.</em>
    </>
  );

  return (
    <div className={c.page}>
      <section className={c.hero} aria-labelledby="page-title">
        <div>
          <p className={c.greeting}>
            {greeting(now, tz)}, {firstName} · {fmtDate(new Date(now).toISOString(), tz, "full")}
          </p>
          <h1 className={c.statement} id="page-title">
            {statement}
          </h1>
          <ul className={c.signals} role="list">
            {focus && focus.total > 0 && (
              <li>
                <Status tone={PROJECT_TONE[focus.status.key]} label="" />
                <span>
                  <strong>
                    {focus.done} of {focus.total}
                  </strong>{" "}
                  milestones complete{live.length > 1 ? ` on ${focus.name}` : ""}
                </span>
              </li>
            )}
            <li>
              <Status tone={decisions ? "attention" : "quiet"} label="" />
              <span>
                <strong>{decisions}</strong> decision{decisions === 1 ? "" : "s"} waiting on you
              </span>
            </li>
            {yourSteps.length > 0 && (
              <li>
                <Status tone="attention" label="" />
                <span>
                  <strong>{yourSteps.length}</strong> onboarding item{yourSteps.length === 1 ? "" : "s"} for you
                </span>
              </li>
            )}
          </ul>
        </div>
        {lead && (
          <div className={c.presence}>
            <span className={c.presenceLabel}>Your team at {brand.name}</span>
            <div className={c.presencePeople}>
              <span className={c.presenceText}>
                <strong>{lead.name}</strong>
                {lead.title} · engagement lead
              </span>
              <Avatar id={lead.id} name={lead.name} size={40} />
            </div>
            <PLink href="/portal/messages?compose=1" size="sm" variant="secondary" icon="messages">
              Message the team
            </PLink>
          </div>
        )}
        <span className={c.heroLine} aria-hidden="true" />
      </section>

      <div className={c.band}>
        <Panel glass className={c.attention} aria-labelledby="decide-title">
          <PanelHead title="Needs your decision" id="decide-title" count={decisions} countTone={decisions ? "attention" : undefined} action={decisions ? <TextLink href="/portal/approvals">All approvals</TextLink> : undefined} />
          {decisions === 0 ? (
            <Empty title="Nothing needs your decision." body="When a deliverable is ready for review or a scope change needs your answer, it appears here first." />
          ) : (
            <ul className={c.attnList} role="list">
              {pendingApprovals.map((a, i) => {
                const owner = people[a.preparedById];
                return (
                  <li key={a.id} className={c.attnItem}>
                    <span className={c.prio} aria-hidden="true" />
                    <div className={c.attnMain}>
                      <p className={c.attnTitle}>
                        <Link href={hrefFor({ kind: "approval", id: a.id })}>{a.title}</Link>
                      </p>
                      <p className={c.attnReason}>{a.why}</p>
                      <p className={c.attnMeta}>
                        <span className={c.dueChip} data-urgency={due(a.dueAt, now, tz).urgency}>
                          <Icon name="clock" size={13} />
                          Submitted {ago(a.requestedAt, now, tz).toLowerCase()}
                        </span>
                        {owner && <span>Prepared by {owner.name}</span>}
                      </p>
                    </div>
                    <PLink href={hrefFor({ kind: "approval", id: a.id })} variant={i === 0 ? "primary" : "secondary"} size="sm" className={c.attnAction} tabIndex={-1} aria-hidden="true">
                      Review
                    </PLink>
                  </li>
                );
              })}
              {changesForYou.map((x) => (
                <li key={x.id} className={c.attnItem}>
                  <span className={c.prio} data-high={x.amount ? "" : undefined} aria-hidden="true" />
                  <div className={c.attnMain}>
                    <p className={c.attnTitle}>
                      <Link href={`/portal/approvals#change-${x.id}`}>
                        Scope change: {x.title}
                        {x.amount ? <span className="sr-only"> (priced)</span> : null}
                      </Link>
                    </p>
                    <p className={c.attnReason}>
                      {x.ref} on {x.project}
                      {x.amount ? ` · ${money(x.amount, x.currency ?? session.client.currency)}` : ""}
                      {x.impact ? ` · ${x.impact}` : ""}
                    </p>
                  </div>
                  <PLink href={`/portal/approvals#change-${x.id}`} variant="secondary" size="sm" className={c.attnAction} tabIndex={-1} aria-hidden="true">
                    Decide
                  </PLink>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel aria-labelledby="engagement-title">
          <PanelHead title="Current engagement" id="engagement-title" meta={projects.length > 1 ? `${projects.length} projects` : undefined} action={projects.length ? <TextLink href="/portal/projects">Projects</TextLink> : undefined} />
          {!projects.length ? (
            <Empty icon="layers" title="No project has started yet." body="A project opens here as soon as the agreement is in place, with its milestones and your onboarding checklist." />
          ) : (
            <ul className={s.projects} role="list">
              {(live.length ? live : projects).slice(0, 3).map((p) => (
                <ProjectSummary key={p.id} p={p} now={now} tz={tz} />
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {(yourSteps.length > 0 || studioSteps.length > 0) && (
        <Panel glass aria-labelledby="onb-title">
          <PanelHead
            title="Getting started"
            id="onb-title"
            meta={`${onboarding.filter((o) => o.status === "done").length} of ${onboarding.length} complete`}
            action={
              <PLink href="/portal/welcome" variant={yourSteps.length ? "primary" : "secondary"} size="sm">
                {yourSteps.length ? "Continue onboarding" : "View onboarding"}
              </PLink>
            }
          />
          <div className={s.pad}>
            <div className={s.split}>
              <div className={s.side}>
                <span className={s.sideTitle}>Your part</span>
                <span className={s.sideFigure}>{yourSteps.length ? `${yourSteps.length} outstanding` : "All done — thank you"}</span>
                {yourSteps.slice(0, 3).map((o) => (
                  <span key={o.id} className={s.kind}>
                    {o.label}
                  </span>
                ))}
              </div>
              <div className={s.side}>
                <span className={s.sideTitle}>We’re handling</span>
                <span className={s.sideFigure}>{studioSteps.length ? `${studioSteps.length} in progress with the team` : "Done on our side"}</span>
                {studioSteps.slice(0, 3).map((o) => (
                  <span key={o.id} className={s.kind}>
                    {o.label}
                  </span>
                ))}
              </div>
              {blockedSteps.length > 0 && (
                <div className={s.side}>
                  <span className={s.sideTitle}>Can’t move yet</span>
                  {blockedSteps.map((o) => (
                    <span key={o.id} className={s.kind}>
                      <strong>{o.label}</strong> — {o.blocked}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Panel>
      )}

      <div className={c.band}>
        <Panel aria-labelledby="delivered-title">
          <PanelHead title="Latest deliverables" id="delivered-title" action={deliverables.length ? <TextLink href="/portal/deliverables">All deliverables</TextLink> : undefined} />
          {deliverables.length === 0 ? (
            <Empty icon="deliverables" title="Nothing delivered yet." body="Work the team submits for your review is listed here, with each version and your decision." />
          ) : (
            <ul className={s.rows} role="list">
              {deliverables.slice(0, 5).map((d) => (
                <li key={d.id}>
                  <span className={s.rowTitle}>
                    <Link href={hrefFor({ kind: d.status === "in_review" ? "approval" : "deliverable", id: d.id })}>{d.title}</Link>
                  </span>
                  <Status tone={d.status === "final" ? "done" : d.status === "in_review" ? "attention" : "progress"} label={d.status === "final" ? "Approved" : d.status === "in_review" ? "Awaiting you" : "Being revised"} />
                  <span className={s.rowMeta}>
                    {d.project} · {fmtDate(d.deliveredAt, tz, "day")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel aria-labelledby="updates-title">
          <PanelHead title="Project updates" id="updates-title" />
          {updates.length === 0 ? (
            <Empty icon="messages" title="No written updates yet." body="Your lead posts progress notes here as the work moves. Every recorded change is in the timeline below." />
          ) : (
            <div>
              {updates.slice(0, 3).map((u) => (
                <article key={u.id} className={s.update}>
                  <span className={s.kind}>
                    {people[u.authorId]?.name ?? brand.name}
                    {u.project ? ` · ${u.project}` : ""} · <time dateTime={u.at}>{fmtDate(u.at, tz, "day")}</time>
                  </span>
                  <p className={s.updateBody}>{u.body}</p>
                </article>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className={c.band}>
        <Panel aria-labelledby="changed-title">
          <PanelHead title="What changed" id="changed-title" />
          {activity.length === 0 ? (
            <Empty icon="clock" title="Nothing has happened yet." body="Approvals, deliveries, milestones and messages are recorded here as they happen." />
          ) : (
            <ActivityStream events={activity.slice(0, 9)} people={people} now={now} tz={tz} />
          )}
        </Panel>

        <div style={{ display: "grid", gap: "inherit", alignContent: "start" }}>
          <Panel aria-labelledby="msg-title">
            <PanelHead title="Messages" id="msg-title" count={unread.length || undefined} action={<TextLink href="/portal/messages">Open messages</TextLink>} />
            {threads.length === 0 ? (
              <Empty icon="messages" title="No conversations yet." body="Message the team any time; replies land here." />
            ) : (
              <ul className={s.rows} role="list">
                {(unread.length ? unread : threads).slice(0, 3).map((t) => (
                  <li key={t.id}>
                    <span className={s.rowTitle}>
                      <Link href={`/portal/messages?thread=${t.id}`}>{t.subject}</Link>
                    </span>
                    {t.unread > 0 ? <Status tone="attention" label={`${t.unread} new`} /> : <span className={s.when}>{ago(t.messages.at(-1)?.at ?? new Date(now).toISOString(), now, tz)}</span>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {can(user.role, "billing") && billing && billing.invoices.length > 0 && (
            <Panel aria-labelledby="inv-title">
              <PanelHead title="Invoices" id="inv-title" meta={openInvoices.length ? `${openInvoices.length} open` : "All settled"} action={<TextLink href="/portal/billing">Billing</TextLink>} />
              <ul className={s.rows} role="list">
                {(openInvoices.length ? openInvoices : billing.invoices).slice(0, 3).map((i) => (
                  <li key={i.id}>
                    <span className={s.rowTitle}>
                      {i.number} · {money(i.amount, i.currency ?? session.client.currency)} {i.isTest && <span className={s.test}>Test</span>}
                    </span>
                    <Status tone={i.status === "paid" ? "done" : i.status === "overdue" ? "blocked" : "attention"} label={i.status === "paid" ? "Paid" : i.status === "overdue" ? "Overdue" : i.dueAt ? `Due ${until(i.dueAt, now, tz).toLowerCase()}` : "Due"} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

/** One project: status with its definition, milestones done / total, the current milestone and what's next. */
export function ProjectSummary({ p, now, tz, linked = true }: { p: PortalProject; now: number; tz: string; linked?: boolean }) {
  const tone = PROJECT_TONE[p.status.key];
  return (
    <li className={s.project}>
      <div className={s.projectHead}>
        <span className={s.projectName}>{linked ? <Link href={`/portal/projects#${p.id}`}>{p.name}</Link> : p.name}</span>
        <span className={s.kind}>
          {p.kind} · {PROJECT_STAGE[p.stage] ?? p.stage} {p.isTest && <span className={s.test}>Test</span>}
        </span>
      </div>
      <div className={s.statusLine}>
        <span title={p.status.definition}>
          <Status tone={tone} label={p.status.label} />
        </span>
        <span className={s.definition}>{p.status.reasons[0] ?? p.status.definition}</span>
      </div>
      {p.total > 0 ? (
        <div className={s.progressRow}>
          <Segments done={p.done} total={p.total} tone={p.done === p.total ? "done" : "progress"} label={`${p.name}: ${p.done} of ${p.total} milestones complete`} />
          <span>
            {p.done} of {p.total} milestones
          </span>
        </div>
      ) : (
        <p className={s.kind}>Milestones are being planned.</p>
      )}
      {p.current && p.stage !== "delivered" && p.stage !== "closed" && (
        <div className={s.current}>
          <span className={s.currentLabel}>Current milestone</span>
          <span className={s.currentName}>{p.current.name}</span>
          {p.current.dueAt && (
            <span className={s.kind}>
              Due {fmtDate(p.current.dueAt, tz, "day")} · {until(p.current.dueAt, now, tz)}
            </span>
          )}
        </div>
      )}
      {p.upcoming.length > 0 && (
        <ul className={s.upcoming} role="list" aria-label={`Upcoming milestones for ${p.name}`}>
          {p.upcoming.map((m) => (
            <li key={m.id}>
              <span>{m.name}</span>
              {m.dueAt ? <time dateTime={m.dueAt}>{fmtDate(m.dueAt, tz, "dayShort")}</time> : <span className={s.when}>Date to be set</span>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
