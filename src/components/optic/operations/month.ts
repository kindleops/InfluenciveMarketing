/**
 * One example month of looking after a delivered system. Everything here is
 * fictional and deterministic: an invented business (example.com), written to
 * show the kind of work a managed service does after delivery. No figure is
 * a customer result, and nothing here is a service level: response times and
 * terms are set in each agreement.
 */

export type Phase = "monitor" | "maintain" | "optimize" | "evolve";
export type DisciplineId = "infra" | "errors" | "security" | "automation" | "ai" | "search" | "growth" | "report";

export const PHASES: { id: Phase; label: string; line: string; why: string }[] = [
  {
    id: "monitor",
    label: "Monitor",
    line: "Automatic checks run on health, errors, automations, spend and rankings.",
    why: "When one fails, the alert goes to a named person.",
  },
  {
    id: "maintain",
    label: "Maintain",
    line: "Updates, fixes and access reviews happen on a schedule.",
    why: "Small problems stay small, and the system stays safe to change.",
  },
  {
    id: "optimize",
    label: "Optimize",
    line: "Speed, cost and conversion are tuned with measured, reversible changes.",
    why: "What was delivered keeps getting cheaper to run and better at its job.",
  },
  {
    id: "evolve",
    label: "Evolve",
    line: "A written report each month, and the next change agreed with you.",
    why: "The system changes as the business does.",
  },
];

export type Discipline = {
  id: DisciplineId;
  name: string;
  /** How it stands on day 14, in a word or two. */
  state: string;
  phases: Phase[];
  why: string;
  /** Managed services (slugs) this discipline is delivered by. */
  services: string[];
};

export const DISCIPLINES: Discipline[] = [
  { id: "infra", name: "Infrastructure and deployments", state: "1 rollback", phases: ["monitor", "maintain", "optimize"], why: "Every release can be previewed, approved and undone in one step.", services: ["edge-operations"] },
  { id: "errors", name: "Errors and maintenance", state: "1 open", phases: ["monitor", "maintain", "evolve"], why: "Every error has an owner until it is closed, and the libraries underneath stay current.", services: ["application-care"] },
  { id: "security", name: "Security monitoring", state: "Clean", phases: ["monitor", "maintain"], why: "The basics that prevent most incidents are checked every month.", services: ["security-care"] },
  { id: "automation", name: "Automation runs", state: "3 retried", phases: ["monitor", "maintain", "optimize"], why: "A failed run is tried again. If it still fails it waits for a person, and its owner hears about it.", services: ["automation-operations"] },
  { id: "ai", name: "AI agents and spend", state: "3 approvals", phases: ["monitor", "maintain", "evolve"], why: "Quality is measured before a change ships, and spend stays under the cap you set.", services: ["ai-operations", "managed-agents"] },
  { id: "search", name: "Search and performance", state: "2 fixes", phases: ["monitor", "optimize", "maintain"], why: "Pages stay fast and findable as the site and the search engines change.", services: ["seo-program", "ai-visibility-monitoring", "local-listings"] },
  { id: "growth", name: "Growth programs", state: "Test day 9", phases: ["optimize", "monitor", "evolve"], why: "Campaigns, tests and messages are worked every month against the goal you agreed.", services: ["paid-media-management", "conversion-program", "lifecycle-program", "content-social"] },
  { id: "report", name: "Report and approvals", state: "1 awaiting you", phases: ["evolve", "maintain"], why: "Nothing consequential changes without a person approving it, and every month is written down.", services: ["analytics-reporting"] },
];

export type OpsEvent = { day: number; time?: string; phase: Phase; d: DisciplineId; text: string };

/** Day 14 is "now" in the simulation; later days are planned work. */
export const NOW = 14;

export const EVENTS: OpsEvent[] = [
  { day: 1, time: "08:40", phase: "evolve", d: "report", text: "Last month’s report approved by the client owner" },
  { day: 1, time: "09:15", phase: "monitor", d: "security", text: "Two security warnings: one fixed, one that does not affect your code" },
  { day: 2, time: "10:05", phase: "maintain", d: "infra", text: "Release 41 went live after approval" },
  { day: 2, time: "16:30", phase: "monitor", d: "ai", text: "Before the new prompt went live it answered 50 test cases; 47 were right, and 45 are required" },
  { day: 3, time: "11:20", phase: "maintain", d: "errors", text: "14 library updates installed; 1 held back for review" },
  { day: 3, time: "14:50", phase: "monitor", d: "search", text: "6 pages dropped from the index after a template change" },
  { day: 4, time: "02:12", phase: "monitor", d: "automation", text: "Invoice sync: accounting did not answer, 3 runs tried again" },
  { day: 4, time: "09:30", phase: "maintain", d: "search", text: "Template fixed; the 6 pages resubmitted" },
  { day: 5, time: "10:00", phase: "maintain", d: "security", text: "Access review: 1 unused key switched off" },
  { day: 5, time: "13:45", phase: "optimize", d: "growth", text: "Test of a shorter quote form started, planned for 21 days" },
  { day: 7, time: "15:10", phase: "monitor", d: "errors", text: "New error: the quote form fails on older Safari" },
  { day: 7, time: "17:00", phase: "maintain", d: "growth", text: "Budget moved between two campaigns under the agreed rules" },
  { day: 8, time: "09:40", phase: "maintain", d: "errors", text: "Fix released, error closed" },
  { day: 8, time: "11:05", phase: "maintain", d: "automation", text: "One onboarding run stopped on a missing tax ID; added, and run again" },
  { day: 9, time: "14:20", phase: "maintain", d: "infra", text: "Release 42: errors rose, so it was taken back in one step" },
  { day: 9, time: "16:45", phase: "optimize", d: "search", text: "Location pages now load in 1.9 seconds, down from 2.8" },
  { day: 10, time: "10:30", phase: "maintain", d: "infra", text: "Release 42 went live again with the fix" },
  { day: 10, time: "12:15", phase: "maintain", d: "ai", text: "2 flagged answers reviewed, and one rule made stricter" },
  { day: 11, time: "08:55", phase: "monitor", d: "growth", text: "The quote form test is splitting visitors evenly" },
  { day: 11, time: "09:20", phase: "monitor", d: "security", text: "Scan for exposed keys: none found" },
  { day: 12, time: "11:40", phase: "monitor", d: "search", text: "Named in 7 of the 24 questions we ask AI assistants" },
  { day: 12, time: "15:30", phase: "optimize", d: "errors", text: "Gallery page images made lighter, so it loads in time" },
  { day: 13, time: "10:10", phase: "maintain", d: "automation", text: "A field was renamed in the CRM; the automation was changed before it failed" },
  { day: 13, time: "14:00", phase: "monitor", d: "growth", text: "Email reaches the inbox; 1 dead address domain removed" },
  { day: 14, time: "07:50", phase: "maintain", d: "report", text: "One nightly import ran late and was run again" },
  { day: 14, time: "09:05", phase: "monitor", d: "ai", text: "3 agent actions waiting for a person to approve" },
  { day: 15, phase: "optimize", d: "infra", text: "Planned: faster delivery of images" },
  { day: 16, phase: "maintain", d: "search", text: "Planned: 2 listing mismatches corrected" },
  { day: 18, phase: "maintain", d: "security", text: "Planned: backup restore test" },
  { day: 19, phase: "evolve", d: "growth", text: "Planned: next month’s content calendar sent for approval" },
  { day: 21, phase: "optimize", d: "automation", text: "Planned: the nightly batch moved away from busy hours" },
  { day: 22, phase: "evolve", d: "errors", text: "Planned: saved filters for the staff list, from the allowance" },
  { day: 24, phase: "evolve", d: "ai", text: "Planned: the new model tested before any switch" },
  { day: 26, phase: "evolve", d: "report", text: "Planned: report drafted: what happened, what changed, what is next" },
  { day: 27, phase: "optimize", d: "infra", text: "Planned: monthly cost review" },
  { day: 30, phase: "evolve", d: "report", text: "Planned: review with leadership; next month agreed" },
];
