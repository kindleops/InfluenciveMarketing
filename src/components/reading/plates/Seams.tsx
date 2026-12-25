import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import s from "./seams.module.css";

/*
 * /insights/connected-systems: five services bought separately, with the
 * essay's four leaks in the seams between them; then the same five designed
 * as one system, the seams closed. The change is said once, under the stack.
 */
const PARTS = ["Brand", "Website", "Paid media", "CRM", "Reporting"];
const SEAMS = ["Positioning never reaches the landing pages", "Conversion events defined differently", "Leads wait hours for routing", "What tests learn never travels back"];
/** The same joins once somebody has designed them, as the essay puts it. */
const JOINED = ["Positioning on every page", "Events defined once", "Leads routed on arrival", "What tests learn comes back", "One view of the whole"];

export function SeamsPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="Five services bought separately, then designed as one system" caption="Each part can be excellent and the whole still leak. The value is lost in the seams." bare={bare}>
      <div>
        <ol className={s.stack} role="list">
          {PARTS.map((p, i) => (
            <li key={p} className={s.part} style={{ "--i": i } as CSSProperties}>
              <span className={s.name}>{p}</span>
              <span className={s.vendor}>
                <span className={s.vA}>Vendor {String.fromCharCode(65 + i)}</span>
                <span className={s.vB}>{JOINED[i]}</span>
              </span>
              {i < SEAMS.length && (
                <span className={s.seam}>
                  <span className={s.leak}>{SEAMS[i]}</span>
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className={s.whole}>
          <span className={s.wA}>Five parts, bought separately</span>
          <span className={s.wB}>Designed as one system</span>
        </p>
      </div>
    </Plate>
  );
}
