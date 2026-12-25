"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Segments } from "@/components/optic/controls";
import { useFilm, type Act } from "@/components/optic/film";
import { Keys } from "@/components/optic/industry/Keys";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import {
  BASE_IDS,
  BLOCKS,
  CALL,
  DAY,
  DEPOT,
  driving,
  EMERGENCIES,
  findStop,
  hhmm,
  hour,
  JOBS,
  L_BASE,
  L_PRE,
  NEW_JOBS,
  pipe,
  TECHS,
  usd,
  vanAt,
  X,
  Y,
  type Emergency,
  type Lanes,
  type TechId,
} from "./homeservices";
import s from "./homeservices.module.css";

/*
 * One morning at an invented heating and plumbing company. The town lies in
 * the dark, and the way each van takes through it is laid like pipe: copper,
 * brass and steel. Under it the same three days as lanes. Calls come in, are
 * promised a time that exists, and at 10:12 one comes that moves the rest.
 * All of it is one schedule (./homeservices.ts).
 */
const STEPS = [
  "The board",
  "A call",
  "A missed call",
  "Booked",
  "On the road",
  "The emergency",
  "A new plan",
  "Closed",
  "Afterwards",
];
const [BOOKED, ROAD, URGENT, REPLAN, CLOSED] = [3, 4, 5, 6, 7];
const LAST = STEPS.length - 1;
/** How long a step stands; on the road and on the job the clock runs meanwhile. */
const HOLD = [3400, 4400, 5200, 4600, 6200, 5000, 6000, 5600];
const ACT: Act[] = [
  { key: "morning", label: "One morning", beats: LAST, delay: (b) => HOLD[b] },
];
const SIDE: Record<TechId, number> = { dana: -4.4, marco: 0, priya: 4.4 };

/** A van drives in its own pipe. */
const drives = (lanes: Lanes, id: TechId, m: number) => {
  const p = vanAt(lanes[id], m);
  return {
    x: p.x + SIDE[id],
    y: p.y + SIDE[id],
    name: [p.x + 14, p.y + (id === "marco" ? 10 : -24)] as const,
  };
};
/** Where they stand in the HTML; from then on the clock moves them. */
const START = TECHS.map(({ id }) => ({ id, ...drives(L_PRE, id, 40) }));
const move = (x: number, y: number) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)})`;

type Now = {
  film: ReturnType<typeof useFilm>;
  kind: Emergency;
  mine: Partial<Record<number, boolean>>;
  approve: (at: number) => void;
};

export function Experience() {
  const film = useFilm("morning", ACT, { starts: 0.45 });
  const [kind, setKind] = useState<Emergency>("heat");
  const [mine, setMine] = useState<Now["mine"]>({});
  const at = film.beat;
  const e = EMERGENCIES[kind];
  const lanes = at < BOOKED ? L_PRE : at < REPLAN ? L_BASE : e.lanes;
  const jobs =
    at < BOOKED
      ? BASE_IDS.filter((id) => !NEW_JOBS.includes(id))
      : at < REPLAN
        ? BASE_IDS
        : [...BASE_IDS, e.job];
  const minute = [
    40,
    41,
    47,
    55,
    CALL - 1,
    CALL,
    CALL + 1,
    e.st.end,
    e.st.end + 5,
  ][at];
  const root = useRef<HTMLDivElement>(null);
  const clock = useClock(
    root,
    minute,
    lanes,
    film.playing && (at === ROAD || at === CLOSED) ? HOLD[at] - 900 : 0,
    film.playing,
  );
  const call = at < URGENT ? undefined : JOBS[e.job];

  const change = (k: Emergency) => {
    setKind(k);
    if (film.still) film.seek(Math.max(at, URGENT));
    else film.run(0, URGENT, LAST);
  };
  const approve = (step: number) => {
    setMine((m) => ({ ...m, [step]: true }));
    if (step === LAST) film.seek(LAST);
    else if (film.still) film.seek(step + 1);
    else film.run(0, step + 1, LAST);
  };
  const replay = () => {
    setMine({});
    if (film.still) film.seek(0);
    else film.run(0, 0, LAST);
  };

  return (
    <div
      {...film.rootProps}
      className={s.world}
      data-demo=""
      aria-label="One morning at an invented heating and plumbing company, from the first call to the closed job"
    >
      <div ref={root} className={s.scene}>
        <div className={s.town} aria-hidden="true">
          <svg viewBox="0 0 410 240">
            <defs>
              {(["dana", "marco", "priya"] as const).map((t) => (
                <linearGradient
                  key={t}
                  id={`pipe-${t}`}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="410"
                  y2="240"
                >
                  <stop offset="0" className={s.metal} data-tech={t} />
                  <stop
                    offset="1"
                    className={s.metal}
                    data-tech={t}
                    data-far=""
                  />
                </linearGradient>
              ))}
            </defs>
            {BLOCKS.map(([c, r, k]) => (
              <g key={`${c}-${r}`} className={s.block} data-kind={k}>
                <rect
                  x={X(c) + 10.5}
                  y={Y(r) + 10.5}
                  width="49"
                  height="39"
                  rx="3"
                />
                {k === "homes" &&
                  [0, 1, 2, 3, 4, 5].map((h) => (
                    <rect
                      key={h}
                      className={s.home}
                      x={X(c) + 14 + (h % 3) * 15}
                      y={Y(r) + 14 + Math.floor(h / 3) * 17.5}
                      width="11"
                      height="13.5"
                      rx="1"
                    />
                  ))}
              </g>
            ))}
            {TECHS.map(({ id }) => {
              const d = pipe(lanes[id], SIDE[id]);
              return (
                <g key={`${id}-${d.length}`} className={s.pipe} data-tech={id}>
                  <path d={d} />
                  <path d={d} style={{ stroke: `url(#pipe-${id})` }} />
                  <path d={d} />
                </g>
              );
            })}
            {jobs.map((id) => {
              const { tech, st } = findStop(lanes, id)!;
              const [x, y] = [
                X(JOBS[id].at[0]) + SIDE[tech.id],
                Y(JOBS[id].at[1]) + SIDE[tech.id],
              ];
              return id === e.job ? null : (
                <g
                  key={id}
                  className={s.stop}
                  data-tech={tech.id}
                  data-done={minute >= st.end ? "" : undefined}
                  data-new={
                    at === BOOKED && NEW_JOBS.includes(id) ? "" : undefined
                  }
                >
                  <circle cx={x} cy={y} r="6.2" />
                  <circle cx={x} cy={y} r="3.1" />
                </g>
              );
            })}
            <rect
              className={s.depot}
              x={X(DEPOT[0]) - 10}
              y={Y(DEPOT[1]) - 10}
              width="20"
              height="20"
              rx="3"
            />
            {call && (
              <g
                className={s.drop}
                key={kind}
                data-done={at >= CLOSED ? "" : undefined}
                transform={`translate(${X(call.at[0])} ${Y(call.at[1])})`}
              >
                <circle r="19" />
                <circle r="8.5" />
              </g>
            )}
            {START.map(({ id, x, y }) => (
              <g
                key={id}
                data-van={id}
                className={s.van}
                transform={move(x, y)}
              >
                <rect x="-8.5" y="-5.5" width="17" height="11" rx="2.6" />
                <rect x="1.6" y="-3.8" width="3.2" height="7.6" rx="1" />
              </g>
            ))}
          </svg>
          <span
            className={s.tag}
            style={spot(X(DEPOT[0]) + 13, Y(DEPOT[1]) + 13)}
          >
            Depot
          </span>
          {call && at < CLOSED && (
            <span
              className={s.tag}
              data-call=""
              style={spot(X(call.at[0]) + 13, Y(call.at[1]) - 26)}
            >
              {call.name}
            </span>
          )}
          {START.map(({ id, name }, i) => (
            <span
              key={id}
              data-name={id}
              className={s.tag}
              style={spot(...name)}
            >
              {TECHS[i].name}
            </span>
          ))}
        </div>

        <div className={s.told}>
          <p className={s.clock} aria-hidden="true" ref={clock}>
            {hhmm(minute)}
          </p>
          <div className={s.tells}>
            <Tellings film={film} kind={kind} mine={mine} approve={approve} />
          </div>
        </div>

        <div className={s.day}>
          <div className={s.axis} aria-hidden="true">
            {Array.from({ length: 9 }, (_, h) => (
              <span key={h} style={{ left: `${(h / 8) * 100}%` }}>
                {hour(h * 60)}
              </span>
            ))}
          </div>
          {TECHS.map((t) => (
            <div key={t.id} className={s.lane} data-tech={t.id}>
              <p>
                <b>{t.name}</b>
                <span>{t.trade}</span>
              </p>
              <ol role="list" aria-label={`${t.name}’s day`}>
                {lanes[t.id].stops.map((st) => (
                  <li
                    key={st.id}
                    className={s.job}
                    data-done={minute >= st.end ? "" : undefined}
                    data-new={
                      at === BOOKED && NEW_JOBS.includes(st.id) ? "" : undefined
                    }
                    data-call={st.id === e.job ? "" : undefined}
                    style={{
                      left: `${(st.start / DAY) * 100}%`,
                      width: `${((st.end - st.start) / DAY) * 100}%`,
                    }}
                  >
                    <span>{JOBS[st.id].name}</span>
                    <span className="sr-only">
                      <span>
                        {JOBS[st.id].work}, {hhmm(st.start)} to {hhmm(st.end)}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <i className={s.now} aria-hidden="true" />
        </div>
      </div>

      <div className={s.way}>
        <div className={s.keys}>
          <Keys film={film} steps={STEPS} replay={replay} />
        </div>
        <div className={s.choose}>
          <p className={o.small} id="ten-twelve">
            The call at 10:12
          </p>
          <Segments
            label="The call at 10:12"
            value={kind}
            onChange={change}
            options={(["heat", "pipe"] as const).map((k) => ({
              key: k,
              label: EMERGENCIES[k].label,
            }))}
          />
        </div>
      </div>
    </div>
  );
}

const spot = (x: number, y: number) =>
  ({ "--px": x.toFixed(2), "--py": y.toFixed(2) }) as CSSProperties;

/*
 * The vans, their names, the hour and the line through the day move with one
 * clock, written straight to the page. `over`: the milliseconds the minutes
 * take to pass; 0 sets them.
 */
function useClock(
  root: React.RefObject<HTMLDivElement | null>,
  minute: number,
  lanes: Lanes,
  over: number,
  playing: boolean,
) {
  const face = useRef<HTMLParagraphElement>(null);
  const shown = useRef(minute);
  useEffect(() => {
    const el = root.current!;
    const put = (m: number) => {
      shown.current = m;
      if (face.current) face.current.textContent = hhmm(m);
      el.style.setProperty("--now", String(m / DAY));
      for (const { id } of TECHS) {
        const p = drives(lanes, id, m);
        el.querySelector(`[data-van=${id}]`)?.setAttribute(
          "transform",
          move(p.x, p.y),
        );
        const name = el.querySelector<HTMLElement>(`[data-name=${id}]`);
        name?.style.setProperty("--px", p.name[0].toFixed(2));
        name?.style.setProperty("--py", p.name[1].toFixed(2));
      }
    };
    const from = shown.current;
    if (!over || from >= minute) {
      // Stopped on the way: the minute it was stopped at stays.
      if (playing || from >= minute || minute - from < 2 || !el.dataset.moving)
        put(minute);
      else put(from);
      delete el.dataset.moving;
      return;
    }
    el.dataset.moving = "1";
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / over));
      put(from + (minute - from) * k);
      if (k < 1) raf = requestAnimationFrame(step);
      else delete el.dataset.moving;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [root, minute, lanes, over, playing]);
  return face;
}

/* ---- What happens at each step, in words ------------------------------------ */
function Tellings({ film, kind, mine, approve }: Now) {
  const e = EMERGENCIES[kind];
  const lanes = e.lanes[e.tech.id].stops;
  const before = lanes[lanes.findIndex((x) => x.id === e.job) - 1];
  const all: { title: string; text: ReactNode; act?: string }[] = [
    {
      title: "Eight jobs are on the board",
      text: "Three vans are out. The board knows each trade, every street and the hours that are left.",
    },
    {
      title: "Ferreira calls about a water heater",
      text: "“It’s leaking at the base, and it’s twelve years old.” The call came through the map listing, and that is noted with the job.",
    },
    {
      title: "Both lines are busy, and Duarte hangs up",
      text: "A text is ready: “We’re sorry we missed you. Reply with what’s going on and we’ll find you a time today.” A person sends it.",
      act: "Approve and send",
    },
    {
      title: "Three more jobs, each at a time that exists",
      text: `Ferreira, Duarte and a booking from the website. ${mine[2] ? "You sent" : "The dispatcher sent"} the text at 8:49, and the reply came at 8:53.`,
    },
    {
      title: "The morning runs",
      text: `Eleven jobs, and ${driving(L_BASE)} minutes behind the wheel between them.`,
    },
    { title: e.call, text: e.asked },
    {
      title: `${e.tech.name} is there at ${hhmm(e.st.start)}`,
      text: `Free at ${hhmm(before.end)}, ${e.st.drive} minutes away. ${e.moved.map((m) => `${m.name} moves to ${m.to}. `).join("")}${e.later.join(" and ")} get a later time by text, and every window that was promised still holds.`,
    },
    {
      title: e.back,
      text: `${e.done} The invoice for ${usd(JOBS[e.job].price)} goes out with a link to pay.`,
    },
    {
      title: mine[LAST]
        ? "The request for a review goes out at 5:30"
        : "One thing waits for a person",
      text: mine[LAST]
        ? "By text, and only once."
        : "The request for a review is written. It goes out once, after somebody in the office has read it.",
      act: mine[LAST] ? undefined : "Approve the request",
    },
  ];
  return all.map((t, i) => (
    <div
      key={STEPS[i]}
      className={s.tell}
      data-on={i === film.beat ? "" : undefined}
      inert={i !== film.beat}
    >
      <h3 className={o.title}>{t.title}</h3>
      <p className={o.body}>{t.text}</p>
      {t.act && <Button onClick={() => approve(i)}>{t.act}</Button>}
    </div>
  ));
}
