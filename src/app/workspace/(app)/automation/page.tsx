import type { Metadata } from "next";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { MAX_ATTEMPTS } from "@/server/events";
import { REGISTRY } from "@/server/handlers";
import { Empty, PageHead, Status } from "@/components/portal/ui";
import { Segmented } from "@/components/portal/ui/Segmented";
import { Card, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { ago, stamp } from "@/components/workspace/format";
import { EVENT_STATUSES, eventLog, type EventStatus } from "@/components/workspace/delivery/queries";
import { eventStatus, executionStatus } from "@/components/workspace/delivery/tones";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import s from "@/components/workspace/delivery/delivery.module.css";
import { retryEventAction, runDueAction } from "./actions";

export const metadata: Metadata = { title: "Automation" };

const LIMIT = 100;

/** The event log: what happened, what ran because of it, and what failed. */
export default async function Automation({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const staff = await requireStaff("events.manage").catch(denied);
  if ("error" in staff) return <NoAccess title="Automation" needs="events.manage" />;
  const q = (await searchParams).status;
  const status = (EVENT_STATUSES as readonly string[]).includes(q ?? "") ? (q as EventStatus) : null;
  const db = await requireDb();
  const log = await eventLog(db, staff, status, LIMIT);
  const cron = (process.env.CRON_SECRET ?? "").length;
  const registry = Object.entries(REGISTRY);

  const items = [
    { key: "all", label: "All", href: "/workspace/automation", count: log.total },
    ...EVENT_STATUSES.map((st) => ({ key: st, label: eventStatus(st).label.replace(", will retry", ""), href: `/workspace/automation?status=${st}`, count: log.counts[st] })),
  ];

  return (
    <div className={s.page}>
      <PageHead
        title="Automation"
        lead="Every business event is written to an outbox in the same transaction as the change that caused it. Handlers run right after the request, and again from the scheduled runner for retries."
        actions={<ActionForm action={runDueAction} submit="Run due events now" variant="primary" inline />}
      />

      {(log.counts.dead > 0 || log.counts.failed > 0) && (
        <Notice tone="warn" title="Attention">
          {log.counts.dead > 0 && `${log.counts.dead} ${log.counts.dead === 1 ? "event is" : "events are"} in the dead letter queue and will not run again unless retried. `}
          {log.counts.failed > 0 && `${log.counts.failed} failed ${log.counts.failed === 1 ? "event is" : "events are"} waiting to be retried.`}
        </Notice>
      )}

      <div className={s.filters}>
        <Segmented items={items} active={status ?? "all"} label="Filter events by status" size="sm" />
        <span className={`${s.small} ${s.faint}`}>{log.events.length >= LIMIT ? `Latest ${LIMIT}` : `${log.events.length} shown`}</span>
      </div>

      <div className={s.wide}>
        <Card title="Events" count={log.events.length}>
          {log.events.length ? (
            <ol className={s.events} role="list">
              {log.events.map((e) => {
                const st = eventStatus(e.status);
                return (
                  <li key={e.id}>
                    <div className={s.row}>
                      <span className={s.rowMain}>
                        <span className={`${s.title} ${s.mono}`}>{e.type}</span>
                        <Status tone={st.tone} label={st.label} />
                      </span>
                      {(e.status === "failed" || e.status === "dead") && <ActionForm action={retryEventAction} submit="Retry" inline hidden={{ eventId: e.id }} />}
                    </div>
                    <dl className={s.facts}>
                      <div>
                        <dt>Attempts</dt>
                        <dd>
                          {e.attempts} of {MAX_ATTEMPTS}
                        </dd>
                      </div>
                      <div>
                        <dt>Created</dt>
                        <dd title={e.created_at}>{stamp(e.created_at)}</dd>
                      </div>
                      <div>
                        <dt>Processed</dt>
                        <dd>{e.processed_at ? stamp(e.processed_at) : "—"}</dd>
                      </div>
                      {e.status === "failed" && (
                        <div>
                          <dt>Next attempt</dt>
                          <dd>{Date.parse(e.next_attempt_at) <= Date.now() ? "due now" : stamp(e.next_attempt_at)}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Correlation</dt>
                        <dd className={s.mono}>{e.correlation_id}</dd>
                      </div>
                    </dl>
                    {e.last_error && <p className={s.error}>{e.last_error}</p>}
                    <details className={s.disclose}>
                      <summary>
                        {e.executions.length} handler {e.executions.length === 1 ? "run" : "runs"} · payload
                      </summary>
                      <div className={s.stack}>
                        <Table
                          head={["Handler", "Attempt", "Status", "Detail / error", "Finished"]}
                          rows={e.executions.map((x) => {
                            const xs = executionStatus(x.status);
                            return [
                              <span key="h" className={s.mono}>
                                {x.handler}
                              </span>,
                              x.attempt,
                              <Status key="s" tone={xs.tone} label={xs.label} />,
                              x.error ? (
                                <span key="d" className={s.error}>
                                  {x.error}
                                </span>
                              ) : (
                                <span key="d" className={s.small}>
                                  {x.detail ?? "—"}
                                </span>
                              ),
                              <span key="f" className={`${s.nowrap} ${s.faint}`}>
                                {ago(x.finished_at)}
                              </span>,
                            ];
                          })}
                          empty={<p className={`${s.small} ${s.muted}`}>{(REGISTRY[e.type]?.length ?? 0) === 0 ? "No handlers are registered for this event type; it is recorded for the timeline and reports." : "No handler has run yet."}</p>}
                        />
                        <pre className={s.pre}>{prettyPayload(e.payload)}</pre>
                        <span className={`${s.small} ${s.faint} ${s.mono}`}>key {e.idempotency_key}</span>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          ) : (
            <Empty title={status ? `No ${eventStatus(status).label.toLowerCase()} events` : "No events yet"} body="Inquiries, proposals, agreements, deliverables and invoices write events here as they happen." />
          )}
        </Card>

        <div className={s.stack}>
          <Card title="How it works">
            <ul className={s.explain} role="list">
              <li>
                <b>Idempotent.</b> Each event has a unique key; emitting the same event twice is a no-op. Handlers check what already exists before acting, and a handler that already succeeded is skipped on retry, so a partial failure never repeats a side effect.
              </li>
              <li>
                <b>Retries.</b> A failed event is retried with growing waits between attempts (from about 30 seconds up to 6 hours).
              </li>
              <li>
                <b>Dead letter.</b> After {MAX_ATTEMPTS} failed attempts an event stops retrying and waits here for a person. Fix the cause, then retry it.
              </li>
              <li>
                <b>History.</b> Every handler run is recorded with its attempt number and outcome.
              </li>
            </ul>
            <p className={s.note}>
              Scheduled runner:{" "}
              {cron >= 24 ? "CRON_SECRET is configured, so a scheduler can call the runner." : cron > 0 ? "CRON_SECRET is set but shorter than 24 characters, so the runner refuses every call." : "CRON_SECRET is not set, so the scheduled runner refuses every call. Failed events retry only when a request drains them or someone runs them here."}
            </p>
          </Card>

          <Card title="Handlers by event">
            <dl className={s.registry}>
              {registry.map(([type, handlers]) => (
                <div key={type}>
                  <dt>{type}</dt>
                  <dd>{handlers.length ? handlers.map((h) => <Pill key={h.name}>{h.name}</Pill>) : <span>None — recorded only</span>}</dd>
                </div>
              ))}
            </dl>
            <p className={s.note}>Event types not listed are recorded for the timeline and reports, with no handlers.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function prettyPayload(raw: string) {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}
