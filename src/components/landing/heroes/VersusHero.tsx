import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./versus.module.css";

/*
 * Compare and alternatives: a versus composition. The two options face each
 * other across the headline, each lit from its own side, and the criteria the
 * decision turns on run under them as one band, visible at once. Nothing here
 * leans to a winner: the light meets in the middle.
 */

type Side = { tag: string; name: string; note?: string; items?: string[] };

export function VersusHero({
  crumbs,
  eyebrow,
  title,
  lead,
  primary,
  secondary,
  a,
  b,
  criteria,
}: HeroLinks & {
  eyebrow: string;
  title: [string, string];
  lead: string;
  a: Side;
  b: Side;
  criteria: { label: string; items: string[] };
}) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <span className={s.lightA} aria-hidden="true" />
      <span className={s.lightB} aria-hidden="true" />
      <span className={s.seam} aria-hidden="true" />
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />

        <div className={s.stage}>
          <SidePlate side="a" {...a} />
          <div className={s.center}>
            <p className={s.eyebrow}>
              <span aria-hidden="true" />
              {eyebrow}
              <span aria-hidden="true" />
            </p>
            <h1 id="page-title" className={s.title}>
              <span className={s.lineA}>{title[0]}</span> <span className={s.lineB}>{title[1]}</span>
            </h1>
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
          <SidePlate side="b" {...b} />
        </div>

        <div className={s.band}>
          <p className={s.bandLabel}>{criteria.label}</p>
          <ol className={s.criteria} role="list" style={{ "--n": criteria.items.length } as CSSProperties}>
            {criteria.items.map((c, i) => (
              <li key={c} style={{ "--i": i } as CSSProperties}>
                <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i>
                {c}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function SidePlate({ side, tag, name, note, items }: Side & { side: "a" | "b" }) {
  return (
    <div className={s.plate} data-side={side} data-short={name.length <= 8 || undefined}>
      <span className={s.tag}>{tag}</span>
      <p className={s.name}>{name}</p>
      {note && <p className={s.note}>{note}</p>}
      {items && (
        <ul className={s.items} role="list">
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      <span className={s.rule} aria-hidden="true" />
    </div>
  );
}
