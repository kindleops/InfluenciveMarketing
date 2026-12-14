import s from "./desk.module.css";

/* Product 2: the events desk, a light pipeline workspace. Dense and quiet:
   hairlines, one grotesk, one green for what is moving. The new enquiry is
   rendered in each column it passes through; data-step decides which shows. */

type Card = { t: string; m: string; room: string; src: string };

const COLS: { id: string; name: string; n: number; cards: Card[] }[] = [
  {
    id: "new",
    name: "New",
    n: 3,
    cards: [
      { t: "Board offsite", m: "16 guests · 2–3 Apr", room: "Library", src: "Referral" },
      { t: "Birthday lunch", m: "22 guests · 28 Mar", room: "Terrace", src: "Direct" },
    ],
  },
  {
    id: "qual",
    name: "Qualifying",
    n: 3,
    cards: [
      { t: "Product launch", m: "120 guests · 21 Mar", room: "Boathouse", src: "Paid search" },
      { t: "Wedding rehearsal", m: "60 guests · 9 May", room: "Long Room", src: "Search" },
    ],
  },
  {
    id: "prop",
    name: "Proposal sent",
    n: 3,
    cards: [
      { t: "Retirement dinner", m: "34 guests · 18 Apr", room: "Long Room", src: "Search" },
      { t: "Team away day", m: "28 guests · 4 Apr", room: "Library", src: "Referral" },
    ],
  },
  {
    id: "won",
    name: "Confirmed",
    n: 4,
    cards: [
      { t: "Christening lunch", m: "30 guests · 15 Mar", room: "Terrace", src: "Direct" },
      { t: "Supper club", m: "18 guests · 20 Mar", room: "Library", src: "Paid social" },
      { t: "Engagement party", m: "45 guests · 27 Mar", room: "Boathouse", src: "Search" },
    ],
  },
];

function CardView({ c }: { c: Card }) {
  return (
    <div className={s.card}>
      <p className={s.cT}>{c.t}</p>
      <p className={s.cM}>{c.m}</p>
      <p className={s.cF}>
        <span>{c.room}</span>
        <span>{c.src}</span>
      </p>
    </div>
  );
}

function Arrival({ col }: { col: string }) {
  return (
    <div className={`${s.card} ${s.arrival}`} data-col={col}>
      <p className={s.cT}>
        Anniversary dinner
        <span className={s.when}>{col === "prop" ? "Sent 10:42" : col === "qual" ? "Agents on it" : "Just now"}</span>
      </p>
      <p className={s.cM}>40 guests · Sat 14 Mar</p>
      <p className={s.cF}>
        <span>Long Room</span>
        <span className={s.srcHot}>Search · guest app</span>
      </p>
    </div>
  );
}

export function EventsDesk() {
  return (
    <div className={s.desk}>
      <header className={s.top}>
        <span className={s.logo} aria-hidden="true" />
        <span className={s.org}>Saltmarsh Events</span>
        <nav className={s.tabs} aria-hidden="true">
          <span data-on>Pipeline</span>
          <span>Calendar</span>
          <span>Rooms</span>
          <span>Guests</span>
        </nav>
        <span className={s.me} aria-hidden="true">EL</span>
      </header>
      <div className={s.head}>
        <div>
          <p className={s.h}>Pipeline</p>
          <p className={s.hSub}>March and April, all venues</p>
        </div>
        <div className={s.views} aria-hidden="true">
          <span data-on>Board</span>
          <span>Table</span>
        </div>
      </div>
      <div className={s.board}>
        {COLS.map((col) => (
          <section key={col.id} className={s.col} data-col={col.id}>
            <p className={s.colH}>
              {col.name}
              <span>{col.n}</span>
            </p>
            {col.id !== "won" ? <Arrival col={col.id} /> : null}
            {col.cards.map((c) => (
              <CardView key={c.t} c={c} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
