import { Button } from "@/components/ui/Button";
import { SERIFS } from "@/components/pages/fonts";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./pair.module.css";

/*
 * Service × industry: a pairing. The headline is built from two plates
 * joined at a seam: the service on a cool titanium plate, read from the left;
 * the industry on a warm plate in a roman display serif, read from the right. A stitched joint closes
 * between them, and what the pairing is measured on sits under the join.
 */

export function PairHero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  tone,
  service,
  industry,
  measures,
}: HeroLinks & {
  title: [string, string];
  lead: string;
  tone: "blue" | "gold" | "violet" | "teal";
  service: string;
  industry: string;
  measures: string[];
}) {
  return (
    <section className={s.hero} data-tone={tone} aria-labelledby="page-title" style={SERIFS}>
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />
        <p className={s.tagService}>
          <b>Service</b> {service}
        </p>
        <h1 id="page-title" className={s.title}>
          <span className={s.plateA}>{title[0]}</span> <span className={s.plateB}>{title[1]}</span>
        </h1>
        <p className={s.tagIndustry}>
          <b>Industry</b> {industry}
        </p>

        <div className={s.lower}>
          <div className={s.copy}>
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
          <div className={s.measures}>
            <p className={s.measuresHead}>Measured, for this pairing, by</p>
            <ol role="list">
              {measures.map((m, i) => (
                <li key={m}>
                  <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i>
                  {m}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
