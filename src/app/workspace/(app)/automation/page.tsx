import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { MAX_ATTEMPTS, HANDLER_TIMEOUT_MS } from "@/server/events";
import { REGISTRY } from "@/server/handlers";
import { integrationHealth, HEALTH_LABEL, type HealthStatus } from "@/server/config";
import { DEFAULT_POLICIES } from "@/server/policy";
import { Empty, PageHead } from "@/components/portal/ui";
import { Segmented } from "@/components/portal/ui/Segmented";
import { Card, Notice, Pill } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { ago, stamp } from "@/components/workspace/format";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import { automationOverview, eventPage, EVENT_STATUSES, PAGE_SIZE, type EventStatus } from "@/components/workspace/automation/queries";
import { EventList } from "@/components/workspace/automation/EventList";
import s from "@/components/workspace/automation/ops.module.css";
import { resolveEventAction, retryEventAction, runDueAction } from "./actions";

export const metadata: Metadata = { title: "Automation" };

const STATUS_LABEL: Record<EventStatus, string> = { pending: "Pending", processing: "Processing", done: "Done", failed: "Failed", dead: "Dead letter" };

/**
 * Automation operations: what is running, what failed, what is waiting for a
 * person. Failed and dead events stay listed until someone retries or
 * resolves them — nothing disappears silently.
 */
export default async function Automation({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const staff = await requireStaff("events.manage").catch(denied);
  if ("error" in staff) return <NoAccess title="Automation" needs="events.manage" />;
  const sp = await searchParams;
  const status = (EVENT_STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as EventStatus) : null;
  const page = Math.max(1, Math.min(500, Number.parseInt(sp.page ?? "1", 10) || 1));
  const db = await requireDb();
  const canHealth = staffCan(staff.role, "integrations.read");
  const [o, log, health] = await Promise.all([automationOverview(db, staff), eventPage(db, staff, status, page), canHealth ? integrationHealth(db, staff).catch(() => null) : Promise.resolve(null)]);
  const cron = (process.env.CRON_SECRET ?? "").length;
  const handlersFor = (type: string) => REGISTRY[type]?.length ?? 0;
  const policyLabel = (a: string) => DEFAULT_POLICIES.find((p) => p.action === a)?.label ?? a;
  const href = (st: string | null, pg = 1) => `/workspace/automation${st || pg > 1 ? "?" : ""}${st ? `status=${st}` : ""}${st && pg > 1 ? "&" : ""}${pg > 1 ? `page=${pg}` : ""}#log`;

  const metrics: { label: string; value: number; href?: string; alert?: boolean }[] = [
    { label: "Queued", value: o.counts.pending, href: href("pending") },
    { label: "Running", value: o.counts.processing - o.stalled, href: href("processing") },
    { label: "Stalled", value: o.stalled, alert: o.stalled > 0, href: href("processing") },
    { label: "Failed, retrying", value: o.counts.failed, alert: o.counts.failed > 0, href: href("failed") },
    { label: "Dead letter", value: o.counts.dead, alert: o.counts.dead > 0, href: "#dead" },
    { label: "Succeeded, 7 days", value: o.done7d, href: href("done") },
    { label: "Succeeded after retry", value: o.retriedOk },
    { label: "Resolved by a person", value: o.resolved },
    { label: "Awaiting approval", value: o.approvals.length, alert: o.approvals.length > 0, href: "#approvals" },
  ];

  const healthCounts = health
    ? health.integrations.reduce<Record<string, number>>((acc, i) => {
        acc[i.status] = (acc[i.status] ?? 0) + 1;
        return acc;
      }, {})
    : null;

  const segItems = [
    { key: "all", label: "All", href: href(null), count: o.total },
    ...EVENT_STATUSES.map((st) => ({ key: st, label: STATUS_LABEL[st], href: href(st), count: o.counts[st] })),
  ];

  return (
    <div className={s.page}>
      <PageHead
        title="Automation"
        lead="Every business event is written to an outbox in the same transaction as the change that caused it. Handlers run right after the request, and again from the scheduled runner for retries and stalled work."
        actions={<ActionForm action={runDueAction} submit="Run due events now" variant="primary" inline />}
      />

      {(o.counts.dead > 0 || o.counts.failed > 0 || o.stalled > 0) && (
        <Notice tone="warn" title="Attention">
          {o.counts.dead > 0 && `${o.counts.dead} ${o.counts.dead === 1 ? "event is" : "events are"} in the dead letter queue and will not run again until someone retries or resolves ${o.counts.dead === 1 ? "it" : "them"}. `}
          {o.counts.failed > 0 && `${o.counts.failed} failed ${o.counts.failed === 1 ? "event is" : "events are"} waiting to be retried. `}
          {o.stalled > 0 && `${o.stalled} ${o.stalled === 1 ? "claim has" : "claims have"} outlived ${o.stalled === 1 ? "its" : "their"} lock (a worker stopped mid-run); the next run re-claims ${o.stalled === 1 ? "it" : "them"}.`}
        </Notice>
      )}

      <section aria-labelledby="ops-figures">
        <h2 id="ops-figures" className={s.h2}>
          Outbox
        </h2>
        <dl className={s.metrics}>
          {metrics.map((m) => (
            <div key={m.label} data-alert={m.alert ? "" : undefined}>
              <dt>{m.label}</dt>
              <dd>{m.href ? <a href={m.href}>{m.value}</a> : m.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className={s.wide}>
        <div className={s.stack}>
          <Card title="Dead letter queue" count={o.counts.dead} countTone={o.counts.dead ? "attention" : undefined} id="dead">
            {o.deadLetters.length ? (
              <>
                <EventList events={o.deadLetters} retry={retryEventAction} resolve={resolveEventAction} handlersFor={handlersFor} />
                {o.counts.dead > o.deadLetters.length && <p className={s.note}>Showing the latest {o.deadLetters.length} of {o.counts.dead}. Use the event log filter to see the rest.</p>}
              </>
            ) : (
              <Empty title="Dead letter queue is empty" body={`Events land here after ${MAX_ATTEMPTS} failed attempts, or at once when a failure cannot be fixed by retrying.`} />
            )}
          </Card>

          <Card title="Failed and stalled" count={o.failures.length} countTone={o.failures.length ? "attention" : undefined}>
            {o.failures.length ? (
              <EventList events={o.failures} retry={retryEventAction} handlersFor={handlersFor} />
            ) : (
              <Empty title="No failed or stalled events" body="A failed event is retried with growing waits; a stalled claim is re-claimed on the next run." />
            )}
          </Card>

          <Card title="Pending approvals" count={o.approvals.length} countTone={o.approvals.length ? "attention" : undefined} id="approvals">
            {o.approvals.length ? (
              <ul className={s.list} role="list">
                {o.approvals.map((a) => (
                  <li key={a.id}>
                    <div className={s.row}>
                      <span className={s.title}>{a.summary}</span>
                      <Pill>{policyLabel(a.action)}</Pill>
                    </div>
                    <span className={`${s.small} ${s.muted}`}>
                      Requested {ago(a.requested_at)}
                      {a.requester ? ` by ${a.requester}` : ""} · {a.subject_kind} <span className={s.mono}>{a.subject_id}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="Nothing awaiting approval" body="Material actions that need sign-off under the authority policy appear here." />
            )}
          </Card>

          <Card title="Material exceptions, 30 days" count={o.exceptions.length}>
            {o.exceptions.length ? (
              <ul className={s.list} role="list">
                {o.exceptions.map((x) => (
                  <li key={x.id}>
                    <div className={s.row}>
                      <span className={s.small}>{x.summary}</span>
                      <span className={`${s.small} ${s.faint} ${s.nowrap}`} title={x.at}>
                        {ago(x.at)}
                      </span>
                    </div>
                    <span className={`${s.small} ${s.faint} ${s.mono}`}>
                      {x.kind}
                      {x.project_id ? (
                        <>
                          {" · "}
                          <Link className={s.ext} href={`/workspace/projects/${x.project_id}`}>
                            project
                          </Link>
                        </>
                      ) : x.opportunity_id ? (
                        <>
                          {" · "}
                          <Link className={s.ext} href={`/workspace/opportunities/${x.opportunity_id}`}>
                            opportunity
                          </Link>
                        </>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No exceptions recorded" body="Stage exceptions, payment failures, refunds, bounced email and refused assignments are listed here." />
            )}
          </Card>

          <Card title="Event log" count={log.events.length} id="log">
            <div className={s.filters}>
              <Segmented items={segItems} active={status ?? "all"} label="Filter events by status" size="sm" />
              <span className={`${s.small} ${s.faint}`}>Page {page}</span>
            </div>
            {log.events.length ? (
              <EventList events={log.events} retry={retryEventAction} handlersFor={handlersFor} />
            ) : (
              <Empty title={status ? `No ${STATUS_LABEL[status].toLowerCase()} events` : "No events yet"} body="Inquiries, proposals, agreements, deliverables and invoices write events here as they happen." />
            )}
            {(page > 1 || log.hasMore) && (
              <nav aria-label="Event log pages" className={s.row}>
                {page > 1 ? (
                  <Link className={s.ext} href={href(status, page - 1)}>
                    Newer events
                  </Link>
                ) : (
                  <span />
                )}
                {log.hasMore && (
                  <Link className={s.ext} href={href(status, page + 1)}>
                    Older events
                  </Link>
                )}
              </nav>
            )}
            <p className={s.note}>{PAGE_SIZE} events per page, newest first.</p>
          </Card>
        </div>

        <div className={s.stack}>
          <Card title="Integration health">
            {healthCounts ? (
              <ul className={s.list} role="list">
                {(Object.entries(healthCounts) as [HealthStatus, number][]).map(([st, c]) => (
                  <li key={st}>
                    <div className={s.row}>
                      <span className={s.small}>{HEALTH_LABEL[st]}</span>
                      <b className={s.tnum}>{c}</b>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={`${s.small} ${s.muted}`}>Integration status is visible to leadership.</p>
            )}
            <p className={s.note}>
              <Link className={s.ext} href="/workspace/integrations">
                Open integrations
              </Link>{" "}
              for each provider, its configuration and the last live check.
            </p>
          </Card>

          <Card title="Delivery and sync issues">
            <ul className={s.list} role="list">
              <li>
                <div className={s.row}>
                  <span className={s.small}>Email not delivered (bounced, spam, failed), 30 days</span>
                  <b className={s.tnum}>{o.commsFailed}</b>
                </div>
              </li>
              <li>
                <div className={s.row}>
                  <span className={s.small}>Workforce assignments failed or refused</span>
                  <b className={s.tnum}>{o.assignmentsFailed}</b>
                </div>
              </li>
              <li>
                <div className={s.row}>
                  <span className={s.small}>Webhook deliveries that failed processing</span>
                  <b className={s.tnum}>{o.webhookFailures.length}</b>
                </div>
                {o.webhookFailures.map((w) => (
                  <span key={w.id} className={`${s.small} ${s.faint}`}>
                    <span className={s.mono}>
                      {w.provider} · {w.type}
                    </span>{" "}
                    {stamp(w.received_at)} — {w.detail ?? "no detail"}. The provider retries it; a retry is processed once.
                  </span>
                ))}
              </li>
            </ul>
          </Card>

          <Card title="Active workflows, 30 days">
            <dl className={s.registry}>
              {Object.entries(REGISTRY).map(([type, handlers]) => {
                const c = o.byType.get(type);
                return (
                  <div key={type}>
                    <dt>{type}</dt>
                    <dd>
                      {handlers.length ? handlers.map((h) => <Pill key={h.name}>{h.name}</Pill>) : <span>None — recorded only</span>}
                      <span className={`${s.small} ${s.faint}`}>
                        {c ? `${c.total} events: ${c.done} done${c.failed ? `, ${c.failed} failed` : ""}${c.dead ? `, ${c.dead} dead` : ""}${c.open ? `, ${c.open} open` : ""}; last ${ago(c.lastAt)}` : "No events in 30 days"}
                      </span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Card>

          <Card title="How it works">
            <ul className={s.explain} role="list">
              <li>
                <b>One worker per event.</b> A runner claims an event with a conditional update; a second runner at the same moment gets nothing. Each handler that already succeeded is skipped on a retry.
              </li>
              <li>
                <b>Time limits.</b> Each handler has {Math.round(HANDLER_TIMEOUT_MS / 1000)} seconds unless it declares otherwise; a timeout counts as a failed attempt.
              </li>
              <li>
                <b>Retries.</b> Failures are retried with growing waits (about 30 seconds up to 6 hours). Failures that retrying cannot fix go straight to the dead letter queue.
              </li>
              <li>
                <b>Dead letter.</b> After {MAX_ATTEMPTS} attempts an event stops and waits for a person: retry it once the cause is fixed, or resolve it with a note.
              </li>
            </ul>
            <p className={s.note}>
              Scheduled runner:{" "}
              {cron >= 24
                ? "CRON_SECRET is configured, so the scheduler can call the runner (daily on the Vercel Hobby plan; every 5 minutes is possible on Pro)."
                : cron > 0
                  ? "CRON_SECRET is set but shorter than 24 characters, so the runner refuses every call."
                  : "CRON_SECRET is not set, so the scheduled runner refuses every call. Failed events retry only when a request drains them or someone runs them here."}
            </p>
            {staffCan(staff.role, "communication.send") && (
              <p className={s.note}>
                <Link className={s.ext} href="/workspace/automation/templates">
                  Preview email templates
                </Link>
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
