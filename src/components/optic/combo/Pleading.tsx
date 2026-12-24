import { Room } from "../Optic";
import o from "../optic.module.css";
import s from "./pleading.module.css";
import { Pages } from "./Pages";
import { whole } from "./whole";

/*
 * Where the work starts, on the paper a law office files on: numbered lines,
 * a double rule at the left, a single one at the right. Each step stands
 * beside the fault it prevents. On a phone every step is a sheet of its own.
 */

type Item = { title: string; detail: string };

const Lines = ({ n }: { n: number }) => (
  <ol className={s.lines} aria-hidden="true">
    {Array.from({ length: n }, (_, i) => (
      <li key={i}>{i + 1}</li>
    ))}
  </ol>
);

/** `faults` pair with the first steps in order; the bios have none of their own. */
export function Pleading({ starts, faults }: { starts: Item[]; faults: Item[] }) {
  return (
    <Room ground="porcelain" bleed className={s.room} aria-labelledby="priorities-title" id="priorities">
      <div className={s.sheet}>
        <Lines n={40} />
        <h2 id="priorities-title" className={o.headline}>
          {"First steps, and the\u00a0faults they prevent"}
        </h2>
        <Pages label="First steps" className={s.pairs}>
          {starts.map((p, i) => (
            <div key={p.title} className={s.pair}>
              <Lines n={28} />
              <div className={s.start}>
                <h3>{p.title}</h3>
                <p>{whole(p.detail)}</p>
              </div>
              {faults[i] ? (
                <div className={s.fault}>
                  <h3>{faults[i].title}</h3>
                  <p>{whole(faults[i].detail)}</p>
                </div>
              ) : null}
            </div>
          ))}
        </Pages>
      </div>
    </Room>
  );
}
