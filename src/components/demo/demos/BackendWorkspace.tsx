"use client";

import { useMemo, useState } from "react";
import { CodeView, Terminal, type TermLine } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, EventLog, Inspector, Metric, Segmented, StepRail, Tabs, type LogItem, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./backend.module.css";

/*
 * Back-end engineering: one endpoint, built and exercised end to end.
 *
 * The story is a field-service company's API for service requests. Every
 * file, table, request and log line below belongs to that one system, so
 * the code a visitor reads is the code the request runs through. The
 * scenario switch changes the request (or the webhook receiver) and every
 * downstream panel follows from it: a bad payload never reaches the
 * database, an unauthenticated call never reaches validation, a failing
 * receiver is retried with backoff and the delivery still completes.
 */

type Scenario = "valid" | "invalid" | "unauth" | "receiverDown";
type Tab = "source" | "database" | "api" | "events" | "terminal" | "observe";
type File = "route" | "auth" | "worker";

const STEPS: (Step & { detail: string; tab: Tab; file?: File })[] = [
  { id: "endpoint", label: "Implement the endpoint", detail: "POST /v1/requests", ms: 5200, tab: "source", file: "route" },
  { id: "schema", label: "Migrate the schema", detail: "0007_service_requests.sql", ms: 4600, tab: "database" },
  { id: "auth", label: "Require a role", detail: "dispatcher or admin", ms: 3600, tab: "source", file: "auth" },
  { id: "request", label: "Send a request", detail: "JSON over HTTPS", ms: 2600, tab: "api" },
  { id: "validate", label: "Validate the input", detail: "schema, then rules", ms: 2600, tab: "api" },
  { id: "write", label: "Write the record", detail: "one transaction", ms: 2600, tab: "database" },
  { id: "emit", label: "Emit an event", detail: "transactional outbox", ms: 2600, tab: "events" },
  { id: "webhook", label: "Deliver the webhook", detail: "signed, retried", ms: 3400, tab: "events", file: "worker" },
  { id: "tests", label: "Run the tests", detail: "7 cases", ms: 3600, tab: "terminal" },
  { id: "deploy", label: "Deploy and watch", detail: "edge release, health check", ms: 4200, tab: "observe" },
];

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "valid", label: "Valid request" },
  { id: "invalid", label: "Missing subject" },
  { id: "unauth", label: "No token" },
  { id: "receiverDown", label: "Receiver down" },
];

/* ---- The system's source ------------------------------------------------ */

const ROUTE = `// src/api/v1/requests/route.ts
import { z } from "zod";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { emit } from "@/server/outbox";
import { problem } from "@/server/http";

const RequestInput = z.object({
  accountId: z.string().uuid(),
  subject: z.string().trim().min(3).max(140),
  priority: z.enum(["low", "normal", "urgent"]).default("normal"),
  site: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  const user = await requireRole(req, ["dispatcher", "admin"]);
  const parsed = RequestInput.safeParse(await req.json());
  if (!parsed.success) return problem(422, parsed.error.flatten());

  const row = await db.transaction(async (tx) => {
    const r = await tx.serviceRequests.insert({ ...parsed.data, createdBy: user.id });
    await emit(tx, "request.created", { id: r.id, accountId: r.accountId });
    return r;
  });

  return Response.json({ id: row.id, status: row.status }, { status: 201 });
}
`;

const AUTH = `// src/server/auth.ts
export type Role = "viewer" | "dispatcher" | "admin";

export async function requireRole(req: Request, allowed: Role[]) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  const session = token ? await sessions.verify(token) : null;
  if (!session) throw new HttpError(401, "Sign in required");
  if (!allowed.includes(session.role)) throw new HttpError(403, "Not allowed for this role");
  log.info("auth.ok", { user: session.userId, role: session.role });
  return session.user;
}
`;

const WORKER = `// src/workers/deliver.ts — runs for every outbox row
const BACKOFF = [30, 120, 600]; // seconds

export async function deliver(event: OutboxRow, attempt: number) {
  const body = JSON.stringify({ id: event.id, type: event.topic, data: event.payload });
  const t = Math.floor(Date.now() / 1000);
  const sig = await hmacSha256(env.WEBHOOK_SECRET, \`\${t}.\${body}\`);

  const res = await fetch(env.WEBHOOK_URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-signature": \`t=\${t},v1=\${sig}\` },
    body,
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) return retryIn(BACKOFF[attempt] ?? null, res.status);
  await db.outbox.markDelivered(event.id, { attempt, status: res.status });
}
`;

const MIGRATION = `-- migrations/0007_service_requests.sql
create table service_requests (
  id          uuid primary key default gen_random_uuid(),
  account_id  uuid not null references accounts(id) on delete cascade,
  subject     text not null check (char_length(subject) between 3 and 140),
  priority    text not null default 'normal'
              check (priority in ('low', 'normal', 'urgent')),
  site        text,
  status      text not null default 'open',
  created_by  uuid not null references users(id),
  created_at  timestamptz not null default now()
);
create index service_requests_account_idx
  on service_requests (account_id, created_at desc);

create table outbox (
  id            bigint generated always as identity primary key,
  topic         text not null,
  payload       jsonb not null,
  attempts      integer not null default 0,
  delivered_at  timestamptz
);
`;

const FILE_SRC: Record<File, { name: string; code: string }> = {
  route: { name: "route.ts", code: ROUTE },
  auth: { name: "auth.ts", code: AUTH },
  worker: { name: "deliver.ts", code: WORKER },
};

/* ---- Scenario-dependent data -------------------------------------------- */

const REQ_ID = "3f2c9a1e-7b4d-4e2a-9c51-0d8e6b7a2f14";

function requestFor(sc: Scenario) {
  const body =
    sc === "invalid"
      ? { accountId: "b81e0c52-3a9f-4f61-8a2d-5c7e1f0d9b33", subject: "", priority: "urgent" }
      : { accountId: "b81e0c52-3a9f-4f61-8a2d-5c7e1f0d9b33", subject: "Chiller fault, unit 4", priority: "urgent", site: "Northgate depot" };
  const headers: [string, string][] = [
    ["host", "api.example.com"],
    ["content-type", "application/json"],
    ...(sc === "unauth" ? [] : ([["authorization", "Bearer eyJhbGciOi…  (redacted)"]] as [string, string][])),
    ["idempotency-key", "a7c1-2026-0412"],
  ];
  return { headers, body: JSON.stringify(body, null, 2) };
}

function responseFor(sc: Scenario): { head: string; status: string; tone: Tone; body: string } {
  if (sc === "unauth") return { head: "HTTP/2 401", status: "Rejected", tone: "err", body: JSON.stringify({ type: "about:blank", title: "Sign in required", status: 401 }, null, 2) };
  if (sc === "invalid")
    return {
      head: "HTTP/2 422",
      status: "Invalid",
      tone: "warn",
      body: JSON.stringify({ title: "Invalid request", status: 422, errors: { subject: ["String must contain at least 3 character(s)"] } }, null, 2),
    };
  return { head: "HTTP/2 201", status: "Created", tone: "ok", body: JSON.stringify({ id: REQ_ID, status: "open" }, null, 2) };
}

const written = (sc: Scenario) => sc === "valid" || sc === "receiverDown";

const ROWS = [
  { id: "9d41…c2", subject: "Door sensor offline", priority: "normal", status: "assigned", at: "09:12:04" },
  { id: "1a7e…5f", subject: "Quarterly HVAC service", priority: "low", status: "scheduled", at: "09:26:51" },
];

function deliveries(sc: Scenario): LogItem[] {
  if (!written(sc)) return [];
  const sig = "t=1765443200,v1=5d0c…9be2";
  if (sc === "receiverDown")
    return [
      { t: "+0.4s", text: <>POST receiver · <code>x-signature: {sig}</code></>, tone: "err", meta: "503 · attempt 1" },
      { t: "+0.4s", text: "Retry scheduled with backoff", tone: "warn", meta: "in 30s" },
      { t: "+30.6s", text: <>POST receiver · <code>x-signature: t=1765443230,v1=a41f…07c3</code></>, tone: "ok", meta: "200 · attempt 2" },
      { t: "+30.6s", text: <>Outbox row <code>#4182</code> marked delivered</>, tone: "ok", meta: "done" },
    ];
  return [
    { t: "+0.4s", text: <>POST receiver · <code>x-signature: {sig}</code></>, tone: "ok", meta: "200 · attempt 1" },
    { t: "+0.4s", text: <>Outbox row <code>#4182</code> marked delivered</>, tone: "ok", meta: "done" },
  ];
}

const TEST_LINES: TermLine[] = [
  { text: "npm test -- requests", tone: "cmd" },
  { text: "RUN  v2.1  src/api/v1/requests", tone: "dim" },
  { text: " ✓ creates a request and returns 201  (41 ms)", tone: "ok" },
  { text: " ✓ rejects a missing subject with 422  (6 ms)", tone: "ok" },
  { text: " ✓ rejects a call without a token with 401  (3 ms)", tone: "ok" },
  { text: " ✓ rejects a viewer with 403  (4 ms)", tone: "ok" },
  { text: " ✓ writes request.created in the same transaction  (12 ms)", tone: "ok" },
  { text: " ✓ retries a failed delivery with backoff  (9 ms)", tone: "ok" },
  { text: " ✓ signs webhooks with HMAC-SHA256 over t.body  (2 ms)", tone: "ok" },
  { text: "Tests  7 passed (7) · 0.31 s", tone: "ok" },
];

const DEPLOY_LINES: TermLine[] = [
  { text: "npx wrangler deploy --env staging", tone: "cmd" },
  { text: "Bundling api … 412 KiB (gzip 118 KiB)", tone: "dim" },
  { text: "Migration 0007_service_requests applied", tone: "ok" },
  { text: "Uploaded api (staging) · version 7c1e04a", tone: "ok" },
  { text: "GET /healthz → 200 in 38 ms", tone: "ok" },
];

/* ---- Component ---------------------------------------------------------- */

export default function BackendWorkspace() {
  const sim = useSimulation(STEPS);
  const [scenario, setScenario] = useState<Scenario>("valid");
  const [picked, setPicked] = useState<{ tab: Tab; at: number } | null>(null);
  const [filePick, setFilePick] = useState<{ file: File; at: number } | null>(null);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const tab: Tab = picked && picked.at === i ? picked.tab : step.tab;
  const autoFile: File = step.file ?? (i >= 7 ? "worker" : i >= 2 ? "auth" : "route");
  const file: File = filePick && filePick.at === i ? filePick.file : autoFile;

  const res = responseFor(scenario);
  const req = useMemo(() => requestFor(scenario), [scenario]);
  const ok = written(scenario);
  const stoppedAt = scenario === "unauth" ? 3 : scenario === "invalid" ? 4 : 99; // index where the request stops

  // How much of each artifact is visible at this point in the story.
  const reveal = (atStep: number) => (i > atStep ? 1 : i === atStep ? p : 0);
  const codeReveal = file === "route" ? reveal(0) : file === "auth" ? reveal(2) : reveal(7);
  // 1-based lines in the files above that the current step is about.
  const markLines =
    file === "route"
      ? i === 0
        ? []
        : i === 2 || i === 3
          ? [16]
          : i === 4
            ? [17, 18]
            : i === 5 || i === 6
              ? [20, 21, 22, 23, 24]
              : []
      : file === "auth"
        ? i >= 2 && i <= 3
          ? [5, 6, 7, 8]
          : []
        : i === 7
          ? [6, 7, 11, 16, 17]
          : [];

  const rowAdded = ok && i >= 5;
  const eventShown = ok && i >= 6;
  const testShown = i > 8 ? TEST_LINES.length : i === 8 ? portion(TEST_LINES.length, p) : 0;
  const deployShown = i === 9 ? portion(DEPLOY_LINES.length, Math.min(1, p * 1.6)) : 0;

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? "Deployed to staging" : `Paused · step ${i + 1}`;
  const statusTone: Tone = sim.playing ? "run" : sim.done ? "ok" : "idle";

  const tabs: { id: Tab; label: string; badge?: string }[] = [
    { id: "source", label: "Source" },
    { id: "database", label: "Database", badge: rowAdded ? "+1" : undefined },
    { id: "api", label: "API" },
    { id: "events", label: "Events", badge: eventShown ? "1" : undefined },
    { id: "terminal", label: "Terminal" },
    { id: "observe", label: "Observability" },
  ];

  return (
    <DemoFrame
      label="Back-end engineering demonstration: building and exercising one API endpoint"
      title="service-api"
      path={["main", step.id === "deploy" ? "staging" : "local"]}
      status={status}
      tone={statusTone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Scenario</span>
          <Segmented
            label="Request scenario"
            options={SCENARIOS}
            value={scenario}
            onChange={(v) => {
              setScenario(v);
              if (sim.index < 3) sim.go(3);
            }}
          />
        </>
      }
    >
      <div className={s.grid}>
        <aside className={s.rail}>
          <StepRail sim={sim} steps={STEPS} label="Build sequence" />
        </aside>
        <div className={s.main}>
          <Tabs label="Workspace views" tabs={tabs} value={tab} onChange={(t) => setPicked({ tab: t, at: i })} />
          <div className={s.panel} role="tabpanel" aria-label={tabs.find((t) => t.id === tab)?.label}>
            {tab === "source" && (
              <div className={s.source}>
                <Tabs
                  size="sm"
                  label="Files"
                  tabs={(Object.keys(FILE_SRC) as File[]).map((f) => ({ id: f, label: FILE_SRC[f].name }))}
                  value={file}
                  onChange={(f) => setFilePick({ file: f, at: i })}
                />
                <div className={s.scroll}>
                  <CodeView code={FILE_SRC[file].code} lang="ts" reveal={codeReveal} mark={markLines} label={FILE_SRC[file].name} />
                </div>
              </div>
            )}

            {tab === "database" && (
              <div className={s.db}>
                <div className={s.dbCode}>
                  <CodeView code={MIGRATION} lang="sql" reveal={reveal(1)} label="Migration" />
                </div>
                <div className={s.dbSide}>
                  <div className={s.erd} aria-label="Relationships">
                    <div className={s.ent}>accounts</div>
                    <div className={s.rel} aria-hidden="true">1 ─ n</div>
                    <div className={s.ent} data-new={i >= 1 ? "" : undefined}>service_requests</div>
                    <div className={s.rel} aria-hidden="true">n ─ 1</div>
                    <div className={s.ent}>users</div>
                  </div>
                  <table className={s.rows}>
                    <caption>service_requests · latest</caption>
                    <thead>
                      <tr>
                        <th>id</th>
                        <th>subject</th>
                        <th>priority</th>
                        <th>status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rowAdded && (
                        <tr data-new="">
                          <td>3f2c…2f14</td>
                          <td>Chiller fault, unit 4</td>
                          <td>urgent</td>
                          <td>open</td>
                        </tr>
                      )}
                      {ROWS.map((r) => (
                        <tr key={r.id}>
                          <td>{r.id}</td>
                          <td>{r.subject}</td>
                          <td>{r.priority}</td>
                          <td>{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className={s.dbNote} data-tone={i >= 5 ? (ok ? "ok" : "warn") : "idle"}>
                    {i < 5 ? "Waiting for a request." : ok ? "1 row inserted and 1 outbox row written in one transaction (COMMIT)." : `Nothing written: the request stopped at ${scenario === "unauth" ? "authentication (401)" : "validation (422)"}.`}
                  </p>
                </div>
              </div>
            )}

            {tab === "api" && (
              <div className={s.api}>
                <Inspector label="Request" head="POST /v1/requests HTTP/2" headers={req.headers} body={i >= 3 ? req.body : "// waiting"} />
                <div className={s.arrow} aria-hidden="true" data-on={i >= 4 ? "" : undefined} />
                {i >= 4 || (i === 3 && scenario === "unauth") ? (
                  <Inspector label="Response" head={res.head} status={res.status} tone={res.tone} headers={[["content-type", res.tone === "ok" ? "application/json" : "application/problem+json"], ["x-request-id", "req_8fd21c"]]} body={res.body} />
                ) : (
                  <div className={s.pending}>{i === 3 ? "Authenticating…" : "No request sent yet."}</div>
                )}
                <ol className={s.pipeline} aria-label="Server pipeline">
                  {[
                    ["Authenticate", scenario === "unauth" ? "err" : i >= 3 ? "ok" : "idle"],
                    ["Validate", scenario === "unauth" ? "idle" : scenario === "invalid" && i >= 4 ? "warn" : i >= 4 ? "ok" : "idle"],
                    ["Transaction", ok && i >= 5 ? "ok" : "idle"],
                    ["Respond", i >= 4 || (i >= 3 && scenario === "unauth") ? res.tone : "idle"],
                  ].map(([name, tone]) => (
                    <li key={name} data-tone={tone}>
                      {name}
                    </li>
                  ))}
                </ol>
                {i >= stoppedAt && (
                  <p className={s.verdict} data-tone={scenario === "unauth" ? "err" : "warn"}>
                    {scenario === "unauth" ? "Stopped at authentication: no validation, no write, no event." : "Stopped at validation: the database and the event stream were never touched."}
                  </p>
                )}
              </div>
            )}

            {tab === "events" && (
              <div className={s.events}>
                <Inspector
                  label="Outbox event"
                  head="outbox #4182 · request.created"
                  status={eventShown ? (i >= 7 ? "Delivered" : "Pending") : "None"}
                  tone={eventShown ? (i >= 7 ? "ok" : "run") : "idle"}
                  body={eventShown ? JSON.stringify({ id: 4182, type: "request.created", data: { id: REQ_ID, accountId: "b81e0c52-…-5c7e1f0d9b33" } }, null, 2) : ok ? "// written with the row, in the same transaction" : "// no event: nothing was written"}
                />
                <div className={s.deliv}>
                  <h4>Webhook deliveries</h4>
                  {ok ? (
                    <EventLog label="Webhook deliveries" items={deliveries(scenario)} shown={i > 7 ? 9 : i === 7 ? portion(deliveries(scenario).length, p) : 0} />
                  ) : (
                    <p className={s.dbNote} data-tone="idle">
                      No delivery: an event is only emitted when the record is committed.
                    </p>
                  )}
                  <p className={s.hint}>Receivers verify <code>{`v1 = HMAC-SHA256(secret, t + "." + body)`}</code> and reject timestamps older than five minutes.</p>
                </div>
              </div>
            )}

            {tab === "terminal" && (
              <div className={s.scroll}>
                <Terminal label="Test run" lines={[...TEST_LINES, ...(i >= 9 ? DEPLOY_LINES : [])]} shown={testShown + deployShown} />
              </div>
            )}

            {tab === "observe" && (
              <div className={s.observe}>
                <div className={s.metrics}>
                  <Metric label="Requests / min" value={i >= 9 ? "184" : "—"} delta="staging traffic" />
                  <Metric label="p95 latency" value={i >= 9 ? "62 ms" : "—"} delta="budget 200 ms" tone="ok" />
                  <Metric label="Error rate" value={i >= 9 ? "0.0 / 1k" : "—"} delta="5xx responses" tone="ok" />
                  <Metric label="Outbox lag" value={i >= 9 ? "0.4 s" : "—"} delta="oldest undelivered" tone={scenario === "receiverDown" ? "warn" : "ok"} />
                </div>
                <svg className={s.spark} viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true" data-on={i >= 9 ? "" : undefined}>
                  <path d="M0 44 L20 40 L40 42 L60 36 L80 38 L100 30 L120 34 L140 28 L160 31 L180 26 L200 29 L220 24 L240 27 L260 22 L280 25 L300 21" />
                </svg>
                <div className={s.scroll}>
                  <Terminal
                    label="Structured logs"
                    lines={[
                      { text: '{"lvl":"info","msg":"auth.ok","role":"dispatcher","req":"req_8fd21c"}', tone: "dim" },
                      { text: `{"lvl":"info","msg":"request.created","id":"3f2c…2f14","ms":14}`, tone: ok ? "dim" : "warn" },
                      { text: scenario === "receiverDown" ? '{"lvl":"warn","msg":"webhook.retry","status":503,"in":"30s"}' : '{"lvl":"info","msg":"webhook.delivered","status":200}', tone: scenario === "receiverDown" ? "warn" : "dim" },
                      { text: '{"lvl":"info","msg":"healthz","status":200,"ms":38}', tone: "ok" },
                    ]}
                    shown={i >= 9 ? 4 : 0}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr}>Tabs reflect the current step; choose a tab or a file to look around.</p>
    </DemoFrame>
  );
}
