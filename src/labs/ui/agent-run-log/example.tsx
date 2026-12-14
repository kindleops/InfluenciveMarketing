"use client";

import { AgentRunLog, type RunStep } from "@/labs/ui/agent-run-log/AgentRunLog";
import { useRunReplay, type ReplayEvent } from "@/labs/ui/agent-run-log/run-replay";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
const SCRIPT: ReplayEvent[] = [
  { step: { id: "p", type: "plan", items: ["Look up the order", "Summarise it"] } },
  { wait: 300, tool: { id: "t1", type: "tool", name: "orders.get", args: { order: "A-100" }, result: { total: 12, email: "{{email address}}" }, status: "ok", durationMs: 220 }, ms: 220 },
  { wait: 200, stream: "m", text: "Order A-100 totals 12 [S1]. The contact {{email address}} is redacted." },
];

export default function Example() {
  const run = useRunReplay(SCRIPT);
  const fixed: RunStep[] = [{ id: "x", type: "tool", name: "search", status: "error", durationMs: 3000, error: "Timed out" }];
  return (
    <div style={{ fontFamily: "system-ui", padding: 24, display: "grid", gap: 24, maxWidth: 760 }}>
      <AgentRunLog headingLevel={2} title="Example run" steps={run.steps} status={run.status} sources={[{ id: "S1", title: "Order A-100", detail: "Example data" }]} />
      <AgentRunLog headingLevel={2} title="One failed call" steps={fixed} status="failed" forceReducedMotion scheme="light" />
    </div>
  );
}
