import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./brand.module.css";

/*
 * Brand & content: the hotel's brand sheet beside a journal piece set in
 * it, ready to publish and linked from the pages guests book on. Wrenmoor
 * House is fictional.
 */

const P = "/stage3/hospitality/";
const PALETTE = [
  { name: "Garden", hex: "#24392f" },
  { name: "Brick", hex: "#9a4a33" },
  { name: "Limewash", hex: "#efe8da" },
  { name: "Ink", hex: "#1d2420" },
];

export function Brand() {
  return (
    <div className={s.app}>
      <div className={s.sheet}>
        <p className={s.sheetHead}>Brand · v2</p>
        <p className={`${s.mark} ${m.rise}`} style={at(150)}>
          <span className={s.mono} aria-hidden="true">W</span>
          Wrenmoor House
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
            Headings in a soft serif;
            <br />
            text in a plain sans.
          </p>
        </div>
        <p className={`${s.voice} ${m.rise}`} style={at(1050)}>
          Voice: a good host. Warm, exact, never in a hurry.
        </p>
      </div>

      <div className={s.page}>
        <div className={s.pageTop}>
          <span className={s.pageBrand}>Wrenmoor House</span>
          <span className={s.pageNav}>The Journal</span>
        </div>
        <div className={s.article}>
          <p className={`${s.kicker} ${m.rise}`} style={at(1200)}>
            Charleston
          </p>
          <p className={`${s.headline} ${m.rise}`} style={at(1280)}>
            Forty-eight hours in Charleston, from the garden side
          </p>
          <div className={`${s.photo} ${m.fade}`} style={at(1400, 600)}>
            <img src={`${P}key-304.jpg`} alt="A brass room key lying on a handwritten welcome note." width={1600} height={900} loading="lazy" decoding="async" />
          </div>
          <p className={`${s.lede} ${m.rise}`} style={at(1550)}>
            Friday supper on Upper King, a Saturday walk down to the Battery, and the hours in between that the city does best.
          </p>
        </div>
        <div className={s.publish}>
          <span className={s.pubText}>
            <span className={m.out} style={at(2700, 200)}>Linked from Rooms and the Charleston guide</span>
            <span className={m.swap} style={at(2780)}>Published · linked from Rooms and the Charleston guide</span>
          </span>
          <span className={`${s.pubBtn} ${m.out}`} style={at(2700, 200)} {...cue(2550)}>
            <span className={m.press} style={at(2550)}>Publish</span>
          </span>
        </div>
      </div>
    </div>
  );
}
