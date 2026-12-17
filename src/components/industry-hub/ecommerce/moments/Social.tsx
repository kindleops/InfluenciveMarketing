import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Braiser, DutchOven, Skillet } from "../Art";
import s from "./social.module.css";

/*
 * Social & creative: Hartwold's short videos from last week, side by side
 * with how far people watched each one, and next week's calendar. The
 * pointer takes the opening that held people longest and gives it the
 * Thursday slot on both channels. Hartwold is fictional.
 */

const CLIPS = [
  { id: "loaf", hook: "The loaf that needs one pot", held: 0.62, note: "6 in 10 past 3 seconds", art: <DutchOven id="qso-a" enamel="clay" sweep={false} />, win: true },
  { id: "braise", hook: "Short ribs, Sunday, no babysitting", held: 0.41, note: "4 in 10", art: <Braiser id="qso-b" enamel="juniper" sweep={false} /> },
  { id: "steel", hook: "Seasoning carbon steel in 4 minutes", held: 0.33, note: "3 in 10", art: <Skillet id="qso-c" sweep={false} /> },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export function Social() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Creative</span>
        <span className={k.soft}>Hartwold · short video · last 7 days</span>
        <span className={`${k.soft} ${k.push} ${s.range}`}>Watched past 3 seconds</span>
      </div>
      <div className={s.body}>
        <ul className={s.clips} role="list">
          {CLIPS.map((c, i) => (
            <li key={c.id} className={s.clip} data-win={c.win ? "" : undefined}>
              <span className={s.frame} data-scene={c.id} {...(c.win ? cue(1300) : {})}>
                <span className={s.art}>{c.art}</span>
                <span className={s.hook}>{c.hook}</span>
                <span className={s.time}>0:{14 + i * 7}</span>
              </span>
              <span className={s.held}>
                <span className={s.bar}>
                  <span className={m.grow} style={at(250 + i * 90, 700, { "--w": c.held })} />
                </span>
                <span>{c.note}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className={`${k.panel} ${s.week}`}>
          <p className={s.weekHead}>
            Next week <span className={k.soft}>Instagram and TikTok</span>
          </p>
          <div className={s.days}>
            {DAYS.map((d) => (
              <div key={d} className={s.day}>
                <p>{d}</p>
                {d === "Mon" && <span className={s.post}>Care: the enamel rim</span>}
                {d === "Tue" && <span className={s.post}>Juniper, in daylight</span>}
                {d === "Wed" && <span className={s.post}>Stockist visit, Portland</span>}
                {d === "Thu" && (
                  <span className={s.slot} {...cue(2000)}>
                    <span className={`${s.empty} ${m.out}`} style={at(2100, 160)}>
                      Open slot
                    </span>
                    <span className={`${s.post} ${s.placed} ${m.pop}`} style={at(2120, 360)}>
                      The loaf that needs one pot
                    </span>
                  </span>
                )}
                {d === "Fri" && <span className={s.post}>Recipe: braised beans</span>}
              </div>
            ))}
          </div>
          <p className={`${s.foot} ${m.rise}`} style={at(2500)}>
            Cut to 15 and 30 seconds, captioned, both channels.
          </p>
        </div>
      </div>
    </div>
  );
}
