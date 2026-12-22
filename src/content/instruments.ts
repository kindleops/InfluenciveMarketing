import { DEMOS, SERVICE_DEMO, type DemoId } from "@/components/demo/registry";

/**
 * The demonstration each service page carries: where it stands and the title a
 * visitor finds there. The consultant, the capability register and the systems
 * pages all link by this list; e2e/instruments.spec.ts holds it to the pages.
 */
export const INSTRUMENT: Record<string, { anchor: string; title: string }> = {
  "ai-agent-development": { anchor: "limits", title: "Take one line out. See who it costs." },
  "ai-automation": { anchor: "orchestration", title: "Decide what it may do without asking." },
  "backend-development": { anchor: "load", title: "Go on, break it. Then count the orders." },
  branding: { anchor: "demo", title: "Three companies, three complete identities." },
  "content-marketing": { anchor: "manuscript", title: "Put a competitor’s name on it. Is it still true?" },
  cro: { anchor: "tool", title: "How big a crowd would convince you?" },
  "custom-ai-development": { anchor: "access", title: "It can only say what is on the shelf." },
  "email-marketing": { anchor: "tool", title: "One reader. A year of your mail." },
  "frontend-development": { anchor: "viewport", title: "Take it apart. It keeps working." },
  "local-seo": { anchor: "local-intelligence", title: "Where you show up depends on the street." },
  "marketing-analytics": { anchor: "tool", title: "Three systems, one month. Which number is true?" },
  "marketing-automation": { anchor: "demo", title: "Last month, twice." },
  "paid-media": { anchor: "season", title: "Run the season. The last four weeks are yours." },
  seo: { anchor: "search-engineering", title: "From the first crawl to a booked inspection." },
  "social-media": { anchor: "demo", title: "One day of shooting, cut into a month." },
  "web-app-development": { anchor: "record", title: "Change it on one screen. It has changed on all four." },
  "web-design": { anchor: "wall", title: "Five requests this week. No developer." },
  "workflow-automation": { anchor: "passage", title: "Spoil the bill. See who gets asked." },
};

export type InstrumentRef = { title: string; href: string };

export function instrumentFor(slug: string): InstrumentRef | undefined {
  const i = INSTRUMENT[slug];
  return i && { title: i.title, href: `/services/${slug}#${i.anchor}` };
}

/** Where a kind of demonstration is shown now: the first service page that covers it. */
export function instrumentForDemo(id: DemoId): InstrumentRef | undefined {
  // Answer engines have a film of their own on the SEO page.
  if (id === "aeo") return { title: DEMOS.aeo.title.join(" "), href: "/services/seo#demo-aeo" };
  const slug = Object.keys(SERVICE_DEMO).find((k) => SERVICE_DEMO[k]?.includes(id));
  return slug ? instrumentFor(slug) : undefined;
}
