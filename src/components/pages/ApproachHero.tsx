import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { Stage } from "@/content/process";
import s from "./ApproachHero.module.css";

type Link2 = { label: string; href: string };

/** Approach: the seven stages in order under one rule, each a link to its own entry below. */
export function ApproachHero({ title, lead, stages, primary, secondary }: { title: [string, string]; lead: string; stages: Stage[]; primary: Link2; secondary?: Link2 }) {
  return (
    <section aria-labelledby="page-title" className={s.hero}>
      <div className="container">
        <HeroCrumbs crumbs={[{ name: "Approach", path: "/approach" }]} className={s.crumbs} />
        <h1 id="page-title" className={s.title}>
          <span>{title[0]}</span> <span>{title[1]}</span>
        </h1>

        <ol className={s.seq} aria-label="The stages, in order">
          {stages.map((st) => (
            <li key={st.name}>
              <a href={`#stage-${st.name.toLowerCase()}`}>
                <span className={s.name}>{st.name}</span>
                <span className={s.line}>{st.line}</span>
              </a>
            </li>
          ))}
        </ol>

        <div className={s.foot}>
          <p className={s.lead}>{lead}</p>
          <div className={s.ctas}>
            <Button href={primary.href} arrow>
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="secondary" className={s.ghost}>
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
