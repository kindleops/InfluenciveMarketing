import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { Icon } from "./ui";
import w from "./win.module.css";
import s from "./schedule.module.css";

/*
 * A day's schedule as a front desk or a dispatcher sees it: one column per
 * chair, room or technician, the hours down the side, and the booked
 * blocks. The day is there from the first frame; the openings fill as the
 * scene plays, and the count of open time falls with them.
 */

export type Slot = { col: number; start: number; len: number; title: string; sub?: string; c?: number; at?: number; cue?: boolean };

export function Schedule({
  scene,
  app,
  day,
  cols,
  hours,
  slots,
  open,
  views = ["Day", "Week"],
  view = views[0],
  phone,
}: {
  scene: string;
  app: { name: string; mark: ReactNode; color?: string };
  day: string;
  cols: { name: string; sub?: string }[];
  /** Labels for each hour row, e.g. ["8 AM", "9 AM", ...]; each row is split in halves. */
  hours: string[];
  /** start and len in half hours from the first row. */
  slots: Slot[];
  open: { label: string; from: number; to: number; decimals?: number };
  views?: string[];
  /** The view that is open (the first by default). */
  view?: string;
  /** The columns a phone keeps, when the first two don't tell the story. */
  phone?: number[];
}) {
  const rows = hours.length * 2;
  /** A column's place, and its place on a phone. */
  const place = (i: number) => ({ "--c": i + 2, "--p": (phone?.indexOf(i) ?? i) + 2 }) as CSSProperties;
  const off = (i: number) => (phone && !phone.includes(i) ? "" : undefined);
  return (
    <div className={w.app}>
      <div className={s.top} style={app.color ? ({ "--sc": app.color } as CSSProperties) : undefined}>
        <span className={s.brand}>
          {app.mark}
          {app.name}
        </span>
        <span className={s.day}>
          <Icon name="calendar" size={13} />
          {day}
        </span>
        <span className={s.views} aria-hidden="true">
          {views.map((v) => (
            <span key={v} data-on={v === view ? "" : undefined}>
              {v}
            </span>
          ))}
        </span>
        <span className={s.open}>
          {open.label}
          <strong>
            <Tally scene={scene} value={open.to} from={open.from} decimals={open.decimals} at={900} length={2800} />
          </strong>
        </span>
      </div>
      <div className={s.grid} data-phone={phone ? "" : undefined} style={{ "--cols": cols.length, "--rows": rows, "--keep": phone?.length } as CSSProperties}>
        <div className={s.corner} aria-hidden="true" />
        {cols.map((c, i) => (
          <div key={`${c.name} ${i}`} className={s.colHead} data-col={i} data-off={off(i)}>
            <span className={s.colName}>{c.name}</span>
            {c.sub && <span className={s.colSub}>{c.sub}</span>}
          </div>
        ))}
        {hours.map((h, i) => (
          <span key={h} className={s.hour} style={{ gridRow: `${i * 2 + 2} / span 2` }} aria-hidden="true">
            {h}
          </span>
        ))}
        {cols.map((_, i) => (
          <span key={i} className={s.lane} style={{ ...place(i), gridRow: `2 / span ${rows}` }} data-col={i} data-off={off(i)} aria-hidden="true" />
        ))}
        {hours.map((h, i) => (
          <span key={`l-${h}`} className={s.hline} style={{ gridRow: `${i * 2 + 2} / span 2` }} aria-hidden="true" />
        ))}
        {slots.map((sl, i) => (
          <div
            key={i}
            className={`${s.slot} ${sl.at !== undefined ? m.pop : ""}`}
            data-c={sl.c ?? 0}
            data-new={sl.at !== undefined ? "" : undefined}
            data-short={sl.len === 1 ? "" : undefined}
            data-long={sl.len > 2 ? "" : undefined}
            data-col={sl.col}
            data-off={off(sl.col)}
            style={{ ...place(sl.col), gridRow: `${sl.start + 2} / span ${sl.len}`, ...(sl.at !== undefined ? at(sl.at) : {}) }}
            {...(sl.cue && sl.at !== undefined ? cue(sl.at - 240) : {})}
          >
            <span className={s.slotTitle} data-wordy={sl.title.length > 20 ? "" : undefined}>
              {sl.title}
            </span>
            {sl.sub && sl.len > 1 && <span className={s.slotSub}>{sl.sub}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
