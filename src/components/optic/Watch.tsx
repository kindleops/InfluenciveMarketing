import type { ReactNode } from "react";
import { Room, type Ground } from "./Optic";
import { Stage } from "./Stage";
import o from "./optic.module.css";
import s from "./watch.module.css";

/**
 * A film in a room of its own: what it shows, in one line, and under it the
 * product at the full width of the page, all of it on one screen of a laptop.
 */
export function Watch({ id = "watch-title", title, lead, ground = "void", run, stage = true, children }: { id?: string; title: string; lead?: ReactNode; ground?: Ground; run?: "left" | "right" | "both"; stage?: boolean; children: ReactNode }) {
  return (
    <Room ground={ground} className={s.watch} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.grid}`}>
        <h2 id={id} className={`${o.headline} ${s.title}`}>
          {title}
        </h2>
        {lead && <p className={`${o.lede} ${s.lead}`}>{lead}</p>}
        <div className={s.film}>{stage ? <Stage run={run}>{children}</Stage> : children}</div>
      </div>
    </Room>
  );
}
