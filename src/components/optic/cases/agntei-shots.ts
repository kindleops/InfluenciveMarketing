import type { Cut } from "./parts";

/*
 * Parts of the AGNTEI captures, saved larger and a little brighter than the
 * whole screens, so that they can be read on a page. Nothing in them is
 * changed. `opens` names the whole capture a part was cut from.
 */
const dir = "/work/agntei/agntei-";

const schedule = {
  src: `${dir}floor-schedule.webp`,
  w: 1876,
  h: 936,
  alt: "The workforce floor in AGNTEI: the agents of a group of companies, each with a name, a position and the time its next piece of work starts.",
  opens: `${dir}workforce-floor-desktop.webp`,
};

/* Both parts leave out the column of departments, whose first name the product itself shortens. */
/** Seven agents and when each one starts next. */
export const SCHEDULE: Cut = { ...schedule, at: [306, 0, 1570, 783] };
/** All eight, for a narrower place. */
export const SCHEDULE_NARROW: Cut = { ...schedule, at: [306, 0, 1570, 936] };
/** One team, from the product's own phone screen. The panel goes on below the picture. */
export const TEAM: Cut = {
  src: `${dir}team-storefront.webp`,
  w: 1021,
  h: 718,
  at: [0, 0, 1021, 764],
  alt: "A team in AGNTEI, Storefront Relaunch: Maven leads the project and is idle, Forge is an engineer with work queued.",
  opens: `${dir}workforce-teams-mobile.webp`,
};
/** One task and the five lines that say where it stands. */
export const TASK_COLUMN: Cut = {
  src: `${dir}task-column.webp`,
  w: 868,
  h: 1000,
  at: [0, -14, 868, 1028],
  alt: "A task in AGNTEI, paused until a person resumes it, with where it stands: agent, execution, deliverable, checks and approval.",
  opens: `${dir}mission-cockpit-desktop.webp`,
};
