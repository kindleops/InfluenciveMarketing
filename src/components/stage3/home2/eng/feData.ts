/*
 * The front-end demo's script: the files a developer edits, version by
 * version, and the beats that tie each edit to what changes in the preview.
 * The app is a dispatch console for Halden, a fictional field-service firm.
 * Every name and number here is invented.
 */
import type { Beat } from "../live/hooks";

export type Theme = "paper" | "obsidian";
export type FileId = "dispatch" | "tokens" | "detail" | "css";

export const FILES: Record<FileId, { name: string; lang: "tsx" | "css" }> = {
  dispatch: { name: "Dispatch.tsx", lang: "tsx" },
  tokens: { name: "tokens.ts", lang: "tsx" },
  detail: { name: "JobDetail.tsx", lang: "tsx" },
  css: { name: "dispatch.css", lang: "css" },
};
export const TAB_ORDER: FileId[] = ["dispatch", "tokens", "detail", "css"];

const D1 = [
  `import { Shell } from "@halden/ui";`,
  ``,
  `export function Dispatch() {`,
  `  return (`,
  `    <Shell title="Dispatch">`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D2 = [
  `import { Shell, Rail, Header } from "@halden/ui";`,
  `import { JobList } from "./JobList";`,
  ``,
  `export function Dispatch() {`,
  `  return (`,
  `    <Shell title="Dispatch">`,
  `      <Rail active="dispatch" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <JobList jobs={[]} />`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D3 = [
  `import { Shell, Rail, Header } from "@halden/ui";`,
  `import { JobList } from "./JobList";`,
  `import { JobDetail } from "./JobDetail";`,
  ``,
  `export function Dispatch() {`,
  `  return (`,
  `    <Shell title="Dispatch" layout="split">`,
  `      <Rail active="dispatch" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <JobList jobs={[]} />`,
  `      <JobDetail />`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D4 = [
  `import { Shell, Rail, Header } from "@halden/ui";`,
  `import { JobList } from "./JobList";`,
  `import { JobDetail } from "./JobDetail";`,
  `import { useJobs } from "./data";`,
  ``,
  `export function Dispatch() {`,
  `  const { jobs, loading } = useJobs();`,
  ``,
  `  return (`,
  `    <Shell title="Dispatch" layout="split">`,
  `      <Rail active="dispatch" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <JobList jobs={jobs} loading={loading} />`,
  `      <JobDetail />`,
  `    </Shell>`,
  `  );`,
  `}`,
];
const D5 = [
  `import { Shell, Rail, Header } from "@halden/ui";`,
  `import { JobList } from "./JobList";`,
  `import { JobDetail } from "./JobDetail";`,
  `import { useJobs, useJobFeed } from "./data";`,
  ``,
  `export function Dispatch() {`,
  `  const { jobs, loading, mutate } = useJobs();`,
  `  useJobFeed(mutate);`,
  ``,
  `  return (`,
  `    <Shell title="Dispatch" layout="split">`,
  `      <Rail active="dispatch" />`,
  `      <Header day="Tue 15 Dec" />`,
  `      <JobList jobs={jobs} loading={loading} />`,
  `      <JobDetail />`,
  `    </Shell>`,
  `  );`,
  `}`,
];

const tokens = (t: Theme | null) => [
  `// tokens.ts · one source for every viewport`,
  `export const tokens = defineTokens({`,
  `  surface: ${t ? `"${t}"` : `"none"`},`,
  `  ink: ${t ? (t === "paper" ? `"#111214"` : `"#ecebe6"`) : `"inherit"`},`,
  `  accent: ${t ? `"#2f5bff"` : `"inherit"`},`,
  `  radius: ${t ? 14 : 0},`,
  `  font: ${t ? `"Archivo Variable"` : `"system-ui"`},`,
  `});`,
];

const J0 = [
  `export function JobDetail() {`,
  `  const job = useSelectedJob();`,
  `  const crews = useNearestCrews(job);`,
  `  if (!job) return <EmptyState />;`,
  ``,
  `  return (`,
  `    <Panel title={job.title} meta={job.site}>`,
  `      <RouteMap from={crews[0]} to={job.site} />`,
  `      <CrewList crews={crews} />`,
  `      <Button>`,
  `        Assign {crews[0].name}`,
  `      </Button>`,
  `    </Panel>`,
  `  );`,
  `}`,
];
const J1 = [
  `export function JobDetail() {`,
  `  const job = useSelectedJob();`,
  `  const crews = useNearestCrews(job);`,
  `  const assign = useAssign({ optimistic: true });`,
  `  if (!job) return <EmptyState />;`,
  ``,
  `  return (`,
  `    <Panel title={job.title} meta={job.site}>`,
  `      <RouteMap from={crews[0]} to={job.site} />`,
  `      <CrewList crews={crews} />`,
  `      <Button onClick={() => assign(job, crews[0])}>`,
  `        Assign {crews[0].name}`,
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
  `  grid-template-columns: 290px 1fr;`,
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
  `  grid-template-columns: 290px 1fr;`,
  `}`,
  ``,
  `@container (width < 480px) {`,
  `  .board { grid-template-columns: 1fr; }`,
  `  .detail { display: none; }`,
  `  .rail { position: fixed; inset: auto 0 0; }`,
  `}`,
];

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
};

export const STEPS: Step[] = [
  { id: "code", label: "Code is written", short: "Code", dur: 6.5, file: "dispatch", from: () => [], to: () => D1, w: [0.08, 0.6], ms: 112 },
  { id: "compose", label: "Components assemble", short: "Compose", dur: 6, file: "dispatch", from: () => D1, to: () => D2, w: [0.08, 0.6], ms: 64 },
  { id: "tokens", label: "Tokens style both viewports", short: "Tokens", dur: 5.5, file: "tokens", from: () => tokens(null), to: (t) => tokens(t), w: [0.1, 0.56], ms: 91 },
  { id: "layout", label: "The layout splits", short: "Layout", dur: 4.8, file: "dispatch", from: () => D2, to: () => D3, w: [0.1, 0.48], ms: 58 },
  { id: "data", label: "Data loads", short: "Data", dur: 6, file: "dispatch", from: () => D3, to: () => D4, w: [0.06, 0.44], ms: 77 },
  { id: "interact", label: "Assigning a crew works", short: "Interact", dur: 8, file: "detail", from: () => J0, to: () => J1, w: [0.04, 0.34], ms: 69 },
  { id: "responsive", label: "The phone layout follows", short: "Responsive", dur: 7, file: "css", from: () => C0, to: () => C1, w: [0.06, 0.6], ms: 83 },
  { id: "live", label: "Live, checked, in sync", short: "Live", dur: 7.5, file: "dispatch", from: () => D4, to: () => D5, w: [0.06, 0.3], ms: 72 },
];

/* ---- The app's data ------------------------------------------------------ */

export type Status = "unassigned" | "enroute" | "onsite" | "scheduled";
export type Job = { id: string; title: string; site: string; at: string; status: Status; crew?: string; urgent?: boolean };

export const JOBS: Job[] = [
  { id: "J-2041", title: "Chiller fault, unit 4", site: "Varnholt depot · Bay 4", at: "09:30", status: "unassigned", urgent: true },
  { id: "J-2036", title: "Lift inspection", site: "Corvane House", at: "08:00", status: "onsite", crew: "D" },
  { id: "J-2038", title: "Boiler service", site: "Lumen Studios", at: "10:00", status: "enroute", crew: "A" },
  { id: "J-2039", title: "Door closer refit", site: "Brindlemoor Library", at: "11:30", status: "scheduled", crew: "C" },
  { id: "J-2040", title: "Lighting survey", site: "Halden Quay, unit 2", at: "13:00", status: "scheduled", crew: "A" },
  { id: "J-2043", title: "Leak under sink", site: "12 Fenwick Row", at: "15:00", status: "unassigned" },
];
export const LIVE_JOB: Job = { id: "J-2044", title: "Freezer alarm", site: "Corvane Market", at: "12:10", status: "unassigned", urgent: true };

export const STATUS_LABEL: Record<Status, string> = { unassigned: "Unassigned", enroute: "En route", onsite: "On site", scheduled: "Scheduled" };
