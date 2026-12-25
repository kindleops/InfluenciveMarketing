"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { portion, useSimulation, type Sim, type Step } from "@/components/demo/sim";
import s from "./hospitality.module.css";

/*
 * Hospitality and luxury: the printed book of a house.
 *
 * Everything belongs to one fictional property, Wrenmoor House, and one
 * fictional guest. The three things she mentions in her first letter
 * (arrival, diet, room) are the visitor's to change, and every later page
 * follows from them: the room assigned, the kitchen brief, the folio, the
 * private client letter a year later and the price on the editorial site.
 */

type Arrival = "early" | "late" | "midnight";
type Diet = "shellfish" | "vegetarian" | "none";
type RoomPref = "quiet" | "garden" | "lift";
type View = "journey" | "desk" | "site";
type Req = "car" | "picnic" | "table";
type Focus = "opening" | "rooms" | "reserve";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

const STEPS: (Step & { date: string; view: View })[] = [
  { id: "enquiry", label: "The enquiry", date: "Mon 8 Feb", ms: 5200, view: "journey" },
  { id: "reserve", label: "Booked direct", date: "Mon 8 Feb", ms: 4000, view: "journey" },
  { id: "pre", label: "Pre-arrival", date: "Fri 5 Mar", ms: 4600, view: "journey" },
  { id: "room", label: "The room", date: "Thu 11 Mar", ms: 4200, view: "journey" },
  { id: "kitchen", label: "The kitchen", date: "Fri 12 Mar", ms: 4000, view: "journey" },
  { id: "arrival", label: "Arrival", date: "Fri 12 Mar", ms: 4000, view: "journey" },
  { id: "concierge", label: "The concierge", date: "Sat 13 Mar", ms: 5200, view: "desk" },
  { id: "departure", label: "Departure", date: "Sun 14 Mar", ms: 4200, view: "journey" },
  { id: "return", label: "The return", date: "Mon 10 Jan", ms: 5000, view: "journey" },
  { id: "site", label: "Every screen", date: "Always", ms: 4600, view: "site" },
];

const ARRIVAL: Record<Arrival, { label: string; time: string; desk: string; day: string; phrase: string; dining: string; kitchen: string; folio: string; cost: number }> = {
  early: { label: "17:30", time: "17:30", desk: "17:34", day: "Fri 12 Mar", phrase: "on the Friday at about half past five", dining: "Dinner for two at 20:00, by the garden doors", kitchen: "Dinner, 20:00, table by the garden doors", folio: "Dinner for two", cost: 130 },
  late: { label: "21:30", time: "21:30", desk: "21:34", day: "Fri 12 Mar", phrase: "late on the Friday, around half past nine", dining: "Late supper held for two until 22:15", kitchen: "Late supper for two, held until 22:15", folio: "Late supper for two", cost: 96 },
  midnight: { label: "00:30", time: "00:30", desk: "00:36", day: "Sat 13 Mar", phrase: "after midnight, as our flight lands late", dining: "Cold plate for two, in the room at 00:45", kitchen: "Cold plate for two, to the room at 00:45", folio: "Cold plate for two", cost: 54 },
};

const DIET: Record<Diet, { label: string; phrase: string; kitchen: string; note: string; letter: string }> = {
  shellfish: { label: "No shellfish", phrase: "My husband doesn't eat shellfish.", kitchen: "No shellfish: crab tart becomes leek and Comté tart", note: "no shellfish", letter: "supper will be without shellfish" },
  vegetarian: { label: "Vegetarian", phrase: "We are both vegetarian.", kitchen: "Vegetarian for both: the garden menu", note: "vegetarian", letter: "supper will be from the garden menu" },
  none: { label: "None noted", phrase: "No dietary needs to mention.", kitchen: "No dietary notes on the profile", note: "no dietary notes", letter: "the kitchen is ready for you" },
};

const ROOM: Record<RoomPref, { label: string; pref: string; phrase: string; no: string; type: string; floor: number; slot: number; rate: number; reasons: string[] }> = {
  quiet: { label: "Quiet, high", pref: "Quiet, high floor", phrase: "Somewhere quiet, high up if possible.", no: "304", type: "Upper Room", floor: 3, slot: 5, rate: 420, reasons: ["Third floor, the highest with rooms", "Garden side, away from the street", "End of the corridor, far from the lift"] },
  garden: { label: "Garden", pref: "Garden view", phrase: "A room over the garden would be lovely.", no: "205", type: "Garden Room", floor: 2, slot: 4, rate: 460, reasons: ["Second floor, garden side", "French windows and a balcony", "Morning light over the lawn"] },
  lift: { label: "Near the lift", pref: "Near the lift", phrase: "Could we be near the lift? My husband walks with a cane.", no: "106", type: "Accessible King", floor: 1, slot: 3, rate: 420, reasons: ["Next to the lift, step-free from the door", "Walk-in shower with rails", "Wider door and turning space"] },
};

const REQS: { id: Req; title: string; team: string; cost: number; time: string }[] = [
  { id: "car", title: "Car to the gallery, Saturday 10:00", team: "Concierge · T. Vale", cost: 45, time: "08:40" },
  { id: "picnic", title: "Picnic for two, Saturday 13:00", team: "Kitchen", cost: 58, time: "09:05" },
  { id: "table", title: "Anniversary table in town, 20:00", team: "Concierge · T. Vale", cost: 0, time: "09:12" },
];

const SITE_NOTES: Record<Focus, { label: string; large: string; phone: string }> = {
  opening: { label: "The opening", large: "The garden front drawn full width, the headline set large in the serif beside it, nothing laid over the image.", phone: "The same drawing cropped to the terrace, the headline on two lines beneath it, the menu folded away." },
  rooms: { label: "Rooms", large: "Three rooms side by side, each with its plan and the price from, so they can be compared at a glance.", phone: "One room at a time in a row that swipes, the next one showing at the edge as an invitation." },
  reserve: { label: "Reserve", large: "In the header on every page, with the dates and the total price, taxes included.", phone: "A bar fixed to the foot of the screen, one tap away, carrying the same total." },
};

const money = (n: number) => `£${n.toLocaleString("en-GB")}`;

/* ---- Hero: the garden front, and a guest's itinerary ---------------------- */

type Mark = "room" | "supper" | "terrace";
const MARKS: { id: Mark; time: string; text: string }[] = [
  { id: "room", time: "Room 304", text: "Third floor, garden side, quiet" },
  { id: "supper", time: "Fri 22:00", text: "Late supper, no shellfish" },
  { id: "terrace", time: "Sat 08:30", text: "Breakfast on the terrace" },
];

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const [mark, setMark] = useState<Mark | null>(null);
  const [hover, setHover] = useState<Mark | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const shown = hover ?? mark;
  return (
    <div ref={ref} className={s.hero} data-run={run ? "" : undefined}>
      <figure className={s.plate}>
        <div className={s.plateHead}>
          <span>Wrenmoor House</span>
          <span>Plate II</span>
        </div>
        <Facade highlight={shown} label="Line drawing of the garden front of Wrenmoor House, a fictional four-storey townhouse hotel with a mansard roof, a terrace and a garden." />
        <figcaption className={s.plateFoot}>
          <span>The garden front · a fictional property</span>
        </figcaption>
      </figure>
      <div className={s.itin} role="group" aria-label="Example guest itinerary">
        <p className={s.itinKicker}>Guest itinerary · example</p>
        <p className={s.itinName}>Mrs E. Hart</p>
        <p className={s.itinMeta}>Fri 12 – Sun 14 March · arriving 21:30</p>
        <ul className={s.itinList}>
          {MARKS.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                aria-pressed={mark === m.id}
                onClick={() => setMark(mark === m.id ? null : m.id)}
                onMouseEnter={() => setHover(m.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(m.id)}
                onBlur={() => setHover(null)}
              >
                <b>{m.time}</b>
                <span>{m.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className={s.itinFoot}>Noted once, at the enquiry. Carried to every stage.</p>
      </div>
    </div>
  );
}

const BAYS = [88, 144, 200, 256, 312];
const FLOORS = [
  { f: 3, y: 121, h: 30, w: 22 },
  { f: 2, y: 170, h: 38, w: 24 },
  { f: 1, y: 224, h: 38, w: 24 },
];
/* Windows lit at dusk when nothing moves; with motion they warm in turn. */
const LIT = new Set(["3-1", "2-0", "2-3", "1-2", "1-4", "0-1", "0-3"]);

function Facade({ highlight, label }: { highlight: Mark | null; label?: string }) {
  return (
    <svg className={s.facade} viewBox="0 0 400 360" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : "true"} data-mark={highlight ?? undefined}>
      <g className={s.ln}>
        <path d="M14 330H386" />
        <path d="M60 110 76 62H324l16 48" />
        <path d="M60 110H340M56 114H344" />
        <rect x="98" y="38" width="14" height="24" />
        <rect x="288" y="38" width="14" height="24" />
        {[144, 200, 256].map((x) => (
          <path key={x} d={`M${x - 11} 104V84l11-10 11 10v20Z`} />
        ))}
        <path d="M60 114V330M340 114V330" />
        <path d="M60 160H340M60 215H340M60 270H340" className={s.fine} />
        {FLOORS.map((fl) =>
          BAYS.map((x, b) => (
            <g key={`${fl.f}-${b}`} className={s.win} data-lit={LIT.has(`${fl.f}-${b}`) ? "" : undefined} style={{ "--d": `${(fl.f * 5 + b * 3) % 11}s` } as CSSProperties}>
              <rect x={x - fl.w / 2} y={fl.y} width={fl.w} height={fl.h} />
              <path d={`M${x} ${fl.y}v${fl.h}M${x - fl.w / 2} ${fl.y + fl.h * 0.45}h${fl.w}`} className={s.fine} />
            </g>
          )),
        )}
        {BAYS.map((x, b) => (
          <g key={`g-${b}`} className={s.win} data-lit={LIT.has(`0-${b}`) ? "" : undefined} style={{ "--d": `${(b * 4 + 2) % 11}s` } as CSSProperties}>
            <path d={`M${x - 15} 330V292a15 15 0 0 1 30 0V330`} />
            <path d={`M${x} 277V330M${x - 15} 304h30`} className={s.fine} />
          </g>
        ))}
        <path d="M188 214h24v8h-24z" className={s.fine} />
        <path d="M74 318H326M74 318v12M326 318v12" />
        {Array.from({ length: 21 }, (_, i) => (
          <path key={i} d={`M${82 + i * 12} 318v12`} className={s.fine} />
        ))}
        <path d="M30 330c-8-30-6-78 6-96 12 18 14 66 6 96Z" />
        <path d="M370 330c-8-30-6-78 6-96 12 18 14 66 6 96Z" />
        <path d="M36 330V300M376 330V300" className={s.fine} />
      </g>
      <g className={s.hl} data-for="room">
        <rect x="299" y="117" width="26" height="38" />
        <path d="M325 136H372" />
        <text x="372" y="131" textAnchor="end">304</text>
      </g>
      <g className={s.hl} data-for="supper">
        <path d="M234 330V292a22 22 0 0 1 44 0V330" />
        <path d="M278 300H372" />
        <text x="372" y="295" textAnchor="end">dining</text>
      </g>
      <g className={s.hl} data-for="terrace">
        <path d="M206 318H330v14H206z" />
        <path d="M330 340H372" />
        <text x="372" y="353" textAnchor="end">terrace</text>
      </g>
    </svg>
  );
}

/* ---- Experience: the guest book ----------------------------------------- */

type Ctx = {
  sim: Sim;
  a: (typeof ARRIVAL)[Arrival];
  d: (typeof DIET)[Diet];
  r: (typeof ROOM)[RoomPref];
  done: Record<Req, boolean>;
  got: (step: number, at: number) => boolean;
  open: (v: View) => void;
};

export function Experience() {
  const sim = useSimulation(STEPS);
  const uid = useId();
  const [arrival, setArrival] = useState<Arrival>("late");
  const [diet, setDiet] = useState<Diet>("shellfish");
  const [pref, setPref] = useState<RoomPref>("quiet");
  const [manual, setManual] = useState<{ view: View; at: number } | null>(null);
  const [extra, setExtra] = useState<{ picnic: boolean; table: boolean }>({ picnic: false, table: false });
  const [focus, setFocus] = useState<Focus>("reserve");

  const view = manual && manual.at === sim.index ? manual.view : STEPS[sim.index].view;
  const got = (step: number, at: number) => sim.index > step || (sim.index === step && sim.progress >= at);
  const ctx: Ctx = {
    sim,
    a: ARRIVAL[arrival],
    d: DIET[diet],
    r: ROOM[pref],
    done: { car: got(6, 0.85), picnic: extra.picnic && sim.index >= 6, table: extra.table && sim.index >= 6 },
    got,
    open: (v) => setManual({ view: v, at: sim.index }),
  };
  const replay = () => {
    setExtra({ picnic: false, table: false });
    setManual(null);
    sim.replay();
  };
  const views: { id: View; label: string }[] = [
    { id: "journey", label: "The journey" },
    { id: "desk", label: "Concierge desk" },
    { id: "site", label: "Editorial site" },
  ];

  return (
    <section ref={sim.ref} className={s.book} data-view={view} aria-label="Simulation: a guest's journey at Wrenmoor House, a fictional property, with example data" data-demo="">
      <header className={s.mast}>
        <p className={s.mastName}>
          <b>Wrenmoor House</b>
          <i>The guest book</i>
        </p>
        <ViewTabs views={views} value={view} uid={uid} onChange={ctx.open} />
      </header>

      <div className={s.scenario} role="group" aria-label="What the guest writes in her first letter">
        <span className={s.scenarioLead}>She writes</span>
        <Choice label="Arrival" value={arrival} onChange={setArrival} options={(Object.keys(ARRIVAL) as Arrival[]).map((k) => ({ id: k, label: ARRIVAL[k].label }))} />
        <Choice label="Diet" value={diet} onChange={setDiet} options={(Object.keys(DIET) as Diet[]).map((k) => ({ id: k, label: k === "none" ? "None" : DIET[k].label }))} />
        <Choice label="Room" value={pref} onChange={setPref} options={(Object.keys(ROOM) as RoomPref[]).map((k) => ({ id: k, label: ROOM[k].label }))} />
      </div>

      <div className={s.body}>
        <nav className={s.contents} aria-label="Chapters of the guest journey">
          <p className={s.contentsHead}>Contents</p>
          <ol>
            {STEPS.map((st, i) => (
              <li key={st.id} data-state={i < sim.index ? "past" : i === sim.index ? "now" : "next"}>
                <button type="button" onClick={() => sim.go(i)} aria-current={i === sim.index ? "step" : undefined} aria-label={`Chapter ${i + 1}: ${st.label}`}>
                  <span className={s.num}>{ROMAN[i]}</span>
                  <span className={s.ttl}>{st.label}</span>
                  <span className={s.leader} aria-hidden="true" />
                  <span className={s.dt}>{(i === 5 ? ctx.a.day : st.date).replace(/^[A-Z][a-z]{2} /, "")}</span>
                  {i === sim.index && sim.playing && <i className={s.bar} style={{ "--p": sim.progress } as CSSProperties} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className={s.stage} role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-${view}`}>
          {view === "journey" && <Journey ctx={ctx} />}
          {view === "desk" && <Desk ctx={ctx} onFulfil={(id) => setExtra((e) => ({ ...e, [id]: true }))} />}
          {view === "site" && <Site r={ctx.r} focus={focus} setFocus={setFocus} />}
        </div>

        {view !== "site" && <Profile ctx={ctx} />}
      </div>

      <footer className={s.foot}>
        <span className={s.footNote}>Simulation · example data · a fictional property</span>
        <div className={s.controls}>
          <span className={s.sr} aria-live="polite" data-demo-step="">
            {sim.playing ? "" : `Step ${sim.index + 1}: ${sim.step.label}`}
          </span>
          <button type="button" className={s.ctl} onClick={sim.prev} disabled={sim.index === 0} aria-label="Previous step">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          {!sim.reduced && (
            <button type="button" className={s.ctl} data-primary="" onClick={sim.toggle} aria-label={sim.playing ? "Pause" : sim.done ? "Play again" : "Play"}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={sim.playing ? "M5.5 3v10M10.5 3v10" : "M5 3l8 5-8 5z"} />
              </svg>
            </button>
          )}
          <button type="button" className={s.ctl} onClick={sim.next} disabled={sim.index >= sim.count - 1} aria-label="Next step">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
          <button type="button" className={s.ctl} onClick={replay} aria-label="Replay from the start">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
            </svg>
          </button>
        </div>
      </footer>
    </section>
  );
}

function ViewTabs({ views, value, uid, onChange }: { views: { id: View; label: string }[]; value: View; uid: string; onChange: (v: View) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className={s.tabs} role="tablist" aria-label="Views of the system">
      {views.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          id={`${uid}-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          aria-controls={`${uid}-panel`}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => {
            const n = views.length;
            const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
            if (to < 0) return;
            e.preventDefault();
            onChange(views[to].id);
            refs.current[to]?.focus();
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function Choice<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[] }) {
  return (
    <div className={s.choice}>
      <span className={s.choiceLabel} aria-hidden="true">
        {label}
      </span>
      <div role="radiogroup" aria-label={label} className={s.choiceOpts}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---- The journey pages ---------------------------------------------------- */

function Page({ i, date, title, lede, children }: { i: number; date: string; title: string; lede: ReactNode; children: ReactNode }) {
  return (
    <article className={s.page} key={i}>
      <p className={s.kicker}>
        <span>Chapter {ROMAN[i]}</span>
        <span>{date}</span>
      </p>
      <h3 className={s.h}>{title}</h3>
      <p className={s.lede}>{lede}</p>
      <div className={s.artifact}>{children}</div>
    </article>
  );
}

const Hi = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <mark className={s.hi} data-on={on ? "" : undefined}>
    {children}
  </mark>
);

function Journey({ ctx }: { ctx: Ctx }) {
  const { sim, a, d, r, got, done } = ctx;
  const p = sim.progress;
  const i = sim.index;
  const total = 2 * r.rate + a.cost + REQS.filter((q) => done[q.id]).reduce((n, q) => n + q.cost, 0);

  if (i === 0)
    return (
      <Page i={0} date="Mon 8 Feb · 10:12" title="A letter, read once." lede="Eleanor Hart writes to reservations. What she mentions in passing is recorded as a preference the moment the letter is read, so nobody asks for it again.">
        <div className={s.letter}>
          <p>
            Dear Wrenmoor House, we would love two nights from Friday 12 March. We arrive <Hi on={got(0, 0.3)}>{a.phrase}</Hi>. <Hi on={got(0, 0.55)}>{d.phrase}</Hi> <Hi on={got(0, 0.8)}>{r.phrase}</Hi>
          </p>
          <p className={s.sign}>Warmly, Eleanor Hart · eleanor.hart@example.com</p>
        </div>
        <ul className={s.tags}>
          <li data-on={got(0, 0.3) ? "" : undefined}>Arrival · {a.time}</li>
          <li data-on={got(0, 0.55) ? "" : undefined}>Diet · {d.label}</li>
          <li data-on={got(0, 0.8) ? "" : undefined}>Room · {r.pref}</li>
        </ul>
        <p className={s.aside} data-on={got(0, 0.95) ? "" : undefined}>
          Reply sent 10:30, eighteen minutes later, with a direct booking link.
        </p>
      </Page>
    );

  if (i === 1)
    return (
      <Page i={1} date="Mon 8 Feb · 11:04" title="Booked direct, at the total price." lede="The price she sees is the price she pays. Her preferences travel with the reservation, and she checks the box for email herself.">
        <dl className={s.ledger}>
          <div>
            <dt>Reservation</dt>
            <dd>WH-0312 · example</dd>
          </div>
          <div>
            <dt>Stay</dt>
            <dd>Fri 12 – Sun 14 March · 2 nights · 2 guests</dd>
          </div>
          <div>
            <dt>Room</dt>
            <dd>{r.type}</dd>
          </div>
          <div>
            <dt>Rate</dt>
            <dd>
              2 × {money(r.rate)} = <b>{money(2 * r.rate)}</b>, taxes included
            </dd>
          </div>
          <div>
            <dt>Booked direct</dt>
            <dd>Late checkout at 14:00, included · no commission paid</dd>
          </div>
        </dl>
        <ul className={s.tags}>
          <li data-on={got(1, 0.4) ? "" : undefined}>Arrival · {a.time}</li>
          <li data-on={got(1, 0.55) ? "" : undefined}>Diet · {d.label}</li>
          <li data-on={got(1, 0.7) ? "" : undefined}>Room · {r.pref}</li>
        </ul>
      </Page>
    );

  if (i === 2)
    return (
      <Page i={2} date="Fri 5 Mar · 09:00" title="Asking only what isn't known." lede="Seven days out, the pre-arrival note confirms the one detail that changes most. It does not ask about diet or the room again.">
        <div className={s.letter}>
          <p>
            Dear Mrs Hart, we look forward to Friday. You mentioned arriving at about {a.time}: is that still right? Is there anything else we should know?
          </p>
          <p className={s.reply} data-on={got(2, 0.45) ? "" : undefined}>
            Yes, {a.time} still. <Hi on={got(2, 0.75)}>It&apos;s our anniversary, as it happens.</Hi>
          </p>
        </div>
        <ul className={s.tags}>
          <li data-on={got(2, 0.75) ? "" : undefined}>Occasion · Anniversary</li>
          <li data-on="" data-quiet="">
            Not asked: diet, room
          </li>
        </ul>
      </Page>
    );

  if (i === 3)
    return (
      <Page i={3} date="Thu 11 Mar · 15:20" title={`Room ${r.no}, chosen for her.`} lede="Front office assigns the room the day before, against what she asked for in February.">
        <div className={s.roomRow}>
          <Plan r={r} />
          <ul className={s.reasons}>
            {r.reasons.map((t, k) => (
              <li key={t} data-on={portion(3, p) > k ? "" : undefined}>
                {t}
              </li>
            ))}
            <li data-on={p >= 0.95 ? "" : undefined}>Turn-down: an anniversary card from the general manager</li>
          </ul>
        </div>
      </Page>
    );

  if (i === 4) {
    const lines = [`Hart · 2 guests · room ${r.no}`, `Arrival ${a.time}`, a.kitchen, d.kitchen, "Anniversary: a candle on the plate, nothing announced"];
    return (
      <Page i={4} date="Fri 12 Mar · 16:00" title="The kitchen knows before she arrives." lede="The brief is written from her profile, not from memory. The same note reaches the dining room and the night team.">
        <ol className={s.chit}>
          {lines.map((t, k) => (
            <li key={k} data-on={portion(lines.length, p) > k ? "" : undefined}>
              {t}
            </li>
          ))}
        </ol>
      </Page>
    );
  }

  if (i === 5)
    return (
      <Page i={5} date={`${a.day} · ${a.desk}`} title="Recognized at the door." lede="Registration is filled in before she arrives. Nothing she has already told the house is asked again at the desk.">
        <div className={s.desk}>
          <p className={s.greet}>Good evening, Mrs Hart.</p>
          <ul className={s.checks}>
            <li data-on={p >= 0.2 ? "" : undefined}>Room {r.no} ready, keys cut at 16:10</li>
            <li data-on={p >= 0.4 ? "" : undefined}>Registration pre-filled: signature only</li>
            <li data-on={p >= 0.6 ? "" : undefined}>{a.dining}</li>
            <li data-on={p >= 0.8 ? "" : undefined}>Anniversary card placed at turn-down</li>
          </ul>
        </div>
      </Page>
    );

  if (i === 6)
    return (
      <Page i={6} date="Sat 13 Mar · 08:40" title="A request, fulfilled and logged." lede="A message at breakfast: a car to the gallery at ten. The concierge desk takes it, confirms it and writes what it learned back to her profile.">
        <button type="button" className={s.cta} onClick={() => ctx.open("desk")}>
          Open the concierge desk
        </button>
      </Page>
    );

  if (i === 7) {
    const rows: [string, number][] = [[`${r.type}, 2 × ${money(r.rate)}`, 2 * r.rate], [a.folio, a.cost], ...REQS.filter((q) => done[q.id] && q.cost > 0).map((q): [string, number] => [q.title.split(",")[0], q.cost])];
    return (
      <Page i={7} date="Sun 14 Mar · 13:50" title="A folio that adds up." lede="Late checkout, as booked direct. The thank-you note is written by a person and remembers the occasion.">
        <table className={s.folio}>
          <caption className={s.sr}>Folio for the stay</caption>
          <tbody>
            {rows.map(([t, v]) => (
              <tr key={t}>
                <th scope="row">{t}</th>
                <td>{money(v)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total, taxes included</th>
              <td>{money(total)}</td>
            </tr>
          </tfoot>
        </table>
        <p className={s.aside} data-on={p >= 0.6 ? "" : undefined}>
          Thank-you note queued for Mon 15 Mar, signed by the general manager.
        </p>
      </Page>
    );
  }

  if (i === 8) {
    const offers = [`Room ${r.no} is held for Friday 10 to Sunday 12 March`, `arrival at about ${a.time} is noted`, d.letter, "the car to the gallery can wait on Saturday at ten"];
    if (done.picnic) offers.push("a picnic again, if the weather holds");
    if (done.table) offers.push("the same table in town, if you would like it");
    const shown = offers.slice(0, Math.max(1, portion(offers.length, Math.min(1, p * 1.25))));
    const said = shown.length > 1 && shown.length === offers.length ? `${shown.slice(0, -1).join("; ")}; and ${shown[shown.length - 1]}` : shown.join("; ");
    return (
      <Page i={8} date="Mon 10 Jan · 09:30" title="Private client service." lede="She writes again for the next anniversary. Her private client manager answers from the profile: nothing is asked twice.">
        <div className={s.letter} data-private="">
          <p>
            Dear Mrs Hart, how lovely. {said}.
          </p>
          <p className={s.sign}>Clara Moss, private client manager · clara@wrenmoor.example.com</p>
        </div>
        <ul className={s.tags}>
          <li data-on="">Second stay · booked direct</li>
          <li data-on="">Asked again · nothing</li>
        </ul>
      </Page>
    );
  }

  return (
    <Page i={9} date="Every screen" title="The house, on every screen." lede="The editorial site carries the same voice as the letters: the garden front, the rooms and the total price, on a phone and on a large screen.">
      <button type="button" className={s.cta} onClick={() => ctx.open("site")}>
        Compare the editorial site
      </button>
    </Page>
  );
}

function Plan({ r }: { r: (typeof ROOM)[RoomPref] }) {
  const cells = [
    { n: "01", x: 70, y: 12 },
    { n: "02", x: 162, y: 12 },
    { n: "03", x: 254, y: 12 },
    { n: "06", x: 70, y: 82 },
    { n: "05", x: 162, y: 82 },
    { n: "04", x: 254, y: 82 },
  ];
  return (
    <svg className={s.plan} viewBox="0 0 360 160" role="img" aria-label={`Plan of floor ${r.floor}: room ${r.no} is highlighted, on the garden side.`}>
      <rect x="12" y="12" width="334" height="128" className={s.ln} />
      <path d="M70 68H346M70 82H346" className={s.fine} />
      <rect x="20" y="20" width="24" height="24" className={s.ln} />
      <path d="M20 20l24 24M44 20 20 44" className={s.fine} />
      <path d="M20 96h40M20 104h40M20 112h40M20 120h40M20 128h40" className={s.fine} />
      {cells.map((c, k) => (
        <g key={c.n} className={s.cell} data-on={k === r.slot ? "" : undefined}>
          <rect x={c.x} y={c.y} width="92" height="56" />
          <text x={c.x + 46} y={c.y + 33} textAnchor="middle">
            {r.floor}
            {c.n}
          </text>
        </g>
      ))}
      <text x="32" y="60" textAnchor="middle" className={s.planLabel}>
        lift
      </text>
      <text x="208" y="8" textAnchor="middle" className={s.planLabel}>
        street
      </text>
      <text x="208" y="154" textAnchor="middle" className={s.planLabel}>
        garden
      </text>
    </svg>
  );
}

/* ---- Concierge desk ------------------------------------------------------- */

function Desk({ ctx, onFulfil }: { ctx: Ctx; onFulfil: (id: "picnic" | "table") => void }) {
  const { sim, r, d, done } = ctx;
  if (sim.index < 6)
    return (
      <div className={s.deskEmpty}>
        <p className={s.kicker}>
          <span>Concierge desk</span>
          <span>Sat 13 Mar</span>
        </p>
        <p className={s.h}>Mrs Hart is not yet in residence.</p>
        <p className={s.lede}>Her requests reach the desk on Saturday morning, in chapter VII.</p>
        <button type="button" className={s.cta} onClick={() => sim.go(6)}>
          Go to chapter VII
        </button>
      </div>
    );
  const p = sim.index === 6 ? sim.progress : 1;
  const carState = p < 0.3 ? "Received" : p < 0.6 ? "Assigned" : p < 0.85 ? "Confirmed" : "Fulfilled";
  const log: { t: string; text: string; on: boolean }[] = [
    { t: "08:40", text: "Received · car to the gallery at 10:00, by message", on: true },
    { t: "08:42", text: "Assigned · T. Vale, concierge", on: p >= 0.3 },
    { t: "08:51", text: "Confirmed · car booked, guest told by message", on: p >= 0.6 },
    { t: "08:52", text: "Logged to profile · prefers morning outings", on: p >= 0.85 },
    { t: "09:05", text: `Picnic for two · ${d.note}, from the profile · £58`, on: done.picnic },
    { t: "09:12", text: `Table in town · 20:00 · ${d.note} and the anniversary noted with the restaurant`, on: done.table },
  ];
  return (
    <div className={s.deskView}>
      <div className={s.deskHead}>
        <p className={s.kicker}>
          <span>Concierge desk</span>
          <span>Sat 13 Mar · in residence: Hart, room {r.no}</span>
        </p>
      </div>
      <ul className={s.reqs} aria-label="Requests">
        {REQS.map((q) => {
          const state = q.id === "car" ? carState : done[q.id] ? "Fulfilled" : "Open";
          return (
            <li key={q.id} data-state={state}>
              <p className={s.reqTitle}>{q.title}</p>
              <p className={s.reqMeta}>
                {q.team} · {q.cost ? money(q.cost) : "billed by the restaurant"}
              </p>
              <span className={s.pill}>{state}</span>
              {q.id !== "car" && (
                <button type="button" className={s.fulfil} disabled={done[q.id]} onClick={() => onFulfil(q.id as "picnic" | "table")} aria-label={`Fulfil: ${q.title}`}>
                  {done[q.id] ? "Logged" : "Fulfil"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className={s.log} tabIndex={0} role="region" aria-label="Desk log (scrollable)">
        <p className={s.logHead}>Desk log</p>
        <ol>
          {log.map((l) => (
            <li key={l.t} data-on={l.on ? "" : undefined}>
              <span className={s.logT}>{l.t}</span>
              <span className={s.logX}>{l.on ? l.text : "Awaiting fulfillment"}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---- Guest profile ---------------------------------------------------------- */

function Profile({ ctx }: { ctx: Ctx }) {
  const { sim, a, d, r, got, done } = ctx;
  const rows: { k: string; v: string; known: boolean; from: number; to: number[] }[] = [
    { k: "Arrival", v: got(2, 0.45) ? `${a.time}, confirmed` : a.time, known: got(0, 0.3), from: 0, to: [1, 4, 5, 8] },
    { k: "Diet", v: d.label, known: got(0, 0.55), from: 0, to: [1, 4, ...(done.picnic || done.table ? [6] : []), 8] },
    { k: "Room", v: sim.index >= 3 ? `${r.pref} → ${r.no}` : r.pref, known: got(0, 0.8), from: 0, to: [1, 3, 8] },
    { k: "Occasion", v: "Anniversary, 12 March", known: got(2, 0.75), from: 2, to: [3, 4, 5, ...(done.table ? [6] : []), 8] },
    { k: "Outings", v: "Mornings", known: got(6, 0.85), from: 6, to: [8] },
  ];
  const logged = (done.car ? 1 : 0) + (done.picnic ? 1 : 0) + (done.table ? 1 : 0);
  const stay = sim.index < 5 ? "First stay, booked" : sim.index < 7 ? "In residence" : sim.index < 8 ? "One stay" : "One stay · return booked";
  return (
    <aside className={s.card} aria-label="Guest profile">
      <p className={s.cardKicker}>Guest profile</p>
      <p className={s.cardName}>Eleanor Hart</p>
      <p className={s.cardMeta}>{stay}</p>
      <ul className={s.prefs}>
        {rows.map((row) => (
          <li key={row.k} data-known={row.known ? "" : undefined}>
            <span className={s.prefK}>{row.k}</span>
            <span className={s.prefV}>{row.known ? row.v : "Not yet known"}</span>
            <span className={s.prefTrail}>
              {row.known ? (
                <>
                  Noted {ROMAN[row.from]} · used{" "}
                  {row.to.map((t) => (
                    <i key={t} data-on={sim.index >= t ? "" : undefined}>
                      {ROMAN[t]}
                    </i>
                  ))}
                </>
              ) : (
                " "
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className={s.cardFoot}>
        Requests logged: {logged} · email consent given in II · service notes seen by staff only
      </p>
    </aside>
  );
}

/* ---- Editorial site ------------------------------------------------------------ */

function Site({ r, focus, setFocus }: { r: (typeof ROOM)[RoomPref]; focus: Focus; setFocus: (f: Focus) => void }) {
  const n = SITE_NOTES[focus];
  const total = `${money(2 * r.rate)} total`;
  const rooms = (Object.keys(ROOM) as RoomPref[]).map((k) => ROOM[k]);
  return (
    <div className={s.site} data-focus={focus}>
      <div className={s.siteHead}>
        <p className={s.kicker}>
          <span>The editorial site</span>
          <span>One page, two screens</span>
        </p>
        <Choice label="Compare" value={focus} onChange={setFocus} options={(Object.keys(SITE_NOTES) as Focus[]).map((k) => ({ id: k, label: SITE_NOTES[k].label }))} />
      </div>
      <div className={s.devices}>
        <div className={s.large} role="img" aria-label={`Large screen: the Wrenmoor House site with the ${n.label.toLowerCase()} highlighted.`}>
          <div className={s.screen}>
            <div className={s.wNav}>
              <b>Wrenmoor House</b>
              <span>Rooms · Dining · The garden · Journal</span>
              <em data-z="reserve">Reserve · {total}</em>
            </div>
            <div className={s.wOpen} data-z="opening">
              <Facade highlight={null} />
              <p>A quiet house on the garden square.</p>
            </div>
            <div className={s.wRooms} data-z="rooms">
              {rooms.map((x) => (
                <span key={x.no}>
                  <i />
                  {x.type}
                  <small>from {money(x.rate)}</small>
                </span>
              ))}
            </div>
          </div>
          <span className={s.stand} />
        </div>
        <div className={s.phone} role="img" aria-label={`Phone: the same site with the ${n.label.toLowerCase()} highlighted.`}>
          <div className={s.pScreen}>
            <div className={s.pNav}>
              <b>Wrenmoor</b>
              <span aria-hidden="true">≡</span>
            </div>
            <div className={s.pOpen} data-z="opening">
              <div className={s.crop}>
                <Facade highlight={null} />
              </div>
              <p>A quiet house on the garden square.</p>
            </div>
            <div className={s.pRooms} data-z="rooms">
              <span>
                <i />
                {rooms[0].type}
                <small>from {money(rooms[0].rate)}</small>
              </span>
              <span>
                <i />
                {rooms[1].type}
              </span>
            </div>
            <div className={s.pBar} data-z="reserve">
              <span>12–14 Mar · {total}</span>
              <em>Reserve</em>
            </div>
          </div>
        </div>
      </div>
      <dl className={s.notes} aria-live="polite">
        <div>
          <dt>Large screen</dt>
          <dd>{n.large}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{n.phone}</dd>
        </div>
      </dl>
    </div>
  );
}
