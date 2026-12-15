/*
 * RouteFork's graph and its four example runs. One workflow, four incoming
 * requests: each takes its own route through the same graph. Synthetic:
 * invented companies and people, .example domains, example values.
 */

export type NodeId = "req" | "enrich" | "classify" | "review" | "deal" | "draft" | "send" | "handoff";
export type NState = "idle" | "running" | "waiting" | "failed" | "retrying" | "done" | "skipped";
export type Tone = "ok" | "warn" | "bad" | "info" | undefined;

/** `fn` is the step's name in the builder; `props` is its configuration, shown in the properties rail. */
export type GNode = { id: NodeId; kind: string; title: string; meta: string; glyph: "in" | "tool" | "model" | "person" | "action"; fn: string; props: [string, string][] };

export const NODES: GNode[] = [
  { id: "req", kind: "Trigger", title: "Request in", meta: "Form, email or chat", glyph: "in", fn: "request_in", props: [["Channels", "Form, email, chat"], ["Schema", "request.v3"], ["Dedupe key", "email + domain"]] },
  { id: "enrich", kind: "Tool", title: "Enrich and dedupe", meta: "CRM and company data", glyph: "tool", fn: "enrich_and_dedupe", props: [["Sources", "CRM, company data"], ["Timeout", "8 s"], ["On error", "Retry 3 · backoff ×2"]] },
  { id: "classify", kind: "Model", title: "Classify intent", meta: "Schema-checked output", glyph: "model", fn: "classify_intent", props: [["Output", "intent, value, confidence"], ["Schema", "Checked before routing"], ["Branches", "high value · routine"]] },
  { id: "review", kind: "Person", title: "Owner reviews", meta: "Approve or edit in chat", glyph: "person", fn: "owner_review", props: [["Where", "#sales-review"], ["Owner", "Mara"], ["Can", "Approve, edit, reject"]] },
  { id: "deal", kind: "Action", title: "Create deal, book call", meta: "CRM and calendar", glyph: "action", fn: "create_deal", props: [["Systems", "CRM, calendar"], ["On error", "Retry 3 · backoff ×2"], ["Then", "Hand to an owner"]] },
  { id: "draft", kind: "Model", title: "Draft answer", meta: "Grounded in your docs", glyph: "model", fn: "draft_answer", props: [["Grounding", "Help docs only"], ["Citations", "Required"], ["Tone", "House style"]] },
  { id: "send", kind: "Action", title: "Send and log", meta: "Email and help desk", glyph: "action", fn: "send_and_log", props: [["Channels", "Email, help desk"], ["Logs to", "The ticket"], ["Status", "Set to solved"]] },
  { id: "handoff", kind: "Person", title: "Hand to a named owner", meta: "Context and error attached", glyph: "person", fn: "handoff", props: [["Rota", "RevOps"], ["Attaches", "Reasoning, deal, error"], ["Response", "Within 4 h"]] },
];

export type EdgeId = "req-enrich" | "enrich-classify" | "classify-review" | "review-deal" | "classify-draft" | "draft-send" | "deal-handoff";
export const EDGES: { id: EdgeId; from: NodeId; to: NodeId; branch?: "high" | "routine" | "fail" }[] = [
  { id: "req-enrich", from: "req", to: "enrich" },
  { id: "enrich-classify", from: "enrich", to: "classify" },
  { id: "classify-review", from: "classify", to: "review", branch: "high" },
  { id: "review-deal", from: "review", to: "deal", branch: "high" },
  { id: "classify-draft", from: "classify", to: "draft", branch: "routine" },
  { id: "draft-send", from: "draft", to: "send", branch: "routine" },
  { id: "deal-handoff", from: "deal", to: "handoff", branch: "fail" },
];

/** Two compositions: a wide canvas, and an upright one for phones. Units are the SVG viewBox.
    Nodes are `nw` × `nh` boxes centred on `at`; wires run centre to centre beneath them and
    surface at the ports named in `ports`. */
export type Side = "l" | "r" | "t" | "b";
export type Layout = {
  w: number; h: number; nw: number; nh: number;
  at: Record<NodeId, [number, number]>;
  ports: Record<NodeId, { in?: Side; out?: Side }>;
  route: Record<EdgeId, [number, number][]>;
  loops: Partial<Record<NodeId, { c: [number, number][]; at: [number, number]; anchor: "start" | "middle" | "end" }>>;
  forkLabels: [number, number, string, "high" | "routine"][];
  fork: [number, number];
  /** Needle angles at the fork: undecided, high value, routine. */
  needle: [number, number, number];
};

/* A 4 × 3 grid: the request drops into enrichment, the model sits at the centre, and the
   two branches fan out to the right. */
export const WIDE: Layout = {
  w: 1000,
  h: 560,
  nw: 196,
  nh: 104,
  at: { req: [108, 112], enrich: [108, 290], classify: [356, 290], review: [612, 112], deal: [860, 112], draft: [612, 468], send: [860, 468], handoff: [860, 290] },
  ports: { req: { out: "b" }, enrich: { in: "t", out: "r" }, classify: { in: "l", out: "r" }, review: { in: "l", out: "r" }, deal: { in: "l", out: "b" }, draft: { in: "l", out: "r" }, send: { in: "l" }, handoff: { in: "t" } },
  route: {
    "req-enrich": [[108, 112], [108, 290]],
    "enrich-classify": [[108, 290], [356, 290]],
    "classify-review": [[356, 290], [484, 290], [484, 112], [612, 112]],
    "review-deal": [[612, 112], [860, 112]],
    "classify-draft": [[356, 290], [484, 290], [484, 468], [612, 468]],
    "draft-send": [[612, 468], [860, 468]],
    "deal-handoff": [[860, 112], [860, 290]],
  },
  loops: {
    enrich: { c: [[164, 326], [164, 410], [198, 410], [198, 326]], at: [214, 396], anchor: "start" },
    deal: { c: [[940, 92], [996, 92], [996, 136], [940, 136]], at: [976, 200], anchor: "middle" },
  },
  forkLabels: [[484, 200, "high value", "high"], [484, 380, "routine", "routine"]],
  fork: [484, 290],
  needle: [0, -90, 90],
};

export const TALL: Layout = {
  w: 360,
  h: 704,
  nw: 160,
  nh: 88,
  at: { req: [180, 50], enrich: [180, 154], classify: [180, 258], review: [92, 404], draft: [268, 404], deal: [92, 524], send: [268, 524], handoff: [180, 650] },
  ports: { req: { out: "b" }, enrich: { in: "t", out: "b" }, classify: { in: "t", out: "b" }, review: { in: "t", out: "b" }, draft: { in: "t", out: "b" }, deal: { in: "t", out: "b" }, send: { in: "t" }, handoff: { in: "t" } },
  route: {
    "req-enrich": [[180, 50], [180, 154]],
    "enrich-classify": [[180, 154], [180, 258]],
    "classify-review": [[180, 258], [180, 336], [92, 336], [92, 404]],
    "review-deal": [[92, 404], [92, 524]],
    "classify-draft": [[180, 258], [180, 336], [268, 336], [268, 404]],
    "draft-send": [[268, 404], [268, 524]],
    "deal-handoff": [[92, 524], [92, 588], [180, 588], [180, 650]],
  },
  loops: { enrich: { c: [[252, 136], [306, 136], [306, 172], [252, 172]], at: [354, 130], anchor: "end" } },
  forkLabels: [[110, 336, "high value", "high"], [242, 336, "routine", "routine"]],
  fork: [180, 336],
  needle: [90, 180, 0],
};

export type FBeat = {
  id: string;
  label: string;
  dur: number;
  /** A packet travels this edge at the start of the beat. */
  edge?: EdgeId;
  /** A packet circles this node's retry loop during the beat. */
  loop?: NodeId;
  /** Node states while the beat plays, and once it has. */
  run?: Partial<Record<NodeId, [NState, string]>>;
  end?: Partial<Record<NodeId, [NState, string]>>;
  /** The fork is decided in this beat. */
  route?: "high" | "routine";
  /** The model's reasoning becomes visible in this beat. */
  reason?: boolean;
  log?: [number, string, Tone?][];
  /** What the node hands on, shown in the inspector. */
  io?: { node: string; rows: [string, string][] };
};

export type Run = {
  id: string;
  chip: string;
  from: string;
  org: string;
  via: string;
  message: string;
  intent: string;
  confidence: number;
  reasons: string[];
  routeText: string;
  outcome: string;
  outcomeTone: "ok" | "warn";
  beats: FBeat[];
};

const ARRIVE = (via: string, org: string): FBeat => ({
  id: "arrive", label: "Request arrives", dur: 1.8,
  run: { req: ["running", `Received via ${via.toLowerCase()}`] }, end: { req: ["done", `Received via ${via.toLowerCase()}`] },
  log: [[0.3, `request.received · ${via.toLowerCase()}`]],
  io: { node: "request.received", rows: [["channel", `"${via.toLowerCase()}"`], ["from", `"${org}"`], ["language", '"en"']] },
});

export const RUNS: Run[] = [
  {
    id: "lead",
    chip: "High-value lead",
    from: "Priya Nair",
    org: "Lumen Freight",
    via: "Website chat",
    message: "We run three warehouses, about 200 people. We'd like to pilot automated order follow-ups next quarter. Could we talk pricing this week?",
    intent: "sales_lead",
    confidence: 0.93,
    reasons: ["Names a budget window and a timeline", "Company of about 200 across three sites", "Asks for pricing and a call"],
    routeText: "High value → owner reviews first",
    outcome: "Deal created and call booked, after the owner approved",
    outcomeTone: "ok",
    beats: [
      ARRIVE("Website chat", "Lumen Freight"),
      { id: "enrich", label: "Enrich and dedupe", dur: 2.4, edge: "req-enrich", run: { enrich: ["running", "Looking up lumen-freight.example"] }, end: { enrich: ["done", "Company found · 1 duplicate merged"] }, io: { node: "enrich_and_dedupe", rows: [["company", '"Lumen Freight"'], ["staff", '"180–220"'], ["duplicates_merged", "1"]] }, log: [[0.4, "crm.search · 2 matches → merged", "warn"], [0.85, "company · logistics · 180–220 staff", "ok"]] },
      { id: "classify", label: "Model classifies intent", dur: 3.6, edge: "enrich-classify", reason: true, run: { classify: ["running", "Reading the request and account"] }, end: { classify: ["done", "sales_lead · confidence 0.93"] }, io: { node: "classify_intent", rows: [["intent", '"sales_lead"'], ["value", '"high"'], ["confidence", "0.93"], ["schema", '"valid"']] }, log: [[0.85, "model.classify → sales_lead · 0.93", "info"]] },
      { id: "fork", label: "Route: high value", dur: 2.4, edge: "classify-review", route: "high", end: { draft: ["skipped", "Not on this route"], send: ["skipped", "Not on this route"] }, log: [[0.5, "route → high value · owner review"]] },
      { id: "review", label: "Owner reviews in chat", dur: 3.8, run: { review: ["waiting", "Waiting on Mara in #sales-review"] }, end: { review: ["done", "Approved by Mara · 1 edit"] }, io: { node: "owner_review", rows: [["owner", '"mara"'], ["decision", '"approve"'], ["edits", "1"]] }, log: [[0.15, "approval.request → @mara", "warn"], [0.9, "approved · greeting edited", "ok"]] },
      { id: "deal", label: "Deal created, call booked", dur: 2.8, edge: "review-deal", run: { deal: ["running", "Creating deal · finding a slot"] }, end: { deal: ["done", "Deal D-3107 · call Thu 10:30"] }, io: { node: "create_deal", rows: [["deal", '"D-3107"'], ["stage", '"discovery"'], ["call", '"Thu 10:30"']] }, log: [[0.5, "crm.deals.create · D-3107", "ok"], [0.9, "calendar.insert · Thu 10:30", "ok"]] },
      { id: "done", label: "Done · logged", dur: 3.2, log: [[0.3, "run complete · 6 steps logged", "ok"]] },
    ],
  },
  {
    id: "question",
    chip: "Routine question",
    from: "Jo Okafor",
    org: "Brindlemoor Supply",
    via: "Email",
    message: "Does your help desk integration work with Zendesk, and do we need an admin login to connect it?",
    intent: "support_question",
    confidence: 0.88,
    reasons: ["Existing customer, open plan", "A how-to question with a documented answer", "No pricing, contract or complaint"],
    routeText: "Routine → drafted from your docs",
    outcome: "Answered with two citations and logged to the ticket",
    outcomeTone: "ok",
    beats: [
      ARRIVE("Email", "Brindlemoor Supply"),
      { id: "enrich", label: "Enrich and dedupe", dur: 2.2, edge: "req-enrich", run: { enrich: ["running", "Looking up brindlemoor.example"] }, end: { enrich: ["done", "Existing customer · no duplicates"] }, io: { node: "enrich_and_dedupe", rows: [["company", '"Brindlemoor Supply"'], ["customer", "true"], ["duplicates_merged", "0"]] }, log: [[0.8, "crm.search · 1 match · customer", "ok"]] },
      { id: "classify", label: "Model classifies intent", dur: 3.4, edge: "enrich-classify", reason: true, run: { classify: ["running", "Reading the request and account"] }, end: { classify: ["done", "support_question · confidence 0.88"] }, io: { node: "classify_intent", rows: [["intent", '"support_question"'], ["value", '"routine"'], ["confidence", "0.88"], ["schema", '"valid"']] }, log: [[0.85, "model.classify → support_question · 0.88", "info"]] },
      { id: "fork", label: "Route: routine", dur: 2.4, edge: "classify-draft", route: "routine", end: { review: ["skipped", "Not on this route"], deal: ["skipped", "Not on this route"] }, log: [[0.5, "route → routine · draft answer"]] },
      { id: "draft", label: "Answer drafted from docs", dur: 3.2, run: { draft: ["running", "Searching help docs · 2 passages"] }, end: { draft: ["done", "Answer drafted · 2 citations"] }, io: { node: "draft_answer", rows: [["citations", '["Zendesk setup", "Roles"]'], ["words", "96"], ["needs_review", "false"]] }, log: [[0.4, "docs.search · Zendesk setup, Roles"], [0.9, "draft · 2 citations · 96 words", "ok"]] },
      { id: "send", label: "Sent and logged", dur: 2.4, edge: "draft-send", run: { send: ["running", "Sending reply"] }, end: { send: ["done", "Sent · logged to ticket #5530"] }, io: { node: "send_and_log", rows: [["sent", "true"], ["ticket", '"#5530"'], ["status", '"solved"']] }, log: [[0.8, "email.send · ticket #5530 updated", "ok"]] },
      { id: "done", label: "Done · logged", dur: 3, log: [[0.3, "run complete · 6 steps logged", "ok"]] },
    ],
  },
  {
    id: "timeout",
    chip: "Tool timeout, retried",
    from: "Sam Patel",
    org: "Halden Home",
    via: "Email",
    message: "Can I change the billing email on our account to finance@halden.example?",
    intent: "account_change",
    confidence: 0.9,
    reasons: ["Sender is a verified account admin", "Change is self-serve in settings", "No refund, cancellation or dispute"],
    routeText: "Routine → drafted from your docs",
    outcome: "Recovered on the first retry, then answered and logged",
    outcomeTone: "ok",
    beats: [
      ARRIVE("Email", "Halden Home"),
      { id: "enrich", label: "Company data times out", dur: 2.4, edge: "req-enrich", run: { enrich: ["running", "Looking up halden.example"] }, end: { enrich: ["failed", "Company data API · timeout after 8 s"] }, io: { node: "enrich_and_dedupe", rows: [["error", '"timeout"'], ["after_ms", "8000"], ["retryable", "true"]] }, log: [[0.9, "enrich.company → timeout after 8 s", "bad"]] },
      { id: "retry", label: "Retried with backoff", dur: 2.8, loop: "enrich", run: { enrich: ["retrying", "Retry 1 of 3 · backoff 2 s"] }, end: { enrich: ["done", "Recovered on retry 1"] }, io: { node: "enrich_and_dedupe", rows: [["company", '"Halden Home"'], ["attempt", "2"], ["duplicates_merged", "0"]] }, log: [[0.2, "retry 1 of 3 · backoff 2 s", "warn"], [0.9, "enrich.company · 200 OK", "ok"]] },
      { id: "classify", label: "Model classifies intent", dur: 3.2, edge: "enrich-classify", reason: true, run: { classify: ["running", "Reading the request and account"] }, end: { classify: ["done", "account_change · confidence 0.90"] }, io: { node: "classify_intent", rows: [["intent", '"account_change"'], ["value", '"routine"'], ["confidence", "0.90"], ["schema", '"valid"']] }, log: [[0.85, "model.classify → account_change · 0.90", "info"]] },
      { id: "fork", label: "Route: routine", dur: 2.4, edge: "classify-draft", route: "routine", end: { review: ["skipped", "Not on this route"], deal: ["skipped", "Not on this route"] }, log: [[0.5, "route → routine · draft answer"]] },
      { id: "draft", label: "Steps drafted from docs", dur: 2.8, run: { draft: ["running", "Searching billing docs"] }, end: { draft: ["done", "Steps drafted · 1 citation"] }, io: { node: "draft_answer", rows: [["citations", '["Billing settings"]'], ["words", "64"], ["needs_review", "false"]] }, log: [[0.9, "draft · 1 citation · 64 words", "ok"]] },
      { id: "send", label: "Sent and logged", dur: 2.4, edge: "draft-send", run: { send: ["running", "Sending reply"] }, end: { send: ["done", "Sent · logged to ticket #5534"] }, io: { node: "send_and_log", rows: [["sent", "true"], ["ticket", '"#5534"'], ["status", '"solved"']] }, log: [[0.8, "email.send · ticket #5534 updated", "ok"]] },
      { id: "done", label: "Done · 1 retry logged", dur: 3, log: [[0.3, "run complete · 1 retry", "ok"]] },
    ],
  },
  {
    id: "handoff",
    chip: "Failure, handed off",
    from: "Dana Ortiz",
    org: "Varnholt Logistics",
    via: "Form",
    message: "We need help automating carrier claims across 40 depots. Budget is approved for Q3 and we'd like to start with a call.",
    intent: "sales_lead",
    confidence: 0.91,
    reasons: ["Budget approved, start date named", "Operation of 40 depots", "Asks for a call"],
    routeText: "High value → owner reviews first",
    outcome: "Calendar kept failing, so Ines owns the booking, with everything attached",
    outcomeTone: "warn",
    beats: [
      ARRIVE("Form", "Varnholt Logistics"),
      { id: "enrich", label: "Enrich and dedupe", dur: 2.2, edge: "req-enrich", run: { enrich: ["running", "Looking up varnholt.example"] }, end: { enrich: ["done", "New company · contact created"] }, io: { node: "enrich_and_dedupe", rows: [["company", '"Varnholt Logistics"'], ["contact", "88214"], ["duplicates_merged", "0"]] }, log: [[0.8, "crm.create · contact 88214", "ok"]] },
      { id: "classify", label: "Model classifies intent", dur: 3.4, edge: "enrich-classify", reason: true, run: { classify: ["running", "Reading the request and account"] }, end: { classify: ["done", "sales_lead · confidence 0.91"] }, io: { node: "classify_intent", rows: [["intent", '"sales_lead"'], ["value", '"high"'], ["confidence", "0.91"], ["schema", '"valid"']] }, log: [[0.85, "model.classify → sales_lead · 0.91", "info"]] },
      { id: "fork", label: "Route: high value", dur: 2.4, edge: "classify-review", route: "high", end: { draft: ["skipped", "Not on this route"], send: ["skipped", "Not on this route"] }, log: [[0.5, "route → high value · owner review"]] },
      { id: "review", label: "Owner reviews in chat", dur: 3.4, run: { review: ["waiting", "Waiting on Mara in #sales-review"] }, end: { review: ["done", "Approved by Mara"] }, io: { node: "owner_review", rows: [["owner", '"mara"'], ["decision", '"approve"'], ["edits", "0"]] }, log: [[0.15, "approval.request → @mara", "warn"], [0.9, "approved · no edits", "ok"]] },
      { id: "deal", label: "Calendar fails", dur: 2.6, edge: "review-deal", run: { deal: ["running", "Deal D-3108 created · booking call"] }, end: { deal: ["failed", "Calendar API · 503 unavailable"] }, io: { node: "create_deal", rows: [["deal", '"D-3108"'], ["calendar", '"503"'], ["retryable", "true"]] }, log: [[0.45, "crm.deals.create · D-3108", "ok"], [0.9, "calendar.insert → 503", "bad"]] },
      { id: "retry", label: "Retried, still failing", dur: 3.2, loop: "deal", run: { deal: ["retrying", "Retry 2 of 3 · backoff 4 s"] }, end: { deal: ["failed", "503 after 3 tries · call not booked"] }, io: { node: "create_deal", rows: [["attempts", "3"], ["last_error", '"503"'], ["next", '"handoff"']] }, log: [[0.2, "retry 2 of 3 · backoff 4 s", "warn"], [0.6, "retry 3 of 3 · backoff 8 s", "warn"], [0.92, "calendar.insert → 503 · giving up", "bad"]] },
      { id: "handoff", label: "Handed to a named owner", dur: 3.2, edge: "deal-handoff", run: { handoff: ["waiting", "Assigning to Ines Varga · RevOps"] }, end: { handoff: ["waiting", "Ines Varga · RevOps owns it"] }, io: { node: "handoff", rows: [["owner", '"Ines Varga"'], ["attached", '["reasoning", "deal", "error"]'], ["sla", '"4h"']] }, log: [[0.4, "handoff → Ines Varga · RevOps", "warn"], [0.85, "attached · reasoning, deal, error", "info"]] },
      { id: "done", label: "Owned by a person", dur: 3, log: [[0.3, "run parked · owner notified", "warn"]] },
    ],
  },
];
