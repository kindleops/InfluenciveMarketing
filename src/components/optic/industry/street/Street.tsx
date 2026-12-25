"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Slider, Switch } from "../../controls";
import { Transport, useFilm, type Act } from "../../film";
import o from "../../optic.module.css";
import { clock, daylight, openAt, PIER, saysOpen, SHOPS } from "./shops";
import s from "./street.module.css";

/*
 * One day over the street of the page's opening, seen from the front: eight
 * plaster shops that share a name. They were photographed once, with a lamp
 * of its own in every shop and three suns, so a window is lit exactly while
 * its shop is open, and the hour moves the daylight. Above each roof stands
 * what the map tells people. In the evening one of the two is wrong. The
 * visitor moves the hour, picks a door, and puts all eight on one record.
 */
const DAWN = 6;
const DUSK = 18;
const ACT: Act[] = [
  {
    key: "day",
    label: "One day",
    beats: (DUSK - DAWN) * 2,
    delay: (b) => (b < 1 ? 500 : 150),
  },
];
const COUNT = [
  "No door is",
  "One door is",
  "Two doors are",
  "Three doors are",
  "Four doors are",
  "Five doors are",
  "Six doors are",
  "Seven doors are",
  "All eight doors are",
];
const SAYS = [
  "none",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
];

export function Street() {
  const film = useFilm("doors", ACT, { opening: "finished", starts: 0.45 });
  const [hand, setHand] = useState<number>();
  const [at, setAt] = useState(PIER);
  const [synced, setSynced] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const h = film.playing || hand === undefined ? DAWN + film.beat / 2 : hand;
  const shop = SHOPS[at];
  const open = SHOPS.filter((x) => openAt(x, h)).length;
  const said = SHOPS.filter((x) => saysOpen(x, h, synced)).length;

  /* On a phone the street is wider than the screen: it begins at the door that matters. */
  useEffect(() => {
    const el = row.current;
    if (el && el.scrollWidth > el.clientWidth)
      el.scrollLeft =
        ((DOORS[PIER][0] + DOORS[PIER][1]) / 200) * el.scrollWidth -
        el.clientWidth / 2;
  }, []);

  const move = (n: number) => {
    film.take();
    setHand(n);
  };

  return (
    <div
      {...film.rootProps}
      aria-label="One day over eight shops of an invented coffee company"
      className={s.street}
    >
      <div ref={row} className={s.scene}>
        <div className={s.strip}>
          <div className={s.photo} aria-hidden="true">
            <Print of="street" />
            {SUNS.map(([name, x, y, w, ht], i) => (
              <Print
                key={name}
                of={`street-${name}`}
                at={[x, y, w, ht]}
                light={daylight(h)[i]}
              />
            ))}
            {LAMPS.map((at, i) => (
              <Print
                key={i}
                of={`street-s${i + 1}`}
                at={at}
                light={openAt(SHOPS[i], h) ? 1 : 0}
                lamp
              />
            ))}
          </div>
          <ul className={s.row} role="list">
            {SHOPS.map((x, i) => {
              const says = saysOpen(x, h, synced);
              const [left, right, top, foot] = DOORS[i];
              return (
                <li
                  key={x.street}
                  style={
                    {
                      "--l": left,
                      "--w": right - left,
                      "--t": top,
                      "--f": foot,
                    } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    className={s.door}
                    aria-pressed={at === i}
                    data-wrong={openAt(x, h) !== says ? "" : undefined}
                    onClick={() => setAt(i)}
                  >
                    <span className={s.says}>{says ? "Open" : "Closed"}</span>
                    <span className="sr-only">
                      <span> on the map, {x.street}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className={`${o.wrap} ${s.under}`}>
        <div className={s.hour}>
          <p className={s.now} aria-hidden="true">
            <b className={o.num}>{clock(h)}</b>
          </p>
          <p className={o.title} aria-live="polite">
            {COUNT[open]} open, and the map says{" "}
            {open === said ? "the same" : SAYS[said]}
          </p>
          <div className={s.dial}>
            <Slider
              label="Time of day"
              value={h}
              min={DAWN}
              max={22}
              step={0.5}
              format={clock}
              onChange={move}
            />
            <Transport film={film} />
          </div>
          <Switch
            checked={synced}
            onChange={(e) => setSynced(e.target.checked)}
          >
            All eight read from one record
          </Switch>
        </div>

        <div className={s.about}>
          <h3 className={o.title}>
            {shop.street
              .replace(/St$/, "Street")
              .replace(/Rd$/, "Road")
              .replace(/Ave$/, "Avenue")
              .replace(/Sq$/, "Square")}
          </h3>
          <p className={o.body}>
            Open {clock(shop.from)} to {clock(shop.to)}
            {shop.since
              ? `, ${shop.since}. ${synced ? "The map says so too." : `The map still sends people there until ${clock(shop.map!)}.`}`
              : "."}
          </p>
          <div className={s.layers}>
            <List
              title="The brand sets"
              items={[
                "Name and category",
                "Page template",
                "Tracking plan",
                "How reviews are answered",
              ]}
            />
            <List
              title="This shop adds"
              items={[
                shop.team,
                `${shop.photos} photos taken here`,
                shop.parking,
                shop.only,
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h4 className={o.sub}>{title}</h4>
    <ul role="list">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  </div>
);

/* ---- The photograph ---------------------------------------------------------- */
type Place = [x: number, y: number, w: number, h: number];
/** Where the light of each sun and of each shop's lamp falls, in hundredths of the picture. */
const SUNS: [name: string, ...Place][] = [
  ["morning", 4.69, 25.1, 95.31, 73.33],
  ["noon", 7.11, 25.1, 92.89, 73.23],
  ["evening", 7.19, 25.21, 92.81, 73.75],
];
const LAMPS: Place[] = [
  [7.19, 36.98, 16.09, 59.06],
  [13.79, 37.81, 19.41, 59.69],
  [23.32, 38.54, 19.65, 59.48],
  [34.84, 39.38, 20, 59.06],
  [44.49, 40.21, 22.3, 58.44],
  [55.59, 41.04, 21.45, 57.5],
  [67.07, 41.88, 21.6, 56.98],
  [79.73, 42.71, 19.53, 56.15],
];
/** Each shop's place in it: left, right, the tip of its roof, the foot of its step. */
const DOORS: [left: number, right: number, top: number, foot: number][] = [
  [7.4, 16.9, 31.7, 73.3],
  [17.6, 27.4, 32.5, 74.6],
  [27.9, 37.9, 33.2, 75.8],
  [38.6, 48.9, 33.9, 77.1],
  [49.6, 60.2, 34.6, 78.4],
  [61, 71.8, 35.4, 79.8],
  [72.4, 83.5, 36.2, 81.1],
  [84.4, 95.9, 36.9, 82.5],
];

/** The night, or what one light adds to it. */
function Print({
  of,
  at,
  light,
  lamp,
}: {
  of: string;
  at?: Place;
  light?: number;
  lamp?: boolean;
}) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/optic/industry/${of}.avif`} />
      <img
        src={`/optic/industry/${of}.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        className={at && s.light}
        data-lamp={lamp ? "" : undefined}
        style={
          at &&
          ({
            "--x": at[0],
            "--y": at[1],
            "--w": at[2],
            "--h": at[3],
            opacity: light,
          } as CSSProperties)
        }
      />
    </picture>
  );
}
