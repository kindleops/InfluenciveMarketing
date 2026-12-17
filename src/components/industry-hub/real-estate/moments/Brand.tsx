import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { House } from "../House";
import s from "./brand.module.css";

/*
 * Brand & social for a brokerage: the identity where buyers meet it (the
 * yard sign on the lawn, the colors and the wordmark) and the brokerage's
 * own feed, where a new listing post is laid into the grid in the same
 * system and scheduled. Brackwater Realty is fictional.
 */

const GRID = [
  { siding: "#a8644a", trim: "#2f2a27", roof: "gable" as const, light: "dusk" as const, tag: "Sold" },
  { siding: "#8d9aa3", trim: "#2c3238", roof: "hip" as const, light: "day" as const, tag: "Price change" },
  { siding: "#c9b79c", trim: "#3a3430", roof: "gable" as const, light: "day" as const, tag: "Open Sat" },
  { siding: "#d8cdb9", trim: "#3a3a3a", roof: "flat" as const, light: "dusk" as const, tag: "Sold" },
  { siding: "#9c8e7a", trim: "#2b2f33", roof: "hip" as const, light: "day" as const, tag: "Park Hill guide" },
];

export function Brand() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.yard}>
        <div className={s.sign} aria-hidden="true">
          <span className={s.post} />
          <span className={s.board}>
            <span className={s.word}>Brackwater</span>
            <span className={s.rule} />
            <span className={s.forSale}>For sale</span>
            <span className={s.agent}>Maya Brandvold · (720) 555-0182</span>
          </span>
        </div>
        <div className={s.swatches}>
          {[
            ["Spruce", "#24493F", "#fff"],
            ["Bone", "#EFE9DE", "#1d2226"],
            ["Clay", "#A8644A", "#fff"],
            ["Ink", "#1D2226", "#fff"],
          ].map(([n, hex, on]) => (
            <span key={n} style={{ background: hex, color: on }}>
              <b>{n}</b>
              <small>{hex}</small>
            </span>
          ))}
        </div>
      </section>
      <section className={s.feed}>
        <header className={s.fh}>
          <span className={s.avatar}>B</span>
          <span>
            <b>brackwaterrealty</b>
            <small>Denver homes, by the people who sell them</small>
          </span>
        </header>
        <div className={s.grid}>
          <figure className={`${s.tile} ${s.new} ${m.pop}`} style={at(900, 500)} {...cue(850)}>
            <House className={s.photo} siding="#e6e1d8" trim="#1f2326" roof="flat" />
            <figcaption>Just listed · Forest St</figcaption>
          </figure>
          {GRID.map((g, i) => (
            <figure key={i} className={s.tile}>
              <House className={s.photo} siding={g.siding} trim={g.trim} roof={g.roof} light={g.light} />
              <figcaption>{g.tag}</figcaption>
            </figure>
          ))}
        </div>
        <p className={`${s.sched} ${m.rise}`} style={at(1900)}>
          <Ic n="cal" size={13} /> Scheduled · Instagram and Facebook · Tue, Apr 20, 8:00 am
        </p>
      </section>
    </div>
  );
}
