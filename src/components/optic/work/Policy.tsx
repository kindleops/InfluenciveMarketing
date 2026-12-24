"use client";

import type { ReactNode } from "react";
import { Transport, useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./policy.module.css";

/*
 * The architecture in one drawing, and to count: 473 marks for the policies,
 * 125 cells for the tables. One request comes down, meets a policy and is let
 * through to its row; the other meets one and stops. System work arrives by
 * its own way, under its own role.
 */

const TABLES = 125;
/* The floor is one row of 125 on a desk and five rows of 25 in the hand, so the cell under a line differs: 14 and 104, or 2 and 122. */
const TRIP: readonly Act[] = [{ key: "trip", label: "Three ways in", beats: 6, delay: (b) => [600, 620, 700, 700, 900, 600][b] ?? 600 }];

export function Policy({ says, children }: { says: string; children: ReactNode }) {
  const film = useFilm("policy", TRIP, { opening: "finished" });
  const b = film.beat;
  const on = (n: number) => (b >= n ? "" : undefined);
  return (
    <div {...film.rootProps} aria-label="How a request reaches a row" className={s.root}>
      <div className={o.wrap}>{children}</div>
      <Transport film={film} className={s.transport} />
      <p className="sr-only">{says}</p>
      <div className={s.drawing}>
        <div className={s.askers}>
          <p className={s.own} data-on={on(1)}>
            <b>A person asks for an agreement in their workspace</b>
            <span>A policy lets them reach the row.</span>
          </p>
          <p className={s.other} data-on={on(4)}>
            <b>A person asks for one outside it</b>
            <span>The policy stops it. No row returns.</span>
          </p>
        </div>
        <div className={s.plan} aria-hidden="true">
          <i className={`${s.path} ${s.ownIn}`} data-on={on(1)} />
          <i className={`${s.path} ${s.otherIn}`} data-on={on(4)} />
          <div className={s.fence} />
          <i className={s.open} data-on={on(2)} />
          <i className={s.shut} data-on={on(5)} />
          <i className={`${s.path} ${s.ownOut}`} data-on={on(3)} />
          <div className={s.tables}>
            {Array.from({ length: TABLES }, (_, i) => (
              <i key={i} data-hit={b >= 3 && (i === 14 || i === 2) ? "own" : b >= 6 && (i === 104 || i === 122) ? "system" : undefined} data-in={i === 2 || i === 122 ? "hand" : i === 14 || i === 104 ? "desk" : undefined} />
            ))}
          </div>
          <i className={`${s.path} ${s.system}`} data-on={on(6)} />
        </div>
        <p className={s.below} data-on={on(6)}>
          <b>System work comes in under a role of its own</b>
        </p>
      </div>
    </div>
  );
}
