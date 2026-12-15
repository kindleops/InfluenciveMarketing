import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./story.module.css";

/*
 * Use cases: a narrative composition. The page's own story runs left to
 * right as four frames (where it starts, what goes wrong, how we'd run it,
 * where it lands) and the light warms as it goes, from the cold slate of the
 * problem to the amber of the outcome. A playhead walks the sequence.
 */

export type StoryFrame = { label: string; text?: string; items?: string[]; ordered?: boolean };

export function StoryHero({ crumbs, eyebrow, title, lead, primary, secondary, frames }: HeroLinks & { eyebrow: string; title: [string, string]; lead: string; frames: StoryFrame[] }) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />
        <p className={s.eyebrow}>{eyebrow}</p>
        <h1 id="page-title" className={s.title}>
          <span className={s.l1}>{title[0]}</span> <span className={s.l2}>{title[1]}</span>
        </h1>

        <div className={s.reel} role="region" aria-label="The story, from problem to outcome" tabIndex={0}>
          <ol className={s.frames} role="list" style={{ "--n": frames.length } as CSSProperties}>
            {frames.map((f, i) => (
              <li key={f.label} className={s.card} style={{ "--i": i, "--k": frames.length > 1 ? i / (frames.length - 1) : 0 } as CSSProperties}>
                <span className={s.step}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  {f.label}
                </span>
                {f.text && <p className={s.text}>{f.text}</p>}
                {f.items &&
                  (f.ordered ? (
                    <ol className={s.list} role="list">
                      {f.items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ol>
                  ) : (
                    <ul className={s.list} role="list">
                      {f.items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  ))}
              </li>
            ))}
          </ol>
          <span className={s.track} aria-hidden="true">
            <i />
          </span>
        </div>

        <div className={s.foot}>
          <p className={s.lead}>{lead}</p>
          <div className={s.ctas}>
            <Button href={primary.href} arrow size="lg">
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="secondary" size="lg">
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
