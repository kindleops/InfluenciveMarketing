import type { ReactNode } from "react";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./cro.module.css";

/*
 * CRO: a test on the hotel's booking panel. The original shows a nightly
 * rate; the variant shows the full price for the stay, taxes and fees
 * included. The variant completes more bookings per thousand visits and
 * the pointer ships it. Wrenmoor House is fictional; so are the figures.
 */

export function Cro() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.title}>Booking panel: show the full price</span>
        <span className={s.status}>Running, day 21</span>
      </div>
      <div className={s.variants}>
        <Variant name="Original" visits={9812} booked={301} rate={30.7} width={0.62}>
          <p className={s.mockPrice}>
            From <b>$385</b> a night
          </p>
          <p className={s.mockFine}>Taxes and fees shown at checkout</p>
          <span className={s.mockBtn}>Check dates</span>
        </Variant>
        <Variant name="Variant B" visits={9790} booked={403} rate={41.2} width={0.83} lead>
          <p className={s.mockPrice}>
            <b>$868</b> for 2 nights
          </p>
          <p className={s.mockFine}>Taxes and fees included</p>
          <span className={s.mockBtn}>Reserve</span>
        </Variant>
      </div>
      <div className={`${s.result} ${m.rise}`} style={at(1900)}>
        <p className={s.resultText}>
          <span className={m.out} style={at(2950, 200)}>Variant B is ahead on completed bookings, and the gap has held for two weeks.</span>
          <span className={m.swap} style={at(3020)}>Variant B is now the booking panel for every visitor.</span>
        </p>
        <span className={`${s.ship} ${m.out}`} style={at(2950, 200)} {...cue(2800)}>
          <span className={m.press} style={at(2800)}>Ship variant B</span>
        </span>
      </div>
    </div>
  );
}

function Variant({ name, visits, booked, rate, width, lead, children }: { name: string; visits: number; booked: number; rate: number; width: number; lead?: boolean; children: ReactNode }) {
  return (
    <div className={s.variant} data-lead={lead ? "" : undefined}>
      <p className={s.vName}>{name}</p>
      <div className={s.mock}>
        <p className={s.mockRoom}>The Garden Room</p>
        {children}
      </div>
      <dl className={s.stats}>
        <div>
          <dt>Visits</dt>
          <dd>{visits.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>Bookings</dt>
          <dd>
            <Tally moment="cro" value={booked} at={500} length={1100} />
          </dd>
        </div>
      </dl>
      <p className={s.rateHead}>
        Bookings per 1,000 visits
        <b>
          <Tally moment="cro" value={rate} at={500} length={1100} format="dec1" />
        </b>
      </p>
      <span className={s.bar}>
        <span className={m.grow} style={at(500, 1100, { width: `${width * 100}%` })} />
      </span>
    </div>
  );
}
