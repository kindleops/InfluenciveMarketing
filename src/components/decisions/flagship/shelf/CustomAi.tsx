import env from "../../material/environments.module.css";
import { Shelf } from "./Shelf";
import s from "./shelf.module.css";

/*
 * Custom AI's flagship: a company's documents on a shelf, and an assistant
 * that may only say what they say. A question opens the pages it is answered
 * from; the person asking decides which of them are closed; a document taken
 * off the shelf takes its part of the answer with it. The visitor may type a
 * question of their own: the matching is real and happens on the page
 * (./model.ts).
 *
 * On /services/custom-ai-development, where it holds the access rules the
 * page's small panel taught and keeps its anchor, #access.
 */
export function CustomAi() {
  return (
    <section id="access" className={`${env.daybreak} ${s.root}`} aria-labelledby="access-title">
      <span className={s.sky} aria-hidden="true" />
      <header className={s.intro}>
        <h2 id="access-title" className={s.h2}>
          It can only say <em>what is on the shelf.</em>
        </h2>
        <div>
          <p className={s.lead}>Twelve documents from Wrenfield Instruments, and an assistant that answers from them. Change who is asking. Take a document away. Ask something of your own.</p>
          <p className={s.label}>Example company, invented documents</p>
        </div>
      </header>
      <Shelf />
    </section>
  );
}
