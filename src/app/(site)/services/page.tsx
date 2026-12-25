import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { type Picture, Services } from "@/components/bench/eng/index/Services";
import { SystemDemo } from "@/components/bench/eng/index/System";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Close, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { servicesMenu } from "@/config/navigation";
import { breadcrumbLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";

/*
 * /services. The film is the three pillars working for one client (a
 * wholesale roaster's portal, the agent that reads its emailed orders, the
 * search that brings the next café). Then every service once, by group, each
 * linking to its page, beside the photograph that opens that page; then the
 * close.
 */

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description: "AI agents, workflow automation and software engineering, front end to back end, plus the brand and growth work around them.",
  path: "/services",
});

const GROUPS: Record<string, string> = {
  Build: "The software your team and your customers use",
  Automate: "Agents and automations that run every day",
  Grow: "How buyers find you, measured in the same data",
};

/* One fact a service, so eighteen of them can be read in a row. */
const LINES: Record<string, string> = {
  "web-app-development": "Portals, SaaS products and internal tools, handed over with the runbook",
  "frontend-development": "Interfaces that stay fast on an ordinary phone",
  "backend-development": "APIs, data and queues that don’t lose an order",
  "web-design": "A site your team can update without a developer",
  branding: "One sentence only you can say, and everything that carries it",
  "ai-automation": "Clears the inbox, the invoices and the forms",
  "ai-agent-development": "Finishes the task, and asks before anything irreversible",
  "workflow-automation": "Runs between your tools, with an owner for every failure",
  "custom-ai-development": "Answers from your own documents, tested before launch",
  seo: "Search results, and the AI answers above them",
  "local-seo": "Your place on the map, street by street",
  "paid-media": "Search, shopping and social ads, judged on your own orders",
  cro: "Finds where visitors stop, then tests the fix",
  "marketing-automation": "Lead routing and follow-up your whole team can read",
  "email-marketing": "Planned from what already lands in the reader’s inbox",
  "social-media": "One shoot, a month of posts",
  "content-marketing": "What your experts know, written so buyers can use it",
  "marketing-analytics": "Settles which number is true",
};

/* The object that opens each service's page. */
const OBJECT: Record<string, string> = {
  "web-app-development": "web-app-dock",
  "frontend-development": "frontend-button",
  "web-design": "web-design-caret",
  "ai-agent-development": "agent-badge",
  "workflow-automation": "workflow-tube",
  "custom-ai-development": "custom-ai-binders",
  seo: "seo-drawer",
  "local-seo": "local-town",
  "paid-media": "paid-lightbox",
  cro: "cro-crowd",
  "marketing-automation": "automation-pigeonholes",
  "email-marketing": "email-letters",
  "social-media": "social-contacts",
  "content-marketing": "content-manuscript",
  "marketing-analytics": "analytics-prism",
};
/* Three pages have pictures of their own, outside the series. */
const OWN: Record<string, Picture> = {
  "backend-development": { tall: "/optic/backend/tall-base", wide: "/optic/backend/wide-base", avif: true },
  branding: { tall: "/optic/branding/funnel-tall", wide: "/optic/branding/funnel", avif: true },
  "ai-automation": { tall: "/optic/ai/rest-tall", wide: "/optic/ai/rest-tall", avif: true },
};
/* Until the light table is photographed, a frame that was shot on it. */
const FRAME: Picture = { tall: "/services/social/lamps-row-c", wide: "/services/social/lamps-row-c", avif: false };

function picture(slug: string): Picture | undefined {
  const p = photograph(OBJECT[slug]);
  if (p) return { tall: `/optic/still/${p.still}-tall`, wide: `/optic/still/${p.still}-wide`, avif: true };
  return OWN[slug] ?? (slug === "social-media" ? FRAME : undefined);
}

function groups() {
  return servicesMenu
    .filter((g) => GROUPS[g.title])
    .map((g) => ({
      title: g.title,
      line: GROUPS[g.title]!,
      items: g.items
        .filter((i) => i.href.startsWith("/services/") && published.services.some((p) => `/services/${p.slug}` === i.href))
        .map((i) => {
          const slug = i.href.replace("/services/", "");
          return { slug, href: i.href, label: i.label, fact: LINES[slug], picture: picture(slug) };
        }),
    }));
}

export default function ServicesPage() {
  const all = groups();
  const listed = new Set(all.flatMap((g) => g.items.map((i) => i.href)));
  const rest = allEntries().filter((e) => e.kind === "service" && !listed.has(e.path));

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <Optic>
        <FilmOpening
          id="services-title"
          title={["Build it.", "Automate it.", "Grow it."]}
          lead="The software your team works in, the automation that takes work off it, and the demand that keeps it busy."
          aside={{ label: "Scope it in a few questions", href: "/architect" }}
          href="/start?from=/services"
        >
          <SystemDemo />
        </FilmOpening>

        <Room id="all" ground="porcelain" bleed aria-labelledby="all-title">
          <Services
            head={
              <>
                <h2 id="all-title" className={o.headline}>
                  Every service, by what it does
                </h2>
                <p className={o.body}>Each one stands alone. Together they run on the same data, the way they do for the roaster above.</p>
              </>
            }
            groups={[...all, ...(rest.length ? [{ title: "More", line: "Brand, content and lifecycle.", items: rest.map((e) => ({ slug: e.path.replace("/services/", ""), href: e.path, label: e.title })) }] : [])]}
          />
        </Room>

        <Close title="Not sure which piece you need?" lead="Tell us what you are building or trying to change. We reply with where we would start." href="/start?from=/services" sun={62} />
      </Optic>
    </>
  );
}
