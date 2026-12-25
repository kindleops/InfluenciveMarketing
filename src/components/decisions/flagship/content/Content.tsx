import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Manuscript } from "./Manuscript";
import { PIECES } from "./pieces";
import s from "./content.module.css";

/*
 * Content marketing's flagship: one article on a real sheet of paper, edited
 * in place by the visitor from the draft anyone could have written to a
 * signed piece and the three things made from it. On the service page and on
 * every /services/content-marketing/<industry> page, each with an article
 * written for that industry (pieces.ts).
 *
 * `ground` is the desk the sheet lies on.
 */
export function Content({ industry = "service", ground = "porcelain" }: { industry?: string; ground?: "void" | "porcelain" }) {
  const piece = PIECES[industry];
  if (!piece) return null;
  return (
    <Room id="manuscript" ground={ground} className={s.root} aria-labelledby="manuscript-title">
      <div className={`${o.wrap} ${s.intro}`}>
        <h2 id="manuscript-title" className={o.headline}>
          Put a competitor’s name on your article
        </h2>
        <p className={o.lede}>If it still reads true, nobody needed to hear it from you. Here is one article, and how an editor makes it yours.</p>
      </div>
      <Manuscript piece={piece} />
      <div className={`${o.wrap} ${s.label}`}>
        <p className={o.fine}>Example business and conversation; the results are simulated.</p>
      </div>
    </Room>
  );
}
