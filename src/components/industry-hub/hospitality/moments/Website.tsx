import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./website.module.css";

/*
 * Website & booking: the property's own site, with the booking on the room
 * page. The guest moves the check-out a night later, the all-in total
 * follows, and Reserve confirms the stay without leaving the site.
 * Wrenmoor House is a fictional boutique hotel in Charleston.
 */

const P = "/stage3/hospitality/";
const DAYS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

export function Website() {
  return (
    <div className={s.site}>
      <header className={s.nav}>
        <span className={s.brand}>Wrenmoor House</span>
        <span className={s.menu}>
          <span>Rooms</span>
          <span>Dining</span>
          <span>Weddings</span>
          <span>Charleston</span>
        </span>
        <span className={s.book}>Book a stay</span>
      </header>

      <div className={s.body}>
        <div className={s.photo}>
          <picture>
            <source type="image/avif" srcSet={`${P}room-304-1200.avif 1200w, ${P}room-304-2400.avif 2400w`} sizes="(max-width: 860px) 100vw, 560px" />
            <img src={`${P}room-304.jpg`} alt="The Garden Room: a wide bed with a green headboard, a fireplace and a tall window in evening light." width={1600} height={900} decoding="async" />
          </picture>
          <span className={s.photoNote}>The Garden Room, second floor</span>
        </div>

        <div className={s.panel}>
          <p className={s.kicker}>Rooms</p>
          <p className={s.title}>The Garden Room</p>
          <p className={s.copy}>A king bed, a working fireplace and a tall window over the walled garden, two blocks from King Street.</p>

          <div className={s.fields}>
            <span className={s.field}>
              <span className={s.fieldLabel}>Check in</span>
              <span className={s.fieldValue}>Fri, Apr 16</span>
            </span>
            <span className={s.field} {...cue(700)}>
              <span className={s.fieldLabel}>Check out</span>
              <span className={s.fieldValue}>
                <span className={m.out} style={at(1500, 200)}>Sat, Apr 17</span>
                <span className={m.swap} style={at(1560)}>Sun, Apr 18</span>
              </span>
            </span>
            <span className={s.field}>
              <span className={s.fieldLabel}>Guests</span>
              <span className={s.fieldValue}>2 adults</span>
            </span>

            {/* The calendar opens under the field and closes when the night is chosen. */}
            <span className={s.calendar} aria-hidden="true" style={at(760)}>
              <span className={s.calHead}>April 2027</span>
              <span className={s.calGrid}>
                {DAYS.map((d) => (
                  <span key={d} className={s.day} data-in={d >= 16 && d <= 17 ? "" : undefined} data-pick={d === 18 ? "" : undefined} {...(d === 18 ? cue(1380) : {})}>
                    {d}
                  </span>
                ))}
              </span>
            </span>
          </div>

          <div className={s.sum}>
            <span>
              Total for <span className={s.nights}><span className={m.out} style={at(1500, 200)}>1 night</span><span className={m.swap} style={at(1560)}>2 nights</span></span>
            </span>
            <span className={s.total}>
              $<Tally moment="website" value={868} from={434} at={1560} length={520} format="money" />
            </span>
          </div>
          <p className={s.fine}>Taxes and fees included. Free cancellation until Apr 13.</p>
          <span className={s.reserve} {...cue(2350)}>
            <span className={m.press} style={at(2350)}>Reserve</span>
          </span>

          {/* The confirmation, on the same page. */}
          <div className={`${s.done} ${m.sheet}`} style={at(2650)}>
            <p className={`${s.doneTitle} ${m.rise}`} style={at(2950)}>You&rsquo;re booked.</p>
            <dl className={s.doneFacts}>
              <div className={m.rise} style={at(3030)}>
                <dt>Room</dt>
                <dd>Garden Room, 2 adults</dd>
              </div>
              <div className={m.rise} style={at(3090)}>
                <dt>Dates</dt>
                <dd>Fri, Apr 16 to Sun, Apr 18</dd>
              </div>
              <div className={m.rise} style={at(3150)}>
                <dt>Paid direct</dt>
                <dd>$868.00</dd>
              </div>
              <div className={m.rise} style={at(3210)}>
                <dt>Confirmation</dt>
                <dd>WH-27410</dd>
              </div>
            </dl>
            <p className={`${s.doneNote} ${m.rise}`} style={at(3300)}>We&rsquo;ll text you on the day with your room number.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
