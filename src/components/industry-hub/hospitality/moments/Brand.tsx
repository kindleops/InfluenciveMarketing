import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./brand.module.css";

/*
 * Brand & content: a fragrance house's brand sheet beside the spring
 * campaign story set in it, ready to publish and linked from the pages
 * customers buy on. The story's kicker and headline are set from the first
 * frame; only the photograph and the publish step move. Corvane is
 * fictional.
 */

const PALETTE = [
  { name: "Amber", hex: "#a8642a" },
  { name: "Brass", hex: "#b59a62" },
  { name: "Moss", hex: "#3f4a33" },
  { name: "Travertine", hex: "#e6ddcf" },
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
          <p className={s.kicker}>Spring campaign</p>
          <p className={s.headline}>Spring Field, and the morning it was made for</p>
          <div className={`${s.photo} ${m.fade}`} style={at(300, 600)}>
            <img
              src="/industry-hub/hospitality/bottle-800.webp"
              alt="A bottle of Corvane Spring Field, amber glass with a brass cap, on travertine in morning window light."
              width={800}
              height={500}
              loading="lazy"
              decoding="async"
            />
          </div>
          <p className={`${s.lede} ${m.rise}`} style={at(700)}>
            Cut grass, fig leaf and a little smoke: the first warm weekend of the year, in one size of bottle.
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
