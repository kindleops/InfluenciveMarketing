import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { Stage } from "@/content/process";
import { SERIFS } from "./fonts";
import s from "./ApproachHero.module.css";

type Link2 = { label: string; href: string };

/**
 * Approach: the seven stages drawn as one line. The line is drawn once, each
 * station lighting as it arrives; then a glint passes along it on a loop.
 */
export function ApproachHero({
  title,
  lead,
  stages,
  meta,
  primary,
  secondary,
}: {
  title: [string, string];
  lead: string;
  stages: Stage[];
  meta: { label: string; value: string }[];
  primary: Link2;
  secondary?: Link2;
}) {
  return (
    <section aria-labelledby="page-title" className={s.hero} style={SERIFS}>
      <div className="container">
        <div className={s.top}>
          <HeroCrumbs crumbs={[{ name: "Approach", path: "/approach" }]} className={s.crumbs} />
          <span className={s.mark} aria-hidden="true">
            Delivery · <b>{String(stages.length).padStart(2, "0")}</b> stages
          </span>
        </div>
        <h1 id="page-title" className={s.title}>
          <span>{title[0]}</span> <span>{title[1]}</span>
        </h1>

        <div className={s.seqWrap}>
          <span className={s.glint} aria-hidden="true" />
          <ol className={s.seq} aria-label="The stages, in order">
            {stages.map((st, i) => (
              <li key={st.index} style={{ "--i": i } as CSSProperties}>
                <span className={s.idx}>{st.index}</span>
                <span className={s.dot} aria-hidden="true" />
                <span className={s.name}>{st.name}</span>
                <span className={s.line}>{st.line}</span>
                <span className={s.out}>{st.outputs[0]}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.foot}>
          <p className={s.lead}>{lead}</p>
          <dl className={s.meta}>
            {meta.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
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
