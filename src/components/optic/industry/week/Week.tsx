"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import { Transport, useFilm, type Act } from "../../film";
import { Switch } from "../../controls";
import c from "../../controls.module.css";
import o from "../../optic.module.css";
import {
  CALLS,
  clock,
  DAYS,
  EXTRAS,
  shiftAt,
  WATCHES,
  type Call,
  type Extra,
} from "./calls";
import s from "./week.module.css";

/*
 * A law firm's phone through one example week: seven days side by side, each
 * from midnight to midnight. Where somebody picks up, the hours are lit, in
 * the color the sky has at that time; a call that rings in the dark reaches a
 * voicemail. The day passes once over all seven, then the visitor puts people
 * on the dark hours and the count of lost calls falls.
 */
const ACT: Act[] = [
  {
    key: "day",
    label: "One week",
    beats: 24,
    delay: (b) => (b < 6 ? 90 : 230),
  },
];
const at = (call: Call) =>
  ({ "--d": call.d, "--x": (call.h / 24).toFixed(4) }) as CSSProperties;
const RUNG = CALLS.map((call) => ({ ...call, shift: shiftAt(call) }));

export function Week() {
  const film = useFilm("calls", ACT, { opening: "finished", starts: 0.5 });
  const [there, setThere] = useState<Record<Extra, boolean>>({
    lunch: false,
    nights: false,
    weekend: false,
  });
  const [near, setNear] = useState<number>();
  const answered = (shift: (typeof RUNG)[number]["shift"]) =>
    shift === "office" || there[shift];
  const now = film.beat;
  const rung = RUNG.filter((x) => x.h < now);
  const lost = rung.filter((x) => !answered(x.shift)).length;
  const last = 24;

  const put = (key: Extra, on: boolean) => {
    film.seek(last);
    setThere((t) => ({ ...t, [key]: on }));
  };
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const q = e.currentTarget.getBoundingClientRect();
    const upright =
      getComputedStyle(e.currentTarget).getPropertyValue("--upright").trim() ===
      "1";
    const [x, y] = [
      (e.clientX - q.left) / q.width,
      (e.clientY - q.top) / q.height,
    ];
    const [h, d] = [(upright ? y : x) * 24, Math.floor((upright ? x : y) * 7)];
    let best: number | undefined;
    RUNG.forEach(
      (r, i) =>
        r.d === d &&
        r.h < now &&
        Math.abs(r.h - h) < 0.9 &&
        (best === undefined ||
          Math.abs(r.h - h) < Math.abs(RUNG[best].h - h)) &&
        (best = i),
    );
    setNear(best);
  };
  const shown = near === undefined ? undefined : RUNG[near];
  const all = lost === 0 && now >= last;

  return (
    <div
      {...film.rootProps}
      aria-label="An example week of calls to a law firm"
      className={s.week}
      data-instrument=""
    >
      <div className={s.plate} style={{ "--now": now / 24 } as CSSProperties}>
        <div className={s.hours} aria-hidden="true">
          {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
            <span key={h} style={{ "--x": h / 24 } as CSSProperties}>
              {h === 12 ? "Noon" : h === 0 ? "Midnight" : clock(h)}
            </span>
          ))}
        </div>
        <ul className={s.days} aria-hidden="true">
          {DAYS.map((d) => (
            <li key={d}>
              <span>{d}</span>
              <span>{d.slice(0, 3)}</span>
            </li>
          ))}
        </ul>
        <div
          className={s.plot}
          aria-hidden="true"
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={() => setNear(undefined)}
        >
          {WATCHES.map((w) => (
            <span
              key={`${w.d}-${w.from}`}
              className={s.light}
              data-on={answered(w.shift) ? "" : undefined}
              style={
                {
                  "--d": w.d,
                  "--x": w.from / 24,
                  "--w": (w.to - w.from) / 24,
                } as CSSProperties
              }
            />
          ))}
          {RUNG.map((r, i) => (
            <i
              key={i}
              className={s.call}
              style={at(r)}
              data-rung={r.h < now ? "" : undefined}
              data-lost={answered(r.shift) ? undefined : ""}
              data-near={near === i ? "" : undefined}
            />
          ))}
          {film.playing && <b className={s.now} />}
          {shown && (
            <span
              className={s.tip}
              style={at(shown)}
              data-late={shown.h > 17 ? "" : undefined}
            >
              {clock(shown.h)},{" "}
              {answered(shown.shift) ? "answered" : "voicemail"}
            </span>
          )}
        </div>
      </div>

      <div className={s.under}>
        <p className={s.count} aria-hidden="true">
          <b className={`${o.monument} ${o.num}`}>{lost}</b>
          <span className={o.title}>
            {all
              ? "Every caller spoke to a person"
              : `of ${CALLS.length} calls went to voicemail`}
          </span>
        </p>
        <p className="sr-only" aria-live="polite">
          <span>
            Of {CALLS.length} calls in the example week,{" "}
            {RUNG.filter((x) => !answered(x.shift)).length} reach a voicemail
            {EXTRAS.some((x) => there[x.key])
              ? ` with somebody there for the ${EXTRAS.filter(
                  (x) => there[x.key],
                )
                  .map((x) => x.label.toLowerCase())
                  .join(", ")}`
              : " when only the office picks up"}
            .
          </span>
        </p>
        <fieldset className={`${c.choices} ${s.people}`}>
          <legend className={o.sub}>Somebody picks up</legend>
          {EXTRAS.map((x) => (
            <Switch
              key={x.key}
              checked={there[x.key]}
              onChange={(e) => put(x.key, e.target.checked)}
            >
              {x.label}
            </Switch>
          ))}
        </fieldset>
        <div className={s.foot}>
          <Transport film={film} />
          <p className={o.fine}>
            An example week. The office answers 8:30 to 5, Monday to Friday,
            with an hour for lunch.
          </p>
        </div>
      </div>
    </div>
  );
}
