/* Stage 3 navigation: one plain data module, no registry imports, so the nav
   stays light in every client bundle. Every href below is a live route,
   checked against the running app on 13 Dec 2026. Product statuses mirror
   src/content/work/products.ts (copied, not imported, to keep the bundle small). */

export type NavLink = { label: string; href: string; note?: string };

export type PreviewKind = "build" | "automate" | "grow" | "solutions" | "industries" | "work" | "research" | "company";

export type NavGroup = {
  title: string;
  href?: string;
  /** One sentence shown in the preview pane while the group has focus. */
  lead?: string;
  links: NavLink[];
};

export type NavSection = {
  id: "capabilities" | "solutions" | "industries" | "work" | "research" | "company";
  label: string;
  href: string;
  /** The statement at the head of the panel. */
  statement: string;
  groups: NavGroup[];
  preview: PreviewKind;
};

export type LaunchPreview = { slug: string; title: string; status: string; line: string; image: string; alt: string };

export const LAUNCHES: LaunchPreview[] = [
  {
    slug: "signpro",
    title: "SignPro",
    status: "In development · pre-launch",
    line: "Agreement execution: extraction, a signing room and an executed record with an audit trail.",
    image: "/work/signpro/signpro-agreement-intelligence-desktop-sm.webp",
    alt: "SignPro workspace on synthetic data",
  },
  {
    slug: "agntei",
    title: "AGNTEI",
    status: "In development · used internally",
    line: "A command center for an AI agent workforce, with approval gates a person controls.",
    image: "/work/agntei/agntei-workforce-floor-desktop-sm.webp",
    alt: "AGNTEI workforce floor on a fresh local database",
  },
  {
    slug: "biluxr",
    title: "Biluxr",
    status: "In development · pre-launch",
    line: "A private membership concierge platform with AI that a person reviews before use.",
    image: "/work/biluxr/biluxr-home-desktop-sm.webp",
    alt: "Biluxr brand site home",
  },
  {
    slug: "reivesti",
    title: "Reivesti",
    status: "In development",
    line: "A real-estate investment platform with a rentals marketplace drawn from recorded dimensions.",
    image: "/work/reivesti/reivesti-rentals-listing-desktop-sm.webp",
    alt: "Reivesti rental listing drawn from recorded dimensions, sample data",
  },
];

export const NAV: NavSection[] = [
  {
    id: "capabilities",
    label: "Capabilities",
    href: "/services",
    statement: "Software, intelligence and growth, engineered by one team.",
    preview: "build",
    groups: [
      {
        title: "Build",
        href: "/build",
        lead: "Platforms, portals and the services behind them, typed end to end and tested on every change.",
        links: [
          { label: "Web app development", href: "/services/web-app-development", note: "Products, portals, internal tools" },
          { label: "Front-end development", href: "/services/frontend-development", note: "React and Next.js interfaces" },
          { label: "Back-end & APIs", href: "/services/backend-development", note: "APIs, data, jobs, integrations" },
          { label: "Web design", href: "/services/web-design", note: "Sites built to convert" },
          { label: "Branding", href: "/services/branding", note: "Identity systems that hold up in use" },
        ],
      },
      {
        title: "Automate",
        href: "/automate",
        lead: "Agents and workflows that do real work inside your tools, with a person at every costly decision.",
        links: [
          { label: "AI agent development", href: "/services/ai-agent-development", note: "Agents that use your tools, with guardrails" },
          { label: "AI automation", href: "/services/ai-automation", note: "Agents and workflows across the business" },
          { label: "Workflow automation", href: "/services/workflow-automation", note: "n8n, Make or custom code, monitored" },
          { label: "Custom AI & LLM apps", href: "/services/custom-ai-development", note: "Retrieval, chat and AI features" },
          { label: "Automation examples", href: "/automations", note: "Real tools, flows played end to end" },
        ],
      },
      {
        title: "Grow",
        href: "/grow",
        lead: "Search, media, conversion and creative that bring demand into the systems we build.",
        links: [
          { label: "SEO", href: "/services/seo" },
          { label: "Local SEO", href: "/services/local-seo" },
          { label: "Paid media", href: "/services/paid-media" },
          { label: "Conversion optimization", href: "/services/cro" },
          { label: "Marketing automation", href: "/services/marketing-automation" },
          { label: "Email marketing", href: "/services/email-marketing" },
          { label: "Content marketing", href: "/services/content-marketing" },
          { label: "Social media", href: "/services/social-media" },
          { label: "Marketing analytics", href: "/services/marketing-analytics" },
        ],
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "/solutions",
    statement: "Start from the outcome you need; we assemble the system behind it.",
    preview: "solutions",
    groups: [
      {
        title: "Outcomes",
        href: "/solutions",
        lead: "Complete systems from first inquiry to reporting, scoped around one business result.",
        links: [
          { label: "Lead generation", href: "/solutions/lead-generation", note: "Demand captured, qualified, routed" },
          { label: "Lower acquisition cost", href: "/solutions/lower-acquisition-cost", note: "Spend tied to what converts" },
          { label: "Marketing attribution", href: "/solutions/marketing-attribution", note: "Know which work produced revenue" },
          { label: "Go-to-market strategy", href: "/solutions/go-to-market-strategy", note: "Positioning, channels, launch plan" },
          { label: "Website redesign", href: "/solutions/website-redesign", note: "Rebuilt on a system, not a template" },
          { label: "Rebrand", href: "/solutions/rebrand", note: "Identity, voice and rollout" },
        ],
      },
      {
        title: "Ongoing",
        lead: "After launch: monitored, maintained and improved every month, or handed over with the documentation.",
        links: [
          { label: "Managed services", href: "/managed-services", note: "Operations after launch" },
          { label: "Use cases", href: "/use-cases", note: "Where systems pay off first" },
          { label: "Compare approaches", href: "/compare", note: "Build, buy or automate" },
          { label: "Alternatives", href: "/alternatives", note: "Other routes, with their trade-offs" },
        ],
      },
    ],
  },
  {
    id: "industries",
    label: "Industries",
    href: "/industries",
    statement: "The same discipline, adapted to how each market buys and operates.",
    preview: "industries",
    groups: [
      {
        title: "Industries",
        href: "/industries",
        lead: "Each industry page shows the systems, constraints and first projects that fit that market.",
        links: [
          { label: "Hospitality & luxury", href: "/industries/hospitality-luxury" },
          { label: "B2B SaaS", href: "/industries/b2b-saas" },
          { label: "Ecommerce", href: "/industries/ecommerce" },
          { label: "Fintech", href: "/industries/fintech" },
          { label: "Healthcare", href: "/industries/healthcare" },
          { label: "Dental & medical", href: "/industries/dental-medical-practices" },
          { label: "Professional services", href: "/industries/professional-services" },
          { label: "Law firms", href: "/industries/law-firms" },
          { label: "Real estate", href: "/industries/real-estate" },
          { label: "Home services", href: "/industries/home-services" },
          { label: "Multi-location", href: "/industries/multi-location" },
        ],
      },
      {
        title: "Markets",
        lead: "Local market pages for teams that sell in a region.",
        links: [{ label: "All markets", href: "/locations", note: "City and regional pages" }],
      },
    ],
  },
  {
    id: "work",
    label: "Work",
    href: "/work",
    statement: "Our own products, built and owned by us. Statuses as verified.",
    preview: "work",
    groups: [
      {
        title: "Own products",
        href: "/work",
        lead: "Every capability on these pages was checked against the source or a local run on synthetic data.",
        links: LAUNCHES.map((l) => ({ label: l.title, href: `/work/${l.slug}`, note: l.status })),
      },
      {
        title: "Demonstrations",
        links: [
          { label: "Automation examples", href: "/automations", note: "Flows played end to end" },
          { label: "Capabilities", href: "/capabilities", note: "What each discipline delivers" },
        ],
      },
    ],
  },
  {
    id: "research",
    label: "Research",
    href: "/research",
    statement: "Reports, positions and straight answers, written by the people doing the work.",
    preview: "research",
    groups: [
      {
        title: "Research",
        href: "/research",
        lead: "Long-form reports with their methods shown.",
        links: [
          { label: "Organic search after AI Overviews", href: "/research/organic-search-after-ai-overviews" },
          { label: "Why SaaS homepages lose the sale", href: "/research/why-saas-homepages-lose-the-sale" },
          { label: "Paid search economics in high-ticket services", href: "/research/paid-search-economics-high-ticket-services" },
        ],
      },
      {
        title: "Insights",
        href: "/insights",
        lead: "Short positions on how systems, AI and demand fit together.",
        links: [
          { label: "AI is infrastructure, not a feature", href: "/insights/ai-is-infrastructure" },
          { label: "The website as an operating system", href: "/insights/website-as-operating-system" },
          { label: "The cost of a disconnected stack", href: "/insights/connected-systems" },
        ],
      },
      {
        title: "Reference",
        lead: "Answers in the first paragraph; guides and playbooks for the detail.",
        links: [
          { label: "Answers", href: "/answers" },
          { label: "Guides", href: "/guides" },
          { label: "Playbooks", href: "/playbooks" },
        ],
      },
    ],
  },
  {
    id: "company",
    label: "Company",
    href: "/about",
    statement: "A senior team that designs, engineers and operates what it ships.",
    preview: "company",
    groups: [
      {
        title: "Company",
        lead: "Who we are, how an engagement runs and what we will not do.",
        links: [
          { label: "About", href: "/about", note: "Who we are" },
          { label: "Approach", href: "/approach", note: "How an engagement runs" },
          { label: "Capabilities", href: "/capabilities", note: "The disciplines in one place" },
        ],
      },
      {
        title: "Begin",
        lead: "Three ways in, depending on how far along your thinking is.",
        links: [
          { label: "Intelligence", href: "/intelligence", note: "Ask what fits, in plain words" },
          { label: "Project Architect", href: "/architect", note: "Scope a project in a few questions" },
          { label: "Start a project", href: "/start", note: "Tell us what to build" },
        ],
      },
    ],
  },
];

/** The flagship routes map to the section (and link) they belong to. */
export const CURRENT_MAP: Record<string, { section: NavSection["id"] | null; href?: string }> = {
  home: { section: null },
  backend: { section: "capabilities", href: "/services/backend-development" },
  agents: { section: "capabilities", href: "/services/ai-agent-development" },
  seo: { section: "capabilities", href: "/services/seo" },
  hospitality: { section: "industries", href: "/industries/hospitality-luxury" },
  biluxr: { section: "work", href: "/work/biluxr" },
};

export const UTILITIES = {
  intelligence: { label: "Intelligence", href: "/intelligence" },
  signIn: { label: "Sign in", href: "/sign-in" },
  start: { label: "Start a project", href: "/start" },
};

/* On the live site the nav is rendered once by the site chrome, so it marks
   the section from the URL instead of a flagship prop. Section roots and the
   pages listed under each section; anything else (legal pages) stays
   unmarked. /capabilities is listed under Work and Company; it is
   marked as Company, the index of disciplines. */
const SECTION_ROOTS: [string, NavSection["id"]][] = [
  ["/services", "capabilities"],
  ["/build", "capabilities"],
  ["/automate", "capabilities"],
  ["/grow", "capabilities"],
  ["/automations", "capabilities"],
  ["/solutions", "solutions"],
  ["/managed-services", "solutions"],
  ["/use-cases", "solutions"],
  ["/compare", "solutions"],
  ["/alternatives", "solutions"],
  ["/industries", "industries"],
  ["/locations", "industries"],
  ["/work", "work"],
  ["/research", "research"],
  ["/insights", "research"],
  ["/answers", "research"],
  ["/guides", "research"],
  ["/playbooks", "research"],
  ["/about", "company"],
  ["/approach", "company"],
  ["/capabilities", "company"],
  ["/intelligence", "company"],
  ["/architect", "company"],
  ["/start", "company"],
];

/** The section (and exact link, when the page is listed) a live URL belongs to. */
export function currentForPath(pathname: string): { section: NavSection["id"] | null; href?: string } | undefined {
  const root = SECTION_ROOTS.find(([p]) => pathname === p || pathname.startsWith(`${p}/`));
  if (!root) return undefined;
  const section = NAV.find((n) => n.id === root[1]);
  const listed = section?.groups.some((g) => g.href === pathname || g.links.some((l) => l.href === pathname));
  return { section: root[1], href: listed ? pathname : undefined };
}
