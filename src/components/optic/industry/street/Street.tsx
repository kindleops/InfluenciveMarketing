"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { HERO_SERIFS } from "@/components/pages/fonts";
import { Slider, Switch } from "../../controls";
import { Transport, useFilm, type Act } from "../../film";
import o from "../../optic.module.css";
import { clock, light, openAt, PIER, saysOpen, SHOPS } from "./shops";
import s from "./street.module.css";

/*
 * One day over a street of eight shops that share a name. A window is lit
 * while the shop is open; what the map tells people stands over its roof. In
 * the evening one of the two is wrong. The visitor moves the hour, picks a
 * door, and puts all eight on one record.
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
  const film = useFilm("street", ACT, { opening: "finished", starts: 0.45 });
  const [hand, setHand] = useState<number>();
  const [at, setAt] = useState(PIER);
  const [synced, setSynced] = useState(false);
  const row = useRef<HTMLUListElement>(null);
  const h = film.playing || hand === undefined ? DAWN + film.beat / 2 : hand;
  const shop = SHOPS[at];
  const open = SHOPS.filter((x) => openAt(x, h)).length;
  const said = SHOPS.filter((x) => saysOpen(x, h, synced)).length;

  /* On a phone the street is wider than the screen: it begins at the door that matters. */
  useEffect(() => {
    const el = row.current;
    const door = el?.children[PIER] as HTMLElement | undefined;
    if (el && door && el.scrollWidth > el.clientWidth)
      el.scrollLeft = door.offsetLeft - (el.clientWidth - door.offsetWidth) / 2;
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
      style={{ ...HERO_SERIFS, ...light(h) } as CSSProperties}
    >
      <div className={s.scene}>
        <ul ref={row} className={s.row} role="list" tabIndex={-1}>
          {SHOPS.map((x, i) => {
            const lit = openAt(x, h);
            const says = saysOpen(x, h, synced);
            return (
              <li key={x.street}>
                <button
                  type="button"
                  className={s.door}
                  aria-pressed={at === i}
                  data-lit={lit ? "" : undefined}
                  data-wrong={lit !== says ? "" : undefined}
                  onClick={() => setAt(i)}
                >
                  <span className={s.says}>
                    <span>
                      <svg viewBox="0 0 20 26" aria-hidden="true">
                        <path d="M10 25C6 18.500 1.500 15 1.500 9.500a8.500 8.500 0 0 1 17 0C18.500 15 14 18.500 10 25z" />
                        <circle cx="10" cy="9.500" r="3" />
                      </svg>
                      {says ? "Open" : "Closed"}
                    </span>
                  </span>
                  <Front i={i} />
                  <span className={s.name}>{x.street}</span>
                </button>
              </li>
            );
          })}
        </ul>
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

/* ---- A shopfront ------------------------------------------------------------ */
/* What stands in each window: the one part of the front that is the shop's own. */
const WINDOW: ReactNode[] = [
  <path
    key="0"
    d="M34 384v-15h20v15zM60 384v-22h16v22zM82 384v-15h20v15zM40 320v14m-7 7a7 7 0 0 1 14 0zM78 320v20m-7 7a7 7 0 0 1 14 0zM112 320v14m-7 7a7 7 0 0 1 14 0z"
  />,
  <path
    key="1"
    d="M38 384l-3-13h18l-3 13zM44 371c-14-6-13-20-10-27 6 4 9 9 10 15 0-9 3-17 9-22 5 8 3 24-9 34zM84 384v-26h32v26zM90 358v-8h20v8z"
  />,
  <path
    key="2"
    d="M62 384v-17c0-9 5-12 11-12s11 3 11 12v17zM73 352a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM96 384v-28h22v28zM32 384v-12h22v12z"
  />,
  <path
    key="3"
    d="M36 384v-32h4v16h16v16h-4v-12H40v12zM68 384v-14h40v3H90v11h-4v-11H68zM76 366h7v-8h-7zM92 366h9v-5h-9z"
  />,
  <path
    key="4"
    d="M30 340h92v2.500H30zM34 340v-9h7v9zM46 340v-13h6v13zM58 340v-9h8v9zM84 340v-13h6v13zM96 340v-9h9v9zM40 384v-20h26v20zM78 384v-12h34v12z"
  />,
  <path
    key="5"
    d="M30 384v-14c8-9 22-9 30 0v14zM66 384v-20c8-9 22-9 30 0v20zM102 384v-14c5-6 13-6 18 0v14zM30 344h90v2H30z"
  />,
  <path
    key="6"
    d="M50 384a13 13 0 1 1 .1 0zM98 384a13 13 0 1 1 .1 0zM50 369l13-17h22l13 19-20 0-13-17M63 352l-3-7h-7"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.600"
  />,
  <path
    key="7"
    d="M24 326c30 14 68 14 100 0l-6 13-7-9-7 12-8-10-8 12-8-11-8 11-8-11-8 10-8-11-8 8zM44 384v-20h14v20zM70 384c-6-14 0-24 8-24s14 10 8 24z"
  />,
];

function Front({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 200 408" className={s.front} aria-hidden="true">
      <defs>
        <linearGradient id={`st-w${i}`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" style={{ stopColor: "var(--wall)" }} />
          <stop offset="0.62" style={{ stopColor: "var(--wall)" }} />
          <stop offset="1" style={{ stopColor: "var(--shade)" }} />
        </linearGradient>
        <linearGradient id={`st-l${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9c9" />
          <stop offset="0.5" stopColor="#fcc894" />
          <stop offset="1" stopColor="#ee9c66" />
        </linearGradient>
      </defs>
      <path d="M142 92V26h26v90z" fill="var(--shade)" />
      <path d="M138 20h34v9h-34z" fill="var(--wall)" />
      <path d="M3 158 100 34l97 124v242H3z" fill={`url(#st-w${i})`} />
      <path d="M100 22 0 150v18L100 42l100 126v-18z" fill="var(--roof)" />
      <path d="M100 22 0 150v3L100 27z" fill="#fff" opacity="0.32" />
      <path
        d="M3 170 100 48l97 122v9L100 58 3 179z"
        fill="#0d0d28"
        opacity="0.14"
      />
      <g className={s.glass}>
        <circle cx="100" cy="112" r="11" />
        <path d="M46 168h34v52H46zM120 168h34v52h-34z" />
        <path d="M20 316h108v68H20zM142 312h40v88h-40z" />
      </g>
      <g className={s.lamp} fill={`url(#st-l${i})`}>
        <circle cx="100" cy="112" r="11" opacity="0.7" />
        <path d="M46 168h34v52H46zM120 168h34v52h-34z" opacity="0.72" />
        <path d="M20 316h108v68H20zM142 312h40v66h-40z" />
      </g>
      <g className={s.inside}>{WINDOW[i]}</g>
      <g fill="none" stroke="var(--wall)">
        <circle cx="100" cy="112" r="12.500" strokeWidth="4" />
        <path d="M100 100v24M88 112h24" strokeWidth="2" />
        <path d="M46 168h34v52H46zM120 168h34v52h-34z" strokeWidth="4" />
        <path d="M63 168v52M46 194h34M137 168v52M120 194h34" strokeWidth="2" />
        <path d="M20 316h108v68H20z" strokeWidth="5" />
        <path d="M74 316v68" strokeWidth="2.500" />
        <path d="M142 312h40v88h-40z" strokeWidth="5" />
      </g>
      <path d="M142 378h40v22h-40z" fill="var(--shade)" />
      <path d="M41 221h44v5H41zM115 221h44v5h-44z" fill="var(--wall)" />
      <path
        d="M41 226h44v3H41zM115 226h44v3h-44z"
        fill="#0d0d28"
        opacity="0.2"
      />
      {/* The sign, the same on every door. */}
      <path d="M3 240h194v32H3z" fill="var(--roof)" />
      <path d="M0 235h200v6H0z" fill="var(--wall)" />
      <path d="M0 241h200v3H0z" fill="#0d0d28" opacity="0.3" />
      <text x="100" y="263" textAnchor="middle" className={s.sign}>
        Okenfold
      </text>
      <g>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <path
            key={k}
            d={`M${14 + k * 21.5} 272h21.500l${(k - 3) * 0.9} 32c-3 6-18 6-21.500 0z`}
            fill={k % 2 ? "var(--wall)" : "rgb(98 104 196)"}
          />
        ))}
        <path d="M14 272h172v7H14z" fill="#0d0d28" opacity="0.18" />
        <path
          d="M20 308h108v8H20zM142 308h40v6h-40z"
          fill="#0d0d28"
          opacity="0.32"
        />
      </g>
      <path d="M3 158v242h5V152z" fill="#fff" opacity="0.2" />
      <path d="M190 148v252h7V158z" fill="#0d0d28" opacity="0.2" />
      <path d="M0 398h200v10H0z" fill="var(--shade)" />
    </svg>
  );
}
