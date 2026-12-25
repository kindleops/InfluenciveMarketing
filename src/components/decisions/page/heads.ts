/*
 * Room names that say which page they are on: a plan and a checklist stand on
 * every solution and use case, and each is about something else.
 */

/** The plan of a solution, by its slug. */
export const SOLUTION_PLAN: Record<string, string> = {
  "website-redesign": "How we run a redesign",
  rebrand: "How we run a rebrand",
  "lead-generation": "How we build a steady source of leads",
  "lower-acquisition-cost": "How we bring the cost down",
  "marketing-attribution": "How we get to one set of numbers",
  "go-to-market-strategy": "How we choose the market and enter it",
};

/** The plan and the checklist of a use case, by its slug. */
export const CASE_HEADS: Record<string, { plan: string; checklist: string }> = {
  "product-launch": { plan: "How we would run the launch", checklist: "Ready to launch when these are done" },
  "website-migration": { plan: "How we would move the site", checklist: "Ready to switch when these are done" },
  "scaling-paid-media": { plan: "How we would raise the spend", checklist: "Ready to scale when these are in place" },
  "organic-traffic-drop": { plan: "How we would find the cause", checklist: "What to check before you change anything" },
  "post-funding-growth": { plan: "How we would put the round to work", checklist: "What to have in place before you scale" },
  "in-house-team-support": { plan: "How we would join your team", checklist: "What to agree before we start" },
};
