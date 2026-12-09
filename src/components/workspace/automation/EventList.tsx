import type { Tone } from "@/portal/status";
import { Status } from "@/components/portal/ui";
import { Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Area, type ActionResult } from "@/components/workspace/forms";
import { ago, stamp } from "@/components/workspace/format";
import { MAX_ATTEMPTS } from "@/server/events";
import type { EventItem } from "./queries";
import { isOperatorRow } from "./queries";
import s from "./ops.module.css";

type Act = (prev: ActionResult, form: FormData) => Promise<ActionResult>;

const EVENT: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "quiet" },
  processing: { label: "Processing", tone: "progress" },
  done: { label: "Done", tone: "done" },
  failed: { label: "Failed, will retry", tone: "attention" },
  dead: { label: "Dead letter", tone: "blocked" },
};
const EXEC: Record<string, { label: string; tone: Tone }> = {
  ok: { label: "OK", tone: "done" },
  failed: { label: "Failed", tone: "blocked" },
  skipped: { label: "Operator", tone: "quiet" },
};

export function eventLook(e: Pick<EventItem, "status" | "locked_until" | "executions">) {
  if (e.status === "processing" && e.locked_until && Date.parse(e.locked_until) < Date.now()) return { label: "Stalled, will be re-claimed", tone: "attention" as Tone };
  if (e.status === "done" && e.executions.some((x) => x.handler === "operator:resolve")) return { label: "Resolved by a person", tone: "quiet" as Tone };
  return EVENT[e.status] ?? { label: e.status, tone: "quiet" as Tone };
}

function pretty(raw: string) {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

/** One list of events with their handler history; retry and resolve where they apply. */
export function EventList({ events, retry, resolve, handlersFor }: { events: EventItem[]; retry?: Act; resolve?: Act; handlersFor: (type: string) => number }) {
  return (
    <ol className={s.events} role="list">
      {events.map((e) => {
        const st = eventLook(e);
        const canRetry = retry && (e.status === "failed" || e.status === "dead");
        return (
          <li key={e.id}>
            <div className={s.row}>
              <span className={s.rowMain}>
                <span className={`${s.title} ${s.mono}`}>{e.type}</span>
                <Status tone={st.tone} label={st.label} />
                {e.is_test === 1 && <Pill tone="test">Test</Pill>}
              </span>
              {canRetry && (
                <span className={s.actions}>
                  <ActionForm action={retry} submit="Retry" inline hidden={{ eventId: e.id }} />
                </span>
              )}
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
            {resolve && e.status === "dead" && (
              <details className={s.disclose}>
                <summary>Resolve without running again</summary>
                <div>
                  <ActionForm action={resolve} submit="Mark resolved" hidden={{ eventId: e.id }}>
                    <Area label="How was this resolved?" name="note" required rows={2} hint="Kept in the event's history. The event leaves the dead letter queue." />
                  </ActionForm>
                </div>
              </details>
            )}
            <details className={s.disclose}>
              <summary>
                {e.executions.length} handler {e.executions.length === 1 ? "run" : "runs"} · payload
              </summary>
              <div className={s.stack}>
                <Table
                  head={["Handler", "Attempt", "Status", "Detail / error", "Finished"]}
                  rows={e.executions.map((x) => {
                    const xs = EXEC[x.status] ?? { label: x.status, tone: "quiet" as Tone };
                    return [
                      <span key="h" className={s.mono}>
                        {x.handler}
                      </span>,
                      x.attempt,
                      <Status key="s" tone={xs.tone} label={isOperatorRow(x.handler) ? (x.handler.endsWith("resolve") ? "Resolved" : "Retried") : xs.label} />,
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
                  empty={<p className={`${s.small} ${s.muted}`}>{handlersFor(e.type) === 0 ? "No handlers are registered for this event type; it is recorded for the timeline and reports." : "No handler has run yet."}</p>}
                />
                <pre className={s.pre}>{pretty(e.payload)}</pre>
                <span className={`${s.small} ${s.faint} ${s.mono}`}>key {e.idempotency_key}</span>
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
