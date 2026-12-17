import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./paid.module.css";

/*
 * Paid media: a hotel group's spring campaign in its ad account, judged on
 * direct bookings and the revenue they bring, with the ad as guests see it.
 * The visitor's pointer tries the second creative. Calloway Hotels is a
 * fictional group of four US properties.
 */

const P = "/stage3/hospitality/";
const ROWS = [
  { place: "Charleston", spend: "$1,480", booked: 16, revenue: "$12,340", ret: "8.34" },
  { place: "Savannah", spend: "$1,120", booked: 9, revenue: "$7,410", ret: "6.62" },
  { place: "Asheville", spend: "$860", booked: 7, revenue: "$5,220", ret: "6.07" },
  { place: "Nantucket", spend: "$660", booked: 6, revenue: "$4,290", ret: "6.50" },
];

export function Paid() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.account}>
          <span className={s.mono} aria-hidden="true">C</span>
          Calloway Hotels
        </span>
        <span className={s.crumb}>Spring weekends, direct</span>
        <span className={s.range}>Mar 1 – Mar 28</span>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <dl className={s.kpis}>
            <div>
              <dt>Spend</dt>
              <dd>
                $<Tally moment="paid" value={4120} at={200} />
              </dd>
            </div>
            <div>
              <dt>Direct bookings</dt>
              <dd>
                <Tally moment="paid" value={38} at={260} />
              </dd>
            </div>
            <div>
              <dt>Booking revenue</dt>
              <dd>
                $<Tally moment="paid" value={29260} at={320} />
              </dd>
            </div>
            <div>
              <dt>Return on ad spend</dt>
              <dd>
                <Tally moment="paid" value={7.1} at={380} format="dec2" />
              </dd>
            </div>
          </dl>

          <div className={s.chart}>
            <p className={s.chartHead}>
              <span>Revenue by day</span>
              <span className={s.key}>
                <i data-k="rev" /> Revenue <i data-k="spend" /> Spend
              </span>
            </p>
            <svg viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true">
              <g stroke="#e6e8ec" strokeWidth="1">
                <path d="M0 27.5h400M0 55h400M0 82.5h400" />
              </g>
              <path className={m.draw} style={at(500, 1300)} pathLength={1} d="M0 92 L30 86 L60 88 L90 74 L120 78 L150 62 L180 66 L210 50 L240 56 L270 40 L300 44 L330 30 L360 34 L400 18" fill="none" stroke="#2457d6" strokeWidth="2.2" strokeLinejoin="round" />
              <path className={m.draw} style={at(600, 1300)} pathLength={1} d="M0 100 L40 99 L80 98 L120 97 L160 97 L200 96 L240 96 L280 95 L320 95 L360 94 L400 94" fill="none" stroke="#9aa3b2" strokeWidth="1.6" />
            </svg>
          </div>

          <table className={s.table}>
            <thead>
              <tr>
                <th>Property</th>
                <th>Spend</th>
                <th>Bookings</th>
                <th>Revenue</th>
                <th>Return</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r.place} className={m.rise} style={at(700 + i * 60)} data-top={i === 0 ? "" : undefined}>
                  <td>{r.place}</td>
                  <td>{r.spend}</td>
                  <td>{r.booked}</td>
                  <td>{r.revenue}</td>
                  <td>{r.ret}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={s.side}>
          <div className={s.ad}>
            <p className={s.adHead}>
              <span className={s.mono} aria-hidden="true">C</span>
              <span>
                <b>Calloway Hotels</b>
                <small>Sponsored</small>
              </span>
            </p>
            <div className={s.adImage}>
              <img src={`${P}room-304.jpg`} alt="A garden-side room with a green headboard in evening light." width={1600} height={900} decoding="async" loading="lazy" />
              <img className={`${s.adSecond} ${m.fade}`} style={at(2350, 420)} src={`${P}key-304.jpg`} alt="A brass room key on a welcome note." width={1600} height={900} decoding="async" loading="lazy" />
            </div>
            <p className={s.adCopy}>
              <span className={m.out} style={at(2300, 200)}>Spring in Charleston. Breakfast and late check-out when you book with us.</span>
              <span className={m.swap} style={at(2400)}>Your key is waiting in Charleston. Book with us for breakfast and late check-out.</span>
            </p>
            <p className={s.adCta}>
              <span>The Calloway, Charleston</span>
              <span className={s.adBtn}>Book now</span>
            </p>
          </div>
          <div className={s.thumbs}>
            <span className={s.thumb}>
              <img src={`${P}room-304.jpg`} alt="" width={1600} height={900} loading="lazy" />
            </span>
            <span className={s.thumb} {...cue(2200)}>
              <img src={`${P}key-304-close.jpg`} alt="" width={1320} height={600} loading="lazy" />
            </span>
            <span className={`${s.thumb} ${s.type}`}>Spring, direct</span>
            {/* The selection moves from the first creative to the second. */}
            <span className={s.ring} style={at(2260, 380)} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
