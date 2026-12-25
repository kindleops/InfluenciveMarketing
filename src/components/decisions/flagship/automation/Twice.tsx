import o from "@/components/optic/optic.module.css";
import { Replay } from "./MonthReplay";
import { monthFor } from "./months";
import s from "./twice.module.css";

/*
 * Marketing automation's flagship: last month, twice. Every inquiry of one
 * month runs down a spine in the order it came. To the left, what happened
 * under the rules the business has today: a rib as long as the wait, and the
 * person who ended up with it. To the right, the same month under a draft.
 * Change a rule and the month is played again; the difference between the
 * two halves is the whole argument, costs included. Open a line for the
 * record as it arrived and the reasons on both sides.
 *
 * It is arithmetic on invented rows (./leads, ./refills). No model decides
 * anything here. Everything is server-rendered; without script both halves,
 * every reason and the change note stand finished, and the switches rest.
 */
export function Twice({ industry }: { industry?: string }) {
  const month = monthFor(industry);
  return (
    <>
      <noscript>
        <style>{`.${s.root} [data-js]{display:none!important}.${s.root} [data-put]{display:block!important}.${s.root} [data-shut]{display:grid!important}`}</style>
      </noscript>
      <Replay
        id={industry ? "flagship" : "demo"}
        month={month}
        head={
          <header className={s.head}>
            <h2 id="twice-title" className={o.headline}>
              Last month, twice
            </h2>
            <div>
              <p className={o.lede}>{month.lead}</p>
              <p className={`${o.fine} ${s.example}`}>{month.example}</p>
            </div>
          </header>
        }
      />
    </>
  );
}
