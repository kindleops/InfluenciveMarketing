"use client";

import { CausticField } from "@/labs/ui/caustic-field/CausticField";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
export default function Example() {
  return (
    <div style={{ fontFamily: "system-ui", display: "grid", gap: 24, padding: 24 }}>
      <section style={{ position: "relative", minHeight: 360, color: "#f2efe8", padding: 32, overflow: "hidden" }}>
        <CausticField seed={3} ripples lightPosition={[0.7, -0.1]} />
        <h1 style={{ position: "relative", margin: 0 }}>Light through water</h1>
      </section>
      <section style={{ position: "relative", minHeight: 200 }}>
        <CausticField still ink="#0b1416" light="#bfe8e0" scale={180} />
      </section>
    </div>
  );
}
