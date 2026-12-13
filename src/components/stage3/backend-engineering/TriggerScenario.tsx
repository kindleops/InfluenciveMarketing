"use client";

import { prefersReducedMotion, useEngine } from "./TraceProvider";

/** From the runbook, cause the failure it describes in the instrument above. */
export function TriggerScenario({ className }: { className?: string }) {
  const e = useEngine();
  return (
    <a
      href="#be-run"
      className={className}
      onClick={(ev) => {
        ev.preventDefault();
        const reduced = prefersReducedMotion();
        e.choose("receiverDown", reduced);
        document.getElementById("be-run")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }}
    >
      Take the partner endpoint down in the model above
    </a>
  );
}
