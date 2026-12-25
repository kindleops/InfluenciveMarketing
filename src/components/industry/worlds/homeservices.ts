/*
 * One morning at a fictional heating and plumbing company. Every time, every
 * minute behind the wheel and every dollar on the board comes from this one
 * schedule (plan, stops, lanes), so the map, the day and the words agree.
 */
export type TechId = "dana" | "marco" | "priya";
type Pt = [number, number]; // avenue, street: jobs stand at the corners
type Skill = "Heating" | "Plumbing";
type Job = {
  id: string;
  name: string;
  work: string;
  at: Pt;
  dur: number;
  win: [number, number];
  skill: Skill;
  price: number;
};
type Plan = Record<TechId, string[]>;
type Stop = {
  id: string;
  from: Pt;
  drive: number;
  depart: number;
  arrive: number;
  start: number;
  end: number;
};
export type Lane = { stops: Stop[]; back: number; drive: number };
export type Lanes = Record<TechId, Lane>;
export type Emergency = "heat" | "pipe";

/** Minutes from 8:00 to 4:00. */
export const DAY = 480;
export const TECHS: { id: TechId; name: string; trade: string }[] = [
  { id: "dana", name: "Dana", trade: "Heating" },
  { id: "marco", name: "Marco", trade: "Plumbing" },
  { id: "priya", name: "Priya", trade: "Both trades" },
];
export const DEPOT: Pt = [0, 3];
export const X = (c: number) => 30 + 70 * c;
export const Y = (r: number) => 30 + 60 * r;
/** Seven minutes a block from east to west, six from north to south. */
const mins = (a: Pt, b: Pt) =>
  Math.abs(a[0] - b[0]) * 7 + Math.abs(a[1] - b[1]) * 6;
/** One working day, so no am or pm. */
export const hour = (m: number) => ((7 + Math.floor(m / 60)) % 12) + 1;
export const hhmm = (m: number) =>
  `${hour(m)}:${String(Math.floor(m) % 60).padStart(2, "0")}`;
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function plan(p: Plan): Lanes {
  const out = {} as Lanes;
  for (const t of TECHS) {
    let at: Pt = DEPOT;
    let clock = 0;
    const stops: Stop[] = [];
    for (const id of p[t.id]) {
      const j = JOBS[id];
      const drive = mins(at, j.at);
      const start = Math.max(clock + drive, j.win[0]);
      stops.push({
        id,
        from: at,
        drive,
        depart: clock,
        arrive: clock + drive,
        start,
        end: start + j.dur,
      });
      clock = start + j.dur;
      at = j.at;
    }
    const back = mins(at, DEPOT);
    out[t.id] = {
      stops,
      back,
      drive: stops.reduce((a, x) => a + x.drive, 0) + back,
    };
  }
  return out;
}
export const driving = (l: Lanes) =>
  TECHS.reduce((a, t) => a + l[t.id].drive, 0);
export function findStop(l: Lanes, id: string) {
  for (const t of TECHS) {
    const st = l[t.id].stops.find((x) => x.id === id);
    if (st) return { tech: t, st };
  }
}

/** Where a van is at a minute of the day, along the streets: east to west first. */
export function vanAt(lane: Lane, t: number) {
  const leg = (a: Pt, b: Pt, f: number) => {
    const [dx, dy] = [X(b[0]) - X(a[0]), Y(b[1]) - Y(a[1])];
    const d = (Math.abs(dx) + Math.abs(dy)) * Math.max(0, Math.min(1, f));
    return d <= Math.abs(dx)
      ? { x: X(a[0]) + Math.sign(dx) * d, y: Y(a[1]) }
      : { x: X(b[0]), y: Y(a[1]) + Math.sign(dy) * (d - Math.abs(dx)) };
  };
  for (const st of lane.stops)
    if (t < st.end)
      return leg(
        st.from,
        JOBS[st.id].at,
        (t - st.depart) / Math.max(1, st.drive),
      );
  const last = lane.stops[lane.stops.length - 1];
  return leg(JOBS[last.id].at, DEPOT, (t - last.end) / lane.back);
}

/** The streets a lane takes, laid like pipe: straight runs and bent elbows. `off` keeps three of them side by side. */
export function pipe(lane: Lane, off: number) {
  const pts: Pt[] = [];
  const put = (x: number, y: number) => {
    const p: Pt = [x + off, y + off];
    const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]] as (
      Pt | undefined
    )[];
    if (b && b[0] === p[0] && b[1] === p[1]) return;
    // One straight run stays one run.
    if (
      a &&
      b &&
      ((a[0] === b[0] && b[0] === p[0] && (b[1] - a[1]) * (p[1] - b[1]) > 0) ||
        (a[1] === b[1] && b[1] === p[1] && (b[0] - a[0]) * (p[0] - b[0]) > 0))
    )
      pts.pop();
    pts.push(p);
  };
  let at = DEPOT;
  put(X(at[0]), Y(at[1]));
  for (const next of [...lane.stops.map((x) => JOBS[x.id].at), DEPOT]) {
    put(X(next[0]), Y(at[1]));
    put(X(next[0]), Y(next[1]));
    at = next;
  }
  const R = 7;
  const toward = (a: Pt, b: Pt) =>
    `${a[0] + Math.sign(b[0] - a[0]) * R} ${a[1] + Math.sign(b[1] - a[1]) * R}`;
  return pts
    .map((p, i) =>
      i === 0
        ? `M${p.join(" ")}`
        : i === pts.length - 1
          ? `L${p.join(" ")}`
          : `L${toward(p, pts[i - 1])}Q${p.join(" ")} ${toward(p, pts[i + 1])}`,
    )
    .join("");
}

/* ---- The jobs, all invented ------------------------------------------------- */
/** When the emergency calls: 10:12. */
export const CALL = 132;
export const JOBS: Record<string, Job> = {
  okafor: {
    id: "okafor",
    name: "Okafor",
    work: "Furnace tune-up",
    at: [2, 3],
    dur: 60,
    win: [0, 120],
    skill: "Heating",
    price: 129,
  },
  brandt: {
    id: "brandt",
    name: "Brandt",
    work: "Heat pump repair",
    at: [3, 2],
    dur: 60,
    win: [60, 180],
    skill: "Heating",
    price: 285,
  },
  alvarez: {
    id: "alvarez",
    name: "Alvarez",
    work: "Furnace tune-up",
    at: [5, 1],
    dur: 60,
    win: [120, 240],
    skill: "Heating",
    price: 129,
  },
  nguyen: {
    id: "nguyen",
    name: "Nguyen",
    work: "Thermostat install",
    at: [4, 3],
    dur: 45,
    win: [300, 420],
    skill: "Heating",
    price: 245,
  },
  hollis: {
    id: "hollis",
    name: "Hollis",
    work: "Drain clearing",
    at: [1, 1],
    dur: 60,
    win: [0, 120],
    skill: "Plumbing",
    price: 189,
  },
  ferreira: {
    id: "ferreira",
    name: "Ferreira",
    work: "Water heater replacement",
    at: [2, 0],
    dur: 150,
    win: [60, 180],
    skill: "Plumbing",
    price: 1840,
  },
  kowalski: {
    id: "kowalski",
    name: "Kowalski",
    work: "Leak repair",
    at: [4, 0],
    dur: 60,
    win: [300, 420],
    skill: "Plumbing",
    price: 165,
  },
  mensah: {
    id: "mensah",
    name: "Mensah",
    work: "Boiler service",
    at: [1, 2],
    dur: 75,
    win: [0, 120],
    skill: "Heating",
    price: 175,
  },
  duarte: {
    id: "duarte",
    name: "Duarte",
    work: "Low pressure diagnosis",
    at: [3, 1],
    dur: 45,
    win: [60, 180],
    skill: "Plumbing",
    price: 145,
  },
  haddad: {
    id: "haddad",
    name: "Haddad",
    work: "Tankless heater flush",
    at: [4, 2],
    dur: 60,
    win: [180, 300],
    skill: "Plumbing",
    price: 160,
  },
  lindgren: {
    id: "lindgren",
    name: "Lindgren",
    work: "Heat pump service",
    at: [5, 2],
    dur: 60,
    win: [240, 360],
    skill: "Heating",
    price: 195,
  },
  esposito: {
    id: "esposito",
    name: "Esposito",
    work: "No heat",
    at: [3, 3],
    dur: 90,
    win: [CALL, CALL + 120],
    skill: "Heating",
    price: 412,
  },
  quinn: {
    id: "quinn",
    name: "Quinn",
    work: "Burst pipe",
    at: [3, 0],
    dur: 90,
    win: [CALL, CALL + 120],
    skill: "Plumbing",
    price: 390,
  },
};

export const NEW_JOBS = ["ferreira", "alvarez", "duarte"];
const PRE: Plan = {
  dana: ["okafor", "brandt", "nguyen"],
  marco: ["hollis", "kowalski"],
  priya: ["mensah", "haddad", "lindgren"],
};
const BASE: Plan = {
  dana: ["okafor", "brandt", "alvarez", "nguyen"],
  marco: ["hollis", "ferreira", "kowalski"],
  priya: ["mensah", "duarte", "haddad", "lindgren"],
};
export const L_PRE = plan(PRE);
export const L_BASE = plan(BASE);
export const BASE_IDS = Object.values(BASE).flat();

type Said = {
  label: string;
  job: string;
  plan: Plan;
  call: string;
  asked: string;
  back: string;
  done: string;
};
const emergency = (e: Said) => {
  const lanes = plan(e.plan);
  const { tech, st } = findStop(lanes, e.job)!;
  const moved = BASE_IDS.filter(
    (id) => findStop(lanes, id)!.tech !== findStop(L_BASE, id)!.tech,
  ).map((id) => ({ name: JOBS[id].name, to: findStop(lanes, id)!.tech.name }));
  const later = BASE_IDS.filter(
    (id) =>
      findStop(lanes, id)!.tech === findStop(L_BASE, id)!.tech &&
      findStop(lanes, id)!.st.start !== findStop(L_BASE, id)!.st.start,
  ).map((id) => JOBS[id].name);
  return { ...e, lanes, tech, st, moved, later };
};
export const EMERGENCIES: Record<Emergency, ReturnType<typeof emergency>> = {
  heat: emergency({
    label: "No heat",
    job: "esposito",
    plan: {
      dana: ["okafor", "brandt", "esposito", "nguyen"],
      marco: ["hollis", "ferreira", "kowalski"],
      priya: ["mensah", "duarte", "alvarez", "haddad", "lindgren"],
    },
    call: "Esposito has no heat",
    asked:
      "None since six this morning, and it is 56 degrees indoors. Whether it smells of gas was asked first.",
    back: "The heat is back on",
    done: "A failed igniter, replaced from the stock in the van.",
  }),
  pipe: emergency({
    label: "Burst pipe",
    job: "quinn",
    plan: {
      dana: ["okafor", "brandt", "alvarez", "nguyen"],
      marco: ["hollis", "ferreira", "kowalski"],
      priya: ["mensah", "duarte", "quinn", "haddad", "lindgren"],
    },
    call: "Quinn has a burst pipe",
    asked:
      "It is under the kitchen sink, and the floor is wet. The water was shut off at the main during the call.",
    back: "The pipe holds again",
    done: "A split supply line, cut out, joined again and tested under pressure.",
  }),
};

/** Map blocks between the streets: [column, row, kind]. */
export const BLOCKS: [number, number, "homes" | "park" | "school" | "plain"][] =
  [
    [0, 0, "homes"],
    [1, 0, "homes"],
    [2, 0, "park"],
    [3, 0, "homes"],
    [4, 0, "homes"],
    [0, 1, "homes"],
    [1, 1, "school"],
    [2, 1, "homes"],
    [3, 1, "homes"],
    [4, 1, "plain"],
    [0, 2, "plain"],
    [1, 2, "homes"],
    [2, 2, "homes"],
    [3, 2, "park"],
    [4, 2, "homes"],
  ];
