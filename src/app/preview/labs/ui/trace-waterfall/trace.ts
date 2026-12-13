import type { TraceSpan } from "@/labs/ui/trace-waterfall/TraceWaterfall";

/* The demo's trace. Example data: a fictional shop's checkout request with
   made-up services, timings and attributes. Deterministic: the same options
   always build the same spans. With `failure`, the payment call times out
   at 800 ms and is retried after a 150 ms back-off. */

export const SERVICES = {
  edge: { label: "edge gateway" },
  auth: { label: "auth" },
  checkout: { label: "checkout-api" },
  inventory: { label: "inventory" },
  postgres: { label: "postgres" },
  redis: { label: "redis" },
  payments: { label: "payments" },
  queue: { label: "queue" },
};

export function buildTrace({ failure }: { failure: boolean }): TraceSpan[] {
  const pay: TraceSpan[] = failure
    ? [
        {
          id: "pay-1",
          parentId: "order",
          name: "POST /v1/authorisations",
          service: "payments",
          start: 98,
          duration: 800,
          status: "error",
          attributes: { "http.method": "POST", "peer.service": "payments", "retry.attempt": 1, "error.type": "timeout", "error.message": "no response within 800 ms" },
          events: [{ at: 898, name: "client timeout, retry scheduled in 150 ms" }],
        },
        {
          id: "pay-2",
          parentId: "order",
          name: "POST /v1/authorisations",
          service: "payments",
          start: 1048,
          duration: 214,
          retryOf: "pay-1",
          attributes: { "http.method": "POST", "http.status_code": 201, "peer.service": "payments", "retry.attempt": 2, "idempotency.key": "ord_8c41…" },
        },
      ]
    : [
        {
          id: "pay-1",
          parentId: "order",
          name: "POST /v1/authorisations",
          service: "payments",
          start: 98,
          duration: 212,
          attributes: { "http.method": "POST", "http.status_code": 201, "peer.service": "payments", "retry.attempt": 1, "idempotency.key": "ord_8c41…" },
        },
      ];
  const after = pay[pay.length - 1].start + pay[pay.length - 1].duration;
  const end = after + 22;
  return [
    {
      id: "root",
      name: "POST /api/checkout",
      service: "edge",
      start: 0,
      duration: end + 2,
      attributes: { "http.method": "POST", "http.route": "/api/checkout", "http.status_code": 201, "trace.example": true },
    },
    { id: "auth", parentId: "root", name: "verify session", service: "auth", start: 4, duration: 18, attributes: { "auth.method": "session cookie" } },
    { id: "sess", parentId: "auth", name: "GET session:{id}", service: "redis", start: 6, duration: 3, attributes: { "db.system": "redis", "cache.hit": true } },
    {
      id: "order",
      parentId: "root",
      name: "create order",
      service: "checkout",
      start: 24,
      duration: end - 24,
      attributes: { "order.items": 2, "order.currency": "GBP" },
      events: [{ at: 30, name: "validated basket" }],
    },
    { id: "begin", parentId: "order", name: "BEGIN", service: "postgres", start: 26, duration: 2, attributes: { "db.system": "postgresql" } },
    { id: "reserve", parentId: "order", name: "reserve items", service: "inventory", start: 30, duration: 64, attributes: { "inventory.lines": 2 } },
    {
      id: "stock",
      parentId: "reserve",
      name: "UPDATE stock SET reserved = …",
      service: "postgres",
      start: 38,
      duration: 41,
      attributes: { "db.system": "postgresql", "db.operation": "UPDATE", "db.rows_affected": 2 },
    },
    ...pay,
    {
      id: "insert",
      parentId: "order",
      name: "INSERT INTO orders …",
      service: "postgres",
      start: after + 2,
      duration: 9,
      attributes: { "db.system": "postgresql", "db.operation": "INSERT" },
    },
    { id: "commit", parentId: "order", name: "COMMIT", service: "postgres", start: after + 12, duration: 3, attributes: { "db.system": "postgresql" } },
    {
      id: "publish",
      parentId: "root",
      name: "publish order.created",
      service: "queue",
      start: end - 4,
      duration: 5,
      attributes: { "messaging.system": "example queue", "messaging.destination": "order.created" },
    },
  ];
}
