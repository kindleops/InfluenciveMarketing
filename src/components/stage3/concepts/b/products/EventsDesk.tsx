import s from "./desk.module.css";

/* The events desk: a light pipeline, hung on the wall like the room's own
   board. Quiet: hairlines, one grotesk, one green for what is moving. The
   new booking is rendered in each column it passes through; the stage's
   data-b-step decides which one shows. */

type Card = { t: string; m: string };

const COLS: { id: string; name: string; n: number; cards: Card[] }[] = [
  {
    id: "new",
    name: "New",
    n: 3,
    cards: [
      { t: "Board offsite", m: "16 guests · 2 Apr" },
      { t: "Birthday lunch", m: "22 guests · 28 Mar" },
    ],
  },
  {
    id: "qual",
    name: "Qualifying",
    n: 3,
    cards: [
      { t: "Product launch", m: "120 guests · 21 Mar" },
      { t: "Rehearsal dinner", m: "60 guests · 9 May" },
    ],
  },
  {
    id: "prop",
    name: "Proposal",
    n: 3,
    cards: [
      { t: "Retirement dinner", m: "34 guests · 18 Apr" },
      { t: "Team away day", m: "28 guests · 4 Apr" },
    ],
  },
];

function CardView({ c }: { c: Card }) {
  return (
    <div className={s.card}>
      <p className={s.cT} data-t="m">
        {c.t}
      </p>
      <p className={s.cM} data-t="s">
        {c.m}
      </p>
    </div>
  );
}

function Arrival({ col }: { col: string }) {
  return (
    <div className={`${s.card} ${s.arrival}`} data-col={col}>
      <p className={s.when} data-t="s">
        {col === "prop" ? "Sent 10:42" : col === "qual" ? "Agents on it" : "New · from the app"}
      </p>
      <p className={s.cT} data-t="m">
        Anniversary dinner
      </p>
      <p className={s.cM} data-t="s">
        40 guests · Sat 14 Mar · Long Room
      </p>
    </div>
  );
}

export function EventsDesk() {
  return (
    <div className={s.desk}>
      <header className={s.top}>
        <span className={s.logo} aria-hidden="true" />
        <span className={s.org} data-t="s">
          Saltmarsh Events
        </span>
        <nav className={s.tabs} aria-hidden="true" data-t="x">
          <span data-on>Pipeline</span>
          <span>Calendar</span>
          <span>Rooms</span>
          <span>Guests</span>
        </nav>
        <span className={s.me} aria-hidden="true" />
      </header>
      <div className={s.head}>
        <div>
          <p className={s.h}>Pipeline</p>
          <p className={s.hSub} data-t="s">
            March and April, all venues
          </p>
        </div>
        <div className={s.views} aria-hidden="true" data-t="x">
          <span data-on>Board</span>
          <span>Table</span>
        </div>
      </div>
      <div className={s.board}>
        {COLS.map((col) => (
          <section key={col.id} className={s.col} data-col={col.id}>
            <p className={s.colH} data-t="m">
              {col.name}
              <span>{col.n}</span>
            </p>
            <Arrival col={col.id} />
            {col.cards.map((c) => (
              <CardView key={c.t} c={c} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
