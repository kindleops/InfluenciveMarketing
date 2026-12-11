/**
 * The operations console's simulation. Everything here is fictional and
 * deterministic: one example month for an example business (example.com),
 * written to show the kind of work a managed service does after delivery.
 * No figure here is a customer result, and nothing here is a service level:
 * response times and terms are set in each agreement.
 */

export type Phase = "monitor" | "maintain" | "optimize" | "evolve";
export type DisciplineId = "infra" | "errors" | "security" | "automation" | "ai" | "search" | "growth" | "report";

export const PHASES: { id: Phase; n: string; label: string; line: string; why: string }[] = [
  {
    id: "monitor",
    n: "01",
    label: "Monitor",
    line: "Health, errors, runs, spend and rankings are watched continuously.",
    why: "A problem reaches a named person while it is still small, not a dashboard nobody opens.",
  },
  {
    id: "maintain",
    n: "02",
    label: "Maintain",
    line: "Updates, fixes, replays and access reviews happen on a schedule.",
    why: "Small problems never compound into a rebuild, and the system stays safe to change.",
  },
  {
    id: "optimize",
    n: "03",
    label: "Optimize",
    line: "Speed, cost and conversion are tuned with measured, reversible changes.",
    why: "What was delivered keeps getting cheaper to run and better at its job.",
  },
  {
    id: "evolve",
    n: "04",
    label: "Evolve",
    line: "A written report each month, and the next change agreed with you.",
    why: "The system grows with the business instead of slowly falling behind it.",
  },
];

export type Discipline = {
  id: DisciplineId;
  code: string;
  name: string;
  /** One-line state shown beside the station. */
  state: string;
  tone: "ok" | "watch" | "act";
  phases: Phase[];
  why: string;
  /** Managed services (slugs) this discipline is delivered by. */
  services: string[];
};

export const DISCIPLINES: Discipline[] = [
  { id: "infra", code: "INF", name: "Infrastructure and deployments", state: "1 rollback", tone: "watch", phases: ["monitor", "maintain", "optimize"], why: "Every release can be previewed, approved and undone in one step.", services: ["edge-operations"] },
  { id: "errors", code: "ERR", name: "Errors and maintenance", state: "1 group open", tone: "watch", phases: ["monitor", "maintain", "evolve"], why: "Errors are grouped, owned and closed, and dependencies never drift far behind.", services: ["application-care"] },
  { id: "security", code: "SEC", name: "Security monitoring", state: "Clean", tone: "ok", phases: ["monitor", "maintain"], why: "The basics that prevent most incidents are checked every month, not after one.", services: ["security-care"] },
  { id: "automation", code: "AUT", name: "Automation runs", state: "3 retried", tone: "watch", phases: ["monitor", "maintain", "optimize"], why: "A failed run is retried, or parked and replayed, and its owner hears about it.", services: ["automation-operations"] },
  { id: "ai", code: "AI", name: "AI agents and spend", state: "3 approvals", tone: "act", phases: ["monitor", "maintain", "evolve"], why: "Quality is measured before a change ships, and spend stays under the cap you set.", services: ["ai-operations", "managed-agents"] },
  { id: "search", code: "SEO", name: "Search and performance", state: "2 fixes", tone: "watch", phases: ["monitor", "optimize", "maintain"], why: "Pages stay fast, indexable and cited as the site and the search engines change.", services: ["seo-program", "ai-visibility-monitoring", "local-listings"] },
  { id: "growth", code: "GRO", name: "Growth programmes", state: "Test day 9", tone: "ok", phases: ["optimize", "monitor", "evolve"], why: "Campaigns, tests and messages are worked every month against the goal you agreed.", services: ["paid-media-management", "conversion-program", "lifecycle-program", "content-social"] },
  { id: "report", code: "RPT", name: "Report and approvals", state: "1 awaiting you", tone: "act", phases: ["evolve", "maintain"], why: "Nothing consequential changes without a person approving it, and every month is written down.", services: ["analytics-reporting"] },
];

export type OpsEvent = { day: number; time: string; phase: Phase; d: DisciplineId; text: string };

/** Day 14 is "now" in the simulation; later days are planned work. */
export const NOW = 14;

export const EVENTS: OpsEvent[] = [
  { day: 1, time: "08:40", phase: "evolve", d: "report", text: "Last month's report approved by the client owner" },
  { day: 1, time: "09:15", phase: "monitor", d: "security", text: "Dependency scan: 2 advisories; 1 patched, 1 not reachable from code" },
  { day: 2, time: "10:05", phase: "maintain", d: "infra", text: "Release v41 promoted from preview after approval" },
  { day: 2, time: "16:30", phase: "monitor", d: "ai", text: "Golden set run after a prompt change: 47 of 50 pass (gate: 45)" },
  { day: 3, time: "11:20", phase: "maintain", d: "errors", text: "14 dependency updates merged; 1 held back for review" },
  { day: 3, time: "14:50", phase: "monitor", d: "search", text: "6 pages dropped from the index after a template change" },
  { day: 4, time: "02:12", phase: "monitor", d: "automation", text: "Invoice sync: 3 runs retried after an upstream timeout" },
  { day: 4, time: "09:30", phase: "maintain", d: "search", text: "Template fixed; the 6 pages resubmitted" },
  { day: 5, time: "10:00", phase: "maintain", d: "security", text: "Access review: 1 unused service key revoked" },
  { day: 5, time: "13:45", phase: "optimize", d: "growth", text: "Experiment 07 launched: shorter quote form, sized for 21 days" },
  { day: 7, time: "15:10", phase: "monitor", d: "errors", text: "New error group: quote form fails on older Safari" },
  { day: 7, time: "17:00", phase: "maintain", d: "growth", text: "Budget moved between two campaigns under the agreed rules" },
  { day: 8, time: "09:40", phase: "maintain", d: "errors", text: "Fix released; error group closed" },
  { day: 8, time: "11:05", phase: "maintain", d: "automation", text: "1 run in dead-letter (missing tax ID): data fixed, run replayed" },
  { day: 9, time: "14:20", phase: "maintain", d: "infra", text: "Release v42: error rate rose; rolled back in one step" },
  { day: 9, time: "16:45", phase: "optimize", d: "search", text: "Location pages: largest paint 2.8 s to 1.9 s (example)" },
  { day: 10, time: "10:30", phase: "maintain", d: "infra", text: "Release v42.1 shipped with the fix" },
  { day: 10, time: "12:15", phase: "maintain", d: "ai", text: "2 flagged outputs reviewed; a refusal rule tightened" },
  { day: 11, time: "08:55", phase: "monitor", d: "growth", text: "Sample ratio check passed on experiment 07" },
  { day: 11, time: "09:20", phase: "monitor", d: "security", text: "Secret scan on every push: nothing exposed" },
  { day: 12, time: "11:40", phase: "monitor", d: "search", text: "Tracked assistant prompts: cited in 7 of 24" },
  { day: 12, time: "15:30", phase: "optimize", d: "errors", text: "Image weight cut on the gallery page to meet its budget" },
  { day: 13, time: "10:10", phase: "maintain", d: "automation", text: "CRM field renamed upstream; mapping updated before it failed" },
  { day: 13, time: "14:00", phase: "monitor", d: "growth", text: "Deliverability check passed; 1 bouncing domain suppressed" },
  { day: 14, time: "07:50", phase: "maintain", d: "report", text: "Freshness check: 1 pipeline ran late and was re-run" },
  { day: 14, time: "09:05", phase: "monitor", d: "ai", text: "3 agent actions waiting for a person to approve" },
  { day: 15, time: "—", phase: "optimize", d: "infra", text: "Planned: cache rules for image routes" },
  { day: 16, time: "—", phase: "maintain", d: "search", text: "Planned: 2 listing mismatches corrected" },
  { day: 18, time: "—", phase: "maintain", d: "security", text: "Planned: backup restore test" },
  { day: 19, time: "—", phase: "evolve", d: "growth", text: "Planned: next month's content calendar sent for approval" },
  { day: 21, time: "—", phase: "optimize", d: "automation", text: "Planned: batch window moved off peak hours" },
  { day: 22, time: "—", phase: "evolve", d: "errors", text: "Planned: saved filters for the staff list, from the allowance" },
  { day: 24, time: "—", phase: "evolve", d: "ai", text: "Planned: model update evaluated before any switch" },
  { day: 27, time: "—", phase: "optimize", d: "infra", text: "Planned: monthly cost review" },
  { day: 28, time: "—", phase: "evolve", d: "report", text: "Planned: report drafted: what happened, what changed, what is next" },
  { day: 30, time: "—", phase: "evolve", d: "report", text: "Planned: review with leadership; next month agreed" },
];
