import type { CSSProperties } from "react";
import s from "./engineering.module.css";

export { BackEndPanel } from "./BackEndPanel";
export { FrontEndPanel } from "./FrontEndPanel";

/*
 * Front end and back end, drawn as the work product: a component in a
 * browser frame with the budgets it ships against, an API route as code,
 * the services behind it, and the pipeline every change goes through.
 * The budgets are targets we set, not measurements.
 */

const STAGES = ["Commit", "Lint", "Types", "Tests", "Preview", "Production"];

export function Pipeline() {
  return (
    <ol className={s.pipe} data-reveal="fade" aria-label="Every change goes through: commit, lint, type checks, tests, a preview deploy, then production">
      {STAGES.map((x, i) => (
        <li key={x} style={{ "--i": i } as CSSProperties}>
          <span className={s.tick} aria-hidden="true" />
          {x}
        </li>
      ))}
    </ol>
  );
}
