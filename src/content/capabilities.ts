/** Twelve kinds of work in six groups, and the services that deliver each. */
export type Capability = {
  name: string;
  /** The page that goes into it. */
  href: string;
  line: string;
  scope: string[];
  /** The services that deliver it, by slug. Between them the twelve name all eighteen. */
  services: string[];
};

export type CapabilityLayer = {
  id: string;
  index: string;
  layer: string;
  /** What the group is about, in a few plain words. */
  question: string;
  summary: string;
  output: string;
  capabilities: Capability[];
};

export const capabilityLayers: CapabilityLayer[] = [
  {
    id: "brand",
    index: "01",
    layer: "Brand",
    question: "Why a buyer should pick you",
    summary:
      "What you stand for, what it is called, how it looks and how it talks, decided once and written down.",
    output: "Guidelines your team can apply without asking us.",
    capabilities: [
      {
        name: "Brand",
        href: "/services/branding",
        line: "One sentence only you can say, and the identity that carries it.",
        scope: ["Positioning", "Visual identity", "Messaging architecture", "Creative direction"],
        services: ["branding"],
      },
      {
        name: "Content",
        href: "/services/content-marketing",
        line: "Articles, guides and case studies written from interviews with your experts.",
        scope: ["Content strategy", "Editorial systems", "Thought leadership", "Asset production"],
        services: ["content-marketing", "social-media"],
      },
    ],
  },
  {
    id: "experience",
    index: "02",
    layer: "Experience",
    question: "The site and the product people use",
    summary:
      "The website, the product and everything else a customer uses, designed together.",
    output: "The site, the product and the sales deck look like they come from one company.",
    capabilities: [
      {
        name: "Web",
        href: "/services/web-design",
        line: "Marketing sites your team can edit, fast on an ordinary phone.",
        scope: ["Web design", "Development", "CMS architecture", "Interactive experience"],
        services: ["web-design"],
      },
      {
        name: "Product",
        href: "/services/web-app-development",
        line: "Research, flows and screens for the software you sell or run on.",
        scope: ["Product UX", "Interface design", "Design systems", "Front-end build"],
        services: ["web-app-development", "frontend-development", "backend-development"],
      },
    ],
  },
  {
    id: "acquisition",
    index: "03",
    layer: "Acquisition",
    question: "How the right people find you",
    summary:
      "Search, ads, email and content, planned together against one budget.",
    output: "A report each month that shows what every channel brought in.",
    capabilities: [
      {
        name: "Growth",
        href: "/solutions/go-to-market-strategy",
        line: "Which buyers to go after first, and what each stage has to tell them.",
        scope: ["Growth strategy", "Lifecycle", "Demand generation", "Funnel design"],
        services: ["email-marketing"],
      },
      {
        name: "SEO",
        href: "/services/seo",
        line: "Technical fixes, pages that answer what buyers search, and templates for large sites.",
        scope: ["Technical SEO", "Programmatic SEO", "Authority", "Search architecture"],
        services: ["seo", "local-seo"],
      },
      {
        name: "Paid media",
        href: "/services/paid-media",
        line: "Search, shopping and social ads, run as planned tests against one budget.",
        scope: ["Paid social", "Paid search", "Creative testing", "Budget modeling"],
        services: ["paid-media"],
      },
    ],
  },
  {
    id: "conversion",
    index: "04",
    layer: "Conversion",
    question: "Turning visits into inquiries and orders",
    summary:
      "The pages and forms where a visitor decides, studied before they are changed.",
    output: "A record of every test: what we changed, what it showed, what we kept.",
    capabilities: [
      {
        name: "Conversion",
        href: "/services/cro",
        line: "Research, tests, and forms people finish.",
        scope: ["CRO programs", "Experimentation", "Offer design", "Intake flows"],
        services: ["cro"],
      },
    ],
  },
  {
    id: "automation",
    index: "05",
    layer: "Automation",
    question: "What happens after someone gets in touch",
    summary:
      "Workflows and AI that sort, draft, check and follow up, with a person on anything binding.",
    output: "A log of every step, and an owner for every failure.",
    capabilities: [
      {
        name: "Automation",
        href: "/services/workflow-automation",
        line: "Lead routing, CRM updates and reporting that happen without a reminder.",
        scope: ["Lead routing", "CRM workflows", "Lifecycle automation", "Internal tools"],
        services: ["workflow-automation", "marketing-automation"],
      },
      {
        name: "AI",
        href: "/services/ai-agent-development",
        line: "Agents and assistants that answer from your data and ask before they act.",
        scope: ["Agent workflows", "Internal copilots", "Content operations", "Classification"],
        services: ["ai-agent-development", "ai-automation", "custom-ai-development"],
      },
    ],
  },
  {
    id: "intelligence",
    index: "06",
    layer: "Research",
    question: "What is working, and why",
    summary:
      "Tracking, attribution and customer research, counted the same way by everyone.",
    output: "One number for each question, with a note on how it was counted.",
    capabilities: [
      {
        name: "Analytics",
        href: "/services/marketing-analytics",
        line: "A tracking plan, clean events and a dashboard people open.",
        scope: ["Tracking architecture", "Attribution", "Dashboards", "Data pipelines"],
        services: ["marketing-analytics"],
      },
      {
        name: "Customer research",
        href: "/solutions/marketing-attribution",
        line: "Interviews, cohorts and forecasts, aimed at one question at a time.",
        scope: ["Customer insight", "Forecasting", "Cohort analysis", "Reporting systems"],
        services: ["marketing-analytics"],
      },
    ],
  },
];

export const allCapabilities = capabilityLayers.flatMap((l) =>
  l.capabilities.map((c) => ({ ...c, layer: l.layer, layerId: l.id })),
);
