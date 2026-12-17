import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./brand.module.css";

/*
 * Brand & content: a luxury leather house's brand sheet beside the spring
 * campaign story set in it, ready to publish and linked from the pages
 * customers buy on. Corvane is fictional.
 */

const PALETTE = [
  { name: "Saddle", hex: "#9b5a2e" },
  { name: "Harbor", hex: "#1f2f55" },
  { name: "Bottle", hex: "#23493d" },
  { name: "Stone", hex: "#ebe5db" },
];

export function Brand() {
  return (
    <div className={s.app}>
      <div className={s.sheet}>
        <p className={s.sheetHead}>Brand system · spring edition</p>
        <p className={`${s.mark} ${m.rise}`} style={at(150)}>
          Corvane
        </p>
        <ul role="list" className={s.palette}>
          {PALETTE.map((c, i) => (
            <li key={c.name} className={m.pop} style={at(450 + i * 90)}>
              <span className={s.chip} style={{ background: c.hex }} aria-hidden="true" />
              <span className={s.chipName}>{c.name}</span>
              <span className={s.hex}>{c.hex}</span>
            </li>
          ))}
        </ul>
        <div className={`${s.type} ${m.rise}`} style={at(900)}>
          <p className={s.typeSerif}>Aa</p>
          <p className={s.typeNote}>
            Headings in a fine serif;
            <br />
            text in a plain sans.
          </p>
        </div>
        <p className={`${s.voice} ${m.rise}`} style={at(1050)}>
          Voice: made slowly, said simply.
        </p>
      </div>

      <div className={s.page}>
        <div className={s.pageTop}>
          <span className={s.pageBrand}>Corvane</span>
          <span className={s.pageNav}>The Journal</span>
        </div>
        <div className={s.article}>
          <p className={`${s.kicker} ${m.rise}`} style={at(1200)}>
            Spring campaign
          </p>
          <p className={`${s.headline} ${m.rise}`} style={at(1280)}>
            The Weekend Case, and what travels in it
          </p>
          <div className={`${s.photo} ${m.fade}`} style={at(1400, 600)}>
            <img
              src="/industry-hub/hospitality/flatlay-1200.webp"
              alt="A tan leather case laid out with a scent bottle, a striped silk scarf and a wrapped gift."
              width={1200}
              height={750}
              loading="lazy"
              decoding="async"
            />
          </div>
          <p className={`${s.lede} ${m.rise}`} style={at(1550)}>
            One case, cut from a single hide and stitched by hand, packed for two nights away and nothing more.
          </p>
        </div>
        <div className={s.publish}>
          <span className={s.pubText}>
            <span className={m.out} style={at(2700, 200)}>Linked from the collection and the spring email</span>
            <span className={m.swap} style={at(2780)}>Published · linked from the collection and the spring email</span>
          </span>
          <span className={`${s.pubBtn} ${m.out}`} style={at(2700, 200)} {...cue(2550)}>
            <span className={m.press} style={at(2550)}>Publish</span>
          </span>
        </div>
      </div>
    </div>
  );
}
