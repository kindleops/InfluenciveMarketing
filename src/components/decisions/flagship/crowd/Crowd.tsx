import env from "../../material/environments.module.css";
import { Gradient } from "../../gradient/Gradient";
import { TESTS_BY_PAGE } from "./data";
import { Stage } from "./Stage";
import ecommerce from "./stills/ecommerce.webp";
import saas from "./stills/b2b-saas.webp";
import service from "./stills/service.webp";
import s from "./crowd.module.css";

/** The disc as it opens, for a page without script. */
const STILL: Record<string, string> = { service: service.src, ecommerce: ecommerce.src, "b2b-saas": saas.src };

/*
 * The conversion service's flagship: a crowd. Every visitor to one test is a
 * mark in one disc of light, half on the page as it was and half on the
 * change, and the ones who bought are lit. The visitor decides how big the
 * crowd has to be, watches it arrive, may call it early, and then sees the
 * same test run a thousand times (./model.ts, exact draws).
 *
 * On /services/cro, where it holds the page's test-length calculator, and on
 * each of its industry pages.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Crowd({ industry, identity }: Props) {
  const own = TESTS_BY_PAGE[industry];
  if (!own) return null;
  const test = { ...own, mark: identity?.mark ?? own.mark, name: identity?.name ?? own.name, color: identity?.color ?? own.color };
  return (
    <section id="tool" className={`${env.nightfall} ${s.root}`} aria-labelledby="tool-title">
      <Gradient seed={0.62} className={s.sky} flip>
        <span className={s.dim} aria-hidden="true" />
        <div className={s.room}>
          <header className={s.intro}>
            <h2 id="tool-title" className={s.h2}>
              How big a crowd <em>would convince you?</em>
            </h2>
            <p className={s.lead}>{test.lead}</p>
          </header>
          <Stage test={test} titleId="tool-title" still={STILL[industry]} />
        </div>
      </Gradient>
    </section>
  );
}
