"use client";

import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
export default function Example() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 24 }}>
      <WidthAxisHeadline text="Built to hold" as="h1" trigger="enter" />
      <WidthAxisHeadline text="Move across me" as="p" trigger="pointer" peakWeight={900} />
      <WidthAxisHeadline text="A slow swell" as="p" trigger="wave" />
      <WidthAxisHeadline text="Static setting" as="p" trigger="none" forceReducedMotion />
    </div>
  );
}
