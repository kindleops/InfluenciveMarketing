/*
 * The front-end demo's script: the files a developer edits, version by
 * version, and the beats that tie each edit to what changes in the preview.
 * The app is the front desk for Hollowmere, a fictional group of country
 * house hotels: today's arrivals, the stay, the room and the car that meets
 * the train. Every name, room and number here is invented.
 */
import type { Beat } from "../live/hooks";

export type Theme = "paper" | "obsidian";
export type FileId = "desk" | "tokens" | "stay" | "css";

export const FILES: Record<FileId, { name: string; lang: "tsx" | "css" }> = {
  desk: { name: "FrontDesk.tsx", lang: "tsx" },
  tokens: { name: "tokens.ts", lang: "tsx" },
  stay: { name: "StayPanel.tsx", lang: "tsx" },
  css: { name: "desk.css", lang: "css" },
};
export const TAB_ORDER: FileId[] = ["desk", "tokens", "stay", "css"];

const D1 = [
  `import { Shell } from "@hm/ui";`,
  ``,
  `export function FrontDesk() {`,
  `  return (`,
  `    <Shell title="Arrivals">`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D2 = [
  `import { Shell, Rail, Header } from "@hm/ui";`,
  `import { ArrivalList } from "./ArrivalList";`,
  `import { fixtures } from "./fixtures";`,
  ``,
  `export function FrontDesk() {`,
  `  return (`,
  `    <Shell title="Arrivals">`,
  `      <Rail active="arrivals" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <ArrivalList stays={fixtures} />`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D3 = [
  `import { Shell, Rail, Header } from "@hm/ui";`,
  `import { ArrivalList } from "./ArrivalList";`,
  `import { StayPanel } from "./StayPanel";`,
  `import { fixtures } from "./fixtures";`,
  ``,
  `export function FrontDesk() {`,
  `  return (`,
  `    <Shell title="Arrivals" layout="split">`,
  `      <Rail active="arrivals" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <ArrivalList stays={fixtures} />`,
  `      <StayPanel />`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D4 = [
  `import { Shell, Rail, Header } from "@hm/ui";`,
  `import { ArrivalList } from "./ArrivalList";`,
  `import { StayPanel } from "./StayPanel";`,
  `import { useStays } from "./data";`,
  ``,
  `export function FrontDesk() {`,
  `  const stays = useStays();`,
  ``,
  `  return (`,
  `    <Shell title="Arrivals" layout="split">`,
  `      <Rail active="arrivals" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <ArrivalList stays={stays} />`,
  `      <StayPanel />`,
  `    </Shell>`,
  `  );`,
  `}`,
];
export const D5 = [
  `import { Shell, Rail, Header } from "@hm/ui";`,
  `import { ArrivalList } from "./ArrivalList";`,
  `import { StayPanel } from "./StayPanel";`,
  `import { useStays, useBookingFeed } from "./data";`,
  ``,
  `export function FrontDesk() {`,
  `  const stays = useStays();`,
  `  useBookingFeed(stays.mutate);`,
  ``,
  `  return (`,
  `    <Shell title="Arrivals" layout="split">`,
  `      <Rail active="arrivals" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <ArrivalList stays={stays} />`,
  `      <StayPanel />`,
  `    </Shell>`,
  `  );`,
  `}`,
];

const tokens = (t: Theme | null) => [
  `// tokens.ts · one source for every viewport`,
  `export const tokens = defineTokens({`,
  `  surface: ${t ? `"${t}"` : `"none"`},`,
  `  ink: ${t ? (t === "paper" ? `"#1d1a16"` : `"#efe9dd"`) : `"inherit"`},`,
  `  accent: ${t ? (t === "paper" ? `"#9a4b2c"` : `"#e08a63"`) : `"inherit"`},`,
  `  radius: ${t ? 12 : 0},`,
  `  serif: ${t ? `"Newsreader"` : `"system-ui"`},`,
  `  sans: ${t ? `"Inter"` : `"system-ui"`},`,
  `});`,
];

const J0 = [
  `export function StayPanel() {`,
  `  const stay = useSelectedStay();`,
  `  const cars = useNearestCars(stay);`,
  `  if (!stay) return <EmptyState />;`,
  ``,
  `  return (`,
  `    <Panel title={stay.room} meta={stay.guest}>`,
  `      <RoomImage room={stay.room} />`,
  `      <TransferMap car={cars[0]} stay={stay} />`,
  `      <CarChoice cars={cars} />`,
  `      <Button>`,
  `        Send {cars[0].name}`,
  `      </Button>`,
  `    </Panel>`,
  `  );`,
  `}`,
];
const J1 = [
  `export function StayPanel() {`,
  `  const stay = useSelectedStay();`,
  `  const cars = useNearestCars(stay);`,
  `  const send = useDispatch({ optimistic: true });`,
  `  if (!stay) return <EmptyState />;`,
  ``,
  `  return (`,
  `    <Panel title={stay.room} meta={stay.guest}>`,
  `      <RoomImage room={stay.room} />`,
  `      <TransferMap car={cars[0]} stay={stay} />`,
  `      <CarChoice cars={cars} />`,
  `      <Button onClick={() => send(stay, cars[0])}>`,
  `        Send {cars[0].name}`,
  `      </Button>`,
  `    </Panel>`,
  `  );`,
  `}`,
];

const C0 = [
  `.shell {`,
  `  display: grid;`,
  `  grid-template-rows: auto 1fr;`,
  `}`,
  ``,
  `.board {`,
  `  display: grid;`,
  `  grid-template-columns: 300px 1fr;`,
  `}`,
];
const C1 = [
  `.shell {`,
  `  display: grid;`,
  `  grid-template-rows: auto 1fr;`,
  `  container-type: inline-size;`,
  `}`,
  ``,
  `.board {`,
  `  display: grid;`,
  `  grid-template-columns: 300px 1fr;`,
  `}`,
  ``,
  `@container (width < 480px) {`,
  `  .board { grid-template-columns: 1fr; }`,
  `  .stay { display: none; }`,
  `  .rail { position: fixed; inset: auto 0 0; }`,
  `}`,
];

/** Components the preview can point at; each has a line of code that makes it. */
export type Comp = "Shell" | "Rail" | "Header" | "ArrivalList" | "StayPanel" | "Theme" | "Send" | "Phone" | "Feed";

export type Link = {
  /** A substring of the line that produces the component. */
  sub: string;
  comp: Comp;
  /** When the link lights: as the line is typed, or once the save lands. */
  on: "typed" | "saved";
};

export type Step = Beat & {
  label: string;
  short: string;
  file: FileId;
  from: (t: Theme) => string[];
  to: (t: Theme) => string[];
  /** Typing window inside the beat (0..1). */
  w: [number, number];
  /** Simulated hot-reload time shown after the save. */
  ms: number;
  links: Link[];
};

export const STEPS: Step[] = [
  { id: "result", label: "The finished app, then rewound", short: "Result", dur: 6.4, file: "desk", from: () => D5, to: () => D5, w: [0, 0], ms: 0, links: [] },
  { id: "code", label: "Code is written", short: "Code", dur: 5, file: "desk", from: () => [], to: () => D1, w: [0.06, 0.56], ms: 112, links: [{ sub: "<Shell", comp: "Shell", on: "saved" }] },
  {
    id: "compose", label: "Components assemble", short: "Compose", dur: 6, file: "desk", from: () => D1, to: () => D2, w: [0.06, 0.62], ms: 64,
    links: [
      { sub: "<Rail", comp: "Rail", on: "typed" },
      { sub: "<Header", comp: "Header", on: "typed" },
      { sub: "<ArrivalList", comp: "ArrivalList", on: "typed" },
    ],
  },
  { id: "tokens", label: "Tokens style both viewports", short: "Tokens", dur: 5.4, file: "tokens", from: () => tokens(null), to: (t) => tokens(t), w: [0.08, 0.52], ms: 91, links: [{ sub: "surface", comp: "Theme", on: "saved" }] },
  { id: "layout", label: "The layout splits", short: "Layout", dur: 4.8, file: "desk", from: () => D2, to: () => D3, w: [0.08, 0.46], ms: 58, links: [{ sub: "<StayPanel", comp: "StayPanel", on: "saved" }] },
  { id: "data", label: "Data loads", short: "Data", dur: 6, file: "desk", from: () => D3, to: () => D4, w: [0.06, 0.44], ms: 77, links: [{ sub: "useStays()", comp: "ArrivalList", on: "saved" }] },
  { id: "interact", label: "Sending a car works", short: "Interact", dur: 8, file: "stay", from: () => J0, to: () => J1, w: [0.04, 0.32], ms: 69, links: [{ sub: "onClick", comp: "Send", on: "saved" }] },
  { id: "responsive", label: "The phone layout follows", short: "Responsive", dur: 7, file: "css", from: () => C0, to: () => C1, w: [0.06, 0.58], ms: 83, links: [{ sub: "@container", comp: "Phone", on: "saved" }] },
  { id: "live", label: "Live, checked, in sync", short: "Live", dur: 7.5, file: "desk", from: () => D4, to: () => D5, w: [0.06, 0.3], ms: 72, links: [{ sub: "useBookingFeed(", comp: "Feed", on: "saved" }] },
];

export const S = Object.fromEntries(STEPS.map((x, k) => [x.id, k])) as Record<string, number>;

/** The opening beat sweeps these lines of the finished file, one component at a time. */
export const SWEEP: { sub: string; comp: Comp }[] = [
  { sub: "<Shell", comp: "Shell" },
  { sub: "<Rail", comp: "Rail" },
  { sub: "<Header", comp: "Header" },
  { sub: "<ArrivalList", comp: "ArrivalList" },
  { sub: "<StayPanel", comp: "StayPanel" },
];

/* ---- The app's data ------------------------------------------------------ */

export type Status = "needscar" | "enroute" | "checkedin" | "ready";
export type Art = "boathouse" | "orchard" | "fell" | "library" | "heron" | "garden" | "wren";
export type Stay = { id: string; guest: string; room: string; art: Art; at: string; party: number; nights: number; status: Status; car?: string; from: string };

export const STAYS: Stay[] = [
  { id: "S-2041", guest: "Halvorsen party", room: "The Boathouse", art: "boathouse", at: "15:40", party: 3, nights: 2, status: "needscar", from: "Kelso station" },
  { id: "S-2036", guest: "R. Ashdown", room: "Orchard Room", art: "orchard", at: "12:30", party: 2, nights: 3, status: "checkedin", from: "Own car" },
  { id: "S-2038", guest: "Okafor & Lind", room: "Fell View", art: "fell", at: "14:05", party: 2, nights: 1, status: "enroute", car: "1", from: "Kelso station" },
  { id: "S-2039", guest: "M. Lindqvist", room: "The Library", art: "library", at: "16:15", party: 1, nights: 4, status: "ready", from: "Own car" },
  { id: "S-2040", guest: "Marchetti family", room: "Heron Loft", art: "heron", at: "17:30", party: 4, nights: 2, status: "ready", from: "Airport" },
  { id: "S-2043", guest: "J. Tennant", room: "Walled Garden", art: "garden", at: "19:00", party: 2, nights: 2, status: "needscar", from: "Kelso station" },
];
export const LIVE_STAY: Stay = { id: "S-2044", guest: "Varga party", room: "The Wren Room", art: "wren", at: "18:20", party: 2, nights: 1, status: "needscar", from: "Kelso station" };

export const STATUS_LABEL: Record<Status, string> = { needscar: "Needs a car", enroute: "Car on its way", checkedin: "Checked in", ready: "Room ready" };
