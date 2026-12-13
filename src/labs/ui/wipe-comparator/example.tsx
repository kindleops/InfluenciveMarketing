"use client";

import { WipeComparator } from "@/labs/ui/wipe-comparator/WipeComparator";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
export default function Example() {
  const side = (bg: string, text: string) => (
    <div style={{ background: bg, color: "#fff", display: "grid", placeItems: "center", font: "600 24px system-ui" }}>{text}</div>
  );
  return (
    <div style={{ fontFamily: "system-ui", padding: 24, display: "grid", gap: 24, maxWidth: 720 }}>
      <WipeComparator before={side("#3a2f2a", "Draft")} after={side("#1d2a3a", "Final")} beforeLabel="Draft" afterLabel="Final" defaultValue={40} />
      <WipeComparator before={side("#2a3a2f", "Top")} after={side("#3a2a36", "Bottom")} orientation="vertical" aspectRatio="4 / 3" />
    </div>
  );
}
