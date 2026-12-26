import { useId } from "react";
import type { Account } from "./types";
import type { WeekResult } from "./model";
import s from "./paid.module.css";

/** Where each ad and what is held back stand, in one row `w` wide: left edges, then the far right. `flush`: with nothing held back, the last thread reaches the edge. */
function stand(a: Account, r: WeekResult, w: number, least: number, flush?: boolean): number[] {
  const n = a.lines.length + (flush ? 0 : 1);
  const per = (w - least * n) / a.budget;
  const xs = [0];
  for (const l of a.lines) xs.push(xs[xs.length - 1] + least + r.lines[l.id].spend * per);
  xs.push(w);
  return xs;
}

/*
 * The season under the wall: every ad's money runs down from the ad itself,
 * a thread as wide as its share, one row to a week with the latest on top.
 * On it, a mark for every booking in the books; with `claims`, an open mark
 * for every one only the platform counted.
 */
export function Weave({ a, top, rows, w, least, pitch, lead, picked, claims, marked, dot, coarse }: { a: Account; top: WeekResult; rows: { week: number; r: WeekResult }[]; w: number; least: number; pitch: number; lead: number; picked: string; claims: boolean; marked: number | null; /** How many of what is booked one mark stands for. */ dot: number; /** A narrow cloth: fewer marks, all of one height. */ coarse?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const h = lead + rows.length * pitch;
  const bend = pitch * 0.34;
  const all = [stand(a, top, w, least, coarse), ...rows.map((x) => stand(a, x.r, w, least, coarse))];
  // Where row i's thread turns, and over how much height: the first turn has the lead-in to itself.
  const turnAt = (i: number): [number, number] => (i === 1 ? [0, lead] : [lead + (i - 1) * pitch, bend]);
  const edge = (k: number, gap: number, down: boolean) => {
    // From the wall (row 0 of `all`) down one side of the thread, or back up the other.
    const x = all.map((v) => v[k] + gap);
    let d = "";
    if (down) {
      d += `M${x[0]} 0`;
      for (let i = 1; i < x.length; i++) {
        const [y, b] = turnAt(i);
        d += `C${x[i - 1]} ${y + b / 2} ${x[i]} ${y + b / 2} ${x[i]} ${y + b}V${lead + i * pitch}`;
      }
      return d;
    }
    d += `L${x[x.length - 1]} ${h}`;
    for (let i = x.length - 1; i >= 1; i--) {
      const [y, b] = turnAt(i);
      d += `V${y + b}C${x[i]} ${y + b / 2} ${x[i - 1]} ${y + b / 2} ${x[i - 1]} ${y}`;
    }
    return d + "Z";
  };
  return (
    <svg className={s.weave} viewBox={`0 0 ${w} ${Math.max(h, 1)}`} style={{ height: h }} preserveAspectRatio="none" aria-hidden="true">
      {marked != null ? <rect className={s.lit} x="0" y={lead + rows.findIndex((x) => x.week === marked) * pitch} width={w} height={pitch} /> : null}
      <defs>
        {a.lines.map((l, i) => (
          <linearGradient key={l.id} id={`${id}${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2={h}>
            <stop offset="0" stopColor={`var(--t-${i})`} />
            <stop offset="0.5" stopColor={`var(--t-${i})`} stopOpacity="0.86" />
            <stop offset="1" stopColor={`var(--t-${i})`} stopOpacity="0.5" />
          </linearGradient>
        ))}
        <pattern id={`${id}weft`} width="6" height="8" patternUnits="userSpaceOnUse">
          <path d="M1 0V8" stroke="#fff" strokeOpacity="0.17" strokeWidth="1" />
          <path d="M4 0V8" stroke="#1b1838" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>
      </defs>
      {a.lines.map((l, i) => {
        const d = edge(i, 1.5, true) + edge(i + 1, -1.5, false);
        return (
          <g key={l.id} className={s.thread} data-picked={l.id === picked ? "" : undefined}>
            <path d={d} fill={`url(#${id}${i})`} />
            <path d={d} fill={`url(#${id}weft)`} />
          </g>
        );
      })}
      {rows.map(({ week, r }, k) => (
        <g key={week} className={s.marks} data-new={k === 0 ? "" : undefined} data-marked={marked === week ? "" : undefined}>
          {a.lines.map((l, i) => {
            const x0 = all[k + 1][i] + (coarse ? 7 : 9);
            const room = all[k + 1][i + 1] - x0 - (coarse ? 5 : 7);
            const got = Math.round(r.lines[l.id].booked / dot);
            const said = claims ? Math.max(got, Math.round(r.lines[l.id].claimed / dot)) : got;
            if (room < 4 || !said) return null;
            // Spread over the money that bought them: close together is cheap, far apart is dear.
            const lines = said * (coarse ? 5.4 : 4.4) > room ? 2 : 1;
            const fit = Math.ceil(said / lines);
            const step = Math.min(coarse ? 7 : 26, room / fit);
            const air = Math.max(4, pitch * 0.2);
            const tall = coarse ? 12 : (pitch - bend - air - (lines - 1) * 3) / lines;
            const y0 = coarse ? lead + (k + 0.5) * pitch - (lines * tall + (lines - 1) * 3) / 2 + 3 : lead + k * pitch + bend + air * 0.3;
            let solid = "";
            let open = "";
            for (let n = 0; n < said; n++) {
              const seg = `M${(x0 + (n % fit) * step + 1.2).toFixed(1)} ${(y0 + Math.floor(n / fit) * (tall + 3)).toFixed(1)}v${tall.toFixed(1)}`;
              if (n < got) solid += seg;
              else open += seg;
            }
            const wide = Math.min(2.6, step * 0.5);
            return (
              <g key={l.id} data-picked={l.id === picked ? "" : undefined}>
                {solid ? <path d={solid} className={s.booked} strokeWidth={wide} /> : null}
                {open ? <path d={open} className={s.claimed} strokeWidth={wide} /> : null}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
