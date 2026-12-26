import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FilmOpening } from "../FilmOpening";
import { digits, Opening } from "../Opening";
import { Crumbs, Room, type Ground } from "../Optic";
import o from "../optic.module.css";
import s from "./industry.module.css";
import type { Industry } from "./read";

/*
 * The way into an industry page: its photographed object. Until that picture
 * is taken the page's own instrument (`film`) is the first screen, and where
 * there is neither, the headline alone. The page asks `of.still` for the
 * same answer when it decides whether the instrument needs a room below.
 */
type WayProps = {
  of: Industry;
  /** One sentence, 22 words at the most: on a phone the picture has to be on the first screen too. */
  lead: string;
  /** One sentence; two parts where the line should break between them. */
  title?: string[];
  place?: "middle" | "low" | "high";
  measure?: number;
  note?: ReactNode;
  film?: ReactNode;
};

export function Way({ of, lead, title = of.title, place, measure, note, film }: WayProps) {
  const whole = title.join(" ");
  const way = { lead, trail: of.trail, href: of.start, aside: { label: "First 90 days", href: "#plan" } };
  if (of.still) return <Opening {...way} title={whole} {...of.still} place={place} measure={measure} long={whole.length > 36} note={note} />;
  if (film)
    return (
      <FilmOpening {...way} title={title} stage={false}>
        <div className={s.film}>{film}</div>
      </FilmOpening>
    );
  return (
    <Room className={s.words} aria-labelledby="page-title">
      <div className={o.wrap}>
        <Crumbs trail={way.trail} />
        <h1 id="page-title" className={o.display} style={{ maxWidth: digits(measure ?? 14) }}>
          {whole}
        </h1>
        <p className={`${o.lede} ${s.lede}`}>{lead}</p>
        <div className={`${o.actions} ${s.go}`}>
          <Button href={way.href} size="lg" arrow>
            Start a project
          </Button>
          <a href={way.aside.href} className={o.link}>
            {way.aside.label}
          </a>
        </div>
      </div>
    </Room>
  );
}

/** The one instrument of the page: a line, a sentence, and the thing itself at life size. `after` is what is said under it. */
export function Instrument({ id = "system", ground = "void", title, lead, after, bleed, className, children }: { id?: string; ground?: Ground; title: string; lead?: ReactNode; after?: ReactNode; /** It composes its own edges. */ bleed?: boolean; className?: string; children: ReactNode }) {
  return (
    <Room id={id} ground={ground} className={`${s.instrument}${className ? ` ${className}` : ""}`} aria-labelledby={`${id}-title`}>
      <div className={`${o.wrap} ${s.say}`}>
        <h2 id={`${id}-title`} className={o.headline}>
          {title}
        </h2>
        {lead && (
          <p className={`${o.lede} ${s.lede}`} data-demo-cue="">
            {lead}
          </p>
        )}
      </div>
      <div className={bleed ? undefined : o.wrap} data-instrument="">
        {children}
      </div>
      {after && <div className={`${o.wrap} ${s.after}`}>{after}</div>}
    </Room>
  );
}
