import { FLOWS } from "./flows";
import { PILLARS, type PillarId } from "./pillars";
import { labelOf, stackOptions, timelines, type BlueprintHandoff } from "./intake";

/*
 * The Project Architect: a rules-based planner. No model, no network call.
 * The same answers always produce the same blueprint — a starting point for a
 * first call, not a proposal. Nothing here is a price, a delivery date or a
 * claimed outcome, and every rule is written out below so it can be read.
 */

type Weights = Partial<Record<PillarId, number>>;

export const objectives = [
  { id: "less-manual", label: "Take repetitive work off the team", reason: "take repetitive work off the team", weights: { automate: 3 } },
  { id: "faster-response", label: "Respond to requests faster", reason: "respond to requests faster", weights: { automate: 3 } },
  { id: "connect-systems", label: "Connect systems that don't talk to each other", reason: "connect systems that don't talk to each other", weights: { build: 2, automate: 2 } },
  { id: "internal-tool", label: "Replace spreadsheets with a real internal tool", reason: "replace spreadsheets with a real internal tool", weights: { build: 3 } },
  { id: "customer-portal", label: "Give customers a portal or self-serve app", reason: "give customers a portal or self-serve app", weights: { build: 3 } },
  { id: "modernize", label: "Rebuild software that's slowing us down", reason: "rebuild software that's slowing you down", weights: { build: 3 } },
  { id: "ai-feature", label: "Add AI to our product or service", reason: "add AI to your product or service", weights: { automate: 3, build: 1 } },
  { id: "demand", label: "Bring in more of the right customers", reason: "bring in more of the right customers", weights: { grow: 3 } },
  { id: "measure", label: "Know what's working, with reporting we trust", reason: "know what's working, with reporting you trust", weights: { grow: 2, build: 1 } },
] as const satisfies readonly { id: string; label: string; reason: string; weights: Weights }[];

export const teams = [
  { id: "sales", label: "Sales", flowTeams: ["sales"], weights: { grow: 1, automate: 1 } },
  { id: "marketing", label: "Marketing", flowTeams: ["marketing", "growth", "sales"], weights: { grow: 2 } },
  { id: "support", label: "Support", flowTeams: ["support", "customer support", "customer success"], weights: { automate: 2 } },
  { id: "finance", label: "Finance", flowTeams: ["finance", "accounting"], weights: { automate: 2 } },
  { id: "operations", label: "Operations", flowTeams: ["operations", "ops"], weights: { automate: 1, build: 1 } },
  { id: "engineering", label: "Engineering", flowTeams: ["engineering", "it"], weights: { build: 2 } },
  { id: "ecommerce", label: "Ecommerce", flowTeams: ["ecommerce", "e-commerce"], weights: { build: 1, grow: 1, automate: 1 } },
  { id: "data", label: "Data", flowTeams: ["data", "analytics"], weights: { build: 1 } },
  { id: "people", label: "People / HR", flowTeams: ["people", "hr"], weights: { automate: 1 } },
  { id: "leadership", label: "Leadership", flowTeams: [], weights: {} },
] as const satisfies readonly { id: string; label: string; flowTeams: readonly string[]; weights: Weights }[];

export const constraints = [
  { id: "sensitive", label: "We handle sensitive data", hint: "Personal, financial or health information" },
  { id: "residency", label: "Data must stay in a region", hint: "Contracts or law say where it can be stored" },
  { id: "regulated", label: "We work in a regulated industry", hint: "Audits, compliance sign-off" },
  { id: "approvals", label: "A person must approve key decisions", hint: "Money, customer records, commitments" },
  { id: "dev-team", label: "We have an in-house dev team", hint: "Engineers who'll work on or own this" },
  { id: "legacy", label: "Some systems are old or have no API", hint: "Exports, inboxes, desktop software" },
  { id: "deadline", label: "There's a fixed date", hint: "A launch, a contract, a season" },
] as const;

/** How soon — the intake's own timeline options, so the hand-off maps 1:1. */
export const timing = timelines;

export type ArchitectAnswers = {
  objectives: string[];
  note: string;
  teams: string[];
  systems: string[];
  constraints: string[];
  timing: string;
};

export const EMPTY_ANSWERS: ArchitectAnswers = { objectives: [], note: "", teams: [], systems: [], constraints: [], timing: "" };

export type Blueprint = {
  pillars: { id: PillarId; name: string; promise: string; why: string }[];
  components: { id: string; name: string; detail: string; pillar: PillarId }[];
  phases: { name: string; focus: string }[];
  guardrails: string[];
  questions: string[];
  flows: { id: string; title: string; summary: string; why: string }[];
  services: { label: string; href: string }[];
};

/* ---- Helpers ------------------------------------------------------------ */

const join = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const serviceLabel = (href: string) => {
  for (const p of PILLARS) {
    const s = p.services.find((x) => x.href === href);
    if (s) return s.label;
  }
  return null;
};

/** Read a flow's department defensively: the field may or may not exist yet. */
function flowTeam(f: unknown): string[] {
  const o = f as Record<string, unknown>;
  return [o.department, o.team].filter((v): v is string => typeof v === "string").map((v) => v.toLowerCase());
}
function flowTeamLabel(f: unknown): string {
  const o = f as Record<string, unknown>;
  return typeof o.department === "string" ? o.department : typeof o.team === "string" ? o.team : "Team";
}
function flowSystems(f: unknown): string[] {
  const steps = (f as { steps?: unknown }).steps;
  if (!Array.isArray(steps)) return [];
  return steps
    .map((s) => (s as { sys?: { name?: unknown } })?.sys?.name)
    .filter((n): n is string => typeof n === "string");
}

type Ctx = {
  a: ArchitectAnswers;
  obj: (id: (typeof objectives)[number]["id"]) => boolean;
  team: (id: (typeof teams)[number]["id"]) => boolean;
  con: (id: (typeof constraints)[number]["id"]) => boolean;
  groups: Set<string>;
  sys: (group?: string) => string[];
};

function context(a: ArchitectAnswers): Ctx {
  const chosen = stackOptions.filter((s) => a.systems.includes(s.id));
  return {
    a,
    obj: (id) => a.objectives.includes(id),
    team: (id) => a.teams.includes(id),
    con: (id) => a.constraints.includes(id),
    groups: new Set(chosen.map((s) => s.group)),
    sys: (group) => chosen.filter((s) => !group || s.group === group).map((s) => s.label),
  };
}

/* ---- Components --------------------------------------------------------- */

type Component = Blueprint["components"][number] & { service?: string; ai?: boolean };

type Rule = { id: string; when: (c: Ctx) => boolean; make: (c: Ctx) => Omit<Component, "id"> };

/** In priority order; the first six that apply are proposed. */
const COMPONENT_RULES: Rule[] = [
  {
    id: "intake-agent",
    when: (c) =>
      (c.obj("less-manual") || c.obj("faster-response")) &&
      (!c.a.teams.length || ["support", "sales", "operations", "finance", "people", "ecommerce"].some((t) => c.a.teams.includes(t))),
    make: (c) => {
      const what = c.team("support") ? "tickets" : c.team("sales") ? "leads" : c.team("finance") ? "invoices and requests" : "requests";
      return {
        name: c.con("approvals") ? "Intake agent with an approval step" : "Intake agent with a review queue",
        detail: `Reads incoming ${what}, classifies them and drafts the next step. ${
          c.con("approvals") ? "A person approves anything that changes money, records or commitments." : "Anything below a confidence threshold goes to a person to decide."
        }`,
        pillar: "automate",
        service: "/services/ai-agent-development",
        ai: true,
      };
    },
  },
  {
    id: "typed-api",
    when: (c) => c.obj("connect-systems") || ["crm", "commerce", "billing", "support", "warehouse"].filter((g) => c.groups.has(g)).length >= 2,
    make: (c) => {
      const order = ["crm", "commerce", "billing", "support", "warehouse", "data", "work"];
      const picks = order.filter((g) => c.groups.has(g)).map((g) => c.sys(g)[0]);
      return {
        name: picks.length >= 2 ? `Typed API between ${picks[0]} and ${picks[1]}` : "Typed integration layer between your core systems",
        detail: "One documented contract for how records move between systems, with retries, duplicate protection and an audit trail, in place of brittle point-to-point syncs.",
        pillar: "build",
        service: "/services/backend-development",
      };
    },
  },
  {
    id: "client-portal",
    when: (c) => c.obj("customer-portal"),
    make: () => ({
      name: "Client portal",
      detail: "Sign-in, roles and an activity history, so customers can see status and act without emailing your team.",
      pillar: "build",
      service: "/services/web-app-development",
    }),
  },
  {
    id: "internal-tool",
    when: (c) => c.obj("internal-tool"),
    make: (c) => ({
      name: "Internal tool to replace the spreadsheet workflow",
      detail: `A focused app with validation, permissions and history${
        c.groups.has("data") ? `, reading from ${join(c.sys("data"))} until the data is moved over` : ""
      }.`,
      pillar: "build",
      service: "/services/web-app-development",
    }),
  },
  {
    id: "workflow",
    when: (c) => c.obj("less-manual") || c.obj("connect-systems"),
    make: (c) => {
      const tools = c.sys().filter((s) => s !== "Zapier / Make / n8n").slice(0, 3);
      return {
        name: tools.length ? `Workflow automation across ${join(tools)}` : "Workflow automation across your current tools",
        detail: c.groups.has("automation")
          ? "Built on your existing automation platform where it holds up, and in custom code where it doesn't, with every run logged."
          : "Triggers, checks and actions across tools you already pay for, in n8n, Make or custom code, whichever your team can run.",
        pillar: "automate",
        service: "/services/workflow-automation",
      };
    },
  },
  {
    id: "retrieval",
    when: (c) => c.obj("ai-feature") || (c.team("support") && (c.obj("less-manual") || c.obj("faster-response"))),
    make: (c) => ({
      name: "Answer assistant grounded in your documents",
      detail: `Answers drawn from ${c.groups.has("docs") ? join(c.sys("docs")) : "your own policies and docs"}, with citations, and a refusal when the sources don't cover the question.`,
      pillar: "automate",
      service: "/services/custom-ai-development",
      ai: true,
    }),
  },
  {
    id: "ai-feature",
    when: (c) => c.obj("ai-feature"),
    make: () => ({
      name: "LLM feature inside your product",
      detail: "One well-defined job for the model, a small set of tools it may call, and limits on cost and rate from the first release.",
      pillar: "automate",
      service: "/services/custom-ai-development",
      ai: true,
    }),
  },
  {
    id: "modernize",
    when: (c) => c.obj("modernize"),
    make: () => ({
      name: "Incremental rebuild behind the existing interface",
      detail: "Replace the slowest or riskiest part first, route traffic to it gradually, and keep the old path until the new one has earned trust.",
      pillar: "build",
      service: "/services/web-app-development",
    }),
  },
  {
    id: "reconciliation",
    when: (c) => (c.team("finance") || c.team("data")) && (c.groups.has("billing") || c.groups.has("commerce")),
    make: (c) => ({
      name: "Nightly reconciliation with an exception report",
      detail: `Orders, payments and payouts in ${join([...c.sys("commerce"), ...c.sys("billing")].slice(0, 3))} reconciled every night; anything that doesn't tie out is explained and sent to a person. Nothing is auto-corrected.`,
      pillar: "automate",
      service: "/services/workflow-automation",
    }),
  },
  {
    id: "data-foundation",
    when: (c) => c.obj("measure") || c.team("data") || c.groups.has("warehouse"),
    make: (c) => ({
      name: "Event tracking and warehouse tables",
      detail: `A clean schema${c.groups.has("warehouse") ? ` in ${join(c.sys("warehouse"))}` : ""} that reports, dashboards and agents all read from, so numbers agree.`,
      pillar: "build",
      service: c.obj("measure") ? "/services/marketing-analytics" : "/services/backend-development",
    }),
  },
  {
    id: "reporting",
    when: (c) => c.obj("measure"),
    make: () => ({
      name: "Dashboard on the measures you agree",
      detail: "A short list of measures, defined together, built from your own analytics and checked against the source before anyone relies on it.",
      pillar: "grow",
      service: "/services/marketing-analytics",
    }),
  },
  {
    id: "seo",
    when: (c) => c.obj("demand"),
    make: () => ({
      name: "Technical SEO and content architecture",
      detail: "A site that search engines and answer engines can read: structure, structured data and pages for the questions buyers ask.",
      pillar: "grow",
      service: "/services/seo",
    }),
  },
  {
    id: "lifecycle",
    when: (c) => c.obj("demand") && c.groups.has("crm"),
    make: (c) => ({
      name: "Lifecycle sequences triggered by CRM events",
      detail: `Onboarding, nurture and win-back messages driven by real behavior in ${join(c.sys("crm"))}.`,
      pillar: "grow",
      service: "/services/marketing-automation",
    }),
  },
  {
    id: "conversion",
    when: (c) => c.obj("demand") && (c.team("marketing") || c.team("ecommerce") || c.groups.has("web") || c.groups.has("commerce")),
    make: () => ({
      name: "Conversion testing on key pages and forms",
      detail: "Changes to pages, forms and offers tested against your own numbers, one hypothesis at a time.",
      pillar: "grow",
      service: "/services/cro",
    }),
  },
  {
    id: "legacy-adapter",
    when: (c) => c.con("legacy"),
    make: () => ({
      name: "Adapters for systems without a usable API",
      detail: "Exports, inbox parsing or scheduled syncs, chosen per system after we've seen it, read-only until tested.",
      pillar: "build",
      service: "/services/backend-development",
    }),
  },
];

const RUN_LOG: Component = {
  id: "run-log",
  name: "Run log for every automated action",
  detail: "Inputs, tool calls, outcome, cost and who approved it, searchable by your team.",
  pillar: "automate",
};
const EVALS: Component = {
  id: "evals",
  name: "Evaluation set from your own cases",
  detail: "Realistic examples, scored before launch and on every change, so quality is measured rather than assumed.",
  pillar: "automate",
};

/* ---- The blueprint ------------------------------------------------------ */

export function buildBlueprint(a: ArchitectAnswers): Blueprint {
  const c = context(a);

  // 1. Pillars: add up the weights of every answer, keep the leader and any
  //    pillar scoring at least half as much (and at least 2).
  const score: Record<PillarId, number> = { build: 0, automate: 0, grow: 0 };
  const because: Record<PillarId, { objectives: string[]; teams: string[] }> = {
    build: { objectives: [], teams: [] },
    automate: { objectives: [], teams: [] },
    grow: { objectives: [], teams: [] },
  };
  for (const o of objectives) {
    if (!c.obj(o.id)) continue;
    for (const [p, w] of Object.entries(o.weights) as [PillarId, number][]) {
      score[p] += w;
      because[p].objectives.push(o.reason);
    }
  }
  for (const t of teams) {
    if (!c.team(t.id)) continue;
    for (const [p, w] of Object.entries(t.weights) as [PillarId, number][]) {
      score[p] += w;
      because[p].teams.push(t.label);
    }
  }
  if (c.groups.has("warehouse")) score.build += 1;
  const ranked = PILLARS.map((p) => p.id).sort((x, y) => score[y] - score[x]);
  const top = score[ranked[0]];
  const chosen = top > 0 ? ranked.filter((p, i) => i === 0 || (score[p] >= 2 && score[p] * 2 >= top)) : (["automate"] as PillarId[]);

  const pillars = chosen.map((id) => {
    const p = PILLARS.find((x) => x.id === id)!;
    const b = because[id];
    const parts = [
      b.objectives.length ? `you want to ${join(b.objectives.slice(0, 2))}` : "",
      b.teams.length ? `${join(b.teams.slice(0, 3))} ${b.teams.length > 1 ? "are" : "is"} involved` : "",
    ].filter(Boolean);
    return {
      id,
      name: p.name,
      promise: p.promise,
      why: parts.length ? `Because ${parts.join(", and ")}.` : "A sensible place to start until we know more.",
    };
  });

  // 2. Components: the first six rules that apply, plus the run log and the
  //    evaluation set wherever automation or a model is involved.
  const core: Component[] = COMPONENT_RULES.filter((r) => r.when(c))
    .slice(0, 6)
    .map((r) => ({ id: r.id, ...r.make(c) }));
  if (!core.length) {
    core.push({
      id: "map",
      name: "A map of the process as it runs today",
      detail: "Before proposing software: who does what, in which tools, where it waits and what it costs.",
      pillar: chosen[0],
    });
  }
  const automated = core.some((x) => x.pillar === "automate");
  const hasAI = core.some((x) => x.ai);
  const components: Component[] = [...core, ...(automated ? [RUN_LOG] : []), ...(hasAI ? [EVALS] : [])];

  // 3. Phases: the studio's cadence, with what each would focus on here.
  const teamPhrase = a.teams.length ? join(teams.filter((t) => c.team(t.id)).map((t) => t.label)) : "the people doing the work";
  const tools = c.sys().slice(0, 3);
  const phases = [
    {
      name: "Map",
      focus: `Sit with ${teamPhrase} and write down the process as it really runs, with its exceptions and costs${
        tools.length ? `, including how ${join(tools)} fit in` : ""
      }.`,
    },
    { name: "Prototype", focus: `A working version of “${core[0].name}” on your real data, in front of the people who'll use it, before anything is hardened.` },
    {
      name: "Evaluate",
      focus: hasAI
        ? "A test set from your own cases, scored. We tune until it clears the bar you set, or tell you it won't."
        : "Real cases and edge cases run through it with the people who'll use it, against the bar you set.",
    },
    {
      name: "Launch",
      focus: `Shipped behind approvals and limits, with logs, alerts and a rollback, to a small group first.${
        c.con("deadline") ? " With a fixed date, we'd sequence the part tied to it first, agreed on a call, not promised here." : ""
      }`,
    },
    {
      name: "Operate",
      focus: c.con("dev-team")
        ? "Handed over to your engineers with docs and runbooks, or operated together while they take it on."
        : "Monitored, measured against the baseline and improved monthly, with a named owner on your side.",
    },
  ];

  // 4. Guardrails that follow from the constraints.
  const guardrails: string[] = [];
  if (automated) guardrails.push("Every automated action logged with its inputs, outcome and who approved it.");
  if (c.con("approvals") || automated)
    guardrails.push(
      c.con("approvals")
        ? "A human approval step on anything that changes money, customer records or commitments."
        : "Confidence thresholds: below them, the work goes to a person instead of proceeding.",
    );
  if (c.con("sensitive")) {
    guardrails.push("Data handling review: what the system sees, where it is stored and who can read it.");
    if (hasAI) guardrails.push("Personal data redacted before it reaches a model wherever the task allows.");
    guardrails.push("Role-based access and access logs on every screen and endpoint that touches the data.");
    if (hasAI) guardrails.push("Model provider retention and training terms checked before any data is sent.");
  }
  if (c.con("residency")) guardrails.push("Data residency review: hosting, storage and model regions confirmed before build.");
  if (c.con("regulated")) guardrails.push("Compliance review with your own compliance owner before launch. We don't sign off compliance on your behalf.");
  if (c.con("legacy")) guardrails.push("Read-only access to older systems first; write access added per system once tested.");
  if (hasAI) {
    guardrails.push("Refusal when unsure: the model hands off rather than guessing.");
    guardrails.push("Spend and rate limits on model calls, with alerts before a limit is reached.");
  }
  if (c.con("deadline")) guardrails.push("Nothing ships unevaluated to meet a date; scope is cut instead.");
  guardrails.push(
    c.con("dev-team")
      ? "Code in your repositories and reviewed by your team from day one."
      : "A named owner on your side, plus runbooks for when something fails.",
  );
  if (chosen.includes("grow")) guardrails.push("Tracking you can audit, with consent and privacy settings respected.");

  // 5. What we'd ask on a first call.
  const questions: string[] = ["What does this cost you today, in time or missed work? We'd want a baseline before building anything."];
  const firstTeam = teams.find((t) => c.team(t.id) && t.id !== "leadership");
  if (firstTeam) questions.push(`Which ${firstTeam.id === "people" ? "people" : firstTeam.label.toLowerCase()} process should go first, and why that one?`);
  const records = ["crm", "commerce", "billing", "support", "warehouse", "data"].flatMap((g) => c.sys(g));
  if (records.length >= 2) questions.push(`When ${join(records.slice(0, 2))} disagree, which one is the source of truth?`);
  else if (tools.length) questions.push(`Do you have admin or API access to ${join(tools.slice(0, 2))}?`);
  else questions.push("Which tools does this work touch today, even informally: inboxes, spreadsheets, chat?");
  if (c.con("sensitive") || c.con("residency")) questions.push("Which categories of data are involved, and do any contracts restrict where they can go?");
  if (c.con("approvals")) questions.push("Who approves today, and what do they check before saying yes?");
  if (hasAI) questions.push("What should the system refuse to do, even if asked?");
  if (c.obj("demand")) questions.push("Which channels bring your best customers today, and how do you know?");
  if (c.con("deadline")) questions.push("What is fixed about the date, and what could move?");
  if (c.con("dev-team")) questions.push("What stack does your team work in, and how do they review changes?");
  if (a.timing === "exploring") questions.push("What would need to be true for this to become a priority?");
  questions.push("Who owns this once it's live?");

  // 6. Related automation examples: department match, then shared systems.
  const wantedTeams: string[] = teams.filter((t) => c.team(t.id)).flatMap((t) => [...t.flowTeams]);
  const wantedSystems = new Set<string>(stackOptions.filter((s) => a.systems.includes(s.id)).flatMap((s) => [...s.flowNames]));
  const flows = FLOWS.map((f) => {
    const team = flowTeam(f);
    const teamHit = team.some((t) => wantedTeams.includes(t));
    const shared = [...new Set(flowSystems(f).filter((n) => wantedSystems.has(n)))];
    const s = (teamHit ? 3 : 0) + shared.length;
    const why = [teamHit ? `${flowTeamLabel(f)} workflow` : "", shared.length ? `uses ${join(shared.slice(0, 3))}` : ""].filter(Boolean).join(", ");
    return { id: f.id, title: f.title, summary: f.summary, why: why.charAt(0).toUpperCase() + why.slice(1), s };
  })
    .filter((f) => f.s > 0 && (chosen.includes("automate") || f.s >= 3))
    .sort((x, y) => y.s - x.s)
    .slice(0, 3)
    .map((f) => ({ id: f.id, title: f.title, summary: f.summary, why: f.why }));

  // 7. Related services: from the components first, then the pillars.
  const hrefs = [...new Set([...components.map((x) => x.service).filter((h): h is string => Boolean(h)), ...chosen.map((p) => PILLARS.find((x) => x.id === p)!.services[0].href)])];
  const services = hrefs
    .map((href) => ({ href, label: serviceLabel(href) }))
    .filter((s): s is { href: string; label: string } => Boolean(s.label))
    .slice(0, 5);

  return {
    pillars,
    components: components.map(({ id, name, detail, pillar }) => ({ id, name, detail, pillar })),
    phases,
    guardrails,
    questions: questions.slice(0, 7),
    flows,
    services,
  };
}

/* ---- Hand-off and text -------------------------------------------------- */

export function toHandoff(a: ArchitectAnswers, bp: Blueprint): BlueprintHandoff {
  return {
    v: 1,
    objectives: objectives.filter((o) => a.objectives.includes(o.id)).map((o) => o.label),
    objectiveNote: a.note.trim().slice(0, 300),
    teams: teams.filter((t) => a.teams.includes(t.id)).map((t) => t.label),
    systems: stackOptions.filter((s) => a.systems.includes(s.id)).map((s) => s.label),
    constraints: constraints.filter((x) => a.constraints.includes(x.id)).map((x) => x.label),
    timing: a.timing ? labelOf(timing, a.timing) : "",
    pillars: bp.pillars.map((p) => p.id),
    components: bp.components.map((x) => x.name),
    guardrails: bp.guardrails,
    questions: bp.questions,
    flows: bp.flows.map((f) => f.id),
  };
}

export function blueprintText(a: ArchitectAnswers, bp: Blueprint): string {
  const h = toHandoff(a, bp);
  const section = (title: string, rows: string[]) => (rows.length ? [title, ...rows.map((r) => `  - ${r}`), ""] : []);
  return [
    "Project blueprint",
    "Generated by a rules-based planner from your answers. Not an AI, not a quote, not a commitment.",
    "",
    ...section("Your answers", [
      h.objectives.length ? `Objectives: ${h.objectives.join("; ")}` : "",
      h.objectiveNote ? `In your words: ${h.objectiveNote}` : "",
      h.teams.length ? `Teams: ${h.teams.join(", ")}` : "",
      h.systems.length ? `Systems: ${h.systems.join(", ")}` : "",
      h.constraints.length ? `Constraints: ${h.constraints.join("; ")}` : "",
      h.timing ? `How soon: ${h.timing}` : "",
    ].filter(Boolean)),
    ...section("Recommended pillars", bp.pillars.map((p) => `${p.name}: ${p.promise} ${p.why}`)),
    ...section("Proposed components", bp.components.map((x) => `${x.name}: ${x.detail}`)),
    ...section("Phases", bp.phases.map((p) => `${p.name}: ${p.focus}`)),
    ...section("Guardrails", bp.guardrails),
    ...section("Questions we'd ask on a call", bp.questions),
    ...section("Related automation examples", bp.flows.map((f) => `${f.title}: ${f.summary}`)),
    ...section("Related services", bp.services.map((s) => s.label)),
  ]
    .join("\n")
    .trim();
}
