import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Analytics: the live board a hotel group reads each morning. Every region's
 * bookings split by channel, first as booked, then net of commission, media
 * and fees, which is the view that decides where the next dollar goes. The
 * structure is the point; the split is illustrative. Vellamy is fictional.
 */

type Mix = [direct: number, agencies: number, meta: number, other: number];
const REGIONS: { name: string; hotels: number; nights: string; booked: Mix; net: Mix }[] = [
  { name: "Coastal South", hotels: 6, nights: "4,180", booked: [41, 38, 12, 9], net: [40, 30, 10, 8] },
  { name: "Texas Hill Country", hotels: 5, nights: "3,260", booked: [34, 44, 13, 9], net: [33, 35, 11, 8] },
  { name: "Blue Ridge", hotels: 4, nights: "2,410", booked: [46, 31, 11, 12], net: [45, 25, 9, 11] },
  { name: "Gulf Coast", hotels: 3, nights: "1,690", booked: [29, 49, 14, 8], net: [28, 39, 12, 7] },
];
const CHANNELS = ["Direct", "Agencies", "Metasearch", "Other"];

export function Analytics() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.title}>Channel mix by region</span>
        <span className={s.scope}>Vellamy Hotels · 18 properties · this quarter</span>
        <span className={s.toggle}>
          <span className={s.knob} style={at(1800, 320)} aria-hidden="true" />
          <span className={s.opt}>Booked</span>
          <span className={s.opt} {...cue(1700)}>
            Net of costs
          </span>
        </span>
      </div>

      <div className={s.head}>
        <span>Region</span>
        <span className={s.legend}>
          {CHANNELS.map((c, i) => (
            <span key={c} data-ch={i}>
              {c}
            </span>
          ))}
        </span>
        <span>Room nights</span>
      </div>

      <div className={s.rows}>
        {REGIONS.map((r, i) => (
          <div key={r.name} className={s.row}>
            <span className={s.name}>
              {r.name}
              <small>{r.hotels} hotels</small>
            </span>
            <span className={`${s.track} ${m.grow}`} style={at(250 + i * 90, 700)}>
              {r.booked.map((b, c) => (
                <span
                  key={CHANNELS[c]}
                  className={s.seg}
                  data-ch={c}
                  style={{ "--b": b, "--n": r.net[c], "--at": `${1850 + i * 60}ms` } as CSSProperties}
                />
              ))}
              <span className={s.cost} style={{ "--at": `${1850 + i * 60}ms` } as CSSProperties} />
            </span>
            <span className={s.value}>{r.nights}</span>
          </div>
        ))}
      </div>

      <div className={s.foot}>
        <p className={s.note}>
          <span className={m.out} style={at(1850, 160)}>Bookings by where they came from, as booked.</span>
          <span className={m.swap} style={at(1950)}>
            Net of costs, the hatched end is what commission, media and fees took.
          </span>
        </p>
        <span className={s.updated}>Updated nightly from every property</span>
      </div>
    </div>
  );
}
