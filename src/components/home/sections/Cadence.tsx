import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import s from "./cadence.module.css";

const STEPS = [
  ["Map", "We sit with the people doing the work and write down the process as it really runs, with its exceptions and costs."],
  ["Prototype", "A working version on your real data, in front of the people who\u2019ll use it, before anything is hardened."],
  ["Evaluate", "A test set from your own cases, scored. We tune until it clears the bar you set, or tell you it won\u2019t."],
  ["Launch", "Shipped behind approvals and limits, with logs, alerts and a rollback, to a small group first."],
  ["Operate", "Monitored, measured against the baseline and improved, or handed over with the docs to run it."],
];

/** How we work: five steps, one owner. It shares the daylight of the record above. */
export function Cadence() {
  return (
    <Room ground="porcelain" className={s.room} aria-labelledby="ship-title">
      <div className={`${o.wrap} ${s.grid}`}>
        <div className={s.words}>
          <h2 id="ship-title" className={o.headline}>
            Small team, senior people, working software early
          </h2>
          <p className={o.lede}>One accountable lead, the engineers and designers doing the work, and a working version in your hands long before a big launch.</p>
        </div>
        <ol className={s.steps} role="list">
          {STEPS.map(([t, d]) => (
            <li key={t}>
              <h3 className={o.title}>{t}</h3>
              <p className={o.body}>{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </Room>
  );
}
