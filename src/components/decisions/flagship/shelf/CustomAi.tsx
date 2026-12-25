import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Shelf } from "./Shelf";
import s from "./shelf.module.css";

/*
 * Custom AI's flagship: a company's documents on a shelf, and an assistant
 * that may only say what they say. The same question is answered twice, for
 * the person chosen and for somebody with other rights; a document taken
 * off the shelf takes its part of the answer with it. The visitor may type
 * a question of their own: the matching is real and happens on the page
 * (./model.ts).
 *
 * On /services/custom-ai-development, where it holds the access rules and
 * keeps the anchor #access.
 */
export function CustomAi() {
  return (
    <Room id="access" className={s.root} aria-labelledby="access-title">
      <div className={`${o.wrap} ${s.intro}`}>
        <h2 id="access-title" className={o.headline}>
          One question, two people, two answers
        </h2>
        <div>
          <p className={o.lede}>Twelve documents from Wrenfield Instruments, and an assistant that can only say what is on the shelf. Change who is asking, take a document away, or ask something of your own.</p>
          <p className={`${o.fine} ${s.label}`}>Example company, invented documents</p>
        </div>
      </div>
      <Shelf />
    </Room>
  );
}
