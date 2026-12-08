import type { CSSProperties } from "react";
import { WORK_KIND, WORK_KIND_ORDER, workName, workOfKind } from "@/content/work";
import styles from "./WorkLedger.module.css";

/**
 * The /work hero object: an index of what is published, grouped by kind and
 * read straight from the data, so the counts can never drift from the list
 * below. Decorative duplicate of the page content (the hero hides it from
 * assistive tech).
 */
export function WorkLedger() {
  const groups = WORK_KIND_ORDER.map((kind) => ({ kind, items: workOfKind(kind) })).filter((g) => g.items.length);
  let row = 0;
  return (
    <div className={styles.stage}>
      <div className={`glass ${styles.panel}`} data-level="3" data-liquid="deep">
        <div className={styles.head}>
          <span>Index of work</span>
          <span>By kind</span>
        </div>
        {groups.map((g) => (
          <div key={g.kind} className={styles.group} data-kind={g.kind}>
            <p className={styles.kind}>
              <span>{WORK_KIND[g.kind].plural}</span>
              <b>{String(g.items.length).padStart(2, "0")}</b>
            </p>
            <ul role="list" className={styles.items}>
              {g.items.map((w) => (
                <li key={w.slug} style={{ "--i": row++ } as CSSProperties}>
                  {workName(w)}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className={styles.foot}>Client work appears only with approval and verified results.</p>
      </div>
    </div>
  );
}
