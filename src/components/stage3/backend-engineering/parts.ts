import type { NodeId } from "./model";

/*
 * The six kinds of work the page sells, each lettered onto the part of the
 * opening model it builds. The letters are drawn on the model itself (next
 * to each part's label), so the list below the documents refers to the
 * drawing the visitor has already watched rather than to a second one.
 */
export type WorkPart = { mark: string; nodes: NodeId[]; title: string; detail: string; on: string };

export const WORK_PARTS: WorkPart[] = [
  {
    mark: "A",
    nodes: ["edge", "handler"],
    title: "API design and build",
    detail: "REST or GraphQL, contract first: an OpenAPI or typed schema, consistent errors, pagination and versioning, and documentation generated from the same source as the code.",
    on: "Edge and handler",
  },
  {
    mark: "B",
    nodes: ["auth"],
    title: "Authentication and authorization",
    detail: "Sessions, single sign-on or a managed identity provider, with role and tenant permissions enforced on the server and, where useful, in the database itself.",
    on: "Auth",
  },
  {
    mark: "C",
    nodes: ["db"],
    title: "Data modelling and Postgres",
    detail: "Schemas with real constraints and indexes, migrations under version control, queries reviewed against real access patterns, and backups tested by restoring them.",
    on: "Postgres",
  },
  {
    mark: "D",
    nodes: ["relay", "queue", "worker"],
    title: "Background jobs and queues",
    detail: "Email, exports, imports and slow third-party calls moved off the request path, with retries, backoff, idempotency keys and a dead-letter table.",
    on: "Outbox relay, queue and delivery",
  },
  {
    mark: "E",
    nodes: ["receiver"],
    title: "Integrations and webhooks",
    detail: "Payment, CRM, ERP and logistics connections: signatures verified on incoming webhooks, rate limits handled, and reconciliation jobs that catch anything missed.",
    on: "Partner endpoint",
  },
  {
    mark: "F",
    nodes: ["client"],
    title: "Internal tools",
    detail: "Admin panels and back-office tools on the same API and permissions, with an audit log of who changed what, so staff stop working from exports.",
    on: "Caller: a second one, for your staff",
  },
];

/** The letter drawn beside each part of the model. */
export const MARK_OF = Object.fromEntries(WORK_PARTS.flatMap((p) => p.nodes.map((n) => [n, p.mark]))) as Record<NodeId, string>;
