import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./truck.module.css";

/*
 * Brand & content for a home service company: the truck is the biggest
 * ad it owns. The livery, the yard sign and the guide on the site share
 * one wide face, the navy and one orange; the pointer switches the guide
 * card to the article a homeowner reads before calling. Kettlerock is
 * fictional.
 */

export function Truck() {
  return (
    <div className={s.desk}>
      <svg className={s.van} viewBox="0 0 420 190" aria-hidden="true">
        <defs>
          <linearGradient id="ks-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e6e8ec" />
          </linearGradient>
        </defs>
        <ellipse cx="210" cy="176" rx="190" ry="8" fill="rgb(20 25 35 / 0.22)" />
        <path d="M20 40 Q20 24 36 24 H290 Q304 24 312 34 L360 92 Q380 96 392 106 L398 140 Q398 156 384 156 H30 Q20 156 20 146 Z" fill="url(#ks-body)" stroke="#c9ced6" />
        <path d="M298 38 H318 L352 88 H298 Z" fill="#2a3a52" />
        <path d="M20 112 H398 V128 H20 Z" fill="#1b2f4f" />
        <path d="M20 128 H398 V134 H20 Z" fill="#b8501a" />
        <text x="40" y="78" className={s.livery}>
          KETTLEROCK
        </text>
        <text x="42" y="100" className={s.liverySub}>
          HEATING · COOLING · PLUMBING
        </text>
        <circle cx="90" cy="156" r="22" fill="#24272c" />
        <circle cx="90" cy="156" r="10" fill="#9aa1ab" />
        <circle cx="330" cy="156" r="22" fill="#24272c" />
        <circle cx="330" cy="156" r="10" fill="#9aa1ab" />
      </svg>

      <div className={s.side}>
        <div className={`${s.sign} ${m.rise}`} style={at(300)}>
          <span className={s.signWord}>KETTLEROCK</span>
          <span className={s.signLine}>Another warm house in Clintonville</span>
        </div>
        <div className={`${s.guide} ${m.rise}`} style={at(600)}>
          <p className={k.label}>Homeowner guides</p>
          <div className={k.block}>
            <div className={`${s.g} ${m.out}`} style={at(1700, 200)}>
              <p className={s.gTitle}>Furnace or heat pump? What to ask before you replace</p>
              <p className={s.gMeta}>8 min read · with a cost worksheet</p>
            </div>
            <div className={`${s.g} ${m.swap}`} style={at(1800)}>
              <p className={s.gTitle}>No heat? Five checks before you call</p>
              <p className={s.gMeta}>3 min read · thermostat, breaker, filter, pilot, vents</p>
            </div>
          </div>
          <span className={`${k.ghost} ${s.next}`} {...cue(1550)}>
            <span className={m.press} style={at(1550)}>
              Next guide
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
