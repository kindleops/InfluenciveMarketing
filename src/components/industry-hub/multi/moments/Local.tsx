import type { CSSProperties } from "react";
import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./local.module.css";

/*
 * Local search for a franchise system: every location's Business Profile
 * in one manager, and the map rank for "swim lessons near me" across a
 * grid of points around one pool, last month against this one. A
 * duplicate listing is found and merged. Halcyra Swim School and its
 * locations are fictional; none of the figures is a result.
 */

// Rank at each point of a 5 x 5 grid around the pool, March then April.
const MAR = [9, 7, 6, 8, 12, 6, 4, 3, 5, 9, 5, 3, 1, 3, 7, 8, 4, 3, 4, 10, 14, 9, 6, 8, 15];
const APR = [4, 3, 3, 4, 7, 3, 2, 1, 2, 4, 2, 1, 1, 1, 3, 3, 2, 1, 2, 5, 7, 4, 3, 4, 8];
const tone = (r: number) => (r <= 3 ? "top" : r <= 7 ? "mid" : "low");

const ROWS = [
  { name: "South Lamar", city: "Austin, TX", state: "Complete", t: "ok" },
  { name: "Mueller", city: "Austin, TX", state: "Complete", t: "ok" },
  { name: "Round Rock", city: "Round Rock, TX", state: "Duplicate found", t: "warn", dup: true },
  { name: "Frisco", city: "Frisco, TX", state: "Complete", t: "ok" },
];

export function Local() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="pin" size={15} /> Locations
        </span>
        <span className={s.sum}>62 profiles · 61 complete</span>
      </header>
      <div className={s.body}>
        <section className={s.list}>
          {ROWS.map((r) => (
            <div key={r.name} className={s.row} data-on={r.name === "South Lamar" ? "" : undefined}>
              <span>
                <b>{r.name}</b>
                <small>{r.city}</small>
              </span>
              {r.dup ? (
                <span className={u.stack}>
                  <span className={`${u.tag} ${m.out}`} data-t="warn" style={at(2500, 160)}>
                    Duplicate found
                  </span>
                  <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(2550)}>
                    Merge requested
                  </span>
                </span>
              ) : (
                <span className={u.tag} data-t={r.t}>
                  {r.state}
                </span>
              )}
            </div>
          ))}
          <span className={`${u.ghost} ${s.merge}`} {...cue(2350)}>
            <span className={m.press} style={at(2350)}>
              Merge Round Rock duplicate
            </span>
          </span>
        </section>
        <section className={s.grid}>
          <p className={s.gh}>
            <b>&ldquo;swim lessons near me&rdquo;</b> around South Lamar
          </p>
          <div className={s.cells}>
            {APR.map((r, i) => (
              <span key={i} className={s.cell} data-t={tone(r)} style={{ "--i": i } as CSSProperties}>
                <span className={`${s.before} ${m.out}`} data-t={tone(MAR[i])} style={at(900 + (i % 5) * 60 + Math.floor(i / 5) * 60, 300)}>
                  {MAR[i]}
                </span>
                <span className={`${s.after} ${m.fade}`} style={at(950 + (i % 5) * 60 + Math.floor(i / 5) * 60, 300)}>
                  {r}
                </span>
              </span>
            ))}
          </div>
          <p className={s.legend}>
            <span className={u.stack}>
              <span className={m.out} style={at(900, 200)}>
                March · average rank 6.8
              </span>
              <span className={m.swap} style={at(1500)}>
                April · average rank 3.2
              </span>
            </span>
          </p>
        </section>
      </div>
    </div>
  );
}
