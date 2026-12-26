import { Fragment, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Crumbs } from "./Optic";
import { Stage } from "./Stage";
import { keepWhole } from "./whole";
import o from "./optic.module.css";
import s from "./filmopening.module.css";

/*
 * The way into a page whose working product is the picture: the title and the
 * way in on one line, and under them the film at the full width of the page,
 * all of it on the first screen of a laptop. Pages with a photographed object
 * open with ./Opening instead.
 */
type Props = {
  id?: string;
  /** Two parts where the line has to break between them; three are three short sentences, run on where they fit. */
  title: string | readonly string[];
  lead: ReactNode;
  trail?: { name: string; path: string }[];
  href: string;
  action?: string;
  aside?: { label: string; href: string };
  light?: "night" | "morning";
  /** The film stands on a lit stage; a film that brings its own ground does not. */
  stage?: boolean;
  /** The film runs from one edge of the screen to the other and down to its foot, without a stage. */
  edges?: boolean;
  /** The film. */
  children: ReactNode;
  className?: string;
};

export function FilmOpening({ id = "page-title", title, lead, trail, href, action = "Start a project", aside, light = "night", stage = true, edges, children, className }: Props) {
  return (
    <section className={`${o.room} ${s.opening}${className ? ` ${className}` : ""}`} data-edges={edges ? "" : undefined} data-ground={light === "morning" ? "porcelain" : "void"} data-daylight={light === "morning" ? "" : undefined} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.grid}`}>
        {trail && (
          <div className={s.trail}>
            <Crumbs trail={trail} />
          </div>
        )}
        <h1 id={id} className={`${o.headline} ${s.title}`} data-parts={[title].flat().length}>
          {[title].flat().map((part, i) => (
            <Fragment key={part}>
              {i > 0 && " "}
              <span>{part}</span>
            </Fragment>
          ))}
        </h1>
        <p className={`${o.lede} ${s.lead}`}>{keepWhole(lead)}</p>
        <div className={`${o.actions} ${s.actions}`}>
          <Button href={href} size="lg" arrow>
            {action}
          </Button>
          {aside && (
            <a href={aside.href} className={o.link}>
              {aside.label}
            </a>
          )}
        </div>
        {!edges && <div className={s.film}>{stage ? <Stage>{children}</Stage> : children}</div>}
      </div>
      {edges && <div className={s.film}>{children}</div>}
    </section>
  );
}
