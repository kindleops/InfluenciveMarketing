import type { RunSource, RunStep } from "@/labs/ui/agent-run-log/AgentRunLog";
import type { ReplayEvent } from "@/labs/ui/agent-run-log/run-replay";

/* The agent run log's one story, shared by the Experience and the Developer
   demo. Example data throughout: Larkspur & Vane is a fictional stoneware
   maker, and the returns, kiln batches, supplier lot and figures are made up
   for this demo. No model, no network, nothing is sent. The run is a
   deterministic replay. */

export const RUN_TITLE = "Returns of the Ash Glaze Mug, November";
export const QUESTION = "Why did returns of the Ash Glaze Mug rise in November, and what should we do about it?";

export const SOURCES: RunSource[] = [
  { id: "S1", title: "Returns ledger, November 2026", detail: "41 returns of the Ash Glaze Mug · example data" },
  { id: "S2", title: "Kiln log, batches K-115 to K-118", detail: "firing records · example data" },
  { id: "S3", title: "Studio glaze notes, section 4", detail: "internal handbook · example data" },
  { id: "S4", title: "Glaze lot G-0453", detail: "supplier delivery record · example data" },
];

/** The first steps, already in place when the page opens. */
export const PRELUDE: RunStep[] = [
  {
    id: "plan",
    type: "plan",
    title: "Investigate November returns",
    items: ["Pull the November returns and their reasons", "Compare them with the kiln batch records", "Check the glaze lot each batch used", "Propose an action for a person to approve"],
  },
  {
    id: "t-returns",
    type: "tool",
    name: "returns.query",
    args: { product: "Ash Glaze Mug, 350 ml", month: "2026-11" },
    result: { returns: 41, october: 12, with_batch_code: 33, contacts: "{{customer emails}}" },
    status: "ok",
    durationMs: 214,
  },
];

/** What replays after the prelude, up to and past the approval. */
export const SCRIPT: ReplayEvent[] = [
  {
    wait: 700,
    ms: 380,
    tool: {
      id: "t-cluster",
      type: "tool",
      name: "reasons.cluster",
      args: { source: "returns.query", field: "reason" },
      result: { groups: [{ label: "fine cracks in the glaze", count: 29 }, { label: "chipped rim", count: 7 }, { label: "other", count: 5 }] },
      status: "ok",
      durationMs: 380,
    },
  },
  {
    wait: 400,
    stream: "m-reasons",
    text: "Returns rose from 12 in October to 41 in November [S1]. Twenty-nine describe fine cracks in the glaze, which the studio notes call crazing [S1] [S3]. Crazing usually follows under-firing or a glaze that shrinks more than the clay body [S3].",
  },
  {
    wait: 500,
    ms: 3000,
    tool: {
      id: "t-kiln-1",
      type: "tool",
      name: "kiln.batches",
      args: { product: "ash-glaze-mug", fired_between: ["2026-10-01", "2026-11-15"] },
      status: "error",
      durationMs: 3000,
      error: "The kiln log did not answer within 3.0 s. Retrying once.",
      attempt: 1,
      maxAttempts: 2,
    },
  },
  {
    wait: 600,
    ms: 460,
    tool: {
      id: "t-kiln-2",
      type: "tool",
      name: "kiln.batches",
      args: { product: "ash-glaze-mug", fired_between: ["2026-10-01", "2026-11-15"] },
      result: {
        target_c: 1240,
        batches: [
          { id: "K-115", peak_c: 1236 },
          { id: "K-116", peak_c: 1242 },
          { id: "K-117", peak_c: 1238 },
          { id: "K-118", peak_c: 1198, units: 212, unsold: 64 },
        ],
      },
      status: "ok",
      durationMs: 460,
      attempt: 2,
      maxAttempts: 2,
      retryOf: "t-kiln-1",
    },
  },
  {
    wait: 300,
    ms: 190,
    tool: {
      id: "t-lot",
      type: "tool",
      name: "lots.lookup",
      args: { batch: "K-118" },
      result: { glaze_lot: "G-0453", first_use: true, supplier_contact: "{{supplier contact}}" },
      status: "ok",
      durationMs: 190,
    },
  },
  {
    wait: 400,
    stream: "m-cause",
    text: "Batch K-118 peaked at 1198 °C against a 1240 °C target; the three batches before it were within 4 °C [S2]. It was also the first batch glazed from lot G-0453 [S4]. Every crazing return that carries a batch code traces to K-118 [S1] [S2]. Holding stock affects customers, so a person decides.",
  },
  {
    wait: 500,
    approval: { id: "a-hold", type: "approval", title: "Hold the 64 unsold mugs from batch K-118 and pause their listing", detail: "Nothing is thrown away. The mugs stay in the warehouse until a person releases them.", status: "waiting" },
    approved: [
      {
        wait: 300,
        ms: 520,
        tool: {
          id: "t-hold",
          type: "tool",
          name: "inventory.hold",
          args: { batch: "K-118", units: 64, reason: "suspected under-firing" },
          result: { hold: "H-2291", listing: "paused" },
          status: "ok",
          durationMs: 520,
        },
      },
      {
        wait: 300,
        stream: "answer",
        type: "answer",
        text: "Hold H-2291 is in place for 64 mugs from batch K-118, and their listing is paused. The likely cause is under-firing: K-118 peaked 42 °C below target [S2], and every traced crazing return came from it [S1]. Next: fire three test tiles from lot G-0453 at the full 1240 °C to separate the kiln from the glaze [S3] [S4]. A draft note to the quality lead is ready to review.",
      },
    ],
    declined: [
      {
        wait: 300,
        stream: "answer",
        type: "answer",
        text: "No stock was held. The findings stay attached to this investigation: batch K-118 under-fired [S2], every traced crazing return came from it [S1], and it was the first batch from glaze lot G-0453 [S4]. The quality lead can reopen the hold at any time.",
      },
    ],
  },
];

/** The full script, for the downloadable example and the Developer demo. */
export const FULL_SCRIPT: ReplayEvent[] = [...PRELUDE.map((step): ReplayEvent => ({ wait: 300, step })), ...SCRIPT];

/** Kiln peaks for the Experience's chart (the same figures as the kiln.batches result). */
export const KILN = { target: 1240, batches: [
  { id: "K-115", peak: 1236 },
  { id: "K-116", peak: 1242 },
  { id: "K-117", peak: 1238 },
  { id: "K-118", peak: 1198 },
] };
