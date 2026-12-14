"use client";

import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
export default function Example() {
  return (
    <div
      style={{
        fontFamily: "system-ui",
        padding: 32,
        minHeight: 420,
        display: "grid",
        gap: 24,
        background: "repeating-linear-gradient(90deg, #111 0 3px, #f2efe8 3px 14px)",
      }}
    >
      <OpticalGlass as="nav" aria-label="Example">
        <a href="#a" style={{ color: "inherit" }}>
          Plates
        </a>
      </OpticalGlass>
      <OpticalGlass tier="frost" tint="#f3f1ec" radius={12} sheen={0.8}>
        <p style={{ margin: 0 }}>Frost tier, light tint, dark ink chosen for contrast.</p>
      </OpticalGlass>
      <OpticalGlass tier="solid" contrast="AAA">
        <p style={{ margin: 0 }}>Solid tier, AAA contrast.</p>
      </OpticalGlass>
    </div>
  );
}
