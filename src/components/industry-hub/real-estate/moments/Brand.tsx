import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { Photo } from "../Photo";
import s from "./brand.module.css";

/*
 * Brand & social for a brokerage: the identity where buyers meet it (the
 * yard sign on the lawn, the colors and the wordmark) and the brokerage's
 * own feed, where a new listing post is laid into the grid in the same
 * system and scheduled. Vennholt Realty is fictional.
 */

const GRID = [
  { shot: "bungalow-late" as const, tag: "Sold" },
  { shot: "tudor" as const, tag: "Price change" },
  { shot: "painted" as const, tag: "Open Sat" },
  { shot: "tudor-late" as const, tag: "Sold" },
  { shot: "bungalow" as const, tag: "Park Hill guide" },
];

export function Brand() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.yard}>
        <div className={s.sign} aria-hidden="true">
          <span className={s.post} />
          <span className={s.board}>
            <span className={s.word}>Vennholt</span>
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
            <b>vennholtrealty</b>
            <small>Denver homes, by the people who sell them</small>
          </span>
        </header>
        <div className={s.grid}>
          <figure className={`${s.tile} ${s.new} ${m.pop}`} style={at(900, 500)} {...cue(850)}>
            <Photo className={s.photo} shot="modern" />
            <figcaption>Just listed · Forest St</figcaption>
          </figure>
          {GRID.map((g, i) => (
            <figure key={i} className={s.tile}>
              <Photo className={s.photo} shot={g.shot} />
              <figcaption>{g.tag}</figcaption>
            </figure>
          ))}
        </div>
        <p className={`${s.sched} ${m.rise}`} style={at(1900)}>
          <Ic n="cal" size={13} /> Scheduled · Instagram and Facebook · Tue, Apr 21, 8:00 am
        </p>
      </section>
    </div>
  );
}
