import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./social.module.css";

/*
 * Social media for a home service company: the week's best job, from the
 * technician's own photos. The homeowner said yes to sharing it; the
 * street number and the plates are blurred before it is scheduled, and the
 * neighborhood is the caption. Kilnmoor is fictional.
 */

export function Social() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Post from Luis’s photos</span>
        <span className={k.soft}>Water heater swap · Clintonville</span>
      </div>
      <div className={s.body}>
        <div className={s.photos}>
          <figure className={s.photo}>
            <img
              src="/industry-hub/home-services/heater-before-640.webp"
              alt="Before: an old, stained water heater on a basement floor."
              width={640}
              height={800}
              loading="lazy"
              decoding="async"
            />
            <figcaption className={s.tag}>Before</figcaption>
          </figure>
          <figure className={s.photo}>
            <img
              src="/industry-hub/home-services/heater-after-640.webp"
              alt="After: a new water heater with an expansion tank, valves and a drain pan."
              width={640}
              height={800}
              loading="lazy"
              decoding="async"
            />
            <figcaption className={s.tag}>After</figcaption>
          </figure>
        </div>
        <div className={s.side}>
          <p className={`${s.caption} ${m.rise}`} style={at(200)}>
            A 19-year-old tank in a Clintonville basement, swapped for a high-efficiency one before it could leak. Same day, clean install.
          </p>
          <ul className={s.checks} role="list">
            <li className={m.rise} style={at(500)}>Homeowner said yes to sharing, by text</li>
            <li className={m.rise} style={at(650)}>House number and plates blurred</li>
            <li className={m.rise} style={at(800)}>Neighborhood only, no street</li>
          </ul>
          <span className={k.stack}>
            <span className={`${k.btn} ${s.go} ${m.out}`} style={at(2150, 160)} {...cue(2000)}>
              <span className={m.press} style={at(2000)}>
                Schedule for Thu 6:30 pm
              </span>
            </span>
            <span className={`${s.done} ${m.swap}`} style={at(2210)}>
              Scheduled · Thu 6:30 pm, 3 channels
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
