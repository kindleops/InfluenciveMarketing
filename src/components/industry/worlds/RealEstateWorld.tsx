"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Segments } from "@/components/optic/controls";
import { useFilm, type Act } from "@/components/optic/film";
import { Keys } from "@/components/optic/industry/Keys";
import o from "@/components/optic/optic.module.css";
import { HERO_SERIFS } from "@/components/pages/fonts";
import s from "./realestate.module.css";

/*
 * One buyer of an invented brokerage, between the first question and the
 * keys: fourteen months in front of one house, while the tree beside it
 * flowers, turns and stands bare. In each month the thing that kept the two in
 * touch lies in front of it. The other way to do it, follow-up that ends
 * after a few weeks, is one press away, and it ends at another door.
 */
type Season = "spring" | "summer" | "autumn" | "winter";
type Note = { from?: string; text: string; reply?: string };
type Moment = {
  month: string;
  /** Months after the first question. */ m: number;
  season: Season;
  title: string;
  text: string;
  note: Note;
  /** What the same month looks like when nobody writes. */ quiet?: {
    title: string;
    text: string;
  };
};

const MOMENTS: Moment[] = [
  {
    month: "March",
    m: 0,
    season: "spring",
    title: "She asks about one house",
    text: "It could be next week or next year. Her message doesn’t say, so the answer asks.",
    note: {
      from: "Nora",
      text: "Is the house on Alder Street still available? We’re only starting to look.",
    },
  },
  {
    month: "April",
    m: 1,
    season: "spring",
    title: "It sells to somebody else",
    text: "What she liked about it is kept as a search: three bedrooms, a porch, a garden.",
    note: {
      from: "Teresa at Vennholt",
      text: "Alder Street is under contract. Shall I watch for others with a porch and a garden?",
      reply: "Please do.",
    },
  },
  {
    month: "July",
    m: 4,
    season: "summer",
    title: "She stops opening the alerts",
    text: "The search slows down to one message a month, and it doesn’t stop.",
    note: {
      from: "Vennholt Realty",
      text: "Two houses with a porch came up in July.",
    },
    quiet: {
      title: "The messages have run out",
      text: "The sequence was six weeks long. She is marked as a cold lead.",
    },
  },
  {
    month: "October",
    m: 7,
    season: "autumn",
    title: "A person writes instead",
    text: "The system asks Teresa to write one herself, and the answer resets the search.",
    note: {
      from: "Teresa at Vennholt",
      text: "How did the summer go? If your plans have moved, I’ll move the search with them.",
      reply: "Not before spring. Keep us posted.",
    },
    quiet: {
      title: "Nobody writes",
      text: "She still means to move. Nobody at the office knows it.",
    },
  },
  {
    month: "January",
    m: 10,
    season: "winter",
    title: "She reads the market update twice",
    text: "Opened again in the evening. That puts her name on Teresa’s list for the week.",
    note: {
      from: "Vennholt Realty",
      text: "What sold in the neighborhood last quarter, and what it sold for.",
    },
    quiet: {
      title: "She starts to look again",
      text: "On a portal, where another agent answers.",
    },
  },
  {
    month: "April",
    m: 13,
    season: "spring",
    title: "The search finds the house",
    text: "The alert goes out on the day it is listed. This one she answers.",
    note: {
      from: "Vennholt Realty",
      text: "Three bedrooms, a porch and a garden, on Wren Street.",
      reply: "Can we see it on Saturday?",
    },
    quiet: {
      title: "She visits a house on Saturday",
      text: "Somebody else opens the door for her.",
    },
  },
  {
    month: "May",
    m: 14,
    season: "spring",
    title: "She signs, and has the keys",
    text: "The closing is credited to one question, asked in March of the year before.",
    note: {
      from: "Nora",
      text: "We’re in. Thank you for not giving up on us.",
    },
    quiet: {
      title: "She buys from whoever was there",
      text: "The first question was asked here. The commission was earned elsewhere.",
    },
  },
];
const LAST = MOMENTS.length - 1;
const LABELS = MOMENTS.map(
  (x) => `${x.month}, ${x.title.charAt(0).toLowerCase()}${x.title.slice(1)}`,
);
const ACT: Act[] = [
  { key: "search", label: "One search", beats: LAST, delay: () => 4300 },
];
type Way = "stays" | "stops";

export function Experience() {
  const film = useFilm("search", ACT, { starts: 0.45 });
  const [way, setWay] = useState<Way>("stays");
  const at = film.beat;
  const now = MOMENTS[at];
  const quiet = way === "stops" && now.quiet;
  const state = (i: number) => (i === at ? "now" : i < at ? "past" : "next");

  return (
    <div
      {...film.rootProps}
      className={s.search}
      style={{ ...HERO_SERIFS, "--at": now.m / 14 } as CSSProperties}
      data-demo=""
      aria-label="One buyer’s search, month by month, at an invented brokerage"
    >
      <div
        className={s.scene}
        data-season={now.season}
        data-quiet={quiet ? "" : undefined}
        data-end={at === LAST && !quiet ? "" : undefined}
      >
        <House />
        <div className={`${o.wrap} ${s.front}`}>
          <div className={s.told}>
            {MOMENTS.map((x, i) => {
              const say = (way === "stops" && x.quiet) || x;
              return (
                <div
                  key={x.title}
                  className={s.tell}
                  data-state={state(i)}
                  aria-hidden={i !== at}
                >
                  <p className={s.month}>{x.month}</p>
                  <h3 className={o.title}>{say.title}</h3>
                  <p className={o.lede}>{say.text}</p>
                </div>
              );
            })}
          </div>
          <div className={s.notes}>
            {MOMENTS.map((x, i) => (
              <Paper
                key={x.title}
                note={x.note}
                state={way === "stops" && x.quiet ? "never" : state(i)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={`${o.wrap} ${s.way}`}>
        <ol className={s.months} role="list">
          {MOMENTS.map((x, i) => (
            <li
              key={x.title}
              data-state={state(i)}
              style={{ "--m": x.m / 14 } as CSSProperties}
            >
              <button
                type="button"
                onClick={() => film.seek(i)}
                aria-current={i === at ? "step" : undefined}
                aria-label={LABELS[i]}
              >
                {x.month}
              </button>
            </li>
          ))}
        </ol>
        <div className={s.hand}>
          <Segments
            label="Follow-up"
            value={way}
            onChange={(w) => {
              setWay(w);
              if (at < 2) film.seek(2);
              else film.take();
            }}
            options={[
              { key: "stays", label: "Follow-up stays" },
              { key: "stops", label: "Follow-up stops" },
            ]}
          />
          <div className={s.keys}>
            <Keys film={film} steps={LABELS} />
          </div>
        </div>
      </div>
    </div>
  );
}

const Paper = ({ note, state }: { note: Note; state: string }) => (
  <div className={s.note} data-state={state} aria-hidden={state !== "now"}>
    {note.from && <p className={o.small}>{note.from}</p>}
    <p className={s.words}>{note.text}</p>
    {note.reply && (
      <p className={s.reply}>
        <span>Nora</span> {note.reply}
      </p>
    )}
  </div>
);

/* ---- The house -------------------------------------------------------------- */
/* The crown: some three hundred leaves inside a handful of boughs, by a fixed seed, so that it is the same tree for everybody. The light comes from the upper left. */
const BOUGHS: [number, number, number][] = [
  [120, 262, 66],
  [184, 206, 76],
  [70, 320, 52],
  [152, 330, 62],
  [236, 280, 62],
  [214, 350, 54],
  [276, 336, 40],
  [168, 146, 46],
];
type Leaf = { x: number; y: number; r: number; turn: number; tone: 1 | 2 | 3 };
const LEAVES: Leaf[][] = (() => {
  let seed = 4711;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return BOUGHS.map(([x, y, r]) =>
    Array.from({ length: Math.round(r * 0.78) }, () => {
      const [a, d] = [chance() * Math.PI * 2, Math.sqrt(chance()) * r];
      const [dx, dy] = [Math.cos(a) * d, Math.sin(a) * d];
      const lit = (-dx * 0.55 - dy) / r + chance() * 0.7 - 0.35;
      return {
        x: Math.round(x + dx),
        y: Math.round(y + dy),
        r: Math.round(9 + chance() * 8),
        turn: Math.round(chance() * 180),
        tone: lit > 0.36 ? 1 : lit > -0.3 ? 2 : 3,
      } as Leaf;
    }).sort((p, q) => q.tone - p.tone),
  );
})();

function House(): ReactNode {
  const pane = (
    x: number,
    y: number,
    w: number,
    h: number,
    key: string,
    first?: boolean,
  ) => (
    <g key={key}>
      <path d={`M${x} ${y}h${w}v${h}h-${w}z`} className={s.glass} />
      <path
        d={`M${x} ${y}h${w}v${h}h-${w}z`}
        className={s.lamp}
        data-first={first ? "" : undefined}
      />
      <path
        d={`M${x} ${y}h${w}v${h}h-${w}zM${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`}
        className={s.bars}
      />
      <path d={`M${x - 7} ${y + h + 3}h${w + 14}v7h-${w + 14}z`} fill="#fff" />
      <path
        d={`M${x - 7} ${y + h + 10}h${w + 14}v4h-${w + 14}z`}
        fill="#1c1c4a"
        opacity="0.14"
      />
    </g>
  );
  return (
    <svg
      className={s.house}
      viewBox="0 0 1120 720"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="re-gable" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3e0f0" />
        </linearGradient>
        <linearGradient id="re-side" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#d3cfe8" />
          <stop offset="1" stopColor="#b9b5dc" />
        </linearGradient>
        <linearGradient id="re-roof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8d8fc6" />
          <stop offset="1" stopColor="#5c5fa4" />
        </linearGradient>
        <linearGradient id="re-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6c2" />
          <stop offset="1" stopColor="#f6a877" />
        </linearGradient>
        <linearGradient id="re-shadow">
          <stop offset="0" stopColor="#3b3d84" stopOpacity="0.42" />
          <stop offset="1" stopColor="#3b3d84" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="re-boards"
          width="24"
          height="17"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 16.500h24" stroke="#3a3a7c" strokeOpacity="0.11" />
        </pattern>
        <pattern
          id="re-seams"
          width="36"
          height="300"
          patternUnits="userSpaceOnUse"
          patternTransform="skewX(-24)"
        >
          <path
            d="M1 0v300"
            stroke="#fff"
            strokeOpacity="0.2"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <path d="M560 640h600l220 80H700z" fill="url(#re-shadow)" />
      <g transform="translate(300 84)">
        {/* The long side, away from the light, and the roof over it. */}
        <path d="M400 250h330v306H400z" fill="url(#re-side)" />
        <path d="M400 250h330v306H400z" fill="url(#re-boards)" />
        <path d="M590 40h42v96h-42z" fill="#e9e6f4" />
        <path d="M632 40h22v96h-22z" fill="#a9a6d2" />
        <path d="M584 32h76v12h-76z" fill="#f6f4fb" />
        <path d="M230 44h352l182 214H414z" fill="url(#re-roof)" />
        <path d="M230 44h352l182 214H414z" fill="url(#re-seams)" />
        <path d="M414 258h350v10H414z" fill="#46498c" />
        <path d="M400 268h330v16H400z" fill="#2a2a66" opacity="0.2" />
        {/* The gable, in the light. */}
        <path d="M60 256 230 52l170 204v300H60z" fill="url(#re-gable)" />
        <path d="M60 256 230 52l170 204v300H60z" fill="url(#re-boards)" />
        <path d="M230 44 44 266v16L230 62l184 220v-24z" fill="#fff" />
        <path
          d="M230 62 44 282v7L230 72l184 219v-9z"
          fill="#2a2a66"
          opacity="0.16"
        />
        {pane(136, 190, 62, 92, "a")}
        {pane(262, 190, 62, 92, "b")}
        {pane(256, 372, 96, 108, "c", true)}
        {pane(470, 356, 62, 104, "d")}
        {pane(596, 356, 62, 104, "e")}
        {/* The door and its porch. */}
        <path d="M116 382h82v174h-82z" fill="#f9dcc0" />
        <path d="M116 382h82v174h-82z" className={s.hall} />
        <g className={s.door}>
          <path d="M116 382h82v174h-82z" fill="#4a4e9c" />
          <path
            d="M128 396h26v58h-26zM160 396h26v58h-26zM128 468h26v74h-26zM160 468h26v74h-26z"
            fill="#3c3f86"
          />
          <circle cx="188" cy="478" r="4" fill="#fbd9b8" />
        </g>
        <path d="M112 378h90v178" fill="none" stroke="#fff" strokeWidth="8" />
        <path d="M112 556V378" fill="none" stroke="#fff" strokeWidth="8" />
        <path d="M78 344h160v14H78z" fill="#fff" />
        <path d="M78 344 158 304l80 40z" fill="#7d80bb" />
        <path d="M78 358h160v8H78z" fill="#2a2a66" opacity="0.18" />
        <path d="M84 358h9v198h-9zM223 358h9v198h-9z" fill="#fff" />
        <path d="M89 358h4v198h-4zM228 358h4v198h-4z" fill="#c9c6e2" />
        <path d="M66 556h184v12H66zM50 568h216v13H50z" fill="#fff" />
        <path d="M66 564h184v4H66zM50 577h216v4H50z" fill="#b9b5dc" />
        <path
          d="M60 548h52v8H60zM250 548h150v8H250z"
          fill="#2a2a66"
          opacity="0.1"
        />
        {/* What stayed on the roof in January. */}
        <path
          className={s.snow}
          d="M224 52c4-14 18-20 34-20h318c14 0 20 6 26 14l166 196c6 10 2 18-10 18-40-4-60 8-96 2s-60-6-100 0-68-4-110 0c-20 0-34-2-44-14zM44 268C80 214 160 118 218 44c10-12 24 2 14 14L60 274c-8 8-24 6-16-6z"
          fill="#fff"
        />
      </g>
      <g className={s.tree} transform="translate(96 78)">
        <path
          d="M156 566c6-70 2-120-2-180L96 306l64 54-4-120-34-70 42 54 6-84 10 88 40-62-36 92-2 96 66-74-62 104c-2 60 2 110 14 182z"
          fill="#5a4b78"
        />
        <path
          d="M168 566c4-80 0-150 2-260l10 96c-2 60 4 110 16 164z"
          fill="#2a2a56"
          opacity="0.32"
        />
        <g className={s.leaves}>
          {LEAVES.map((bough, i) => (
            <g key={i} style={{ "--i": i } as CSSProperties}>
              {bough.map((l, k) => (
                <ellipse
                  key={k}
                  rx={l.r}
                  ry={Math.round(l.r * 0.62)}
                  transform={`translate(${l.x} ${l.y}) rotate(${l.turn})`}
                  data-tone={l.tone}
                />
              ))}
            </g>
          ))}
        </g>
      </g>
      <path
        className={s.drift}
        d="M-1600 654H0c160-20 330-14 470 0s210-14 340-10 220 14 310 4h900v72H-1600z"
        fill="#fff"
      />
    </svg>
  );
}
