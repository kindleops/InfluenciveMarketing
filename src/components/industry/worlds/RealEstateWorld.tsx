"use client";

import { useState, type CSSProperties } from "react";
import { Segments } from "@/components/optic/controls";
import { useFilm, type Act } from "@/components/optic/film";
import { Keys } from "@/components/optic/industry/Keys";
import o from "@/components/optic/optic.module.css";
import s from "./realestate.module.css";

/*
 * One buyer of an invented brokerage, between the first question and the
 * keys: fourteen months in front of one house at night. It is the porcelain
 * house of the page's opening, photographed once with every room on a lamp of
 * its own. Each month that the two are still in touch lights one more window;
 * when the messages stop, the house goes dark, and she buys elsewhere.
 */
type Note = { from: string; text: string; reply?: string };
type Moment = {
  month: string;
  /** Months after the first question. */ m: number;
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
      style={{ "--at": now.m / 14 } as CSSProperties}
      data-demo=""
      aria-label="One buyer’s search, month by month, at an invented brokerage"
    >
      <div className={s.scene}>
        <House lit={quiet ? 0 : at + 1} />
        <div className={`${o.wrap} ${s.front}`}>
          {MOMENTS.map((x, i) => (
            <div
              key={x.title}
              className={s.said}
              data-state={state(i)}
              aria-hidden={i !== at}
            >
              <p className={s.month}>{x.month}</p>
              {way === "stops" && x.quiet ? (
                <p className={s.nothing}>No message</p>
              ) : (
                <Words {...x.note} />
              )}
            </div>
          ))}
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
                <h3 className={o.title}>{say.title}</h3>
                <p className={o.lede}>{say.text}</p>
              </div>
            );
          })}
        </div>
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

const Words = ({ from, text, reply }: Note) => (
  <>
    <p className={s.words}>
      <span>{from}</span>
      {text}
    </p>
    {reply && (
      <p className={s.words} data-reply="">
        <span>Nora</span>
        {reply}
      </p>
    )}
  </>
);

/* ---- The house -------------------------------------------------------------- */
type Place = [x: number, y: number, w: number, h: number];
/** The lamps in the order they come on, and where the light of each falls in the wide and in the tall picture, in hundredths. The last is the morning. */
const LAMPS: [name: string, wide: Place, tall: Place][] = [
  ["front", [53.5, 41.5, 44.4, 58.33], [34.4, 45.5, 63.7, 54.5]],
  ["wing", [75.65, 55.17, 24.35, 40.08], [64.2, 55.83, 35.8, 44.17]],
  ["upright", [59.05, 38.08, 15.25, 30.83], [48.2, 42.92, 16.6, 57.08]],
  ["end", [76.15, 63.83, 23.85, 35.33], [63.8, 57.58, 36.2, 42.42]],
  ["upleft", [54.95, 47.58, 8.5, 19.58], [35.5, 50.92, 13.5, 16.75]],
  ["back", [28.1, 63.0, 17.7, 36.08], [0.0, 62.25, 22.0, 37.75]],
  ["hall", [39.7, 39.58, 45.7, 60.42], [0.0, 43.33, 81.4, 56.67]],
  ["dawn", [24.0, 15.75, 76.0, 84.25], [0.0, 27.0, 100.0, 73.0]],
];
const TALL = "(max-width: 59.9375em)";
const at = (name: string) => `/optic/industry/${name}`;

function House({ lit }: { lit: number }) {
  return (
    <div className={s.house}>
      <picture>
        <source media={TALL} type="image/avif" srcSet={at("house-tall.avif")} width={1000} height={1200} />
        <source media={TALL} type="image/webp" srcSet={at("house-tall.webp")} width={1000} height={1200} />
        <source type="image/avif" srcSet={at("house-wide.avif")} width={2000} height={1200} />
        <img src={at("house-wide.webp")} alt="The porcelain house at night. A window is lit for every month that the two are still in touch." width={2000} height={1200} loading="lazy" decoding="async" />
      </picture>
      {LAMPS.map(([name, [wx, wy, ww, wh], [tx, ty, tw, th]], i) => (
        <picture
          key={name}
          className={s.lamp}
          data-on={i < lit || (i === LAST + 1 && lit > LAST) ? "" : undefined}
          style={{ "--wx": wx, "--wy": wy, "--ww": ww, "--wh": wh, "--tx": tx, "--ty": ty, "--tw": tw, "--th": th } as CSSProperties}
        >
          <source media={TALL} type="image/avif" srcSet={at(`house-tall-${name}.avif`)} />
          <source media={TALL} type="image/webp" srcSet={at(`house-tall-${name}.webp`)} />
          <source type="image/avif" srcSet={at(`house-wide-${name}.avif`)} />
          <img src={at(`house-wide-${name}.webp`)} alt="" loading="lazy" decoding="async" />
        </picture>
      ))}
    </div>
  );
}
