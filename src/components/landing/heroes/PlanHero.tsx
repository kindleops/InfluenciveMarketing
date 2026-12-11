import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./plan.module.css";

/*
 * Solution pages: a blueprint. The engagement is drawn as a plan on a
 * whiteprint sheet: each phase a room, the doorways between them carrying
 * the work forward, a dimension line from "here" to "there" above, and what
 * it is judged on set as the drawing's legend. Cobalt ink on architectural
 * white, inside a graphite frame.
 */

export function PlanHero({
  crumbs,
  eyebrow,
  title,
  lead,
  primary,
  secondary,
  name,
  phases,
  measures,
}: HeroLinks & { eyebrow: string; title: [string, string]; lead: string; name: string; phases: string[]; measures: string[] }) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />

        <div className={s.sheet}>
          <span className={s.grid} aria-hidden="true" />
          <div className={s.head}>
            <p className={s.sheetNo}>
              <span>Plan · {eyebrow}</span>
              <span>Sheet 1 of 1 · Illustrative</span>
            </p>
            <h1 id="page-title" className={s.title}>
              <span>{title[0]}</span> <span>{title[1]}</span>
            </h1>
            <div className={s.brief}>
              <p className={s.lead}>{lead}</p>
              <div className={s.ctas}>
                <Button href={primary.href} arrow size="lg" className={s.ink}>
                  {primary.label}
                </Button>
                {secondary && (
                  <Button href={secondary.href} variant="secondary" size="lg" className={s.line}>
                    {secondary.label}
                  </Button>
                )}
              </div>
            </div>
          </div>

          <figure className={s.drawing} aria-label={`${name}: the plan in ${phases.length} phases`}>
            <div className={s.dimension} aria-hidden="true">
              <span>From here</span>
              <span>Not to scale</span>
              <span>To there</span>
            </div>
            <ol className={s.rooms} role="list" style={{ "--n": phases.length } as CSSProperties}>
              {phases.map((p, i) => (
                <li key={p} className={s.room} style={{ "--i": i } as CSSProperties}>
                  <span className={s.roomNo} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={s.roomName}>{p}</span>
                </li>
              ))}
            </ol>
            <figcaption className={s.legend}>
              <span className={s.legendHead}>Judged on</span>
              <ul role="list">
                {measures.slice(0, 4).map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
