import u from "../../shared-b/ui.module.css";
import { Ic } from "../../shared-b/atoms";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms for a franchise system: the class schedule as the one
 * source of open seats. When a class fills, the backend tells everything
 * that sells it: the location page stops offering it, the ads for it
 * pause, the agent stops booking it. One class fills here. Halcyra Swim
 * School is fictional.
 */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const CLASSES: { name: string; fill: number[] }[] = [
  { name: "Tadpoles", fill: [4, 6, 5, 6, 3, 6] },
  { name: "Minnows 1", fill: [3, 5, 6, 4, 6, 5] },
  { name: "Minnows 2", fill: [6, 4, 3, 6, 5, 6] },
  { name: "Dolphins", fill: [2, 4, 4, 3, 6, 5] },
];
const SYNC = ["Location page: Sat 9:30 removed", "Ads for Minnows 1 Sat: paused", "Agent: offers Sun 10:00 instead"];

export function Apps() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="grid" size={15} /> Schedule
        </span>
        <span className={s.loc}>South Lamar · week of Apr 26 · seats of 6</span>
      </header>
      <div className={s.body}>
        <div className={s.grid}>
          <span />
          {DAYS.map((d) => (
            <span key={d} className={s.day}>
              {d}
            </span>
          ))}
          {CLASSES.map((c) => (
            <div key={c.name} className={s.row}>
              <span className={s.cName}>{c.name}</span>
              {c.fill.map((f, i) => {
                const hit = c.name === "Minnows 1" && i === 5;
                return (
                  <span key={i} className={s.cell} data-full={f === 6 ? "" : undefined} data-hit={hit ? "" : undefined} {...(hit ? cue(800) : {})}>
                    {hit ? (
                      <span className={u.stack}>
                        <span className={m.out} style={at(1000, 160)}>
                          5/6
                        </span>
                        <span className={m.swap} style={at(1050)}>
                          Full
                        </span>
                      </span>
                    ) : f === 6 ? (
                      "Full"
                    ) : (
                      `${f}/6`
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <aside className={s.log}>
          <p className={s.lh}>Sat 9:30 Minnows 1 filled · 2:41 pm</p>
          {SYNC.map((x, i) => (
            <p key={x} className={`${s.ev} ${m.rise}`} style={at(1400 + i * 300)}>
              <span className={s.dot} />
              {x}
            </p>
          ))}
        </aside>
      </div>
    </div>
  );
}
