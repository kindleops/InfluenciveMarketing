import type { Metadata } from "next";
import Link from "next/link";
import { Switchboard, type Board } from "@/components/bench/eng/index/Switchboard";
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
 * /services, built to the SEO benchmark's standard: one board with every
 * service on it, each showing a small piece of that discipline's real
 * work, then the services by group on light sheets, each linking to its
 * page, then the close. Every service page in the menu is linked twice:
 * from the board and from its group's sheet.
 */

export const metadata: Metadata = {
  title: "Services",
  description: "AI agents, workflow automation and software engineering, front end to back end, plus the brand and growth work around them. One senior team, one standard.",
};

const GROUPS: Record<string, { title: string; lead: string }> = {
  Build: { title: "Software that holds the work together.", lead: "Web apps, portals and internal tools in TypeScript, React and Next.js, on APIs and data models your team can own and extend." },
  Automate: { title: "Agents and automation that hold up in production.", lead: "Agents that use your tools, workflows that never drop a step, and AI features built on your own data, each shipped with evaluation, guardrails and a person where it matters." },
  Grow: { title: "Demand that finds the system, and stays.", lead: "Search, paid media, conversion and analytics, run against the same data your agents and apps produce." },
};

const thesis = (slug: string) => {
  const p = published.services.find((s) => s.slug === slug);
  return p ? p.hero.title.join(" ") : undefined;
};
const summary = (slug: string) => published.services.find((s) => s.slug === slug)?.metaDescription.split(/(?<=\.)\s/)[0];

function board(): Board {
  return servicesMenu
    .filter((g) => GROUPS[g.title])
    .map((g) => ({
      title: g.title,
      items: g.items
        .filter((i) => i.href.startsWith("/services/") && published.services.some((p) => `/services/${p.slug}` === i.href))
        .map((i) => {
          const slug = i.href.replace("/services/", "");
          return { slug, href: i.href, label: i.label, thesis: thesis(slug) };
        }),
    }));
}

export default function ServicesPage() {
  const groups = board();
  const listed = new Set(groups.flatMap((g) => g.items.map((i) => i.href)));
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
            <p className={hero.lead}>AI agents and automation that take work off your team, the software they run inside, and the growth work that brings demand to it. Engage one piece or the whole system.</p>
            <div className={hero.actions}>
              <Button href="/start?from=/services" arrow>
                Start a project
              </Button>
              <Link href="/architect" className={hero.link}>
                Scope it in a few questions
              </Link>
            </div>
            <div className={hero.product}>
              <Switchboard board={groups} />
            </div>
          </div>
        </section>

        {groups.map((g, gi) => (
          <section key={g.title} className={x.group} aria-labelledby={`group-${gi}`} data-light={gi === 1 ? "violet" : gi === 2 ? "cyan" : "cobalt"} data-light-at={gi % 2 ? "left" : "right"}>
            <div className={l.wrap}>
              <div className={x.head}>
                <p className={x.eyebrow}>{g.title}</p>
                <h2 id={`group-${gi}`} className={l.title}>
                  {GROUPS[g.title].title}
                </h2>
                <p className={x.lead}>{GROUPS[g.title].lead}</p>
              </div>
              <ul className={x.sheet} role="list" data-ground={gi === 1 ? undefined : "cool"}>
                {g.items.map((i) => (
                  <li key={i.href} className={x.row}>
                    <Link href={i.href} className={x.name}>
                      {i.label}
                    </Link>
                    <p className={x.thesis}>{i.thesis}</p>
                    <p className={x.text}>{summary(i.slug)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        {rest.length > 0 && (
          <section className={x.group} aria-labelledby="group-more">
            <div className={l.wrap}>
              <div className={x.head}>
                <p className={x.eyebrow}>Brand and content</p>
                <h2 id="group-more" className={l.title}>
                  Brand, content and lifecycle.
                </h2>
                <p className={x.lead}>The identity, content and channels that give the system something worth saying.</p>
              </div>
              <ul className={x.sheet} role="list">
                {rest.map((e) => (
                  <li key={e.path} className={x.row}>
                    <Link href={e.path} className={x.name}>
                      {e.title}
                    </Link>
                    <p className={x.text}>{summary(e.slug)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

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
