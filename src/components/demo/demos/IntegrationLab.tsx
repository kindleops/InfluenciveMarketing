"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Inspector, Metric, Segmented, Status, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./integrations.module.css";

/*
 * APIs, webhooks and integrations: four systems exchange events through one
 * integration hub (a Cloudflare Worker with a Queue and D1). The visitor
 * picks an event and a delivery condition; every panel (the request, the
 * signature check, the mapping, the outbound calls, the ledger and the
 * state of each system) is derived from that one pair, so the numbers in
 * the ledger, the retry schedule and the metrics always agree.
 */

type Sys = "payments" | "crm" | "helpdesk" | "erp";
type EvId = "payment" | "order" | "ticket" | "customer";
type Cond = "normal" | "badsig" | "ratelimit" | "timeout" | "duplicate" | "drift";
type Obj = Record<string, unknown>;
type Call = { method: string; path: string; body: Obj; ok: number; res: Obj; scope: string };
type Ev = {
  type: string;
  source: Sys;
  targets: [Sys, Sys];
  evt: string;
  /** Signature: valid, signed with the wrong secret, redelivery (new timestamp). */
  sigs: [string, string, string];
  payload: Obj;
  canonical: Obj;
  /** source path, rule, canonical path, where it lands */
  map: [string, string, string, string][];
  calls: [Call, Call];
  state: Record<Sys, { rec: string; rows: [string, string, string][] }>;
  unknown: [string, unknown];
  missing: string;
  missingCanon: string;
  refetch: string;
};

const SYS: Record<Sys, { name: string; kind: string; host: string; bucket: [number, number] }> = {
  payments: { name: "Payments", kind: "payment processor", host: "payments.example.com", bucket: [25, 25] },
  crm: { name: "CRM", kind: "accounts & contacts", host: "crm.example.com", bucket: [10, 5] },
  helpdesk: { name: "Helpdesk", kind: "support tickets", host: "helpdesk.example.com", bucket: [8, 4] },
  erp: { name: "Warehouse ERP", kind: "orders & stock", host: "erp.example.com", bucket: [20, 10] },
};
const ORDER: Sys[] = ["payments", "crm", "helpdesk", "erp"];

const T = 1796981600; // 2026-12-11T09:33:20Z
const ISO = "2026-12-11T09:33:20Z";
const CMP = "cmp_5521 · Northgate Facilities";

const EVENTS: Record<EvId, Ev> = {
  payment: {
    type: "payment.succeeded", source: "payments", targets: ["crm", "erp"], evt: "evt_7Hq2Lx9mB",
    sigs: ["cOz+6QpHB5SIgRGTDockyRVfWkDMmmHjE/ZK12PX3Xs=", "jJO3SrH1Ew5sVsusq4cAwONAWehIEeVy/qew2gNbPBI=", "x2Ppkelyu/cGjQQ9LQt4rl3IOfupGMTToIOrM2YBr3Q="],
    payload: { id: "evt_7Hq2Lx9mB", type: "payment.succeeded", created: T, data: { payment_id: "pay_3KdP0w", status: "succeeded", amount: 124000, currency: "eur", customer: "cus_N8f2Qa", order_ref: "SO-10482" } },
    canonical: { event: "payment.succeeded", id: "evt_7Hq2Lx9mB", at: ISO, customerId: "cust_0192", orderNo: "SO-10482", amount: { value: "1240.00", currency: "EUR" }, paymentRef: "pay_3KdP0w" },
    map: [
      ["created", "unix → ISO 8601", "at", "crm paid_at"],
      ["data.amount", "minor units → decimal", "amount.value", "crm + erp amount"],
      ["data.currency", "ISO 4217, upper case", "amount.currency", "crm + erp currency"],
      ["data.customer", "id map lookup", "customerId", "crm cmp_5521"],
      ["data.order_ref", "copy", "orderNo", "erp order path"],
    ],
    calls: [
      { method: "POST", path: "/v2/companies/cmp_5521/payments", body: { amount: "1240.00", currency: "EUR", paid_at: ISO, reference: "pay_3KdP0w" }, ok: 201, res: { id: "cpay_7731", lifetime_value: "18640.00" }, scope: "crm.write" },
      { method: "POST", path: "/api/v1/orders/SO-10482/payments", body: { amount: "1240.00", currency: "EUR", reference: "pay_3KdP0w" }, ok: 201, res: { order: "SO-10482", status: "released_to_pick", balance_due: "0.00" }, scope: "orders.write" },
    ],
    state: {
      payments: { rec: "pay_3KdP0w", rows: [["status", "succeeded", "succeeded"]] },
      crm: { rec: CMP, rows: [["lifetime value", "17,400.00", "18,640.00"], ["last payment", "2026-11-02", "2026-12-11"]] },
      helpdesk: { rec: "Dana Reyes", rows: [["open tickets", "1", "1"], ["last contact", "2026-12-09", "2026-12-09"]] },
      erp: { rec: "SO-10482", rows: [["status", "awaiting_payment", "released_to_pick"], ["balance due", "1,240.00", "0.00"]] },
    },
    unknown: ["data.risk_score", 12], missing: "data.currency", missingCanon: "amount.currency", refetch: "GET /v1/payments/pay_3KdP0w",
  },
  order: {
    type: "order.updated", source: "erp", targets: ["crm", "helpdesk"], evt: "evt_ord_5Tq81",
    sigs: ["IobU3AVbCkV77tYJFYyyr2ANzc7bK6LL3AfrGfTGKwk=", "wV/aFQ0MFn7KTfrjMnIs0MC/RCjnxAiP+URRxIDcDBI=", "whh7alyLB0Bvwx4cV3kN20dC6Od4iFFqGFWnlzYWWbs="],
    payload: { event_id: "evt_ord_5Tq81", event: "order.updated", occurred_at: ISO, data: { order_no: "SO-10477", status: "SHIPPED", carrier: "Harbor Test Logistics", tracking_no: "HTL-55120934", customer_no: "C-0192" } },
    canonical: { event: "order.updated", id: "evt_ord_5Tq81", at: ISO, orderNo: "SO-10477", status: "shipped", shipment: { carrier: "Harbor Test Logistics", tracking: "HTL-55120934" }, customerId: "cust_0192" },
    map: [
      ["occurred_at", "parse, UTC", "at", "crm occurred_at"],
      ["data.status", "enum map", "status", "helpdesk → solved"],
      ["data.tracking_no", "copy", "shipment.tracking", "crm + helpdesk"],
      ["data.customer_no", "id map lookup", "customerId", "crm cmp_5521"],
      ["data.order_no", "copy", "orderNo", "helpdesk T-3307"],
    ],
    calls: [
      { method: "POST", path: "/v2/companies/cmp_5521/activities", body: { type: "order_shipped", order: "SO-10477", tracking: "HTL-55120934", occurred_at: ISO }, ok: 201, res: { id: "act_8812", type: "order_shipped" }, scope: "crm.write" },
      { method: "PATCH", path: "/api/v2/tickets/T-3307", body: { status: "solved", comment: { public: true, body: "Order SO-10477 shipped. Tracking HTL-55120934." } }, ok: 200, res: { id: "T-3307", status: "solved" }, scope: "tickets.write" },
    ],
    state: {
      payments: { rec: "cus_N8f2Qa", rows: [["balance", "0.00", "0.00"], ["invoices due", "0", "0"]] },
      crm: { rec: CMP, rows: [["timeline", "14 entries", "15 entries"], ["last activity", "quote viewed", "order shipped"]] },
      helpdesk: { rec: "T-3307 · Where is my order?", rows: [["status", "open", "solved"], ["replies", "2", "3"]] },
      erp: { rec: "SO-10477", rows: [["status", "shipped", "shipped"]] },
    },
    unknown: ["data.carrier_service", "express"], missing: "data.status", missingCanon: "status", refetch: "GET /api/v1/orders/SO-10477",
  },
  ticket: {
    type: "ticket.escalated", source: "helpdesk", targets: ["crm", "erp"], evt: "evt_tkt_0Wm4c",
    sigs: ["O0bFshwbxPjRHC3auYWHek9dQuRR/tpCkvXj+fVKZ3g=", "xPXI2/2onMjJ8qaaPng36vVmjehTCP0XMPdx6v3nxi8=", "qt877RgZ/kvV9pfP10dQz174QqJvIvq4hJTSslGXlxQ="],
    payload: { id: "evt_tkt_0Wm4c", type: "ticket.escalated", timestamp: T, ticket: { id: "T-3312", priority: "urgent", reason: "damaged_goods", order_no: "SO-10482", requester: { email: "dana.reyes@example.com" } } },
    canonical: { event: "ticket.escalated", id: "evt_tkt_0Wm4c", at: ISO, ticketId: "T-3312", priority: "P1", reason: "damaged_goods", orderNo: "SO-10482", contact: { email: "dana.reyes@example.com", customerId: "cust_0192" } },
    map: [
      ["timestamp", "unix → ISO 8601", "at", "crm due_at (+4 h)"],
      ["ticket.priority", "urgent → P1", "priority", "crm task: high"],
      ["ticket.requester.email", "lower case, contact lookup", "contact", "crm cmp_5521"],
      ["ticket.reason", "copy", "reason", "erp return reason"],
      ["ticket.order_no", "copy", "orderNo", "erp return order"],
    ],
    calls: [
      { method: "POST", path: "/v2/companies/cmp_5521/tasks", body: { title: "Escalation T-3312: damaged goods", priority: "high", due_at: "2026-12-11T13:33:20Z", owner: "account_manager" }, ok: 201, res: { id: "task_2045", status: "open" }, scope: "crm.write" },
      { method: "POST", path: "/api/v1/returns", body: { order: "SO-10482", reason: "damaged_goods", ticket: "T-3312", resolution: "replacement" }, ok: 201, res: { rma: "RMA-2291", status: "awaiting_return" }, scope: "returns.write" },
    ],
    state: {
      payments: { rec: "cus_N8f2Qa", rows: [["balance", "0.00", "0.00"], ["refunds", "0", "0"]] },
      crm: { rec: CMP, rows: [["open tasks", "0", "1"], ["next task", "—", "Escalation T-3312"]] },
      helpdesk: { rec: "T-3312", rows: [["priority", "urgent", "urgent"]] },
      erp: { rec: "SO-10482", rows: [["returns", "0", "RMA-2291"], ["replacement", "—", "awaiting_return"]] },
    },
    unknown: ["ticket.sla_policy_v2", "gold"], missing: "ticket.requester.email", missingCanon: "contact", refetch: "GET /api/v2/tickets/T-3312",
  },
  customer: {
    type: "customer.merged", source: "crm", targets: ["payments", "helpdesk"], evt: "evt_crm_9Kp2z",
    sigs: ["XThSK5VkybuFKxxgKa5fwA0tkNnOAkVGh43wuuD/3TE=", "x566eB4Y3M7McsKIUQWLU1vx6cVL5hiMmYu9LYZo+8U=", "SvQTQbhC/WWw7FUXfOxBCgapbRNGGZzhXr9Y8QaaYtU="],
    payload: { eventId: "evt_crm_9Kp2z", eventType: "customer.merged", occurredAt: ISO, payload: { survivorId: "ct_4410", mergedIds: ["ct_4471"], email: "dana.reyes@example.com", name: "Dana Reyes", companyId: "cmp_5521" } },
    canonical: { event: "customer.merged", id: "evt_crm_9Kp2z", at: ISO, customerId: "cust_0192", survivor: { crm: "ct_4410", payments: "cus_N8f2Qa", helpdesk: "u_731" }, retired: [{ crm: "ct_4471", helpdesk: "u_772" }], email: "dana.reyes@example.com", name: "Dana Reyes" },
    map: [
      ["occurredAt", "parse, UTC", "at", "audit trail"],
      ["payload.survivorId", "id map lookup", "survivor", "payments + helpdesk ids"],
      ["payload.mergedIds[0]", "id map lookup", "retired[0]", "helpdesk u_772"],
      ["payload.email", "lower case, validate", "email", "payments email"],
      ["payload.name", "trim", "name", "payments name"],
    ],
    calls: [
      { method: "PATCH", path: "/v1/customers/cus_N8f2Qa", body: { email: "dana.reyes@example.com", name: "Dana Reyes", metadata: { crm_contact: "ct_4410" } }, ok: 200, res: { id: "cus_N8f2Qa", metadata: { crm_contact: "ct_4410" } }, scope: "customers.write" },
      { method: "POST", path: "/api/v2/users/u_772/merge", body: { into: "u_731" }, ok: 200, res: { user: "u_731", tickets_moved: 3 }, scope: "users.write" },
    ],
    state: {
      payments: { rec: "cus_N8f2Qa", rows: [["crm contact", "ct_4471", "ct_4410"], ["email", "d.reyes@example.com", "dana.reyes@example.com"]] },
      crm: { rec: "ct_4410 · Dana Reyes", rows: [["merged from", "ct_4471", "ct_4471"]] },
      helpdesk: { rec: "u_731 · Dana Reyes", rows: [["tickets", "4", "7"], ["u_772", "active", "merged"]] },
      erp: { rec: "C-0192", rows: [["orders", "12", "12"], ["open returns", "0", "0"]] },
    },
    unknown: ["payload.lifecycleStageV2", "customer"], missing: "payload.email", missingCanon: "email", refetch: "GET /v2/contacts/ct_4410",
  },
};
const EV_IDS = Object.keys(EVENTS) as EvId[];

const STEPS: (Step & { short: string })[] = [
  { id: "raised", label: "Event raised", short: "Raised", ms: 2600 },
  { id: "request", label: "Inbound request", short: "Request", ms: 3000 },
  { id: "verify", label: "Verify the signature", short: "Verify", ms: 3600 },
  { id: "dedupe", label: "Idempotency check", short: "Dedupe", ms: 2800 },
  { id: "ack", label: "Acknowledge and queue", short: "Ack", ms: 2600 },
  { id: "transform", label: "Transform the payload", short: "Transform", ms: 3800 },
  { id: "deliver", label: "Call the target APIs", short: "Deliver", ms: 3400 },
  { id: "retry", label: "Retries and rate limits", short: "Retry", ms: 3800 },
  { id: "state", label: "Resulting state", short: "State", ms: 3200 },
  { id: "close", label: "Close the trace", short: "Close", ms: 3000 },
];

const CONDS: { id: Cond; label: string }[] = [
  { id: "normal", label: "Normal" },
  { id: "badsig", label: "Bad signature" },
  { id: "ratelimit", label: "Rate limited" },
  { id: "timeout", label: "Timeout" },
  { id: "duplicate", label: "Duplicate" },
  { id: "drift", label: "Schema drift" },
];

/* ---- The hub's source --------------------------------------------------- */

const INBOUND = `// workers/hub/src/inbound.ts · Cloudflare Worker
export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const source = sourceOf(req); // "/hooks/payments" → "payments"
    const raw = await req.text(); // verify the exact bytes, parse later
    const id = req.headers.get("webhook-id") ?? "";
    const t = Number(req.headers.get("webhook-timestamp"));
    const sig = req.headers.get("webhook-signature") ?? "";

    if (Math.abs(Date.now() / 1000 - t) > 300) return problem(401, "timestamp outside tolerance");
    const expected = await hmacSha256(env.SECRETS[source], \`\${id}.\${t}.\${raw}\`);
    if (!constantTimeEqual(expected, sig.replace(/^v1,/, ""))) return problem(401, "signature mismatch");

    const first = await env.DB.prepare(
      "insert into inbound_events (event_id, source) values (?, ?) on conflict do nothing",
    ).bind(id, source).run();
    if (first.meta.changes === 0) return Response.json({ status: "duplicate", id }, { status: 200 });

    await env.EVENTS.send({ source, id, raw }); // Cloudflare Queue
    return Response.json({ received: true, id }, { status: 202 });
  },
};
`;

const CONSUME = `// workers/hub/src/consume.ts · queue consumer
export async function queue(batch: MessageBatch<Inbound>, env: Env) {
  for (const msg of batch.messages) {
    const mapped = Canonical.safeParse(mappers[msg.body.source](JSON.parse(msg.body.raw)));
    if (!mapped.success) {
      await env.DLQ.send({ ...msg.body, issues: mapped.error.issues }); // replayable
      msg.ack();
      continue;
    }
    await Promise.all(routesFor(mapped.data).map((r) => deliver(r, env)));
    await env.DB.prepare("update inbound_events set done_at = ? where event_id = ?").bind(now(), msg.body.id).run();
    msg.ack();
  }
}

async function deliver(r: Route, env: Env, attempt = 1): Promise<void> {
  await limiter(env, r.target).take(); // token bucket per target
  const res = await fetch(r.url, {
    method: r.method,
    headers: {
      authorization: \`Bearer \${await accessToken(env, r.target)}\`, // OAuth client credentials
      "idempotency-key": \`\${r.eventId}:\${r.target}\`,
      "content-type": "application/json",
    },
    body: JSON.stringify(r.body),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null); // timeout or network error
  if (res?.ok) return;
  if (res && res.status !== 429 && res.status < 500) throw new PermanentError(r, res.status);
  if (attempt === 5) throw new RetriesExhausted(r);
  const retryAfter = Number(res?.headers.get("retry-after") ?? 0) * 1000;
  if (retryAfter) limiter(env, r.target).pauseFor(retryAfter);
  await scheduler.wait(retryAfter || backoff(attempt, r.eventId));
  return deliver(r, env, attempt + 1);
}

// 1 s, 2 s, 4 s … capped at 30 s, plus 0–499 ms jitter seeded by the event id
const backoff = (n: number, seed: string) => Math.min(30_000, 1000 * 2 ** (n - 1)) + jitter(seed, n);
`;

const MARKS: number[][] = [[], [4, 5, 6, 7, 8], [10, 11, 12], [14, 15, 16, 17], [19, 20], [4, 5, 6, 7, 8], [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27], [28, 29, 30, 31, 32, 33, 34, 38], [10], [11, 12]];

/* ---- Helpers ------------------------------------------------------------ */

const j = (o: unknown) => JSON.stringify(o, null, 2);
const keys = (p: string) => p.replace(/\[(\d+)\]/g, ".$1").split(".");
function get(o: Obj, p: string): unknown {
  let n: unknown = o;
  for (const k of keys(p)) n = n == null ? undefined : (n as Obj)[k];
  return n;
}
function edit(o: Obj, add?: [string, unknown], drop?: string): Obj {
  const c = JSON.parse(JSON.stringify(o)) as Obj;
  const at = (p: string): [Obj, string] => {
    const ks = keys(p);
    const last = ks.pop() as string;
    let n = c;
    for (const k of ks) n = n[k] as Obj;
    return [n, last];
  };
  if (add) {
    const [n, k] = at(add[0]);
    n[k] = add[1];
  }
  if (drop) {
    const [n, k] = at(drop);
    delete n[k];
  }
  return c;
}
const short = (v: unknown, n = 26) => {
  const t = v === undefined ? "absent" : JSON.stringify(v);
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const clip = (sig: string) => `${sig.slice(0, 8)}…${sig.slice(-6)}`;
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const clock = (ms: number) => {
  const t = 34400000 + ms; // 09:33:20.000
  return `${pad(Math.floor(t / 3600000))}:${pad(Math.floor(t / 60000) % 60)}:${pad(Math.floor(t / 1000) % 60)}.${pad(t % 1000, 3)}`;
};

type Row = { at: number; hop: string; req: string; code: string; tone: Tone; n: number; ms: string; step: number; old?: boolean };

/** The delivery ledger: every HTTP attempt (and the mapper) with its timing, per condition. */
function ledger(ev: Ev, c: Cond, replayed: boolean): Row[] {
  const src = SYS[ev.source].name;
  const inb = (at: number, code: string, tone: Tone, n: number, ms: string, step: number, old?: boolean): Row => ({ at, hop: `${src} → hub`, req: `POST /hooks/${ev.source}`, code, tone, n, ms, step, old });
  const map = (at: number, ok: boolean, step: number, old?: boolean): Row => ({ at, hop: "queue → mapper", req: `map ${ev.type} · v12${ok ? "" : " → DLQ"}`, code: ok ? "mapped" : "invalid", tone: ok ? "ok" : "err", n: 1, ms: ok ? "3 ms" : "2 ms", step, old });
  const out = (k: 0 | 1, at: number, code: string | number, tone: Tone, n: number, ms: string, step: number, old?: boolean): Row => ({ at, hop: `hub → ${SYS[ev.targets[k]].name}`, req: `${ev.calls[k].method} ${ev.calls[k].path}`, code: String(code), tone, n, ms, step, old });
  const [a, b] = ev.calls;
  const base = [inb(0, "202", "ok", 1, "14 ms", 4), map(22, true, 5)];
  switch (c) {
    case "badsig":
      return [inb(0, "401", "err", 1, "6 ms", 2), inb(60000, "401", "err", 2, "5 ms", 9)];
    case "duplicate":
      return [inb(0, "202", "ok", 1, "14 ms", -1, true), map(22, true, -1, true), out(0, 40, a.ok, "ok", 1, "142 ms", -1, true), out(1, 44, b.ok, "ok", 1, "96 ms", -1, true), inb(30000, "200 dup", "info", 2, "9 ms", 3)];
    case "drift": {
      const r = [inb(0, "202", "ok", 1, "14 ms", 4), map(22, false, 5)];
      if (!replayed) return r;
      const fetchRow: Row = { at: 465000, hop: `DLQ → ${src}`, req: `replay · ${ev.refetch}`, code: "200", tone: "ok", n: 1, ms: "64 ms", step: 5 };
      return [...r, fetchRow, map(465070, true, 5), out(0, 465080, a.ok, "ok", 1, "142 ms", 6), out(1, 465084, b.ok, "ok", 1, "96 ms", 6)];
    }
    case "ratelimit":
      return [...base, out(0, 40, 429, "warn", 1, "31 ms", 6), out(1, 44, b.ok, "ok", 1, "96 ms", 6), out(0, 2071, a.ok, "ok", 2, "138 ms", 7)];
    case "timeout":
      return [...base, out(0, 40, a.ok, "ok", 1, "142 ms", 6), out(1, 44, "timeout", "err", 1, "8 000 ms", 6), out(1, 9414, 503, "warn", 2, "87 ms", 7), out(1, 11641, b.ok, "ok", 3, "101 ms", 7)];
    default:
      return [...base, out(0, 40, a.ok, "ok", 1, "142 ms", 6), out(1, 44, b.ok, "ok", 1, "96 ms", 6)];
  }
}

const VERDICT: Record<Cond, [string, Tone]> = {
  normal: ["Delivered · 2 systems updated", "ok"],
  badsig: ["Rejected · 401 signature mismatch", "err"],
  ratelimit: ["Delivered after a 429 · 1 retry", "ok"],
  timeout: ["Delivered after 2 retries", "ok"],
  duplicate: ["Duplicate acknowledged · no writes", "info"],
  drift: ["Parked in the dead-letter queue", "warn"],
};

/** End to end, attempts, attempt detail, writes, write detail, dead letters. */
const METRICS: Record<Cond | "replayed", [string, string, string, string, string, string]> = {
  normal: ["182 ms", "3", "1 in · 2 out · 0 retries", "2", "one per target", "0"],
  ratelimit: ["2 209 ms", "4", "1 in · 3 out · 1 retry", "2", "one per target", "0"],
  timeout: ["11 742 ms", "5", "1 in · 4 out · 2 retries", "2", "applied once despite 3 tries", "0"],
  badsig: ["6 ms", "2", "2 in · both 401", "0", "nothing parsed", "0"],
  duplicate: ["9 ms", "1", "1 in · 0 out", "0", "2 from delivery 1", "0"],
  drift: ["parked", "1", "1 in · 0 out", "0", "until replayed", "1"],
  replayed: ["222 ms", "4", "1 in · 1 fetch · 2 out", "2", "after replay", "0"],
};

/* ---- Component ---------------------------------------------------------- */

export default function IntegrationLab() {
  const sim = useSimulation(STEPS);
  const [evId, setEvId] = useState<EvId>("payment");
  const [c, setCond] = useState<Cond>("ratelimit");
  const [replayed, setReplayed] = useState(false);
  const [view, setView] = useState<"inspect" | "code">("inspect");
  const [tview, setTview] = useState<"map" | "source" | "canonical" | "targets">("map");
  const [resume, setResume] = useState(false);

  const i = sim.index;
  const p = sim.progress;
  const ev = EVENTS[evId];
  const [A, B] = ev.targets;
  const src = SYS[ev.source];
  const drift = c === "drift";
  const parked = drift && !replayed;

  // Replaying from the DLQ re-runs the queue side of the story from step 6.
  const { play } = sim;
  useEffect(() => {
    if (resume && i === 5) {
      setResume(false);
      play();
    }
  }, [resume, i, play]);
  const replay = () => {
    setReplayed(true);
    sim.go(5);
    setResume(true);
  };

  const seen = (step: number) => step < i || (step === i && p >= 0.5);
  const stopAt = c === "badsig" ? 2 : c === "duplicate" ? 3 : parked ? 5 : 99;
  const skipped = (k: number) => k > stopAt && k < 8;
  const okStep: [number, number] = c === "duplicate" ? [-1, -1] : stopAt < 99 ? [99, 99] : c === "ratelimit" ? [7, 6] : c === "timeout" ? [6, 7] : [6, 6];
  const applied = (k: number) => okStep[k] < 0 || seen(okStep[k]);

  const payload = drift ? edit(ev.payload, ev.unknown, replayed ? undefined : ev.missing) : ev.payload;
  const canonical = parked ? edit(ev.canonical, undefined, ev.missingCanon) : ev.canonical;
  const bytes = JSON.stringify(payload).length;
  const tHdr = c === "duplicate" ? T + 30 : T;
  const expected = c === "duplicate" ? ev.sigs[2] : ev.sigs[0];
  const received = c === "badsig" ? ev.sigs[1] : expected;
  const rows = ledger(ev, c, replayed);
  const verdict: [string, Tone] = drift && replayed ? ["Replayed from the DLQ · delivered", "ok"] : VERDICT[c];
  const metrics = METRICS[drift && replayed ? "replayed" : c];

  const srcAck = c === "badsig" ? (i >= 2 ? "401 rejected" : null) : c === "duplicate" ? (i >= 3 ? "200 duplicate" : null) : i >= 4 ? "202 accepted" : null;

  /** A system's rows as they stand at this point: [label, before, now, changed]. */
  const stateOf = (sys: Sys): [string, string, string, boolean][] => {
    const st = ev.state[sys].rows;
    const k = ev.targets.indexOf(sys);
    const rowsNow = st.map(([l, b, a]): [string, string, string, boolean] => {
      const on = k >= 0 && applied(k);
      return [l, b, on ? a : b, on && a !== b];
    });
    if (sys === ev.source) rowsNow.push(["hub response", "—", srcAck ?? (i === 0 ? "—" : "awaiting…"), false]);
    return rowsNow;
  };

  const stageTone = (k: number): Tone | "skip" => {
    if (skipped(k)) return "skip";
    if (k === stopAt) return c === "duplicate" ? "info" : "err";
    if (k === 6 && (c === "ratelimit" || c === "timeout")) return "warn";
    if (k >= 8 && stopAt < 99) return c === "duplicate" ? "info" : parked ? "warn" : "err";
    return "ok";
  };

  const wire = (sys: Sys): { tone: Tone; flow?: boolean; dir?: "in" } => {
    if (sys === ev.source) {
      const bad: Tone = c === "badsig" && i >= 2 ? "err" : c === "duplicate" && i >= 3 ? "info" : i > 4 ? "ok" : "run";
      return { tone: i === 0 ? "idle" : bad, flow: i >= 1 && i <= 4 && bad === "run", dir: "in" };
    }
    const k = ev.targets.indexOf(sys);
    if (k < 0 || i < 6 || skipped(6)) return { tone: "idle" };
    if (applied(k)) return { tone: "ok", flow: i <= 7 };
    const failing = (c === "ratelimit" && k === 0) || (c === "timeout" && k === 1);
    return { tone: failing ? "warn" : "run", flow: i <= 7 };
  };

  const HUB = ["listening · 8 subscriptions", `receiving POST /hooks/${ev.source}`, c === "badsig" ? "rejected · 401" : "verifying HMAC-SHA256", c === "duplicate" ? "duplicate · answered 200" : "checking idempotency", "202 sent · queued", parked ? "invalid · moved to DLQ" : `mapping ${ev.type} v12`, "calling 2 targets", c === "ratelimit" || c === "timeout" ? "retrying with backoff" : "no retries needed", "state consistent", "trace closed"];
  const hubText = skipped(i) || (i > stopAt && stopAt < 99) ? (c === "badsig" ? "rejected · 401" : c === "duplicate" ? "duplicate · answered 200" : "1 message in DLQ") : HUB[i];

  const status = sim.playing ? `${i + 1}/${STEPS.length} · ${STEPS[i].short}` : sim.done ? verdict[0] : `Paused · step ${i + 1}`;
  const statusTone: Tone = sim.playing ? "run" : sim.done ? verdict[1] : "idle";

  const send = () => {
    setReplayed(false);
    sim.replay();
  };
  const replayBtn = (
    <button type="button" className={`${d.btn} ${s.replay}`} onClick={replay}>Replay from DLQ</button>
  );

  /* ---- Views, one per stage ---- */

  const skipView = () => (
    <div className={s.skip} data-tone={c === "duplicate" ? "info" : parked ? "warn" : "err"}>
      <b>Not reached</b>
      <p>
        {c === "badsig"
          ? "The request was rejected at signature verification with 401. Nothing was parsed, queued, transformed or sent, so no system changed."
          : c === "duplicate"
            ? `${ev.evt} was already processed. The hub answered 200 at the idempotency check and stopped: no transform, no target call, no second write.`
            : `Mapping failed validation, so the message is parked in the dead-letter queue with its issues. Neither ${SYS[A].name} nor ${SYS[B].name} was called.`}
      </p>
      {parked && replayBtn}
    </div>
  );

  const reqHeaders: [string, string][] = [
    ["content-type", "application/json"],
    ["user-agent", `${ev.source}-webhooks/2.3`],
    ["webhook-id", ev.evt],
    ["webhook-timestamp", String(tHdr)],
    ["webhook-signature", `v1,${received}`],
    ["content-length", String(bytes)],
  ];

  const attempt1 = (k: 0 | 1): { head: string; label: string; tone: Tone; lines: string[]; body?: Obj } => {
    if (c === "ratelimit" && k === 0) return { head: "HTTP/2 429", label: "Too many requests", tone: "warn", lines: ["retry-after: 2", "x-ratelimit-remaining: 0"], body: { error: "rate_limited" } };
    if (c === "timeout" && k === 1) return { head: "no response", label: "Timed out", tone: "err", lines: ["AbortSignal.timeout(8000) fired at 8 000 ms", "retry is safe: same idempotency key"] };
    const call = ev.calls[k];
    return { head: `HTTP/2 ${call.ok}`, label: call.ok === 201 ? "Created" : "OK", tone: "ok", lines: [`x-request-id: ${ev.targets[k]}_req_${k ? "9b20" : "4e71"}`], body: call.res };
  };

  const callCard = (k: 0 | 1) => {
    const t = ev.targets[k];
    const call = ev.calls[k];
    const r = attempt1(k);
    return (
      <div className={s.call} key={t}>
        <Inspector
          label={`Request to ${SYS[t].name}`}
          head={`${call.method} https://${SYS[t].host}${call.path}`}
          headers={[
            ["authorization", "Bearer eyJhbGciOiJSUzI1NiIs… (redacted)"],
            ["idempotency-key", `${ev.evt}:${t}`],
            ["x-correlation-id", ev.evt],
          ]}
          body={j(call.body)}
        />
        <div className={s.resp} data-tone={r.tone}>
          <div>
            <code>{r.head}</code>
            <Status tone={r.tone}>{r.label}</Status>
          </div>
          {r.lines.map((l) => (
            <small key={l}>{l}</small>
          ))}
          {r.body && <code className={s.respBody}>{JSON.stringify(r.body)}</code>}
        </div>
        <p className={s.tok}>OAuth client credentials · scope <code>{call.scope}</code> · cached token, 57 min left</p>
      </div>
    );
  };

  const bucket = (k: 0 | 1) => {
    const t = ev.targets[k];
    const [cap, rate] = SYS[t].bucket;
    const used = c === "ratelimit" && k === 0 ? 2 : c === "timeout" && k === 1 ? 3 : 1;
    const note = c === "ratelimit" && k === 0 ? "Paused 2.0 s by Retry-After, then 1 token for attempt 2" : c === "timeout" && k === 1 ? "3 tokens over 11.6 s, one per attempt" : "1 token, answered first time";
    return (
      <div className={s.bucket} key={t} data-tone={used > 1 ? "warn" : "ok"}>
        <div>
          <b>{SYS[t].name}</b>
          <span>{cap} tokens · refills {rate}/s</span>
        </div>
        <div className={s.cells} role="img" aria-label={`${cap - used} of ${cap} tokens left`}>
          {Array.from({ length: cap }, (_, n) => (
            <i key={n} data-on={n < cap - used ? "" : undefined} />
          ))}
        </div>
        <small>{note}</small>
      </div>
    );
  };

  const retryRows: [string, string, string, string][] =
    c === "ratelimit"
      ? [
          ["1", clock(40), "429 · retry-after: 2", "wait 2 000 ms (server-specified)"],
          ["2", clock(2071), `${ev.calls[0].ok} · 138 ms`, "done"],
        ]
      : c === "timeout"
        ? [
            ["1", clock(44), "timeout · 8 000 ms", "wait 1 000 + 370 jitter = 1 370 ms"],
            ["2", clock(9414), "503 · 87 ms", "wait 2 000 + 140 jitter = 2 140 ms"],
            ["3", clock(11641), `${ev.calls[1].ok} · 101 ms`, "done"],
          ]
        : [];

  const mapRows = ev.map.map(([path, rule, canon, dest]) => {
    const miss = drift && path === ev.missing;
    const v = miss && !replayed ? "absent" : short(get(payload, path));
    return { path, v: miss && replayed ? `${v} (refetched)` : v, rule: miss && !replayed ? "required" : rule, canon, cv: miss && !replayed ? "—" : short(get(ev.canonical, canon)), dest: miss && !replayed ? "→ DLQ" : dest, tone: (miss ? (replayed ? "ok" : "err") : undefined) as Tone | undefined };
  });
  if (drift) mapRows.push({ path: ev.unknown[0], v: short(ev.unknown[1]), rule: "not in mapping v12", canon: "—", cv: "—", dest: "ignored · logged as drift", tone: "warn" });

  const views: (() => ReactNode)[] = [
    () => (
      <div className={s.two}>
        <Inspector label="Source event" head={`${src.name} emits ${ev.type}`} status="raised" tone="run" body={j(payload)} />
        {/* Tables can scroll sideways on a phone: the box is a focusable, named region. */}
        <div className={s.box} tabIndex={0} role="region" aria-label="Hub subscriptions">
          <h5>Hub subscriptions</h5>
          <table className={s.tbl}>
            <thead><tr><th>event</th><th>from</th><th>delivered to</th></tr></thead>
            <tbody>
              {EV_IDS.map((id) => (
                <tr key={id} data-on={id === evId ? "" : undefined}>
                  <td>{EVENTS[id].type}</td><td>{SYS[EVENTS[id].source].name}</td><td>{EVENTS[id].targets.map((t) => SYS[t].name).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={s.note}><code>{ev.type}</code> matches 2 subscriptions: {SYS[A].name} and {SYS[B].name}. Each has its own mapping, credentials and retry budget.</p>
        </div>
      </div>
    ),
    () => (
      <div className={s.two}>
        <Inspector label="Inbound request" head={`POST https://hub.example.com/hooks/${ev.source}`} headers={reqHeaders} body={j(payload)} />
        <div className={s.box}>
          <h5>Read before parsing</h5>
          <dl className={s.defs}>
            <dt>webhook-id</dt><dd>The idempotency key: one event, one effect.</dd>
            <dt>webhook-timestamp</dt><dd>Replay window of 300 s.</dd>
            <dt>webhook-signature</dt><dd>HMAC-SHA256 over id, timestamp and body.</dd>
            <dt>raw body</dt><dd>{bytes} bytes kept exactly as sent until verified.</dd>
          </dl>
          {c === "duplicate" && <p className={s.note} data-tone="info">Same webhook-id as 30 s ago: the source did not see our first answer and delivered again.</p>}
        </div>
      </div>
    ),
    () => {
      const bad = c === "badsig";
      const checks: [string, ReactNode, Tone][] = [
        ["Raw body", `${bytes} bytes, verified before JSON.parse`, "ok"],
        ["Timestamp tolerance", `|now − ${tHdr}| = 0.4 s ≤ 300 s`, "ok"],
        ["Expected signature", <>HMAC-SHA256(secret[{ev.source}], &quot;{ev.evt}.{tHdr}.&lt;body&gt;&quot;) = {clip(expected)}</>, "ok"],
        ["Constant-time compare", `received ${clip(received)} ${bad ? "≠" : "="} expected`, bad ? "err" : "ok"],
      ];
      const shown = i === 2 ? Math.max(1, portion(4, p * 1.3)) : 4;
      return (
        <div className={s.two}>
          <ol className={s.checks} aria-label="Signature verification">
            {checks.map(([name, detail, tone], n) => (
              <li key={name} data-tone={tone} data-hidden={n >= shown ? "" : undefined}>
                <span className={s.ck} aria-hidden="true">{tone === "ok" ? "✓" : "✕"}</span>
                <b>{name}</b>
                <code>{detail}</code>
              </li>
            ))}
          </ol>
          {bad ? (
            <Inspector label="Response" head="HTTP/2 401" status="Unauthorized" tone="err" headers={[["content-type", "application/problem+json"]]} body={j({ type: "https://hub.example.com/problems/signature", title: "signature mismatch", status: 401 })} />
          ) : (
            <div className={s.box}>
              <h5>Result</h5>
              <p className={s.note} data-tone="ok">Signature valid: sent by {src.name}, unchanged in transit, inside the replay window.</p>
              <p className={s.note}>A stale timestamp, an altered byte or the wrong secret all end here with 401. The compare runs in constant time, so response timing reveals nothing about the expected value.</p>
            </div>
          )}
        </div>
      );
    },
    () => {
      const dup = c === "duplicate";
      const sql = `insert into inbound_events (event_id, source)\nvalues ('${ev.evt}', '${ev.source}')\non conflict (event_id) do nothing;\n-- changes: ${dup ? "0  (received 09:33:20.000, done 09:33:20.182)" : "1  (first delivery)"}`;
      return (
        <div className={s.two}>
          <div className={s.box} data-flush=""><CodeView code={sql} lang="sql" numbers={false} label="Idempotency insert" wrap /></div>
          {dup ? (
            <Inspector label="Response" head="HTTP/2 200" status="Duplicate" tone="info" body={j({ status: "duplicate", id: ev.evt })} />
          ) : (
            <div className={s.box}>
              <h5>First delivery</h5>
              <p className={s.note} data-tone="ok"><code>{ev.evt}</code> is new: continue.</p>
              <p className={s.note}>The unique key makes the check atomic. Any redelivery of this id is answered 200 with no side effects, however many arrive at once.</p>
            </div>
          )}
        </div>
      );
    },
    () => (
      <div className={s.two}>
        <Inspector label="Response to the source" head="HTTP/2 202" status="Accepted" tone="ok" headers={[["content-type", "application/json"], ["x-request-id", "req_4c1d9e"]]} body={j({ received: true, id: ev.evt })} />
        <div className={s.stack}>
          <Inspector label="Queue message" head="queue hub-events · send" body={j({ source: ev.source, id: ev.evt, raw: `<${bytes} bytes>` })} />
          <p className={s.note}>The source has its answer in 14 ms. Slow or failing targets are handled from the queue, so they can never make the source time out and redeliver.</p>
        </div>
      </div>
    ),
    () => (
      <div className={s.transform}>
        <Tabs
          size="sm"
          label="Transformation views"
          value={tview}
          onChange={setTview}
          tabs={[{ id: "map", label: "field map" }, { id: "source", label: "source" }, { id: "canonical", label: "canonical" }, { id: "targets", label: "targets" }]}
        />
        <div className={s.tbody}>
          {tview === "map" && (
            <table className={s.tbl} data-map="">
              <thead><tr><th>source field</th><th>value</th><th>rule</th><th>canonical</th><th>lands in</th></tr></thead>
              <tbody>
                {mapRows.map((r) => (
                  <tr key={r.path} data-tone={r.tone}>
                    <td>{r.path}</td><td>{r.v}</td><td>{r.rule}</td>
                    <td>{r.canon} <span>{r.cv}</span></td><td>{r.dest}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tview === "source" && <Inspector label="Source payload" head={`${src.name} wire format`} body={j(payload)} />}
          {tview === "canonical" && <Inspector label="Canonical model" head={`canonical ${ev.type} · schema v3`} status={parked ? "invalid" : "valid"} tone={parked ? "err" : "ok"} body={j(canonical)} />}
          {tview === "targets" && (
            <div className={s.two}>
              {ev.targets.map((t, k) => (
                <Inspector key={t} label={`${SYS[t].name} payload`} head={`${SYS[t].name} · ${ev.calls[k].method}`} body={parked ? "// not built: canonical validation failed" : j(ev.calls[k].body)} />
              ))}
            </div>
          )}
        </div>
        <div className={s.banner} data-tone={parked ? "err" : "ok"}>
          <p>
            {parked ? (
              <>
                Canonical validation failed: <code>{ev.missingCanon}</code> is required. The message moved to the dead-letter queue; <code>{ev.unknown[0]}</code> was ignored.
              </>
            ) : drift ? (
              <>
                Replayed: the hub fetched the authoritative record (<code>{ev.refetch}</code>), the required field is present. <code>{ev.unknown[0]}</code> is still ignored.
              </>
            ) : (
              <>All required canonical fields present · mapping v12 · 2 target payloads built.</>
            )}
          </p>
          {parked && replayBtn}
        </div>
      </div>
    ),
    () => <div className={s.two}>{[callCard(0), callCard(1)]}</div>,
    () => (
      <div className={s.two}>
        <div className={s.stack}>
          <h5 className={s.h5}>Token bucket per target</h5>
          {bucket(0)}
          {bucket(1)}
        </div>
        <div className={s.box} tabIndex={0} role="region" aria-label="Delivery attempts">
          <h5>{retryRows.length ? `Attempts to ${SYS[c === "ratelimit" ? A : B].name}` : "Attempts"}</h5>
          {retryRows.length ? (
            <table className={s.tbl}>
              <thead><tr><th>#</th><th>sent</th><th>result</th><th>next</th></tr></thead>
              <tbody>
                {retryRows.map((r, n) => (
                  <tr key={r[0]} data-tone={n === retryRows.length - 1 ? "ok" : "warn"} data-hidden={i === 7 && n >= Math.max(1, portion(retryRows.length, p * 1.4)) ? "" : undefined}>
                    {r.map((x, m) => (
                      <td key={m}>{x}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className={s.note} data-tone="ok">Both targets answered on the first attempt. Nothing to retry.</p>
          )}
          <p className={s.note}>Policy: up to 5 attempts, 8 s timeout each. Only 429, 5xx and timeouts are retried; Retry-After wins over backoff; any other 4xx goes straight to the DLQ. Every retry reuses the idempotency key.</p>
        </div>
      </div>
    ),
    () => (
      <div className={s.stack}>
        <table className={s.tbl} data-state="">
          <thead><tr><th>system</th><th>field</th><th>before</th><th>now</th></tr></thead>
          <tbody>
            {ORDER.flatMap((sys) =>
              stateOf(sys).map(([l, b, now, ch]) => (
                <tr key={sys + l} data-tone={ch ? "ok" : undefined}><td>{SYS[sys].name}</td><td>{l}</td><td>{b}</td><td>{now}</td></tr>
              )),
            )}
          </tbody>
        </table>
        <p className={s.note} data-tone={verdict[1]}>
          {c === "badsig"
            ? "No writes. Every system keeps its previous state."
            : c === "duplicate"
              ? "Values were written once, by delivery 1. Delivery 2 changed nothing."
              : parked
                ? "No writes until the message is replayed from the DLQ."
                : `2 writes, one per target, each keyed ${ev.evt}:<target>. Every changed field traces back to one row of the field map.`}
        </p>
      </div>
    ),
    () => (
      <div className={s.stack}>
        <div className={s.metrics}>
          <Metric label="End to end" value={metrics[0]} delta={drift && replayed ? "replay to last write" : "first byte to last write"} tone={verdict[1]} />
          <Metric label="HTTP attempts" value={metrics[1]} delta={metrics[2]} />
          <Metric label="Writes" value={metrics[3]} delta={metrics[4]} />
          <Metric label="Dead letters" value={metrics[5]} delta="hub-events-dlq" tone={metrics[5] === "0" ? "ok" : "warn"} />
        </div>
        {parked ? (
          <div className={s.dlq}>
            <code>{j({ id: ev.evt, source: ev.source, issue: `${ev.missingCanon}: Required`, parked_at: clock(24) })}</code>{replayBtn}</div>
        ) : (
          <p className={s.note} data-tone={verdict[1]}>
            {c === "badsig"
              ? `Security log: 2 signature failures from ${src.name} in 60 s. On-call is paged at 5; the secret is checked against the rotation schedule.`
              : c === "duplicate"
                ? `Trace closed. The source got a 200, so it stops retrying ${ev.evt}.`
                : `Idempotency record ${ev.evt} marked done at ${clock(drift ? 465222 : c === "normal" ? 182 : c === "ratelimit" ? 2209 : 11742)}. Trace closed.`}
          </p>
        )}
      </div>
    ),
  ];

  const sysCard = (sys: Sys) => {
    const role = sys === ev.source ? "source" : ev.targets.includes(sys) ? "target" : "idle";
    const w = wire(sys);
    const emits = EV_IDS.filter((id) => EVENTS[id].source === sys);
    const gets = EV_IDS.filter((id) => EVENTS[id].targets.includes(sys));
    return (
      <article key={sys} className={s.card} data-sys={sys} data-role={role} data-tone={role === "idle" ? undefined : w.tone} aria-label={`${SYS[sys].name}, ${role === "idle" ? "not subscribed to this event" : role}`}>
        <header>
          <b>{SYS[sys].name}</b>
          <span>{role === "idle" ? "not subscribed" : role}</span>
        </header>
        <ul className={s.subs} aria-label="Subscriptions">
          {emits.map((id) => (
            <li key={id} data-on={id === evId ? "" : undefined}>
              <i aria-hidden="true">↑</i>
              <span className={d.sr}>sends </span>
              {EVENTS[id].type}
            </li>
          ))}
          {gets.map((id) => (
            <li key={id} data-on={id === evId ? "" : undefined}>
              <i aria-hidden="true">↓</i>
              <span className={d.sr}>receives </span>
              {EVENTS[id].type}
            </li>
          ))}
        </ul>
        <div className={s.rec}>{ev.state[sys].rec}</div>
        <dl className={s.kv}>
          {stateOf(sys).map(([l, b, now, ch]) => (
            <div key={l} data-changed={ch ? "" : undefined}>
              <dt>{l}</dt>
              <dd>
                {now}
                <small aria-hidden={!ch}>was {b}</small>
              </dd>
            </div>
          ))}
        </dl>
      </article>
    );
  };

  const POS: Record<Sys, [number, number]> = { payments: [25, 22], crm: [75, 22], helpdesk: [25, 78], erp: [75, 78] };
  const dlqCount = parked && i >= 5 ? 1 : 0;

  return (
    <DemoFrame
      label="Integration demonstration: four systems exchanging signed events through an integration hub"
      title="integration-hub"
      path={[ev.type, CONDS.find((x) => x.id === c)?.label.toLowerCase() ?? c]}
      status={status}
      tone={statusTone}
      sim={sim}
      toolbar={
        <div className={s.tools}>
          <div className={s.tool}>
            <span className={s.tbLabel}>Event</span>
            <Segmented
              label="Example event"
              options={EV_IDS.map((id) => ({ id, label: EVENTS[id].type }))}
              value={evId}
              onChange={(v) => {
                setEvId(v);
                setReplayed(false);
              }}
            />
          </div>
          <div className={s.tool}>
            <span className={s.tbLabel}>Condition</span>
            <Segmented
              label="Delivery condition"
              options={CONDS}
              value={c}
              onChange={(v) => {
                setCond(v);
                setReplayed(false);
              }}
            />
          </div>
          <button type="button" className={`${d.btn} ${s.send}`} data-primary="" onClick={send}>Send event</button>
        </div>
      }
    >
      <div className={s.lab}>
        <div className={s.map} role="group" aria-label="Connected systems, their subscriptions and current state">
          <svg className={s.wires} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {ORDER.map((sys) => {
              const w = wire(sys);
              return <line key={sys} x1="50" y1="50" x2={POS[sys][0]} y2={POS[sys][1]} data-tone={w.tone} data-flow={w.flow ? "" : undefined} data-dir={w.dir} />;
            })}
          </svg>
          {ORDER.slice(0, 2).map(sysCard)}
          <div className={s.hub} data-tone={stopAt <= i ? (c === "duplicate" ? "info" : parked ? "warn" : "err") : sim.done ? "ok" : "run"}>
            <div className={s.hubTop}>
              <b>Integration hub</b>
              <span>Worker · Queue · D1</span>
            </div>
            <code className={s.hubNow}>{hubText}</code>
            <div className={s.hubFoot}>
              <span data-tone={dlqCount ? "warn" : "idle"}>DLQ {dlqCount}</span>
              {parked && i >= 5 ? replayBtn : <span>idempotency · 72 h</span>}
            </div>
          </div>
          {ORDER.slice(2).map(sysCard)}
        </div>

        <div className={s.right}>
          <ol className={s.strip} aria-label="Delivery stages">
            {STEPS.map((st, k) => {
              const state = k < i ? "done" : k === i ? "now" : "next";
              const tone = stageTone(k);
              return (
                <li key={st.id} data-state={state} data-tone={state === "next" ? undefined : tone === "skip" ? "idle" : tone} data-skip={tone === "skip" ? "" : undefined}>
                  <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined} aria-label={`${k + 1}. ${st.label}${tone === "skip" ? " (not reached)" : ""}`}>
                    <span>{pad(k + 1)}</span>
                    {st.short}
                    {k === i && sim.playing && <i style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ol>

          <section className={s.view} aria-label={STEPS[i].label}>
            <div className={s.vhead}>
              <h4><span>{pad(i + 1)}</span> {STEPS[i].label}</h4>
              <Tabs size="sm" label="Inspector mode" value={view} onChange={setView} tabs={[{ id: "inspect", label: "inspect" }, { id: "code", label: i <= 4 ? "inbound.ts" : "consume.ts" }]} />
            </div>
            <div className={s.vbody} role="tabpanel" aria-label={view === "code" ? "Hub source" : "Inspector"}>
              {view === "code" ? <CodeView code={i <= 4 ? INBOUND : CONSUME} mark={MARKS[i]} label={i <= 4 ? "inbound.ts" : "consume.ts"} /> : skipped(i) ? skipView() : views[i]()}
            </div>
          </section>

          <section className={s.ledger} aria-label="Delivery ledger">
            <h5 className={s.h5}>Delivery ledger <span>{ev.evt}</span></h5>
            <div className={s.lscroll} tabIndex={0} role="region" aria-label="Delivery ledger rows (scrollable)">
              <table className={s.ltbl}>
                <thead><tr><th>time</th><th>hop</th><th>request</th><th>status</th><th>try</th><th>took</th></tr></thead>
                <tbody>
                  {rows.map((r, n) => {
                    const hidden = !r.old && !seen(r.step);
                    return (
                      <tr key={n} data-tone={r.tone} data-old={r.old ? "" : undefined} data-hidden={hidden ? "" : undefined} aria-hidden={hidden || undefined}>
                        <td>{clock(r.at)}</td><td>{r.hop}</td><td>{r.req}</td><td><b>{r.code}</b></td><td>{r.n}</td><td>{r.ms}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {rows.every((r) => !r.old && !seen(r.step)) && <p className={s.lempty}>No attempts yet · send the event to fill the ledger.</p>}
            </div>
          </section>
        </div>
      </div>
      <p className={d.sr}>Choose an event and a condition, then send it. The stage buttons jump to any point; the inspector, the systems and the ledger all follow the same delivery.</p>
    </DemoFrame>
  );
}
