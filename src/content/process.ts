export type Stage = {
  index: string;
  name: string;
  line: string;
  detail: string;
  outputs: string[];
};

export const process: Stage[] = [
  {
    index: "01",
    name: "Diagnose",
    line: "Find what is holding the business back before designing anything.",
    detail:
      "Interviews with your team and your customers, a review of the analytics and the funnel, a technical audit and a look at competitors. We are after the one or two constraints that limit everything else.",
    outputs: ["Diagnostic report", "Opportunity map", "Baseline metrics"],
  },
  {
    index: "02",
    name: "Architect",
    line: "Plan it on paper first.",
    detail:
      "Positioning, information architecture, measurement and technical approach are decided together, so brand, experience and data fit before anything is drawn.",
    outputs: ["System blueprint", "Measurement plan", "Roadmap"],
  },
  {
    index: "03",
    name: "Design",
    line: "Draw it, then try it with the people who will use it.",
    detail:
      "Identity, interface and content are designed as one set. Every decision can be traced to the plan, and the ones that matter are tested with real users.",
    outputs: ["Design system", "Key journeys", "Prototype"],
  },
  {
    index: "04",
    name: "Build",
    line: "Release a working piece every week.",
    detail:
      "Production front end, CMS, integrations and automation, in weekly increments. Performance budgets, accessibility and analytics are part of the work from the first one.",
    outputs: ["Production release", "Component library", "Integrations"],
  },
  {
    index: "05",
    name: "Launch",
    line: "Roll it out in stages.",
    detail:
      "Checks across devices, redirects and search migration, and a monitoring plan. Launch day is quiet because the work happened before it.",
    outputs: ["Launch plan", "Migration and checks", "Live dashboards"],
  },
  {
    index: "06",
    name: "Optimize",
    line: "Test changes and write down what each one showed.",
    detail:
      "Experiments across pages, offers, creative and lifecycle. Results go into one shared library, so the next test starts from what the last one found.",
    outputs: ["Experiment backlog", "Results library", "Monthly review"],
  },
  {
    index: "07",
    name: "Scale",
    line: "Extend what works and automate what repeats.",
    detail:
      "New channels, markets and automations on a base that already works, with the documentation and ownership your team needs to run it without us.",
    outputs: ["Scale roadmap", "Automation layer", "Team enablement"],
  },
];
