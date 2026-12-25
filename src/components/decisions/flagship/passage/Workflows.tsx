import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Passage } from "./Passage";
import { Platform } from "./Platform";
import s from "./passage.module.css";

/*
 * Workflow automation's flagship: one supplier's bill, seen at every place
 * it passes between the mailbox and the bank, like a photograph of a thing
 * in motion. The visitor spoils the paper itself; the workflow stops where
 * a person is needed, asks one question, and carries on without doing a
 * step twice. After it, in a room of its own, the four platforms that could
 * carry it.
 *
 * On /services/workflow-automation, where it keeps the page's platform
 * question and its anchor, #platform.
 */
export function Workflows() {
  return (
    <section id="passage" className={s.root} aria-labelledby="passage-title">
      <Room as="div" ground="porcelain" className={s.day}>
        <div className={`${o.wrap} ${s.intro}`}>
          <h2 id="passage-title" className={o.headline}>
            Spoil the bill and see who gets asked
          </h2>
          <div>
            <p className={o.lede}>One supplier’s bill, at every place it passes between the mailbox and the bank. Press anything on it. The workflow stops where it needs a person, asks one question, and carries on from there.</p>
            <p className={`${o.fine} ${s.label}`}>Example business, simulated run</p>
          </div>
        </div>
        <Passage />
      </Room>
      <Room as="div" id="platform" aria-labelledby="platform-title">
        <Platform />
      </Room>
    </section>
  );
}
