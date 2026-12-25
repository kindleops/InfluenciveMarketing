/*
 * One chair of an invented practice for a week: the visits that come by
 * themselves, and the three openings each procedure line fills. Times are
 * half hours counted from eight in the morning.
 */
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const HALVES = 18;

export type Visit = { day: number; at: number; len: number; name: string };
const visits = (day: number, ...v: [number, number, string][]): Visit[] =>
  v.map(([at, len, name]) => ({ day, at, len, name }));
export const ROUTINE: Visit[] = [
  ...visits(
    0,
    [0, 2, "Cleaning"],
    [6, 2, "Cleaning"],
    [8, 1, "Walk-in"],
    [11, 2, "Checkup"],
    [14, 2, "Cleaning"],
  ),
  ...visits(
    1,
    [0, 1, "Walk-in"],
    [6, 2, "Cleaning"],
    [10, 2, "Filling"],
    [13, 2, "Cleaning"],
    [16, 1, "Walk-in"],
  ),
  ...visits(
    2,
    [0, 2, "Checkup"],
    [3, 2, "Cleaning"],
    [11, 2, "Cleaning"],
    [14, 1, "Walk-in"],
    [16, 2, "Checkup"],
  ),
  ...visits(3, [0, 2, "Cleaning"], [4, 2, "Checkup"], [15, 2, "Cleaning"]),
  ...visits(
    4,
    [0, 1, "Walk-in"],
    [9, 2, "Cleaning"],
    [12, 1, "Walk-in"],
    [14, 2, "Checkup"],
  ),
];

/** A case, and how its patient came to the chair. */
export type Case = Visit & { path: string };
export type Procedure = { key: string; label: string; cases: Case[] };
export const PROCEDURES: Procedure[] = [
  {
    key: "implants",
    label: "Implants",
    cases: [
      {
        day: 1,
        at: 2,
        len: 3,
        name: "Implant consult",
        path: "A call answered at 9:12 am, a consult on Tuesday, a plan accepted",
      },
      {
        day: 2,
        at: 6,
        len: 4,
        name: "Implant consult and scan",
        path: "A form sent in the evening, called back at 8:35 am, a consult on Wednesday",
      },
      {
        day: 3,
        at: 8,
        len: 6,
        name: "Implant placement",
        path: "A referral, a consult last week, the placement on Thursday",
      },
    ],
  },
  {
    key: "aligners",
    label: "Aligners",
    cases: [
      {
        day: 0,
        at: 2,
        len: 3,
        name: "Aligner consult and scan",
        path: "A search ad, booked online, a consult on Monday",
      },
      {
        day: 2,
        at: 7,
        len: 3,
        name: "Aligner consult",
        path: "A call answered at 12:48 pm, a consult on Wednesday, a plan accepted",
      },
      {
        day: 4,
        at: 4,
        len: 4,
        name: "Aligner fit",
        path: "A follow-up after nine days, a plan accepted, the fit on Friday",
      },
    ],
  },
  {
    key: "aesthetics",
    label: "Aesthetics",
    cases: [
      {
        day: 1,
        at: 2,
        len: 3,
        name: "Aesthetic consult",
        path: "Reviews read, a call at 10:05 am, a consult on Tuesday",
      },
      {
        day: 3,
        at: 9,
        len: 4,
        name: "Veneers prep",
        path: "A consult last month, a plan accepted, the prep on Thursday",
      },
      {
        day: 4,
        at: 2,
        len: 3,
        name: "Aesthetic consult",
        path: "A message from the profile, a consult on Friday, still deciding",
      },
    ],
  },
];

export const clock = (half: number) =>
  `${((7 + Math.floor(half / 2)) % 12) + 1}:${half % 2 ? "30" : "00"}`;
export const span = (v: Visit) => `${clock(v.at)} to ${clock(v.at + v.len)}`;
