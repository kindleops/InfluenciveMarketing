import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./consult.module.css";

/*
 * Intelligence: product-led and centred. A short serif title over a cobalt
 * horizon, and the consultant itself, full width and live, as the subject.
 * The conversation is the page's first screen; everything else follows it.
 */

export function ConsultHero({ crumbs, eyebrow, title, lead, primary, secondary, children }: HeroLinks & { eyebrow: string; title: [string, string]; lead: string; children: ReactNode }) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <span className={s.horizon} aria-hidden="true" />
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />
        <header className={s.head}>
          <p className={s.eyebrow}>{eyebrow}</p>
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <em>{title[1]}</em>
          </h1>
          <p className={s.lead}>{lead}</p>
          <div className={s.ctas}>
            <Button href={primary.href} arrow>
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="ghost" arrow className={s.ghost}>
                {secondary.label}
              </Button>
            )}
          </div>
        </header>
        <div id="consultant" className={s.app}>
          {children}
        </div>
      </div>
    </section>
  );
}
