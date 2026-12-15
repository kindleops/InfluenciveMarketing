/* The documents behind the service on this page. Example data throughout. */

export type Col = { name: string; type: string; key?: "pk" | "fk"; note?: string };
export type Table = { id: string; x: number; y: number; w: number; cols: Col[]; index?: string[] };

export const SCHEMA: Table[] = [
  {
    id: "accounts",
    x: 24,
    y: 40,
    w: 250,
    cols: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "tenant_id", type: "uuid", note: "not null" },
      { name: "name", type: "text", note: "not null" },
      { name: "sla_hours", type: "integer", note: "default 24" },
    ],
  },
  {
    id: "users",
    x: 24,
    y: 268,
    w: 250,
    cols: [
      { name: "id", type: "uuid", key: "pk" },
      { name: "tenant_id", type: "uuid", note: "not null" },
      { name: "role", type: "text", note: "check in (…)" },
      { name: "email", type: "citext", note: "unique" },
    ],
  },
  {
    id: "service_requests",
    x: 372,
    y: 40,
    w: 318,
    cols: [
      { name: "id", type: "uuid", key: "pk", note: "gen_random_uuid()" },
      { name: "tenant_id", type: "uuid", note: "row-level security" },
      { name: "account_id", type: "uuid", key: "fk", note: "on delete cascade" },
      { name: "subject", type: "text", note: "3 to 140 chars" },
      { name: "priority", type: "text", note: "low | normal | urgent" },
      { name: "site", type: "text", note: "nullable" },
      { name: "status", type: "text", note: "default 'open'" },
      { name: "created_by", type: "uuid", key: "fk" },
      { name: "created_at", type: "timestamptz", note: "default now()" },
    ],
    index: ["(account_id, created_at desc)", "(tenant_id, status) where status <> 'closed'"],
  },
  {
    id: "outbox",
    x: 822,
    y: 40,
    w: 262,
    cols: [
      { name: "id", type: "bigint", key: "pk", note: "identity" },
      { name: "topic", type: "text", note: "not null" },
      { name: "payload", type: "jsonb", note: "not null" },
      { name: "attempts", type: "integer", note: "default 0" },
      { name: "next_attempt_at", type: "timestamptz" },
      { name: "claimed_at", type: "timestamptz" },
      { name: "delivered_at", type: "timestamptz" },
    ],
    index: ["(id) where delivered_at is null"],
  },
  {
    id: "idempotency_keys",
    x: 822,
    y: 356,
    w: 262,
    cols: [
      { name: "tenant_id", type: "uuid", key: "pk" },
      { name: "key", type: "text", key: "pk" },
      { name: "status", type: "smallint" },
      { name: "body", type: "jsonb" },
      { name: "expires_at", type: "timestamptz", note: "24 h" },
    ],
  },
];

export const OPENAPI = `paths:
  /v1/service-requests:
    post:
      operationId: createServiceRequest
      security: [{ bearer: [requests:write] }]
      parameters:
        - in: header
          name: Idempotency-Key
          required: true
          schema: { type: string, maxLength: 64 }
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: "#/components/schemas/ServiceRequestInput" }
      responses:
        "201": { $ref: "#/components/responses/Created" }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
        "422": { $ref: "#/components/responses/ValidationProblem" }
        "429": { $ref: "#/components/responses/RateLimited" }
components:
  schemas:
    ServiceRequestInput:
      type: object
      required: [accountId, subject]
      additionalProperties: false
      properties:
        accountId: { type: string, format: uuid }
        subject: { type: string, minLength: 3, maxLength: 140 }
        priority: { enum: [low, normal, urgent], default: normal }
        site: { type: string, maxLength: 80 }`;

export const DIFF: { sign: "+" | "-" | " "; text: string }[] = [
  { sign: " ", text: "      required: [accountId, subject]" },
  { sign: " ", text: "      properties:" },
  { sign: "-", text: "        subject: { type: string, minLength: 3 }" },
  { sign: "+", text: "        title: { type: string, minLength: 3 }" },
  { sign: "+", text: "        assignee: { type: string, format: uuid }" },
];

export const DIFF_REPORT: { level: "breaking" | "safe"; text: string }[] = [
  { level: "breaking", text: "request property removed: subject (required)" },
  { level: "breaking", text: "required list names a property that no longer exists" },
  { level: "safe", text: "optional request property added: assignee" },
];

export type Step = { n: string; name: string; sql: string; lock: string; release: 1 | 2 | 3; span: [number, number]; rollback: string };

/** Expand, migrate, contract: replace free-text `site` with a reference to `sites`. */
export const MIGRATION: Step[] = [
  {
    n: "0008",
    name: "Expand: add the new column",
    sql: "alter table service_requests add column site_id uuid;\nalter table service_requests\n  add constraint service_requests_site_id_fkey\n  foreign key (site_id) references sites(id) not valid;",
    lock: "brief: catalog changes only, no table scan; run with a lock timeout",
    release: 1,
    span: [0, 1],
    rollback: "drop column site_id",
  },
  {
    n: "0009",
    name: "Index without blocking writes",
    sql: "create index concurrently service_requests_site_idx\n  on service_requests (site_id);",
    lock: "share update exclusive: reads and writes continue",
    release: 1,
    span: [1, 2],
    rollback: "drop index concurrently",
  },
  {
    n: "job",
    name: "Dual write, then backfill in batches",
    sql: "update service_requests r set site_id = s.id\n  from sites s where s.name = r.site\n  and r.id in (select id … limit 5000);",
    lock: "row locks, 5,000 rows at a time",
    release: 2,
    span: [2, 5],
    rollback: "stop the job; old column still authoritative",
  },
  {
    n: "0010",
    name: "Validate the reference",
    sql: "alter table service_requests\n  validate constraint service_requests_site_id_fkey;",
    lock: "share update exclusive (row share on sites): reads and writes continue",
    release: 2,
    span: [5, 6],
    rollback: "none needed: validation changes no data",
  },
  {
    n: "app",
    name: "Switch reads to site_id",
    sql: "-- release behind a flag; compare both paths\n-- for a day before removing the old read",
    lock: "none",
    release: 3,
    span: [6, 8],
    rollback: "turn the flag off",
  },
  {
    n: "0011",
    name: "Contract: drop the old column",
    sql: "alter table service_requests drop column site;",
    lock: "brief: catalog change only, no rewrite; run with a lock timeout",
    release: 3,
    span: [8, 9],
    rollback: "one way: runs only after a release with no reads of site; a copy is archived first",
  },
];

export const ALERT = `alert: WebhookDeliveryBacklog
expr: max_over_time(outbox_oldest_undelivered_seconds[5m]) > 600
for: 10m
severity: page
owner: integrations on-call
runbook: runbooks/webhook-deliveries.md`;

export const RUNBOOK: { title: string; body: string; code?: string; lang?: "sql" | "text" }[] = [
  {
    title: "Confirm it is the receiver, not us",
    body: "Count what is waiting and how far along its retries are, then read the delivery logs. A run of 503s or timeouts from one host means the partner is down; 4xx means we are sending something it rejects.",
    code: "select attempts, count(*), min(next_attempt_at)\n  from outbox\n where delivered_at is null\n group by attempts order by attempts;",
    lang: "sql",
  },
  {
    title: "Let the backoff work",
    body: "Retries are already scheduled at 30 s, 2 min and 10 min, and every delivery is signed and carries the event id the receiver deduplicates on. Do not replay rows by hand while attempts are pending: that is how duplicates happen.",
  },
  {
    title: "Tell the partner, with evidence",
    body: "Send the request ids, timestamps and the status codes they returned. Their side can verify each delivery with the shared signing key.",
    code: "x-signature: t=1781334068,v1=577c…0086\nx-request-id: req_2acf50",
    lang: "text",
  },
  {
    title: "When they recover, drain and reconcile",
    body: "Rows that reached the dead-letter table are released in id order. A reconciliation job compares their list against ours and reports any gap, in either direction.",
    code: "select id, topic, attempts from outbox\n where delivered_at is null and attempts >= 3\n order by id limit 100;",
    lang: "sql",
  },
];
