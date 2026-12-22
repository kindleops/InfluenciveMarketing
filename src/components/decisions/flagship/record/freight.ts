import type { World } from "./types";

/*
 * A freight company (the business in the page's film): one load, from the
 * dock to a settled bill. Waiting is charged by the minute at $60 an hour
 * once the free hours are used up.
 */
export type Stage = "waiting" | "door" | "left" | "billed" | "asked" | "settled";
export type Load = { stage: Stage; waived: boolean; by: string };
export type LoadAct = "door" | "leave" | "bill" | "approve" | "ask" | "waive" | "keep" | "again";

const ARRIVED = 7 * 60 + 50;
const LEFT = 12 * 60;
export const PRICE = 1480;
export const COST = 1120;
/** Billing may take this much off alone. */
export const ALONE = 150;
export const clock = (min: number) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, "0")}`;
export const dollars = (n: number) => `$${n.toLocaleString("en-US")}`;
/** When waiting starts to cost, and what this load's wait comes to. */
export const paidFrom = (free: number) => clock(ARRIVED + free * 60);
export const waiting = (free: number) => Math.max(0, LEFT - ARRIVED - free * 60);
export const gone = (s: Load) => s.stage !== "waiting" && s.stage !== "door";
export const extra = (s: Load, free: number) => (gone(s) && !s.waived ? waiting(free) : 0);
export const STATUS: Record<Stage, string> = { waiting: "At the dock", door: "Unloading", left: "Delivered", billed: "Billed", asked: "Billed, one question", settled: "Settled" };

const START: Load = { stage: "waiting", waived: false, by: "Driver’s phone, 7:50 AM" };

export const FREIGHT: World<Load, LoadAct> = {
  title: ["Change it on one screen.", "It has changed on all four."],
  lead: "Four people run one load of freight from four different screens. Press anything. Then go below ground, where the software lives, and change the rule they all depend on.",
  label: "Example business, working model",
  business: "Haddon Freightworks",
  people: [
    { id: "driver", name: "The driver", at: "in the cab", never: "The driver’s phone is never sent a price." },
    { id: "dock", name: "The dock", at: "on the wall", never: "The dock board is never sent a price." },
    { id: "billing", name: "Billing", at: "in the office", never: "Billing is sent all of it." },
    { id: "shipper", name: "The customer", at: "in their own portal", never: "The customer’s portal is never sent our cost." },
  ],
  start: START,
  act: (s, a) => {
    if (a === "again") return START;
    if (a === "door" && s.stage === "waiting") return { ...s, stage: "door", by: "Dock board, 11:05 AM" };
    if (a === "leave" && s.stage === "door") return { ...s, stage: "left", by: "Driver’s phone, 12:00 PM" };
    if (a === "bill" && s.stage === "left") return { ...s, stage: "billed", by: "Billing, 2:15 PM" };
    if (a === "ask" && s.stage === "billed") return { ...s, stage: "asked", by: "Customer’s portal, 3:40 PM" };
    if (a === "approve" && s.stage === "billed") return { ...s, stage: "settled", by: "Customer’s portal, 3:40 PM" };
    if (a === "waive" && s.stage === "asked") return { ...s, stage: "settled", waived: true, by: "Billing, 4:05 PM" };
    if (a === "keep" && s.stage === "asked") return { ...s, stage: "settled", by: "Billing, 4:05 PM" };
    return s;
  },
  turn: (s) => ({ waiting: "dock", door: "driver", left: "billing", billed: "shipper", asked: "billing", settled: null })[s.stage],
  record: {
    id: "HF-20967",
    last: (s) => s.by,
    fields: (s, free) => [
      { key: "status", name: "Status", value: STATUS[s.stage], sees: ["driver", "dock", "billing", "shipper"] },
      { key: "arrived", name: "Arrived", value: `${clock(ARRIVED)} AM`, sees: ["driver", "dock", "billing", "shipper"] },
      { key: "door", name: "Door", value: s.stage === "waiting" ? "None yet" : "3", sees: ["driver", "dock", "billing"] },
      { key: "left", name: "Left", value: gone(s) ? "12:00 PM" : "Not yet", sees: ["driver", "dock", "billing", "shipper"] },
      { key: "wait", name: "Waiting", value: s.waived ? "Taken off" : gone(s) ? dollars(waiting(free)) : `Free to ${paidFrom(free)}`, sees: ["billing", "shipper"] },
      { key: "total", name: "Price", value: dollars(PRICE + extra(s, free)), sees: ["billing", "shipper"] },
      { key: "cost", name: "Our cost", value: dollars(COST), sees: ["billing"] },
    ],
  },
  rule: {
    from: "Sales asks",
    ask: "Give customers three free hours, not two.",
    path: "src/rules/waiting.ts",
    name: "Free hours",
    constant: "FREE_HOURS",
    first: 2,
    wanted: 3,
    values: [1, 2, 3, 4],
    show: String,
    body: {
      before: ["export function waiting(load: Load) {", "  const free = FREE_HOURS;", "  const over = load.hours - free;", "  return over > 0 ? over * RATE : 0;", "}"],
      after: ["export function waiting(load: Load) {", "  const free = load.contract ?? FREE_HOURS;", "  const over = load.hours - free;", "  return over > 0 ? over * RATE : 0;", "}"],
    },
    tests: [
      { name: "leaving inside the free hours costs nothing" },
      { name: "waiting is charged by the minute" },
      { name: "Ostler Foods keeps its two hours", fails: (n) => `Ostler Foods has two hours in its contract. This would give it ${["no", "one", "two", "three", "four"][n]}.` },
    ],
    passes: (n, excepted) => [true, true, excepted || n === 2],
    except: "Let contracts win",
    shipped: (n) => `Live on all four screens. Waiting is free until ${paidFrom(n)}.`,
  },
  files: [
    { path: "db/0042_appointments.sql", why: "Two trucks can’t be given one door.", lines: ["create table appointments (", "  shipment_id uuid not null references shipments,", "  door int not null,", "  slot tstzrange not null,", "  exclude using gist (door with =, slot with &&)", ");"] },
    { path: "docs/decisions/0009-free-hours.md", why: "Why it is the way it is.", lines: ["# 9. Free hours live in one file", "Status: accepted", "", "Billing, the portal and the driver’s app each had", "their own number, and customers noticed first."] },
    { path: "docs/runbook.md", why: "What to do at two in the morning.", lines: ["## The carrier’s API is down", "Bookings queue and retry for six hours.", "", "## Roll back a release", "Promote the previous build. Migrations only add."] },
    { path: ".github/workflows/ci.yml", why: "Nothing ships unchecked.", lines: ["on: [pull_request]", "jobs:", "  check:", "    steps:", "      - run: pnpm lint && pnpm typecheck", "      - run: pnpm test && pnpm e2e"] },
    { path: "README.md", why: "Where your next developer starts.", lines: ["# Shipper portal", "pnpm install && pnpm dev", "", "Owner: Haddon engineering", "Hosting: Haddon’s own cloud account"] },
  ],
};
