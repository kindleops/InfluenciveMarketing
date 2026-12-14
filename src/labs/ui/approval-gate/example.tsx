"use client";

import { ApprovalGate } from "@/labs/ui/approval-gate/ApprovalGate";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
export default function Example() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 24, display: "grid", gap: 24, maxWidth: 560 }}>
      <ApprovalGate headingLevel={2}
        kicker="Example data"
        action="Delete project"
        consequence={<p>The project and its 12 files are removed for everyone.</p>}
        tone="destructive"
        mode="hold"
        undoMs={5000}
      />
      <ApprovalGate headingLevel={2} scheme="light" action="Publish post" consequence={<p>The post becomes public.</p>} undoMs={0} />
    </div>
  );
}
