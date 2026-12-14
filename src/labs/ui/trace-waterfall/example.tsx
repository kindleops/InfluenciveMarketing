"use client";

import { TraceWaterfall, type TraceSpan } from "@/labs/ui/trace-waterfall/TraceWaterfall";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
const SPANS: TraceSpan[] = [
  { id: "a", name: "GET /items", service: "web", start: 0, duration: 120 },
  { id: "b", parentId: "a", name: "SELECT items", service: "db", start: 10, duration: 40, attributes: { rows: 12 } },
  { id: "c", parentId: "a", name: "GET /prices", service: "pricing", start: 55, duration: 30, status: "error" },
  { id: "d", parentId: "a", name: "GET /prices", service: "pricing", start: 88, duration: 25, retryOf: "c" },
];

export default function Example() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 24, display: "grid", gap: 24 }}>
      <TraceWaterfall headingLevel={2} title="GET /items (example data)" spans={SPANS} defaultSelectedId="c" />
      <div style={{ maxWidth: 380 }}>
        <TraceWaterfall headingLevel={2} title="Same trace, narrow" spans={SPANS} scheme="light" />
      </div>
    </div>
  );
}
