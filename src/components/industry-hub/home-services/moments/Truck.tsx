import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./truck.module.css";

/*
 * Brand & content for a home service company: the truck is the biggest
 * ad it owns. The livery and the yard sign (a rendered photo) and the guide on
 * the site share one wide face, the navy and one orange; the pointer switches the guide
 * card to the article a homeowner reads before calling. Kilnmoor is
 * fictional.
 */

export function Truck() {
  return (
    <div className={s.desk}>
      <figure className={s.photo}>
        <img
          src="/industry-hub/home-services/van-960.webp"
          alt="A white Kilnmoor van in navy and orange livery in a driveway, a Kilnmoor yard sign on the lawn."
          width={960}
          height={800}
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div className={s.side}>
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
