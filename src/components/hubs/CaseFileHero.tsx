import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { SERIFS } from "@/components/pages/fonts";
import s from "./CaseFileHero.module.css";

/*
 * /work/[slug]: the case file. One composition for the whole family: a
 * sheet of architectural white on the graphite wall, a folder tab with the
 * entry's number and kind, the title set large, a stamp in the entry's
 * accent ink saying what kind of evidence it is, and a drawing-style title
 * block along the foot. Every field comes from src/content/work; nothing
 * is added. Server-rendered; the sheet is laid down and the stamp pressed
 * once, and both hold still under reduced motion.
 */
export function CaseFileHero({
  crumbs,
  no,
  total,
  title,
  lead,
  kind,
  kindNote,
  accent,
  fields,
  primary,
  secondary,
}: {
  crumbs: { name: string; path: string }[];
  no: string;
  total: string;
  title: string;
  lead: string;
  kind: string;
  /** What the kind means, e.g. "no client named". */
  kindNote?: string;
  accent: "brand" | "violet" | "cyan" | "gold";
  /** Title-block fields, in reading order; `w` weights the column on wide screens. */
  fields: { label: string; value: string; w?: number }[];
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section aria-labelledby="page-title" className={s.root} data-accent={accent} style={SERIFS}>
      <div className={`container ${s.container}`}>
        <div className={s.file}>
          <p className={s.tab}>
            <b>No. {no}</b> {kind}
          </p>
          <div className={s.sheet}>
            <span className={s.numeral} aria-hidden="true">
              {no}
            </span>
            <div className={s.head}>
              <HeroCrumbs crumbs={crumbs} />
              <p className={s.fileNo}>
                Case file · {no} of {total}
              </p>
            </div>

            <h1 id="page-title" className={s.title}>
              {title}
            </h1>

            <p className={s.stamp}>
              <strong>{kind}</strong>
              {kindNote && <span>{kindNote}</span>}
            </p>

            <div className={s.lead}>
              <p>{lead}</p>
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

            <dl className={s.block}>
              {fields.map((f) => (
                <div key={f.label} style={{ "--w": f.w ?? 1 } as CSSProperties}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
