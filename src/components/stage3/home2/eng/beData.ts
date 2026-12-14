/*
 * The back-end demo's single operation: POST /v1/refunds for Lumen Supply
 * (fictional). One refund of 4200 (minor units) against order ord_7Q2K9,
 * with a new `reason` column added on the way. Every identifier, SQL
 * statement, payload, log line and timing below refers to that one run, so
 * no panel can disagree with another. All values are invented.
 */
import type { Beat } from "../live/hooks";

export type PanelId = "editor" | "term" | "pg" | "events" | "logs" | "check";

export type BStep = Beat & { label: string; note: string; focus: PanelId };

export const BSTEPS: BStep[] = [
  { id: "open", label: "Open the handler", note: "src/api/refunds/route.ts", focus: "editor", dur: 3.8 },
  { id: "write", label: "Write one line", note: "reason: z.enum(…)", focus: "editor", dur: 4.4 },
  { id: "migrate", label: "Change the schema", note: "0042 adds refunds.reason", focus: "pg", dur: 4.6 },
  { id: "request", label: "Send the request", note: "POST /v1/refunds", focus: "term", dur: 4.2 },
  { id: "auth", label: "Authenticate", note: "scope refunds:write", focus: "editor", dur: 3.4 },
  { id: "query", label: "Query the database", note: "lock ord_7Q2K9", focus: "pg", dur: 3.4 },
  { id: "row", label: "Update the records", note: "rf_3MZ81 written", focus: "pg", dur: 3.8 },
  { id: "event", label: "Emit the event", note: "refund.created", focus: "events", dur: 3.4 },
  { id: "response", label: "Respond", note: "201 Created · 17 ms", focus: "term", dur: 3.2 },
  { id: "webhook", label: "Deliver the webhook", note: "503, retry, 200", focus: "events", dur: 5.6 },
  { id: "tests", label: "Run the tests", note: "5 passed", focus: "term", dur: 5 },
  { id: "verify", label: "Verify", note: "trace complete", focus: "check", dur: 4.4 },
];

export const B = Object.fromEntries(BSTEPS.map((x, k) => [x.id, k])) as Record<string, number>;

export const ROUTE_0 = [
  `// src/api/refunds/route.ts`,
  `import { z } from "zod";`,
  ``,
  `const RefundInput = z.object({`,
  `  orderId: z.string().startsWith("ord_"),`,
  `  amount: z.number().int().positive(),`,
  `});`,
  ``,
  `export async function POST(req: Request) {`,
  `  const session = await requireScope(req, "refunds:write");`,
  `  const input = RefundInput.parse(await req.json());`,
  ``,
  `  const refund = await db.transaction(async (tx) => {`,
  `    const order = await tx.orders.lockById(input.orderId);`,
  `    assertRefundable(order, input.amount);`,
  `    const row = await tx.refunds.insert({`,
  `      ...input,`,
  `      tenantId: session.tenantId,`,
  `    });`,
  `    await tx.orders.addRefunded(order.id, input.amount);`,
  `    await emit(tx, "refund.created", row);`,
  `    return row;`,
  `  });`,
  ``,
  `  return Response.json(refund, { status: 201 });`,
  `}`,
];
export const ROUTE_1 = [...ROUTE_0.slice(0, 6), `  reason: z.enum(["damaged", "late", "other"]),`, ...ROUTE_0.slice(6)];

/** 0-based line numbers in ROUTE_1 that run, by beat. */
export const EXEC: Record<string, number[][]> = {
  request: [[9]],
  auth: [[10], [11]],
  query: [[13], [14], [15]],
  row: [[16, 17, 18, 19], [20]],
  event: [[21], [22, 23]],
  response: [[25]],
};

export const MIGRATION = [
  `-- db/migrations/0042_refund_reason.sql`,
  `alter table refunds`,
  `  add column reason text not null default 'other'`,
  `  check (reason in ('damaged', 'late', 'other'));`,
];

export const TEST = [
  `// test/refunds.test.ts`,
  `describe("POST /v1/refunds", () => {`,
  `  it("records the reason", async () => {`,
  `    const res = await send(refund({ reason: "damaged" }));`,
  `    expect(res.status).toBe(201);`,
  `    const row = await db.refunds.find(res.body.id);`,
  `    expect(row.reason).toBe("damaged");`,
  `  });`,
  `  it("rejects more than the balance", async () => { … });`,
  `  it("replays the same key safely", async () => { … });`,
  `  it("emits refund.created once", async () => { … });`,
  `  it("retries the webhook after a 503", async () => { … });`,
  `});`,
];
/** The `it(` line for each of the five tests. */
export const TEST_LINES = [2, 8, 9, 10, 11];

export const TESTS = [
  ["records the reason", "38 ms"],
  ["rejects more than the balance", "21 ms"],
  ["replays the same key safely", "44 ms"],
  ["emits refund.created once", "19 ms"],
  ["retries the webhook after a 503", "2.1 s"],
] as const;

/** Statements in the query log: beat, appear-at, text, time. */
export const SQL_LOG: { b: string; at: number; sql: string; ms: string; note?: string }[] = [
  { b: "migrate", at: 0.5, sql: "alter table refunds add column reason text", ms: "38 ms" },
  { b: "query", at: 0.2, sql: "begin", ms: "0.1 ms" },
  { b: "query", at: 0.45, sql: "select * from orders where id = $1 for update", ms: "1.2 ms" },
  { b: "row", at: 0.25, sql: "insert into refunds (order_id, amount, reason)", ms: "0.9 ms" },
  { b: "row", at: 0.62, sql: "update orders set refunded_total = refunded_total + $1", ms: "0.6 ms", note: "0 → 4200" },
  { b: "event", at: 0.2, sql: "insert into outbox (topic, aggregate_id)", ms: "0.4 ms" },
  { b: "event", at: 0.5, sql: "commit", ms: "0.8 ms" },
];

export const OLD_ROWS = [
  { id: "rf_3MZ6C", order: "ord_7A0LQ", amount: "9900", at: "12:01" },
  { id: "rf_3MZ5A", order: "ord_6T1PX", amount: "1500", at: "11:52" },
];
export const NEW_ROW = { id: "rf_3MZ81", order: "ord_7Q2K9", amount: "4200", reason: "damaged", at: "12:04" };

/** Log lines: beat, appear-at, time, level, event, fields. */
export const LOGS: { b: string; at: number; t: string; lvl: "info" | "warn" | "debug"; msg: string; kv: string }[] = [
  { b: "migrate", at: 0.75, t: "12:04:29.902", lvl: "info", msg: "migrate.applied", kv: "version=0042 ms=38" },
  { b: "request", at: 0.82, t: "12:04:31.204", lvl: "info", msg: "http.request", kv: "POST /v1/refunds req=req_8f31c2" },
  { b: "auth", at: 0.5, t: "12:04:31.208", lvl: "info", msg: "auth.ok", kv: "tenant=lumen scope=refunds:write" },
  { b: "query", at: 0.6, t: "12:04:31.213", lvl: "debug", msg: "db.lock", kv: "orders/ord_7Q2K9 ms=1.2" },
  { b: "row", at: 0.7, t: "12:04:31.215", lvl: "info", msg: "refund.created", kv: "id=rf_3MZ81 reason=damaged" },
  { b: "event", at: 0.7, t: "12:04:31.218", lvl: "info", msg: "outbox.relayed", kv: "evt=evt_9H4TQ topic=refunds.events" },
  { b: "response", at: 0.6, t: "12:04:31.221", lvl: "info", msg: "http.response", kv: "status=201 ms=17 req=req_8f31c2" },
  { b: "webhook", at: 0.3, t: "12:04:31.540", lvl: "warn", msg: "webhook.failed", kv: "attempt=1 status=503 retry_in=2s" },
  { b: "webhook", at: 0.86, t: "12:04:33.624", lvl: "info", msg: "webhook.delivered", kv: "attempt=2 status=200 ms=84" },
  { b: "tests", at: 0.92, t: "12:04:41.010", lvl: "info", msg: "test.run", kv: "suite=refunds passed=5 failed=0" },
  { b: "verify", at: 0.55, t: "12:04:41.020", lvl: "info", msg: "trace.complete", kv: "trace=trc_5d0e9a7b spans=11" },
];

/** The verification checklist: completes at (beat, at). */
export const CHECKS: { b: string; at: number; k: string; v: string }[] = [
  { b: "migrate", at: 0.75, k: "Schema migrated", v: "0042 · refunds.reason" },
  { b: "auth", at: 0.6, k: "Caller authenticated", v: "lumen · refunds:write" },
  { b: "row", at: 0.75, k: "Refund written", v: "rf_3MZ81 · damaged" },
  { b: "row", at: 0.85, k: "Balance updated", v: "4200 of 12800 refunded" },
  { b: "event", at: 0.75, k: "Event emitted once", v: "evt_9H4TQ" },
  { b: "webhook", at: 0.88, k: "Webhook acknowledged", v: "attempt 2 · 200" },
  { b: "tests", at: 0.92, k: "Tests pass", v: "5 of 5" },
];

export const TERM_REQ = [
  `$ http POST :3000/v1/refunds \\`,
  `    Authorization:"Bearer ••••••••••••" \\`,
  `    Idempotency-Key:rfd_ord_7Q2K9_01 \\`,
  `    orderId=ord_7Q2K9 amount:=4200 reason=damaged`,
];
export const TERM_RES = [
  `HTTP/1.1 201 Created`,
  `x-request-id: req_8f31c2`,
  `{ "id": "rf_3MZ81", "orderId": "ord_7Q2K9",`,
  `  "amount": 4200, "reason": "damaged",`,
  `  "status": "succeeded" }`,
];
export const WEBHOOK_BODY = [
  `{ "id": "evt_9H4TQ", "type": "refund.created",`,
  `  "data": { "id": "rf_3MZ81", "orderId": "ord_7Q2K9",`,
  `            "amount": 4200, "reason": "damaged" } }`,
];
