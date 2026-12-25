import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { ServiceMap } from "@/components/bench/eng/index/ServiceMap";
import { SystemDemo } from "@/components/bench/eng/index/System";
import l from "@/components/bench/eng/lower.module.css";
import x from "@/components/bench/eng/index/index.module.css";
import { Page } from "@/components/kit/Kit";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Close, Optic } from "@/components/optic/Optic";
import { JsonLd } from "@/components/seo/JsonLd";
import { servicesMenu } from "@/config/navigation";
import { breadcrumbLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";

/*
 * /services, built to the SEO benchmark's standard. The hero is the three
 * pillars working for one client (a wholesale roaster's portal, the agent
 * that reads its emailed orders, the search that brings the next café),
 * then every service once, by group, each linking to its page, beside a
 * map of that client's system that lights the piece each service built,
 * then the close.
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

type Group = { title: string; items: { slug: string; href: string; label: string }[] };

function groups(): Group[] {
  return servicesMenu
    .filter((g) => GROUPS[g.title])
    .map((g) => ({
      title: g.title,
      items: g.items
        .filter((i) => i.href.startsWith("/services/") && published.services.some((p) => `/services/${p.slug}` === i.href))
        .map((i) => ({ slug: i.href.replace("/services/", ""), href: i.href, label: i.label })),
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
          lead="The software your team works in, the automation that takes work off it, and the demand that keeps it busy. One piece or the whole system."
          aside={{ label: "Scope it in a few questions", href: "/architect" }}
          href="/start?from=/services"
        >
          <SystemDemo />
        </FilmOpening>

        <Page>
          <section className={x.all} id="all" aria-labelledby="all-title">
            <div className={l.wrap}>
              <div className={x.head}>
                <h2 id="all-title" className={l.title}>
                  Every service, by what it does
                </h2>
                <p className={x.lead}>Each one stands alone. Together they run on the same data, the way they do for the roaster above.</p>
              </div>
              <ServiceMap
                groups={[
                  ...all.map((g) => ({ title: g.title, line: GROUPS[g.title], items: g.items.map((i) => ({ ...i, thesis: LINES[i.slug] })) })),
                  ...(rest.length ? [{ title: "More", line: "Brand, content and lifecycle.", items: rest.map((e) => ({ slug: e.path.replace("/services/", ""), href: e.path, label: e.title })) }] : []),
                ]}
              />
            </div>
          </section>
        </Page>

        <Close title="Not sure which piece you need?" lead="Tell us what you are building or trying to change. We reply with where we would start." href="/start?from=/services" sun={62} />
      </Optic>
    </>
  );
}
