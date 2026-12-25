import type { Hit } from "@/components/search/match";
import { COST_WORDS, INDUSTRY_WORDS, SERVICE_WORDS, WORK_WORDS } from "@/components/search/words";
import { allEntries, KIND_LABEL, type Entry } from "@/seo/registry";

/* The site-search index, built once at build time: every published page's
   title, kind, path, a short summary and the other words people use for it.
   The command palette fetches it on first open, so it costs nothing on pages
   where nobody searches. */
export const dynamic = "force-static";

const clip = (s: string, n = 160) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, "")}…` : s);

/** The pages that no registry lists: the hubs, the tools and the few that stand alone. */
const CORE: Hit[] = [
  { t: "Home", k: "Page", p: "/", s: "AI agents, automation, software and growth: what we build, shown working.", w: "homepage|home page|main page" },
  { t: "Build", k: "Pillar", p: "/build", s: "Web apps, portals, APIs and data: software that holds the work together." },
  { t: "Automate", k: "Pillar", p: "/automate", s: "AI agents and workflow automation, with approvals, evaluations and a record of every run." },
  { t: "Grow", k: "Pillar", p: "/grow", s: "SEO, paid media, conversion and lifecycle work, measured in your own analytics.", w: "marketing|growth" },
  { t: "Automation examples", k: "Page", p: "/automations", s: "Example flows across real tools, played end to end, filterable by department, industry and stack.", w: "demos|workflows" },
  { t: "Project Architect", k: "Tool", p: "/architect", s: "A rules-based planner: answer a few questions and get a project blueprint to bring to a first call.", w: "planner|plan a project|scope a project" },
  { t: "Ask Intelligence", k: "Tool", p: "/intelligence", s: "Describe your business and what you want to change. Get suggested services and a brief to review.", w: "chat|consultant|assistant|ask a question|chat with us" },
  { t: "Services", k: "Page", p: "/services", s: "Build, Automate and Grow: every service, grouped by pillar.", w: "what we do" },
  { t: "Solutions", k: "Page", p: "/solutions", s: "Business systems, each built from services you can inspect.", w: "business systems|systems" },
  { t: "Managed services", k: "Page", p: "/managed-services", s: "Software, automations and growth programs, watched and improved every month.", w: "maintenance|support|hosting|monitoring|ongoing support" },
  { t: "Industries", k: "Page", p: "/industries", s: "How the work changes by market and buyer.", w: "sectors" },
  { t: "Markets", k: "Page", p: "/locations", s: "The US markets we work in, with live local time.", w: "locations|cities|where you work" },
  { t: "Work", k: "Page", p: "/work", s: "Internal builds and concepts, each labeled with what supports it.", w: "portfolio|case studies|case study|projects|examples|our work" },
  { t: "Research", k: "Page", p: "/research", s: "Reports, models and field guides.", w: "reports|studies" },
  { t: "Answers", k: "Page", p: "/answers", s: "Straight answers to common questions about AI, SEO, ads, websites and cost.", w: "faq|faqs|questions|help" },
  { t: "Guides", k: "Page", p: "/guides", s: "Practical guides to SEO, migrations, attribution, landing pages and choosing an agency.", w: "how to|tutorials" },
  { t: "Playbooks", k: "Page", p: "/playbooks", s: "Operating procedures to run yourself: phases, owners, cadences and decision rules." },
  { t: "Insights", k: "Page", p: "/insights", s: "Essays on connected systems, applied AI and building companies people choose.", w: "blog|articles|essays|news" },
  { t: "Use cases", k: "Page", p: "/use-cases", s: "Situations companies bring us into: launches, migrations, traffic drops and more." },
  { t: "Compare", k: "Page", p: "/compare", s: "The choices behind marketing spend, side by side.", w: "comparison|comparisons|versus" },
  { t: "Alternatives", k: "Page", p: "/alternatives", s: "Other ways to get the work done, with the trade-offs of each." },
  { t: "Capabilities", k: "Page", p: "/capabilities", s: "Twelve capabilities in six groups, from brand to customer research." },
  { t: "Approach", k: "Page", p: "/approach", s: "How engagements run.", w: "process|how we work|method" },
  { t: "About", k: "Page", p: "/about", s: "Who we are and how the team is put together.", w: "about us|company|team|who we are|careers|jobs" },
  { t: "Start a project", k: "Page", p: "/start", s: "Tell us what you need. It takes about three minutes.", w: "contact|contact us|get in touch|get started|hire|hire us|quote|get a quote|estimate|inquiry|email us|call|book a call|talk to us" },
  { t: "Sign in", k: "Page", p: "/sign-in", s: "For clients: projects, approvals and invoices.", w: "login|log in|signin|client login|client portal|account|my account|password" },
  { t: "Privacy", k: "Page", p: "/privacy", s: "What this site and the client workspaces collect, and the choices you have.", w: "privacy policy|cookies|personal data" },
  { t: "Terms", k: "Page", p: "/terms", s: "The terms for using this website, and how client work is agreed.", w: "terms of service|terms of use|terms and conditions|legal" },
];

/** Other words for a page. A pairing of service and industry takes both lists, as loose words. */
function otherWords(e: Entry) {
  const [service, industry] = e.slug.split("/");
  const named =
    e.kind === "service" ? SERVICE_WORDS[e.slug]
    : e.kind === "industry" ? INDUSTRY_WORDS[e.slug]
    : e.kind === "work" ? WORK_WORDS[e.slug]
    : e.kind === "combo" ? `${SERVICE_WORDS[service] ?? ""} ${INDUSTRY_WORDS[industry] ?? ""}`.replaceAll("|", " ")
    : undefined;
  const cost = e.kind === "answer" && /\b(cost|charge|spend)\b/i.test(e.title) ? COST_WORDS : undefined;
  return [e.primaryQuery, named, cost].filter(Boolean).join("|") || undefined;
}

export function GET() {
  const pages = allEntries().map((e): Hit => ({ t: e.title, k: KIND_LABEL[e.kind], p: e.path, s: clip(e.summary), w: otherWords(e) }));
  return Response.json([...CORE, ...pages]);
}
