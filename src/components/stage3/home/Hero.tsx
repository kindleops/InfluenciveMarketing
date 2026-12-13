import Link from "next/link";
import { brand } from "@/config/brand";
import { LAUNCHES } from "@/components/stage3/nav/data";
import { MonolithCanvas } from "./monolith/MonolithCanvas";
import { StageDirector, StageHud } from "./monolith/StageDirector";
import s from "./hero.module.css";

/* Hero: one object, three chapters. The text is server-rendered and readable
   without JS; the object and the synced readouts are progressive layers. */

const BUILD_STEPS = [
  "Data model and migrations",
  "APIs, auth and permissions",
  "Jobs, queues and integrations",
  "Interface and design system",
  "Tests, types and contract checks",
  "Release, with a rollback",
];

const PATH_STEPS: { route: string; on: string; tone?: "wait" }[] = [
  { route: "Inquiry arrives, intent classified", on: "routed" },
  { route: "Contact enriched, CRM record updated", on: "routed" },
  { route: "Reply drafted from your own documents", on: "routed" },
  { route: "Refund above the limit", on: "waiting for a person", tone: "wait" },
  { route: "Every step written to the trace", on: "logged" },
];

const SERVICES = {
  build: {
    all: { label: "Everything in Build", href: "/build" },
    links: [
      { label: "Web apps", href: "/services/web-app-development" },
      { label: "Front end", href: "/services/frontend-development" },
      { label: "Back end & APIs", href: "/services/backend-development" },
      { label: "Web design", href: "/services/web-design" },
    ],
  },
  automate: {
    all: { label: "Everything in Automate", href: "/automate" },
    links: [
      { label: "AI agents", href: "/services/ai-agent-development" },
      { label: "AI automation", href: "/services/ai-automation" },
      { label: "Workflow automation", href: "/services/workflow-automation" },
      { label: "Custom AI & LLM apps", href: "/services/custom-ai-development" },
    ],
  },
  grow: {
    all: { label: "Everything in Grow", href: "/grow" },
    links: [
      { label: "SEO", href: "/services/seo" },
      { label: "Paid media", href: "/services/paid-media" },
      { label: "Conversion", href: "/services/cro" },
      { label: "Content", href: "/services/content-marketing" },
    ],
  },
};

function Services({ k }: { k: keyof typeof SERVICES }) {
  const g = SERVICES[k];
  return (
    <ul className={s.svc} role="list">
      {g.links.map((l) => (
        <li key={l.href}>
          <Link href={l.href}>{l.label}</Link>
        </li>
      ))}
      <li className={s.svcAll}>
        <Link href={g.all.href}>
          {g.all.label} <span aria-hidden="true">→</span>
        </Link>
      </li>
    </ul>
  );
}

export function Hero() {
  return (
    <section id="s3-stage" className={s.stage} data-chapter="intro" aria-labelledby="home-title">
      {/* The chapter rail pins with the object but sits above the chapter copy,
          so on a phone the copy scrolls under it and it stays readable. */}
      <div className={s.railPin}>
        <StageHud />
      </div>
      <div className={s.sticky}>
        <div className={s.floor} aria-hidden="true" />
        <p className={s.verbs} aria-hidden="true">
          <span data-v="build">Build</span>
          <span data-v="automate">Automate</span>
          <span data-v="grow">Grow</span>
        </p>
        <MonolithCanvas label="A monolith of black chrome plates on a crystal core in a titanium frame. As you scroll it assembles, cobalt pathways light up through it, and its plates open like louvres to show our own products inside." />
      </div>

      <div className={s.flow}>
        <div className={s.intro}>
          <h1 id="home-title" className={s.h1}>
            <span className="sr-only">Build, automate, grow. </span>
            Software, AI and growth, engineered as one system.
          </h1>
          <p className={s.lede}>
            {brand.name} designs and builds web platforms, puts AI agents and automation to work inside them, and runs the search, media and creative that
            bring demand in. One senior team, from the first commit to the first customer.
          </p>
          <div className={s.ctas}>
            <Link href="/start" className={s.primary}>
              Start a project
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>
            <Link href="/intelligence" className={s.secondary}>
              <span className={s.orb} aria-hidden="true" />
              Ask {brand.name} Intelligence
            </Link>
          </div>
        </div>

        <article id="ch-build" className={s.chapter} aria-labelledby="ch-build-title">
          <div className={s.panel}>
            <p className={s.chNum}>01</p>
            <h2 id="ch-build-title" className={s.chVerb}>
              Build
            </h2>
            <p className={s.chHead}>Software, constructed.</p>
            <p className={s.chBody}>
              Web platforms, client portals and internal tools, with the APIs, data and jobs behind them. One team designs and engineers the whole of it: typed
              end to end, tested on every change, released behind a rollback.
            </p>
            <div className={s.readout}>
              <p className={s.readoutHead}>
                <span>Construction sequence</span>
                <span>Illustrative</span>
              </p>
              <ol className={s.manifest} role="list">
                {BUILD_STEPS.map((step, i) => (
                  <li key={step} data-build-step={i} data-state="set">
                    <span className={s.mIdx}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={s.mName}>{step}</span>
                    <span className={s.mState}>
                      <span data-s="queued">queued</span>
                      <span data-s="placing">placing</span>
                      <span data-s="set">set</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <Services k="build" />
          </div>
        </article>

        <article id="ch-automate" className={s.chapter} aria-labelledby="ch-automate-title">
          <div className={s.panel}>
            <p className={s.chNum}>02</p>
            <h2 id="ch-automate-title" className={s.chVerb}>
              Automate
            </h2>
            <p className={s.chHead}>Intelligence, made operational.</p>
            <p className={s.chBody}>
              AI agents and workflows that read, decide and act inside the tools you already run. Each agent has scoped permissions and a log of every step, and
              a person signs off anything costly, public or irreversible.
            </p>
            <div className={s.readout}>
              <p className={s.readoutHead}>
                <span>Pathways</span>
                <span>Example routes</span>
              </p>
              <ol className={s.register} role="list">
                {PATH_STEPS.map((p, i) => (
                  <li key={p.route} data-path-step={i} data-state="on" data-tone={p.tone}>
                    <i aria-hidden="true" />
                    <span className={s.rName}>{p.route}</span>
                    <span className={s.rState}>{p.on}</span>
                  </li>
                ))}
              </ol>
            </div>
            <Services k="automate" />
          </div>
        </article>

        <article id="ch-grow" className={s.chapter} aria-labelledby="ch-grow-title">
          <div className={s.panel}>
            <p className={s.chNum}>03</p>
            <h2 id="ch-grow-title" className={s.chVerb}>
              Grow
            </h2>
            <p className={s.chHead}>Demand, brought into focus.</p>
            <p className={s.chBody}>
              Search, paid media, conversion and creative that bring demand into the systems we build, judged by revenue rather than visits. The same team builds
              products of its own, and the lens shows them as they are.
            </p>
            <div className={s.readout}>
              <p className={s.readoutHead}>
                <span>In the lens</span>
                <span>Own products · statuses as verified</span>
              </p>
              <ol className={s.works} role="list">
                {LAUNCHES.map((l, i) => (
                  <li key={l.slug} data-work={i} {...(i === 0 ? { "data-active": "" } : {})}>
                    <Link href={`/work/${l.slug}`}>
                      <span className={s.wName}>{l.title}</span>
                      <span className={s.wStatus}>{l.status}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
            <Services k="grow" />
          </div>
        </article>
      </div>
      <StageDirector sectionId="s3-stage" />
    </section>
  );
}
