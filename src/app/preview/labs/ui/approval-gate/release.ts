/* The approval gate's one story, shared by the Experience and the Developer
   demo, and the same one the gallery plate tells: Northline (a fictional
   company that makes a building-survey platform) is promoting build 4f2a to
   production, and a second person has to sign it off. Every hash, file,
   check, time and role here is example data. Nothing is deployed. */

export const RELEASE = {
  company: "Northline",
  name: "Release 2026.12.3",
  build: "4f2a",
  previous: "9c1e",
  action: "Deploy build 4f2a to production",
  window: "Today, 11:00 to 12:00 UTC",
  rollback: "Build 9c1e stays warm for 30 minutes. Rolling back is one action.",
  consequence:
    "Northline’s live site is replaced for every visitor, and two database migrations run. The previous build stays one action away for 30 minutes.",
  pending: "Deploy started. Traffic moves to build 4f2a when the undo window closes.",
  done: "Build 4f2a is live in production. Build 9c1e stays warm for 30 minutes.",
  undone: "Deploy stopped before any traffic moved. Production is still on build 9c1e.",
};

export const COMMITS = [
  { hash: "4f2a1c0", title: "Plan editor: levels snap to the survey datum" },
  { hash: "b81e9d4", title: "Schedules: export the door schedule as CSV" },
  { hash: "0c37aa2", title: "Condition reports: keep photo order on upload" },
  { hash: "e9d0516", title: "Fix the focus ring on the level picker" },
];

export const DIFF = { files: 12, added: 184, removed: 37 };

export const MIGRATIONS = [
  { id: "0047", text: "Add levels.datum_offset, nullable, no lock" },
  { id: "0048", text: "Backfill schedule export settings in batches" },
];

export const CHECKS = [
  { name: "Unit and integration tests", result: "Passed" },
  { name: "Accessibility checks on the plan editor", result: "Passed" },
  { name: "Staging smoke test, 20 minutes", result: "Passed" },
];

export const QUEUE = [
  { name: "2026.12.3", build: "4f2a", state: "Needs your sign-off", current: true },
  { name: "2026.12.2", build: "9c1e", state: "Live since 3 Dec" },
  { name: "2026.12.1", build: "71d0", state: "Rolled back on 1 Dec" },
  { name: "2026.11.9", build: "a04b", state: "Superseded" },
];
