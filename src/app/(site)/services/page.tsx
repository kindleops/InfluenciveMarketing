import type { Metadata } from "next";
import Link from "next/link";
import { SystemDemo } from "@/components/bench/eng/index/System";
import hero from "@/components/bench/eng/hero.module.css";
import l from "@/components/bench/eng/lower.module.css";
import x from "@/components/bench/eng/index/index.module.css";
import { Page } from "@/components/kit/Kit";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { servicesMenu } from "@/config/navigation";
import { breadcrumbLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";

/*
 * /services, built to the SEO benchmark's standard. The hero is the three
 * pillars working for one client (a wholesale roaster's portal, the agent
 * that reads its emailed orders, the search that brings the next café),
 * then every service once, by group, each linking to its page, then the
 * close.
 */

export const metadata: Metadata = {
  title: "Services",
  description: "AI agents, workflow automation and software engineering, front end to back end, plus the brand and growth work around them.",
};

const GROUPS: Record<string, string> = {
  Build: "The software the work lives in.",
  Automate: "Agents and automation that hold up in production.",
  Grow: "Demand for the system, measured in the same data.",
};

/* Each service's line is its page's own heading. The AI and engineering
   pages carry theirs here; the rest come from their pages. */
const LINES: Record<string, string> = {
  "ai-automation": "Automate the busywork. Rules first, then a model.",
  "ai-agent-development": "Agents that finish. And know when to stop.",
  "workflow-automation": "Map the process first. Then let it run.",
  "custom-ai-development": "Models built on your data. Tested before launch.",
  "web-app-development": "Software your team owns. Long after it ships.",
  "frontend-development": "Fast interfaces. Easy to change later.",
  "backend-development": "The part nobody sees. Until it breaks.",
  seo: "Search that compounds. Pages that keep earning their place.",
};

const line = (slug: string) => LINES[slug] ?? published.services.find((s) => s.slug === slug)?.hero.title.join(" ");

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
      <Page>
        <section className={hero.hero} aria-labelledby="services-title" data-light="silver">
          <div className={hero.wrap}>
            <h1 id="services-title" className={hero.h1}>
              Build it. Automate it. <span>Grow it.</span>
            </h1>
            <p className={hero.lead}>The software your team works in, the automation that takes work off it, and the demand that keeps it busy. One piece or the whole system.</p>
            <div className={hero.actions}>
              <Button href="/start?from=/services" arrow>
                Start a project
              </Button>
              <Link href="/architect" className={hero.link}>
                Scope it in a few questions
              </Link>
            </div>
            <div className={hero.product}>
              <SystemDemo />
            </div>
          </div>
        </section>

        <section className={x.all} id="all" aria-labelledby="all-title">
          <div className={l.wrap}>
            <div className={x.head}>
              <h2 id="all-title" className={l.title}>
                Every service, by what it does.
              </h2>
              <p className={x.lead}>Each one stands alone. Together they run on the same data, the way the roaster above does.</p>
            </div>
            <div className={x.groups}>
              {all.map((g, gi) => (
                <div key={g.title} className={x.group} role="group" aria-labelledby={`group-${gi}`}>
                  <h3 id={`group-${gi}`} className={x.groupTitle}>
                    {g.title}
                    <span>{GROUPS[g.title]}</span>
                  </h3>
                  <ul className={x.sheet} role="list">
                    {g.items.map((i) => (
                      <li key={i.href} className={x.row}>
                        <Link href={i.href} className={x.name}>
                          {i.label}
                        </Link>
                        <p className={x.thesis}>{line(i.slug)}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {rest.length > 0 && (
                <div className={x.group} role="group" aria-labelledby="group-more">
                  <h3 id="group-more" className={x.groupTitle}>
                    More
                    <span>Brand, content and lifecycle.</span>
                  </h3>
                  <ul className={x.sheet} role="list">
                    {rest.map((e) => (
                      <li key={e.path} className={x.row}>
                        <Link href={e.path} className={x.name}>
                          {e.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className={l.close} aria-labelledby="close-title" data-page-close="" data-light="cobalt" data-light-at="right">
          <div className={`${l.wrap} ${l.closeGrid}`}>
            <div>
              <h2 id="close-title" className={l.title}>
                Not sure which piece you need?
              </h2>
              <p className={l.closeLead}>Tell us what you are building or trying to change. We reply with where we would start.</p>
            </div>
            <Button href="/start?from=/services" size="lg" arrow>
              Start a project
            </Button>
          </div>
        </section>
      </Page>
    </>
  );
}
