import env from "../../material/environments.module.css";
import { Manuscript } from "./Manuscript";
import { PIECES } from "./pieces";
import s from "./content.module.css";

/*
 * Content marketing's flagship: one article, edited in place by the visitor
 * from the draft anyone could have written to a signed piece and the three
 * things made from it. On the service page and on every
 * /services/content-marketing/<industry> page, each with an article written
 * for that industry (pieces.ts).
 */
export function Content({ industry = "service" }: { industry?: string }) {
  const piece = PIECES[industry];
  if (!piece) return null;
  return (
    <section id="manuscript" className={`${env.porcelain} ${s.root}`} aria-labelledby="manuscript-title">
      <div className={s.intro}>
        <h2 id="manuscript-title" className={s.h2}>
          Put a competitor’s name on it. <em>Is it still true?</em>
        </h2>
        <p className={s.lead}>Then nobody needed to read it from you. Here is one article, and an editor’s way of making it yours.</p>
      </div>
      <Manuscript piece={piece} />
      <p className={s.label}>Example business and conversation · simulated results</p>
    </section>
  );
}
