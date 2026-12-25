import { process } from "@/content/process";
import styles from "./ProcessTimeline.module.css";

/** The seven stages in full: the stage, what happens in it, and what you hold when it ends. */
export function ProcessTimeline() {
  return (
    <ol className={styles.stages} role="list">
      {process.map((s) => (
        <li key={s.name} id={`stage-${s.name.toLowerCase()}`} className={styles.stage}>
          <h3 className={styles.name}>{s.name}</h3>
          <div className={styles.body}>
            <p className={styles.line}>{s.line}</p>
            <p className={styles.detail}>{s.detail}</p>
            <p className={styles.outputs}>
              <span>You get</span> {s.outputs.map((o, i) => (i ? o[0].toLowerCase() + o.slice(1) : o)).join(", ")}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
