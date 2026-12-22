import env from "../../material/environments.module.css";
import { Gradient } from "../../gradient/Gradient";
import { Bench } from "./Bench";
import { LEDGERS } from "./shops";
import s from "./prism.module.css";

/*
 * The analytics service's flagship: an optical bench. Three systems count the
 * same month's ad orders and enter as three beams at three heights; panes of
 * glass settle the reasons one at a time until the beams are one; a prism
 * splits that one by whichever attribution model the visitor chooses.
 *
 * On /services/marketing-analytics, where it holds the page's credit
 * comparison, and on its industry page.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Prism({ industry, identity }: Props) {
  const own = LEDGERS[industry];
  if (!own) return null;
  const l = { ...own, mark: identity?.mark ?? own.mark, name: identity?.name ?? own.name, color: identity?.color ?? own.color };
  return (
    <section id="tool" className={`${env.dusk} ${s.root}`} aria-labelledby="tool-title">
      <Gradient seed={0.84} className={s.sky}>
        <span className={s.dim} aria-hidden="true" />
        <div className={s.room}>
          <header className={s.intro}>
            <h2 id="tool-title" className={s.h2}>
              Three systems, one month. <em>Which number is true?</em>
            </h2>
            <p className={s.lead}>{l.lead}</p>
          </header>
          <Bench l={l} guide={industry === "service" ? { href: "/guides/marketing-attribution-models", label: "How the common models differ" } : undefined} />
        </div>
      </Gradient>
    </section>
  );
}
