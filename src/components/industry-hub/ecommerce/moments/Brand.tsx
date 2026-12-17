import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { DutchOven, ENAMEL } from "../Art";
import s from "./brand.module.css";

/*
 * Brand & content: Hartwold's packaging system on the studio table (the box
 * takes the band of the colorway inside it), the four enamels as a palette,
 * and the journal recipe that the brand's photography and type carry into
 * content. The pointer changes the colorway and the box follows. Hartwold is
 * fictional.
 */

const COLORS = (["clay", "juniper", "ink", "oat"] as const).map((id) => ({ id, ...ENAMEL[id] }));

export function Brand() {
  return (
    <div className={s.studio}>
      <div className={s.table}>
        {/* The box, three faces, lit from the left. */}
        <div className={s.box} aria-label="A Hartwold box for the Dutch Oven, with an Ink band." role="img">
          <span className={s.top} />
          <span className={s.side} />
          <span className={s.front}>
            <span className={s.word}>Hartwold</span>
            <span className={s.band} style={{ "--c": ENAMEL.juniper.base } as CSSProperties} />
            <span className={`${s.band} ${m.fade}`} style={{ ...at(1500, 360), "--c": ENAMEL.ink.base } as CSSProperties} />
            <span className={s.what}>
              <b>The Dutch Oven</b>
              <span className={k.stack}>
                <span className={m.out} style={at(1500, 160)}>5.5 qt · Juniper</span>
                <span className={m.swap} style={at(1560)}>5.5 qt · Ink</span>
              </span>
            </span>
          </span>
        </div>

        <div className={s.palette}>
          {COLORS.map((c) => (
            <span key={c.id} className={s.chip} {...(c.id === "ink" ? cue(1400) : {})}>
              <span className={s.sw} style={{ background: c.base }} />
              <span>{c.name}</span>
              {c.id === "juniper" && <span className={`${s.on} ${m.out}`} style={at(1500, 160)} aria-hidden="true" />}
              {c.id === "ink" && <span className={`${s.on} ${m.fade}`} style={at(1500, 260)} aria-hidden="true" />}
            </span>
          ))}
        </div>
        <p className={s.type}>
          <span className={s.specimen}>Aa</span>
          <span>
            Archivo, set wide
            <small>Names, labels and the wordmark</small>
          </span>
        </p>
      </div>

      <article className={`${s.journal} ${m.rise}`} style={at(400)}>
        <span className={s.photo}>
          <DutchOven id="qbr-j" enamel="ink" sweep={false} />
          <span className={s.loaf} aria-hidden="true" />
        </span>
        <p className={s.kicker}>Journal · Recipes</p>
        <p className={s.title}>The no-knead loaf, baked in the pot</p>
        <p className={s.dek}>Four ingredients, one night on the counter, forty-five minutes in a hot Dutch oven.</p>
        <p className={s.by}>Shot in the Brooklyn studio · 6 min read</p>
      </article>
    </div>
  );
}
