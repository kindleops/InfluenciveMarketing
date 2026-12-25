import type { ReactNode } from "react";
import type { Ground } from "../Optic";
import o from "../optic.module.css";
import s from "./industry.module.css";
import p from "./piece.module.css";
import { Instrument } from "./Way";

/*
 * A page's one instrument, in either of the two places it can stand: in a room
 * of its own under the photographed opening, or, until that picture is taken,
 * as the first screen itself (the `film` of ./Way). Written once, so that the
 * words around it are the same in both.
 */
type Spec = { id?: string; title: string; lead?: string; after: ReactNode; /** Its scene runs from edge to edge. */ bleed?: boolean; children: ReactNode };

export const asFilm = ({ id = "system", title, after, bleed, children }: Spec) => (
  <div id={id} data-demo-cue="" data-instrument="" className={bleed ? p.wide : undefined}>
    <h2 className="sr-only">
      <span>{title}</span>
    </h2>
    {children}
    <div className={bleed ? `${o.wrap} ${s.after}` : s.after}>{after}</div>
  </div>
);

export const asRoom = ({ children, ...rest }: Spec, ground: Ground) => (
  <Instrument {...rest} ground={ground}>
    {children}
  </Instrument>
);
