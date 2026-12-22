import env from "../../material/environments.module.css";
import { Passage } from "./Passage";
import { Platform } from "./Platform";
import s from "./passage.module.css";

/*
 * Workflow automation's flagship: one supplier's bill, seen at every place
 * it passes between the mailbox and the bank, like a photograph of a thing
 * in motion. The visitor spoils the paper itself; the workflow stops where
 * a person is needed, asks one question, and carries on without doing a
 * step twice. Under it, the four platforms that could carry it.
 *
 * On /services/workflow-automation, where the lower half keeps the page's
 * platform question and its anchor, #platform.
 */
export function Workflows() {
  return (
    <section id="passage" className={`${env.dusk} ${s.root}`} aria-labelledby="passage-title">
      <span className={s.sky} aria-hidden="true" />
      <header className={s.intro}>
        <h2 id="passage-title" className={s.h2}>
          Spoil the bill. <em>See who gets asked.</em>
        </h2>
        <div>
          <p className={s.lead}>One supplier’s bill, seen at every place it passes between the mailbox and the bank. Press anything on it to spoil it. The workflow stops where it needs a person, asks one question, and carries on from there.</p>
          <p className={s.label}>Example business, simulated run</p>
        </div>
      </header>
      <Passage />
      <Platform />
    </section>
  );
}
