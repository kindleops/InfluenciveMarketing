"use client";

import { useEffect, useMemo, useState } from "react";
import s from "./backstage.module.css";

/*
 * Behind the door: Friday evening at Wrenmoor House (fictional), as a run
 * sheet. The system prepares and routes; people accept, decide and do. A
 * delayed flight rewrites the evening, and every change goes to a person.
 * Example data.
 */

type Who = "System" | "Head housekeeper" | "Head chef" | "Front desk" | "Evening desk" | "Night porter" | "Head porter" | "Housekeeping" | "Kitchen";
type Row = {
  t: number; // minutes after 12:00
  from: Who;
  to?: Who;
  text: string;
  /** what the receiving person did with it */
  outcome?: string;
  revised?: boolean;
  decision?: boolean;
};

const BASE: Row[] = [
  { t: 120, from: "System", to: "Head housekeeper", text: "Room 304 assigned from her letter: third floor, garden side, end of the corridor", outcome: "Accepted; inspection set for 15:00" },
  { t: 190, from: "Housekeeping", text: "304 inspected. Window opened for an hour, flowers placed" },
  { t: 240, from: "System", to: "Head chef", text: "Kitchen brief: two for supper, held until 22:15, no shellfish (the crab tart becomes leek and Comté)", outcome: "Accepted by the head chef" },
  { t: 345, from: "System", to: "Front desk", text: "Evening arrivals sheet: six arrivals, Mrs Hart about 21:30, anniversary tomorrow (not to be mentioned tonight)", outcome: "Printed and initialled" },
  { t: 390, from: "Front desk", to: "Evening desk", text: "Day desk hands over. The sheet carries the notes, not anyone's memory", outcome: "Handover signed" },
  { t: 530, from: "System", to: "Night porter", text: "Her car shares its position (with her permission): forty minutes out", outcome: "Noted" },
  { t: 540, from: "Housekeeping", text: "Turn-down in 304; fire laid and lit at nine" },
  { t: 544, from: "System", to: "Head chef", text: "Thirty minutes out: start the supper", outcome: "Started at 21:06" },
  { t: 564, from: "System", to: "Night porter", text: "Ten minutes out: to the front door", outcome: "Porter at the door" },
  { t: 574, from: "Evening desk", text: "Welcomed by name and shown to 304. No forms at the desk" },
  { t: 600, from: "Kitchen", text: "Supper served in the dining room, without shellfish" },
  { t: 660, from: "System", to: "Night porter", text: "Breakfast card left from her guest card: terrace, 08:30", outcome: "Left at the night desk" },
];

const DELAYED: Row[] = ([
  BASE[0],
  BASE[1],
  BASE[2],
  BASE[3],
  { t: 425, from: "System", to: "Evening desk", text: "Her flight now lands at 23:40 (flight status, with her permission). Arrival about 00:30", outcome: "Keep the room and wait up: decided by the evening desk", revised: true, decision: true },
  { t: 430, from: "System", to: "Head chef", text: "Revised brief: supper stood down; a cold plate for two to the room at 00:45, no shellfish", outcome: "Accepted; supper released to the floor", revised: true },
  { t: 436, from: "System", to: "Head porter", text: "Car from the airport moved to 23:55; the driver told directly", outcome: "Confirmed with the driver", revised: true },
  { t: 440, from: "System", to: "Front desk", text: "A short message to her drafted: no need to rush, the room and a late plate are ready", outcome: "Read, softened and sent by the evening desk", revised: true, decision: true },
  BASE[4],
  { t: 690, from: "Housekeeping", text: "Turn-down moved to 23:30; fire lit at midnight instead", revised: true },
  { t: 736, from: "System", to: "Night porter", text: "Car twenty minutes out: drive lit, key at the night desk", outcome: "Night porter waiting up", revised: true },
  { t: 756, from: "Night porter", text: "Welcomed by name at 00:36 and shown to 304", revised: true },
  { t: 765, from: "Kitchen", text: "Cold plate for two delivered to the room", revised: true },
  { t: 770, from: "System", to: "Night porter", text: "Breakfast suggested in the room at 09:30, not the terrace at 08:30: she is asked in the morning, not assumed", outcome: "Left as a question for the morning desk", revised: true, decision: true },
] satisfies Row[]).sort((a, b) => a.t - b.t);

const WORD = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

const T0 = 120; // 14:00
const T1 = 780; // 01:00
const clock = (t: number) => {
  const m = (12 * 60 + t) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function Backstage() {
  const [delayed, setDelayed] = useState(false);
  const [now, setNow] = useState(566);
  const [running, setRunning] = useState(false);
  const rows = delayed ? DELAYED : BASE;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setNow((n) => {
        if (n >= T1) {
          setRunning(false);
          return T1;
        }
        return n + 3;
      });
    }, 60);
    return () => clearInterval(id);
  }, [running]);

  const current = useMemo(() => {
    let k = -1;
    rows.forEach((r, i) => {
      if (r.t <= now) k = i;
    });
    return k;
  }, [rows, now]);

  // who holds what, right now: the latest item each person has received or done
  const holding = useMemo(() => {
    const m = new Map<Who, { text: string; t: number }>();
    for (const r of rows) {
      if (r.t > now) continue;
      const who = r.to ?? r.from;
      if (who === "System") continue;
      m.set(who, { text: r.outcome ?? r.text, t: r.t });
    }
    return [...m.entries()].sort((a, b) => b[1].t - a[1].t).slice(0, 5);
  }, [rows, now]);

  const done = rows.filter((r) => r.t <= now);
  const prepared = done.filter((r) => r.from === "System").length;
  const decided = done.filter((r) => r.decision).length;

  const run = () => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return setNow(T1);
    if (now >= T1) setNow(T0);
    setRunning((r) => !r);
  };

  return (
    <div className={s.root} data-demo="" data-delayed={delayed ? "" : undefined}>
      <div className={s.top}>
        <div className={s.clockBox}>
          <p className={s.lab}>Friday 12 March · the house tonight</p>
          <p className={s.clock} aria-live="off">
            <span className={s.mono}>{clock(now)}</span>
          </p>
        </div>
        <div className={s.scrub}>
          <label htmlFor="evening-time" className={s.lab}>
            Move through the evening
          </label>
          <input
            id="evening-time"
            type="range"
            min={T0}
            max={T1}
            step={5}
            value={now}
            onChange={(e) => {
              setRunning(false);
              setNow(Number(e.target.value));
            }}
            aria-valuetext={clock(now)}
            style={{ ["--p" as string]: (now - T0) / (T1 - T0) }}
          />
          <div className={s.ticks} aria-hidden="true">
            {["14:00", "16:00", "18:00", "20:00", "22:00", "00:00"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
        <div className={s.actions}>
          <button type="button" className={s.run} onClick={run}>
            {running ? "Pause" : now >= T1 ? "Run it again" : "Run the evening"}
          </button>
          <button type="button" className={s.delay} aria-pressed={delayed} onClick={() => setDelayed((d) => !d)}>
            <span className={s.switch} aria-hidden="true" />
            Her flight lands two hours late
          </button>
        </div>
      </div>

      <div className={s.main}>
        <ol className={s.sheet} aria-label="Run sheet for the evening">
          {rows.map((r, i) => {
            const state = r.t > now ? "next" : i === current ? "now" : "past";
            return (
              <li key={`${r.t}-${r.from}-${i}`} className={s.row} data-state={state} data-revised={r.revised ? "" : undefined} data-system={r.from === "System" ? "" : undefined}>
                <span className={s.t}>
                  <span className={s.mono}>{clock(r.t)}</span>
                  {r.revised && <span className={s.rev}>Revised</span>}
                </span>
                <span className={s.route}>
                  <span className={s.who} data-sys={r.from === "System" ? "" : undefined}>{r.from === "System" ? "Prepared by the system" : r.from}</span>
                  {r.to && (
                    <span className={s.handoff}>
                      <span className={s.arrow} role="img" aria-label="handed to">
                        <svg viewBox="0 0 20 8" aria-hidden="true"><path d="M0 4h18M14 1l4 3-4 3" /></svg>
                      </span>
                      <span className={s.who}>{r.to}</span>
                    </span>
                  )}
                </span>
                <span className={s.text}>{r.text}</span>
                <span className={s.outcome}>{state === "next" ? "Scheduled" : r.outcome ? r.outcome : "Done"}</span>
              </li>
            );
          })}
        </ol>

        <aside className={s.side} aria-label="Who holds what now">
          <p className={s.sideTitle}>With people at {clock(now)}</p>
          <ul className={s.holding}>
            {holding.length === 0 && <li className={s.idle}>Nothing handed over yet.</li>}
            {holding.map(([who, h]) => (
              <li key={who}>
                <span className={s.holdWho}>{who}</span>
                <span className={s.holdText}>{h.text}</span>
                <span className={s.holdAt}>
                  <span className={s.mono}>{clock(h.t)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className={s.tally}>
            So far tonight: {WORD[prepared] ?? prepared} {prepared === 1 ? "item" : "items"} prepared by the system, every one accepted by a person{decided ? `; ${(WORD[decided] ?? String(decided)).toLowerCase()} ${decided === 1 ? "decision" : "decisions"} the system left to people` : ""}.
          </p>
          <p className={s.fine}>Simulation · example data · a fictional property</p>
        </aside>
      </div>
    </div>
  );
}
