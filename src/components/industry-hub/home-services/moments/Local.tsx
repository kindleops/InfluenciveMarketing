import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./local.module.css";

/*
 * Local search for a home service company: the map results for a furnace
 * repair search, where the company shows with its hours and its reviews,
 * and beside it the work that keeps it there: a page for each suburb it
 * serves, and a reply to every review. The pointer publishes the reply.
 * Kettlerock and its reviewer are fictional; the other company is unnamed.
 */

const AREAS = [
  { town: "Clintonville", state: "Live" },
  { town: "Westerville", state: "Live" },
  { town: "Dublin", state: "Live" },
  { town: "Grove City", state: "Draft" },
];

export function Local() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={s.query}>
          <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11.4 11.4 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          furnace repair near me
        </span>
      </div>
      <div className={s.body}>
        <div className={s.results}>
          <div className={s.map} aria-hidden="true">
            <span className={s.road} style={{ top: "44%" }} />
            <span className={s.roadV} />
            <span className={s.pin} data-on="" style={{ left: "40%", top: "36%" }} />
            <span className={s.pin} style={{ left: "70%", top: "64%" }} />
          </div>
          <div className={s.listing}>
            <b>Kettlerock Heating, Cooling &amp; Plumbing</b>
            <span className={s.meta}>4.8 · 1,214 reviews · HVAC contractor</span>
            <span className={s.open}>Open 24 hours · Serves Columbus and suburbs</span>
          </div>
          <div className={s.listing}>
            <b className={s.other}>Heating contractor</b>
            <span className={s.meta}>4.3 · 212 reviews</span>
            <span className={s.meta}>Opens 8 am</span>
          </div>
        </div>

        <div className={s.side}>
          <div className={s.areas}>
            <p className={k.label}>Service-area pages</p>
            {AREAS.map((a, i) => (
              <p key={a.town} className={`${s.area} ${m.rise}`} style={at(200 + i * 70)}>
                <span>Furnace repair in {a.town}</span>
                <span className={a.state === "Live" ? s.live : s.draft}>{a.state}</span>
              </p>
            ))}
          </div>
          <div className={`${s.review} ${m.rise}`} style={at(700)}>
            <p className={s.stars}>
              <span aria-hidden="true">★★★★★</span> <span>5 stars · Jordan · 2 days ago</span>
            </p>
            <p>Came out at 9 pm in the cold snap and had the heat back on in an hour. Explained everything.</p>
            <p className={`${s.reply} ${m.rise}`} style={at(1100)}>
              Owner reply: Thanks, Jordan. Glad Luis got you warm again before the low hit.
            </p>
            <span className={k.stack}>
              <span className={`${k.btn} ${s.post} ${m.out}`} style={at(2150, 160)} {...cue(2000)}>
                <span className={m.press} style={at(2000)}>
                  Post reply
                </span>
              </span>
              <span className={`${s.done} ${m.swap}`} style={at(2210)}>
                Reply posted
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
