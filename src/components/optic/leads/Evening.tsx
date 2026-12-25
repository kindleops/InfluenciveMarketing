import o from "../optic.module.css";
import s from "./evening.module.css";

/*
 * The table of the opening, that evening. The light has gone on to where the
 * call was booked, and the question lies where it was left. It is the one
 * sales accepted; the title above it asks about the ten they did not.
 */
export function Evening() {
  return (
    <div className={`${s.evening} ${o.grain}`} role="img" aria-label="The table from the opening, in the evening. The same question lies on it, accepted by sales after Wednesday’s call.">
      <i className={s.sun} />
      <i className={s.spill} />
      <div className={s.sheet}>
        <p className={s.who}>
          <b>Accepted by sales</b> <span>Wednesday, after the call</span>
        </p>
        <p className={s.question}>
          <span>We run three shift patterns.</span> <span>Can accrual differ by site?</span>
        </p>
      </div>
    </div>
  );
}
