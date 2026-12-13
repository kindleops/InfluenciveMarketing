/*
 * The service the page runs: a field-service company's service-request API.
 *
 * One pure function, `computeRun`, turns the visitor's inputs (token present,
 * request body, receiver up or down, idempotency key new or reused) into a
 * complete, timed account of one request: spans, the exact source lines that
 * ran, SQL statements, rows written, log lines, the HTTP exchange and every
 * webhook attempt. Every panel on the page reads from that one result at a
 * time `t` (simulated milliseconds), so nothing can disagree with anything
 * else. Deterministic: no network, no randomness. All values are examples.
 */

/* ---- Inputs ------------------------------------------------------------- */

export type Inputs = {
  auth: "bearer" | "none";
  body: string;
  receiver: "up" | "down";
  key: "new" | "reuse";
};

export type PresetId = "valid" | "badPayload" | "noAuth" | "receiverDown" | "duplicate";

export const VALID_BODY = `{
  "accountId": "b81e0c52-3a9f-4f61-8a2d-5c7e1f0d9b33",
  "subject": "Chiller fault, unit 4",
  "priority": "urgent",
  "site": "Northgate depot"
}`;

export const BAD_BODY = `{
  "accountId": "b81e0c52-3a9f-4f61-8a2d-5c7e1f0d9b33",
  "subject": " ",
  "priority": "asap",
  "site": "Northgate depot"
}`;

export const PRESETS: { id: PresetId; label: string; flag: string; inputs: Inputs }[] = [
  { id: "valid", label: "Valid request", flag: "--payload ok", inputs: { auth: "bearer", body: VALID_BODY, receiver: "up", key: "new" } },
  { id: "badPayload", label: "Bad payload", flag: "--payload bad", inputs: { auth: "bearer", body: BAD_BODY, receiver: "up", key: "new" } },
  { id: "noAuth", label: "Missing auth", flag: "--no-auth", inputs: { auth: "none", body: VALID_BODY, receiver: "up", key: "new" } },
  { id: "receiverDown", label: "Webhook down", flag: "--receiver down", inputs: { auth: "bearer", body: VALID_BODY, receiver: "down", key: "new" } },
  { id: "duplicate", label: "Same key twice", flag: "--key reuse", inputs: { auth: "bearer", body: VALID_BODY, receiver: "up", key: "reuse" } },
];

/* ---- Source files the request runs through ------------------------------ */

export type FileId = "edge" | "auth" | "route" | "worker";

export const FILES: Record<FileId, { name: string; code: string }> = {
  edge: {
    name: "edge.ts",
    code: `// edge.ts · runs in front of the API, before application code
export default {
  async fetch(req: Request) {
    const caller = bearer(req) ?? clientIp(req);
    const quota = await limiter.take(caller, { perMinute: 60 });
    if (!quota.ok) return problem(429, "Too many requests");

    return forward(req, nearestRegion(req));
  },
};
`,
  },
  auth: {
    name: "auth.ts",
    code: `// auth.ts · every handler starts here
export async function requireScope(req: Request, scope: Scope) {
  const header = req.headers.get("authorization");
  const token = header?.replace(/^Bearer /, "");
  if (!token) throw new HttpError(401, "Sign in required");

  const session = await sessions.verify(token);
  if (!session) throw new HttpError(401, "Token expired");
  if (!session.scopes.includes(scope))
    throw new HttpError(403, "Missing scope");

  log.info("auth.ok", { tenant: session.tenantId, scope });
  return session;
}
`,
  },
  route: {
    name: "route.ts",
    code: `// service-requests/route.ts
import { z } from "zod";

export const ServiceRequestInput = z.object({
  accountId: z.string().uuid(),
  subject: z.string().trim().min(3).max(140),
  priority: z.enum(["low", "normal", "urgent"]).default("normal"),
  site: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  const session = await requireScope(req, "requests:write");
  const key = req.headers.get("idempotency-key");

  return idempotent(session.tenantId, key, async () => {
    const parsed = ServiceRequestInput.safeParse(await req.json());
    if (!parsed.success) return invalid(parsed.error);

    const row = await db.transaction(async (tx) => {
      const r = await tx.insert(serviceRequests).values({
        ...parsed.data,
        tenantId: session.tenantId,
        createdBy: session.userId,
      }).returning();
      await emit(tx, "service_request.created", { id: r.id });
      return r;
    });

    return Response.json(toDto(row), { status: 201 });
  });
}
`,
  },
  worker: {
    name: "worker.ts",
    code: `// worker.ts · runs after the response, off the request path
const BACKOFF_S = [30, 120, 600];

export async function relay() {
  for (const e of await outbox.claim(100)) {
    await queue.send(e.topic, e, { dedupeId: e.id });
  }
}

export async function deliver(event: OutboxRow, attempt: number) {
  const body = JSON.stringify({
    id: event.id, type: event.topic, data: event.payload,
  });
  const t = Math.floor(Date.now() / 1000);
  const sig = hmacSha256(signingKey, \`\${t}.\${body}\`);

  const res = await fetch(endpoint.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-signature": \`t=\${t},v1=\${sig}\`,
    },
    body,
    signal: AbortSignal.timeout(8_000),
  });

  if (res.ok) return outbox.delivered(event.id, attempt);
  const wait = BACKOFF_S[attempt - 1];
  if (wait === undefined) return deadLetter(event, res.status);
  return retryIn(wait, event, attempt + 1);
}
`,
  },
};

/** 1-based line numbers of the lines containing each snippet, in order. */
export function lines(file: FileId, ...snippets: string[]): number[] {
  const src = FILES[file].code.split("\n");
  return snippets.map((s) => {
    const i = src.findIndex((l) => l.includes(s));
    return i + 1;
  });
}
function range(file: FileId, from: string, to: string): number[] {
  const [a, b] = lines(file, from, to);
  const out: number[] = [];
  for (let i = a; i <= b; i++) out.push(i);
  return out;
}

/* ---- The system's parts, as drawn -------------------------------------- */

export type NodeId = "client" | "edge" | "auth" | "handler" | "db" | "relay" | "queue" | "worker" | "receiver";

/* ---- Result types ------------------------------------------------------- */

export type SpanStatus = "ok" | "fail" | "replay";
export type Span = {
  id: string;
  name: string;
  node: NodeId;
  start: number;
  dur: number;
  depth: number;
  status: SpanStatus;
  async?: boolean;
  file?: FileId;
  lines?: number[];
  /** Line that failed, with the message the runtime printed. */
  error?: { line: number; text: string };
  note: string;
  /** Per-line timing annotations in the editor gutter. */
  timing?: Record<number, string>;
};

export type Log = { at: number; level: "INFO" | "WARN" | "ERROR"; scope: string; msg: string; span: string };
export type Sql = { at: number; span: string; text: string; meta: string; tone?: "fail" };
export type Row = { id: string; subject: string; priority: string; status: string; created: string; fresh?: boolean };
export type Attempt = { n: number; start: number; dur: number; status: number; ok: boolean; sig: string; waitAfter?: number };

export type Run = {
  inputs: Inputs;
  label: string;
  /** Final status code returned to the caller and when. */
  status: number;
  statusText: string;
  respondAt: number;
  end: number;
  spans: Span[];
  logs: Log[];
  sql: Sql[];
  attempts: Attempt[];
  /** Where the request stopped, if it did not complete. */
  stoppedAt?: NodeId;
  verdict: string;
  request: { headers: [string, string][]; body: string };
  response: { headers: [string, string][]; body: string };
  /** Row this run inserts (at `commitAt`), if any. */
  insert?: { row: Row; at: number };
  outboxId?: number;
  key: string;
  requestId: string;
  /** Windows of the time axis (ms) drawn at full scale; gaps between are breaks. */
  windows: { from: number; to: number; gapLabel?: string }[];
};

/* ---- Validation (a faithful miniature of the zod schema above) ---------- */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type Validation =
  | { kind: "malformed"; message: string }
  | { kind: "invalid"; errors: Record<string, string[]> }
  | { kind: "ok"; data: { accountId: string; subject: string; priority: string; site?: string } };

export function validate(body: string): Validation {
  let v: unknown;
  try {
    v = JSON.parse(body);
  } catch (e) {
    return { kind: "malformed", message: (e as Error).message.replace(/^JSON\.parse: /, "") };
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return { kind: "invalid", errors: { "(root)": ["Expected object"] } };
  const o = v as Record<string, unknown>;
  const errors: Record<string, string[]> = {};
  const add = (k: string, m: string) => (errors[k] ??= []).push(m);
  if (typeof o.accountId !== "string") add("accountId", "Required");
  else if (!UUID.test(o.accountId)) add("accountId", "Invalid uuid");
  const subject = typeof o.subject === "string" ? o.subject.trim() : undefined;
  if (subject === undefined) add("subject", "Required");
  else if (subject.length < 3) add("subject", "String must contain at least 3 character(s)");
  else if (subject.length > 140) add("subject", "String must contain at most 140 character(s)");
  const priority = o.priority === undefined ? "normal" : o.priority;
  if (typeof priority !== "string" || !["low", "normal", "urgent"].includes(priority))
    add("priority", `Invalid enum value. Expected 'low' | 'normal' | 'urgent', received '${String(priority)}'`);
  if (o.site !== undefined && (typeof o.site !== "string" || o.site.length > 80)) add("site", "Expected string, at most 80 characters");
  if (Object.keys(errors).length) return { kind: "invalid", errors };
  return { kind: "ok", data: { accountId: o.accountId as string, subject: subject!, priority: priority as string, site: o.site as string | undefined } };
}

/* ---- Deterministic identifiers ------------------------------------------ */

function hex(n: number, len: number) {
  let x = (n * 2654435761) >>> 0;
  let out = "";
  while (out.length < len) {
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    out += x.toString(16).padStart(8, "0");
  }
  return out.slice(0, len);
}
export const uuidFor = (n: number) => {
  const h = hex(n + 7, 32);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
export const shortId = (id: string) => `${id.slice(0, 4)}…${id.slice(-4)}`;

/** Wall-clock base for log timestamps (an example morning). */
export const BASE_CLOCK = { h: 9, m: 41, s: 7, ms: 412 };
export function clock(runIndex: number, atMs: number) {
  const total = ((BASE_CLOCK.h * 60 + BASE_CLOCK.m) * 60 + BASE_CLOCK.s) * 1000 + BASE_CLOCK.ms + runIndex * 9_250 + Math.round(atMs);
  const ms = total % 1000;
  const s = Math.floor(total / 1000) % 60;
  const m = Math.floor(total / 60000) % 60;
  const h = Math.floor(total / 3600000) % 24;
  const p = (v: number, n = 2) => String(v).padStart(n, "0");
  return `${p(h)}:${p(m)}:${p(s)}.${p(ms, 3)}`;
}

/** How every panel prints a simulated time: the same figure reads the same way everywhere. */
export const fmtSim = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${v.toFixed(1)} ms`);

/* ---- The run ------------------------------------------------------------- */

export type Store = {
  /** How many runs happened before this one (drives ids and clocks). */
  runIndex: number;
  /** Next outbox row id. */
  nextOutbox: number;
  /** Last key that produced a stored response, and that response. */
  lastKey?: { key: string; requestId: string; body: string };
};

export const BACKOFF_S = [30, 120, 600];
/** Every run is drawn on the same first window, so scenarios compare at one scale. */
export const AXIS_MS = 62;

export function computeRun(inputs: Inputs, store: Store): Run {
  const n = store.runIndex;
  const requestId = `req_${hex(n + 101, 6)}`;
  const reuse = inputs.key === "reuse" && store.lastKey;
  const key = reuse ? store.lastKey!.key : `ik_${hex(n + 303, 4)}-${hex(n + 404, 4)}`;
  const spans: Span[] = [];
  const logs: Log[] = [];
  const sql: Sql[] = [];
  const attempts: Attempt[] = [];
  const reqHeaders: [string, string][] = [
    ["host", "api.example.com"],
    ["content-type", "application/json"],
    ...(inputs.auth === "bearer" ? ([["authorization", "Bearer eyJhbGciOiJFUzI1NiJ9…"]] as [string, string][]) : []),
    ["idempotency-key", key],
    ["traceparent", `00-${hex(n + 9, 32)}-${hex(n + 11, 16)}-01`],
  ];
  const L = (at: number, level: Log["level"], scope: string, msg: string, span: string) => logs.push({ at, level, scope, msg, span });

  // Edge
  spans.push({
    id: "edge",
    name: "edge",
    node: "edge",
    start: 0,
    dur: 2.8,
    depth: 0,
    status: "ok",
    file: "edge",
    lines: lines("edge", "limiter.take", "forward(req"),
    timing: { [lines("edge", "limiter.take")[0]]: "0.9 ms", [lines("edge", "forward(req")[0]]: "1.6 ms" },
    note: "TLS 1.3 terminated · quota 18 of 60 this minute · forwarded to region eu-2",
  });
  L(0.2, "INFO", "edge", `POST /v1/service-requests rid=${requestId} tls=1.3 ip=203.0.113.24`, "edge");
  L(1.1, "INFO", "edge", `ratelimit ok quota=18/60 window=60s rid=${requestId}`, "edge");
  L(2.6, "INFO", "edge", `forward region=eu-2 upstream=api rid=${requestId}`, "edge");

  // Auth
  if (inputs.auth === "none") {
    const [l] = lines("auth", 'throw new HttpError(401, "Sign in required")');
    spans.push({
      id: "auth",
      name: "auth.verify",
      node: "auth",
      start: 2.8,
      dur: 1.1,
      depth: 0,
      status: "fail",
      file: "auth",
      lines: lines("auth", 'const header = req.headers.get("authorization")', "const token =", 'throw new HttpError(401, "Sign in required")'),
      error: { line: l, text: "HttpError 401 · Sign in required" },
      timing: { [l]: "0.2 ms" },
      note: "No authorization header · rejected before any handler code ran",
    });
    L(3.1, "WARN", "auth", `missing header=authorization scheme=Bearer rid=${requestId}`, "auth");
    L(3.7, "WARN", "auth", `rejected status=401 reason=no_token required=requests:write rid=${requestId}`, "auth");
    spans.push({ id: "respond", name: "respond 401", node: "edge", start: 3.9, dur: 1.4, depth: 0, status: "fail", note: "application/problem+json · 96 B" });
    sql.push({ at: 4.1, span: "respond", text: "-- rejected before the handler: no connection taken", meta: "0 statements", tone: "fail" });
    L(4.3, "INFO", "api", `handler skipped: unauthenticated, idempotency key not read rid=${requestId}`, "respond");
    L(5.3, "INFO", "http", `401 POST /v1/service-requests 5.3ms bytes=96 rid=${requestId}`, "respond");
    return finish({
      inputs,
      label: "Missing auth",
      status: 401,
      statusText: "Unauthorized",
      respondAt: 5.3,
      end: 5.3,
      spans,
      logs,
      sql,
      attempts,
      stoppedAt: "auth",
      verdict: "Stopped at authentication. No handler code ran, nothing was validated, nothing was written, no event exists.",
      request: { headers: reqHeaders, body: inputs.body },
      response: {
        headers: [["content-type", "application/problem+json"], ["www-authenticate", 'Bearer realm="api"'], ["x-request-id", requestId]],
        body: JSON.stringify({ type: "about:blank", title: "Sign in required", status: 401 }, null, 2),
      },
      key,
      requestId,
      windows: [{ from: 0, to: AXIS_MS }],
    });
  }

  const [verifyLine, okLine] = lines("auth", "sessions.verify(token)", 'log.info("auth.ok"');
  spans.push({
    id: "auth",
    name: "auth.verify",
    node: "auth",
    start: 2.8,
    dur: 4.1,
    depth: 0,
    status: "ok",
    file: "auth",
    lines: lines("auth", "const token =", "sessions.verify(token)", "session.scopes.includes(scope)", 'log.info("auth.ok"'),
    timing: { [verifyLine]: "3.2 ms", [okLine]: "0.1 ms" },
    note: "ES256 token verified · tenant t_204 · scope requests:write",
  });
  L(6.7, "INFO", "auth", "auth.ok tenant=t_204 scope=requests:write", "auth");

  // Idempotency lookup
  const [idemLine] = lines("route", "return idempotent(");
  if (reuse) {
    spans.push({
      id: "idem",
      name: "idempotency.lookup",
      node: "handler",
      start: 6.9,
      dur: 1.4,
      depth: 0,
      status: "replay",
      file: "route",
      lines: lines("route", 'const key = req.headers.get("idempotency-key")', "return idempotent("),
      timing: { [idemLine]: "1.1 ms" },
      note: `Key ${key} seen 9.2 s ago · stored 201 replayed · handler body skipped`,
    });
    sql.push({ at: 7.4, span: "idem", text: `SELECT status, body FROM idempotency_keys\n WHERE tenant_id = $1 AND key = $2;`, meta: "0.7 ms · 1 row" });
    L(8.1, "INFO", "idem", `replay key=${key} original=${store.lastKey!.requestId} age=9.2s`, "idem");
    L(8.4, "INFO", "api", `handler skipped: stored 201 returned rid=${requestId}`, "respond");
    spans.push({ id: "respond", name: "respond 201 (replayed)", node: "edge", start: 8.3, dur: 1.5, depth: 0, status: "replay", note: "Same body as the first response · idempotent-replayed: true" });
    L(9.8, "INFO", "http", `201 POST /v1/service-requests 9.8ms replayed=true rid=${requestId}`, "respond");
    return finish({
      inputs,
      label: "Same key twice",
      status: 201,
      statusText: "Created (replayed)",
      respondAt: 9.8,
      end: 9.8,
      spans,
      logs,
      sql,
      attempts,
      verdict: "The key was already used. The stored response was returned, the handler never ran: no second row, no second event, no second webhook.",
      request: { headers: reqHeaders, body: inputs.body },
      response: {
        headers: [["content-type", "application/json"], ["idempotent-replayed", "true"], ["x-request-id", requestId]],
        body: store.lastKey!.body,
      },
      key,
      requestId,
      windows: [{ from: 0, to: AXIS_MS }],
    });
  }
  spans.push({
    id: "idem",
    name: "idempotency.lookup",
    node: "handler",
    start: 6.9,
    dur: 0.9,
    depth: 0,
    status: "ok",
    file: "route",
    lines: lines("route", 'const key = req.headers.get("idempotency-key")', "return idempotent("),
    timing: { [idemLine]: "0.7 ms" },
    note: `Key ${key} not seen before · lock taken for this tenant and key`,
  });
  sql.push({ at: 7.6, span: "idem", text: `SELECT status, body FROM idempotency_keys\n WHERE tenant_id = $1 AND key = $2;`, meta: "0.6 ms · 0 rows" });
  L(7.7, "INFO", "idem", `new key=${key} lock=acquired rid=${requestId}`, "idem");

  // Validation
  const val = validate(inputs.body);
  const [parseLine, failLine] = lines("route", "ServiceRequestInput.safeParse(", "if (!parsed.success)");
  if (val.kind !== "ok") {
    const malformed = val.kind === "malformed";
    const errText = malformed ? `SyntaxError · ${val.message}` : `ZodError · ${Object.entries(val.errors).map(([k, v]) => `${k}: ${v[0]}`).join(" · ")}`;
    spans.push({
      id: "validate",
      name: "validate body",
      node: "handler",
      start: 7.8,
      dur: 2.3,
      depth: 0,
      status: "fail",
      file: "route",
      lines: malformed ? [parseLine] : [...range("route", "subject: z.string()", "priority: z.enum("), parseLine, failLine],
      error: { line: malformed ? parseLine : failLine, text: errText },
      timing: { [parseLine]: "1.9 ms" },
      note: malformed ? "Body is not valid JSON · rejected before the schema" : `Schema v3 rejected ${Object.keys(val.errors).length} field(s) · nothing reached the database`,
    });
    const status = malformed ? 400 : 422;
    if (malformed) {
      L(8.9, "WARN", "api", `parse_error error="${val.message}" rid=${requestId}`, "validate");
    } else {
      // One line per rejected field, with its path and the schema's message.
      const entries = Object.entries(val.errors);
      entries.forEach(([field, msgs], i) => {
        L(Math.min(9.7, 8.4 + 0.5 * i), "WARN", "api", `invalid path=${field} error="${msgs[0]}"`, "validate");
      });
    }
    L(9.9, "WARN", "api", `validation_failed status=${status} ${malformed ? "reason=malformed_json" : `fields=${Object.keys(val.errors).join(",")}`} schema=v3 rid=${requestId}`, "validate");
    spans.push({ id: "respond", name: `respond ${status}`, node: "edge", start: 10.1, dur: 1.6, depth: 0, status: "fail", note: "application/problem+json · field errors listed" });
    sql.push({ at: 10.4, span: "respond", text: "-- no transaction opened: nothing to roll back", meta: "0 statements", tone: "fail" });
    L(10.6, "INFO", "idem", `released key=${key} stored=false reason=validation_failed`, "respond");
    L(11.7, "INFO", "http", `${status} POST /v1/service-requests 11.7ms rid=${requestId}`, "respond");
    return finish({
      inputs,
      label: malformed ? "Malformed JSON" : "Bad payload",
      status,
      statusText: malformed ? "Bad Request" : "Unprocessable Content",
      respondAt: 11.7,
      end: 11.7,
      spans,
      logs,
      sql,
      attempts,
      stoppedAt: "handler",
      verdict: "Stopped at validation. The database and the event stream were never touched, and the caller was told exactly which fields to fix.",
      request: { headers: reqHeaders, body: inputs.body },
      response: {
        headers: [["content-type", "application/problem+json"], ["x-request-id", requestId]],
        body: JSON.stringify(
          malformed ? { title: "Malformed JSON", status, detail: val.message } : { title: "Invalid request", status, errors: val.errors },
          null,
          2,
        ),
      },
      key,
      requestId,
      windows: [{ from: 0, to: AXIS_MS }],
    });
  }

  spans.push({
    id: "validate",
    name: "validate body",
    node: "handler",
    start: 7.8,
    dur: 4.8,
    depth: 0,
    status: "ok",
    file: "route",
    lines: [...range("route", "accountId: z.string()", "site: z.string()"), parseLine, failLine],
    timing: { [parseLine]: "4.4 ms" },
    note: "Schema v3 · 4 fields accepted · unknown keys stripped",
  });
  L(12.4, "INFO", "api", `valid schema=v3 idem=new rid=${requestId}`, "validate");

  // Transaction
  const id = uuidFor(n);
  const outboxId = store.nextOutbox;
  const [txLine, insLine, emitLine] = lines("route", "db.transaction(async (tx)", "tx.insert(serviceRequests)", "await emit(tx,");
  spans.push({
    id: "tx",
    name: "db.transaction",
    node: "db",
    start: 12.6,
    dur: 15.8,
    depth: 0,
    status: "ok",
    file: "route",
    lines: range("route", "db.transaction(async (tx)", "return r;"),
    timing: { [txLine]: "15.8 ms", [insLine]: "4.2 ms", [emitLine]: "1.1 ms" },
    note: "One transaction: the row and its event commit together, or neither does",
  });
  spans.push({ id: "insert", name: "INSERT service_requests", node: "db", start: 13.4, dur: 4.2, depth: 1, status: "ok", file: "route", lines: range("route", "tx.insert(serviceRequests)", "}).returning();"), note: "1 row · RETURNING id, status" });
  spans.push({ id: "outbox", name: "INSERT outbox", node: "db", start: 17.9, dur: 1.1, depth: 1, status: "ok", file: "route", lines: [emitLine], note: `outbox #${outboxId} · service_request.created` });
  spans.push({ id: "commit", name: "COMMIT", node: "db", start: 25.4, dur: 3.0, depth: 1, status: "ok", file: "route", lines: [txLine], note: "WAL flushed · both rows visible" });
  sql.push({ at: 12.9, span: "tx", text: "BEGIN;", meta: "0.2 ms" });
  sql.push({
    at: 17.6,
    span: "insert",
    text: "INSERT INTO service_requests\n  (account_id, subject, priority, site, tenant_id, created_by)\nVALUES ($1, $2, $3, $4, $5, $6)\nRETURNING id, status;",
    meta: "4.2 ms · 1 row",
  });
  sql.push({ at: 19.0, span: "outbox", text: "INSERT INTO outbox (topic, payload)\nVALUES ('service_request.created', $1);", meta: "1.1 ms · 1 row" });
  sql.push({ at: 28.4, span: "commit", text: "COMMIT;", meta: "3.0 ms" });
  L(17.8, "INFO", "db", `insert table=service_requests id=${shortId(id)} rows=1`, "insert");
  L(19.1, "INFO", "db", `insert table=outbox id=${outboxId} topic=service_request.created`, "outbox");
  L(28.5, "INFO", "db", `commit rows=2 table=service_requests,outbox ms=15.8 id=${shortId(id)}`, "commit");

  const resBody = JSON.stringify({ id, status: "open" }, null, 2);
  const [resLine] = lines("route", "return Response.json(");
  spans.push({ id: "respond", name: "respond 201", node: "edge", start: 28.4, dur: 2.5, depth: 0, status: "ok", file: "route", lines: [resLine], timing: { [resLine]: "0.3 ms" }, note: "201 Created · 61 B · stored against the idempotency key" });
  sql.push({ at: 29.4, span: "respond", text: "INSERT INTO idempotency_keys (tenant_id, key, status, body)\nVALUES ($1, $2, 201, $3);", meta: "0.5 ms · 1 row" });
  L(29.6, "INFO", "idem", `stored key=${key} status=201`, "respond");
  L(30.9, "INFO", "http", `201 POST /v1/service-requests 30.9ms rid=${requestId}`, "respond");

  // After the response
  const [claimLine, sendLine] = lines("worker", "outbox.claim(100)", "queue.send(");
  spans.push({
    id: "relay",
    name: "outbox relay",
    node: "relay",
    start: 31.6,
    dur: 7.3,
    depth: 0,
    status: "ok",
    async: true,
    file: "worker",
    lines: range("worker", "export async function relay()", "queue.send("),
    timing: { [claimLine]: "2.1 ms", [sendLine]: "4.6 ms" },
    note: `Claimed outbox #${outboxId} · published to partition 3 · at least once`,
  });
  sql.push({ at: 33.7, span: "relay", text: "UPDATE outbox SET claimed_at = now()\n WHERE id IN (SELECT id FROM outbox\n  WHERE delivered_at IS NULL\n  ORDER BY id LIMIT 100\n  FOR UPDATE SKIP LOCKED)\nRETURNING id, topic, payload;", meta: "2.1 ms · 1 row" });
  L(33.8, "INFO", "relay", `claimed outbox=${outboxId} batch=1`, "relay");
  L(38.9, "INFO", "queue", `published topic=service_request.created outbox=${outboxId} partition=3`, "relay");

  const deliverLines = range("worker", "const body = JSON.stringify(", "signal: AbortSignal.timeout");
  const [okL, waitL, retryL] = lines("worker", "if (res.ok) return outbox.delivered", "const wait = BACKOFF_S[attempt - 1]", "return retryIn(");
  const sigFor = (k: number) => `t=${1781334067 + k},v1=${hex(n * 13 + k, 4)}…${hex(n * 17 + k, 4)}`;
  const failures = inputs.receiver === "down" ? 2 : 0;
  let t0 = 40.2;
  const windows: Run["windows"] = [{ from: 0, to: AXIS_MS }];
  for (let a = 1; a <= failures + 1; a++) {
    const ok = a > failures;
    const dur = ok ? 17.7 : 12.4;
    const att: Attempt = { n: a, start: t0, dur, status: ok ? 200 : 503, ok, sig: sigFor(a) };
    attempts.push(att);
    spans.push({
      id: `deliver${a}`,
      name: `webhook attempt ${a}`,
      node: "worker",
      start: t0,
      dur,
      depth: 0,
      status: ok ? "ok" : "fail",
      async: true,
      file: "worker",
      lines: ok ? [...deliverLines, okL] : [...deliverLines, waitL, retryL],
      error: ok ? undefined : { line: retryL, text: `503 Service Unavailable · retry in ${BACKOFF_S[a - 1]} s` },
      timing: { [lines("worker", "const res = await fetch(")[0]]: `${(dur - 1.6).toFixed(1)} ms` },
      note: ok ? `POST hooks.example.com/dispatch · 200 · signed ${att.sig}` : `POST hooks.example.com/dispatch · 503 · next attempt in ${BACKOFF_S[a - 1]} s`,
    });
    L(t0 + 0.4, "INFO", "hook", `POST hooks.example.com/dispatch outbox=${outboxId} attempt=${a} sig=${att.sig.slice(0, 12)}…`, `deliver${a}`);
    if (ok) {
      L(t0 + dur, "INFO", "hook", a > 1 ? `delivered outbox=${outboxId} status=200 attempt=${a} after_retries=${a - 1}` : `delivered outbox=${outboxId} status=200 attempt=${a}`, `deliver${a}`);
    } else {
      const wait = BACKOFF_S[a - 1];
      L(t0 + dur - 0.9, "WARN", "hook", `failed outbox=${outboxId} status=503 attempt=${a} ms=${(dur - 1.6).toFixed(1)}`, `deliver${a}`);
      L(t0 + dur, "WARN", "hook", `retry outbox=${outboxId} attempt=${a + 1} backoff=${wait}s next_at=${clock(n, t0 + wait * 1000).slice(0, 8)}`, `deliver${a}`);
    }
    sql.push({
      at: t0 + dur - 0.5,
      span: `deliver${a}`,
      text: ok ? "UPDATE outbox SET delivered_at = now(), attempts = $2\n WHERE id = $1;" : "UPDATE outbox SET attempts = $2,\n  next_attempt_at = now() + $3::interval\n WHERE id = $1;",
      meta: "0.4 ms · 1 row",
      tone: ok ? undefined : "fail",
    });
    if (!ok) {
      att.waitAfter = BACKOFF_S[a - 1] * 1000;
      const next = t0 + dur + att.waitAfter - dur; // next attempt starts exactly `wait` after this one started
      windows.push({ from: next - 2, to: next + 22, gapLabel: `+${BACKOFF_S[a - 1]} s` });
      t0 = next;
    }
  }
  const last = attempts[attempts.length - 1];
  // The run ends when its last span ends: one total, read the same way by every panel.
  const end = last.start + last.dur;

  return finish({
    inputs,
    label: failures ? "Webhook down" : "Valid request",
    status: 201,
    statusText: "Created",
    respondAt: 30.9,
    end,
    spans,
    logs,
    sql,
    attempts,
    verdict: failures
      ? "The caller had its 201 at 30.9 ms. The receiver failed twice; the worker backed off 30 s, then 2 min, and the third attempt was delivered. Nothing was lost and nothing was sent twice."
      : "Created in 30.9 ms. The row and its event committed together; the webhook went out after the response, signed, on the first attempt.",
    request: { headers: reqHeaders, body: inputs.body },
    response: { headers: [["content-type", "application/json"], ["location", `/v1/service-requests/${id}`], ["x-request-id", requestId]], body: resBody },
    insert: {
      at: 28.4,
      row: { id, subject: val.data.subject, priority: val.data.priority, status: "open", created: clock(n, 28.4) },
    },
    outboxId,
    key,
    requestId,
    windows,
  });
}

function finish(r: Run): Run {
  r.logs.sort((a, b) => a.at - b.at);
  r.sql.sort((a, b) => a.at - b.at);
  return r;
}

/** The store after a run completes. */
export function advance(store: Store, run: Run): Store {
  return {
    runIndex: store.runIndex + 1,
    nextOutbox: run.insert ? store.nextOutbox + 1 : store.nextOutbox,
    lastKey: run.insert ? { key: run.key, requestId: run.requestId, body: run.response.body } : store.lastKey,
  };
}

/* ---- Time: simulated ms to wall-clock playback --------------------------- */

/** Real milliseconds of playback per simulated millisecond, inside windows. */
export const PLAYBACK = 150;
/** Real milliseconds spent crossing a backoff gap. */
export const GAP_REAL = 1500;

/** Knots mapping real playback time to simulated time. */
export function knots(run: Run, rate = PLAYBACK): [number, number][] {
  const out: [number, number][] = [[0, 0]];
  let real = 0;
  let sim = 0;
  const wins = run.windows;
  for (let i = 0; i < wins.length; i++) {
    const w = wins[i];
    if (i > 0) {
      real += GAP_REAL;
      sim = w.from;
      out.push([real, sim]);
    }
    const to = Math.min(w.to, i === wins.length - 1 ? run.end : w.to);
    real += (to - sim) * rate;
    sim = to;
    out.push([real, sim]);
  }
  return out;
}
export function simAt(k: [number, number][], real: number) {
  if (real <= 0) return 0;
  for (let i = 1; i < k.length; i++) {
    const [r1, s1] = k[i];
    if (real <= r1) {
      const [r0, s0] = k[i - 1];
      return s0 + ((real - r0) / Math.max(1, r1 - r0)) * (s1 - s0);
    }
  }
  return k[k.length - 1][1];
}
export function realAt(k: [number, number][], sim: number) {
  for (let i = 1; i < k.length; i++) {
    const [r1, s1] = k[i];
    if (sim <= s1) {
      const [r0, s0] = k[i - 1];
      return r0 + ((sim - s0) / Math.max(1e-9, s1 - s0)) * (r1 - r0);
    }
  }
  return k[k.length - 1][0];
}

/** Position 0..1 of simulated time `t` on the run's broken axis. */
export const GAP_UNITS = 7;
export function axisUnits(run: Run) {
  return run.windows.reduce((n, w, i) => n + (w.to - w.from) + (i > 0 ? GAP_UNITS : 0), 0);
}
export function axisPos(run: Run, t: number) {
  const total = axisUnits(run);
  let u = 0;
  for (let i = 0; i < run.windows.length; i++) {
    const w = run.windows[i];
    if (i > 0) {
      if (t < w.from) return (u + GAP_UNITS * 0.5) / total;
      u += GAP_UNITS;
    }
    if (t <= w.to) return (u + Math.max(0, t - w.from)) / total;
    u += w.to - w.from;
  }
  return 1;
}

/** The span that is running at `t` (deepest first), or the last one started. */
export function activeSpan(run: Run, t: number): Span {
  let best: Span | undefined;
  for (const s of run.spans) {
    if (s.start <= t && t < s.start + s.dur) {
      if (!best || s.depth >= best.depth) best = s;
    }
  }
  if (best) return best;
  let last = run.spans[0];
  for (const s of run.spans) if (s.start <= t) last = s;
  return last;
}

/** Historical rows already in the table before the page opened. */
export const HISTORY: Row[] = [
  { id: "9d41a0c7-55e2-4f1b-8c3a-1e0b7d22c4c2", subject: "Door sensor offline", priority: "normal", status: "assigned", created: "09:38:51.204" },
  { id: "1a7e3b90-c2d4-4a8e-b6f1-90d3e4a8115f", subject: "Quarterly HVAC service", priority: "low", status: "scheduled", created: "09:31:12.880" },
  { id: "6c0f5e18-8a3b-4d27-9e6c-3b4f0a7d9e21", subject: "Leak under loading bay", priority: "urgent", status: "on site", created: "09:22:40.015" },
];

export const INITIAL_STORE: Store = { runIndex: 41, nextOutbox: 4182 };

/* ---- Where the packet is: keyframes for the system drawing ------------- */

/** The service, in the order a request travels through it. */
export const CHAIN: NodeId[] = ["client", "edge", "auth", "handler", "db", "relay", "queue", "worker", "receiver"];

export type PacketKind = "request" | "response" | "event";
export type Keyframe = { node: NodeId; at: number; kind: PacketKind; fail?: boolean };

/**
 * The packet sits at a node while that node's span runs and travels between
 * adjacent nodes in the gaps. A keyframe whose node is not adjacent to the
 * previous one starts a new packet (the response, or the outbox event).
 */
export function keyframes(run: Run): Keyframe[] {
  const out: Keyframe[] = [];
  const span = (id: string) => run.spans.find((s) => s.id === id);
  const enter = (s: Span) => s.start + Math.min(0.5, s.dur * 0.3);
  const push = (node: NodeId, at: number, kind: PacketKind, fail?: boolean) => out.push({ node, at, kind, fail });

  push("client", 0, "request");
  const path: [string, NodeId][] = [["edge", "edge"], ["auth", "auth"], ["idem", "handler"], ["validate", "handler"], ["tx", "db"]];
  let last: NodeId = "client";
  let stop: Span | undefined;
  for (const [id, node] of path) {
    const s = span(id);
    if (!s) continue;
    if (node !== last) push(node, enter(s), "request");
    push(node, s.start + s.dur, "request", s.status === "fail");
    last = node;
    if (s.status !== "ok") {
      stop = s;
      break;
    }
  }
  // The response walks back to the caller during the respond span.
  const respond = span("respond")!;
  const back = CHAIN.slice(0, CHAIN.indexOf(last)).reverse();
  const fail = run.status >= 400;
  const t0 = Math.max(respond.start, stop ? stop.start + stop.dur : respond.start);
  const t1 = run.respondAt;
  back.forEach((node, i) => push(node, t0 + ((i + 1) / back.length) * (t1 - t0), "response", fail));

  // After the response: the outbox event and every delivery attempt.
  const relay = span("relay");
  if (relay) {
    push("db", relay.start - 0.2, "event");
    push("relay", relay.start + 0.6, "event");
    push("relay", relay.start + relay.dur, "event");
    push("queue", relay.start + relay.dur + 0.5, "event");
    const first = run.attempts[0];
    push("queue", first.start - 0.6, "event");
    push("worker", first.start, "event");
    for (const a of run.attempts) {
      push("worker", a.start + 0.8, "event");
      push("receiver", a.start + a.dur * 0.55, "event");
      push("worker", a.start + a.dur, "event", !a.ok);
    }
  }
  return out;
}

/* ---- Verification: what this exchange proves -------------------------- */

export type Assertion = { at: number; text: string };

/** Invariants checked against the run. All hold: failures are handled, not hidden. */
export function assertions(run: Run): Assertion[] {
  const a: Assertion[] = [];
  const r = run.respondAt;
  // Every check resolves within the run, so a finished run shows every result.
  const add = (at: number, text: string) => a.push({ at: Math.min(at, run.end), text });
  if (run.status === 401) {
    add(r, "401 is a declared response for this operation");
    add(r + 0.2, "WWW-Authenticate header present");
    add(r + 0.4, "No handler code ran");
    add(r + 0.6, "No rows written, no event emitted");
  } else if (run.status === 422 || run.status === 400) {
    const fields = (() => {
      try {
        return Object.keys((JSON.parse(run.response.body) as { errors?: object }).errors ?? {}).join(", ");
      } catch {
        return "";
      }
    })();
    add(r, `${run.status} is a declared response for this operation`);
    add(r + 0.2, fields ? `Problem body names the fields: ${fields}` : "Problem body explains the parse error");
    add(r + 0.4, "No transaction opened, no rows written");
    add(r + 0.6, "No event emitted, no webhook sent");
  } else if (run.statusText.includes("replayed")) {
    add(r, "Same status and body as the first response");
    add(r + 0.2, "Handler skipped: no second row");
    add(r + 0.4, "No second event, no second webhook");
  } else {
    const commit = run.spans.find((s) => s.id === "commit")!;
    add(commit.start + commit.dur, "Row and outbox event committed together");
    add(r, "201 body matches the ServiceRequest schema");
    add(r + 0.3, "Response stored against the idempotency key");
    const first = run.attempts[0];
    add(first.start + 1, "Webhook signed: HMAC-SHA256 over t.body");
    if (run.attempts.length > 1) {
      const second = run.attempts[1];
      add(second.start, `Backoff honoured: next attempt after ${BACKOFF_S[0]} s`);
    }
    const last = run.attempts[run.attempts.length - 1];
    add(last.start + last.dur, run.attempts.length > 1 ? `Delivered once after ${run.attempts.length - 1} failures, no duplicate` : "Delivered exactly once");
  }
  return a;
}

/** This run, written as the regression test that pins its behaviour. */
export function asTest(run: Run): string {
  const auth = run.inputs.auth === "bearer";
  const name =
    run.status === 401
      ? "rejects a call without a token with 401"
      : run.status === 422
        ? "rejects an invalid payload with 422"
        : run.status === 400
          ? "rejects malformed JSON with 400"
          : run.statusText.includes("replayed")
            ? "replays the stored response for a reused key"
            : run.attempts.length > 1
              ? "retries a failed delivery with backoff"
              : "creates a request and returns 201";
  const lines = [
    `it("${name}", async () => {`,
    `  const res = await api.post("/v1/service-requests", body, {`,
    `    token: ${auth ? "dispatcher" : "null"}, key: "${run.key}",`,
    `  });`,
    `  expect(res.status).toBe(${run.status});`,
  ];
  if (run.status === 422) {
    const fields = Object.keys((JSON.parse(run.response.body) as { errors: object }).errors);
    lines.push(`  expect(Object.keys(res.body.errors)).toEqual(${JSON.stringify(fields).replace(/,/g, ", ")});`);
  }
  if (run.status >= 400 || run.statusText.includes("replayed")) lines.push(`  expect(await db.count("service_requests")).toBe(before);`);
  else lines.push(`  expect(await db.count("outbox", { delivered: true })).toBe(1);`);
  if (run.attempts.length > 1) lines.push(`  expect(hook.attempts.map((a) => a.status)).toEqual([503, 503, 200]);`);
  lines.push(`});`);
  return lines.join("\n");
}

/** The contract suite, and which case each kind of run exercises. */
export const SUITE: { name: string; ms: number; matches: (r: Run) => boolean }[] = [
  { name: "creates a request and returns 201", ms: 41, matches: (r) => r.status === 201 && r.attempts.length === 1 },
  { name: "rejects an invalid payload with 422", ms: 6, matches: (r) => r.status === 422 },
  { name: "rejects malformed JSON with 400", ms: 3, matches: (r) => r.status === 400 },
  { name: "rejects a call without a token with 401", ms: 3, matches: (r) => r.status === 401 },
  { name: "rejects a viewer without requests:write with 403", ms: 4, matches: () => false },
  { name: "replays the stored response for a reused key", ms: 9, matches: (r) => r.statusText.includes("replayed") },
  { name: "commits the row and its event in one transaction", ms: 12, matches: (r) => r.status === 201 && !r.statusText.includes("replayed") },
  { name: "retries a failed delivery with backoff", ms: 9, matches: (r) => r.attempts.length > 1 },
  { name: "signs webhooks with HMAC-SHA256 over t.body", ms: 2, matches: (r) => r.attempts.length > 0 },
];

/** Human format for a backoff in seconds. */
export const fmtWait = (s: number) => (s >= 60 ? `${s / 60} min` : `${s} s`);
/** Milliseconds with one decimal and tabular-friendly output. */
export const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)} s` : `${ms.toFixed(1)} ms`);
