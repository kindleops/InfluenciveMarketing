import Link from "next/link";
import { brand } from "@/config/brand";
import type { ServicePage } from "@/content/commercial/types";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { answersForService, combosFor, industryBySlug } from "@/seo/registry";
import { IssueRegister, PullRequest, QueryMap, RedirectMap, TemplateVitals, Verification } from "./Artefacts";
import { Considerations } from "./Considerations";
import { FindingTrace } from "./FindingTrace";
import Workbench from "./Workbench";
import s from "./view.module.css";

/*
 * The SEO page body, approved at /preview/seo and live at /services/seo.
 *
 * shell="site": inside the site chrome (src/components/layout/SiteChrome.tsx),
 * which brings the nav and footer; the route adds the metadata, JSON-LD, the
 * "Keep reading" links and the shared close (ProjectCTA), so this view has
 * no close of its own. The site nav is dark and transparent at the top of
 * the page, so a black band sits behind it (view.module.css, "Site shell").
 *
 * shell="preview": the prototype route, with its own light nav and footer
 * around it and the prototype's own close kept for reference.
 *
 * The questions are the service's registry FAQs (the route's FAQPage JSON-LD
 * describes exactly these), and the answers, industry pages and start links
 * come from the same registry the other service pages read.
 */

const VIEWS = [
  ["Architecture", "The crawl, drawn by click depth. Edge weight is link equity; badges are open issues."],
  ["Diagnosis", "Server HTML against the rendered DOM, canonical resolution, markup, links and the search result."],
  ["Search intelligence", "The query export read against the site: intent, which URL answers, where two compete."],
  ["Remediation", "Fixes as diffs, deployed to staging, verified by a re-crawl of the affected branch."],
];

const METHOD: { t: string; read: string; decide: string; get: string }[] = [
  {
    t: "Diagnose",
    read: "A full crawl with rendering, Search Console, server logs where we can get them, analytics by template.",
    decide: "Which constraints actually limit the site, ranked by impact and ease. Most warnings do not make the list.",
    get: "Issue register, redirect and canonical map, query-to-URL map, template vitals.",
  },
  {
    t: "Architect",
    read: "Real query data, the pages that rank for it, what they cover and what they miss.",
    decide: "Which topics the site should own, the hubs and templates that carry them, and the URL structure.",
    get: "Topic map, template specifications, internal linking rules, content briefs.",
  },
  {
    t: "Build",
    read: "Your repository or CMS, your release process.",
    decide: "The order fixes ship in, so each release can be read on its own.",
    get: "Tickets or pull requests, each with a verification step and an annotated release.",
  },
  {
    t: "Compound",
    read: "Re-crawls, search data by section and template, pipeline where it can be attributed.",
    decide: "What to extend, what to refresh, what to merge or retire.",
    get: "A quarterly read: what moved, what did not, and why.",
  },
];

const firstSentence = (t: string) => t.split(/(?<=[.!?])\s/)[0];

export function SeoView({ page: p, shell }: { page: ServicePage; shell: "site" | "preview" }) {
  const start = `/start?need=${DISCIPLINE_NEED[p.discipline]}`;
  const answers = answersForService(p.slug).slice(0, 6);
  const industries = combosFor({ service: p.slug }).map((c) => ({ href: `/services/${c.service}/${c.industry}`, name: industryBySlug(c.industry)!.name }));

  return (
    <div className={s.page} data-shell={shell}>
      <section className={s.hero} aria-labelledby="seo-h1">
        <div className={s.heroCopy}>
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><span aria-current="page">{p.name}</span></li>
            </ol>
          </nav>
          <p className={s.kicker}>SEO · technical audit, search architecture, remediation</p>
          <h1 id="seo-h1" className={s.h1}>See your site the way a search engine reads it.</h1>
        </div>
        <div className={s.heroSide}>
          <p className={s.lead}>
            We crawl every URL with rendering on, trace where internal link equity actually goes, read the queries the site already earns, and ship fixes as code your team can review. Then we crawl again to prove they landed.
          </p>
          <div className={s.ctas}>
            <Link href={start} className={s.btn}>Start a project</Link>
            <a href="#deliverables" className={s.btnGhost}>What an audit produces</a>
          </div>
        </div>
      </section>

      <section id="demo" className={s.product} aria-label="Example audit workspace">
        <Workbench />
        <div className={s.productMeta}>
          <p><b>Example audit, live.</b> varnholt-facilities.example is a fictional property; every figure is computed from one example crawl. Not a forecast.</p>
          <ol className={s.viewKey}>
            {VIEWS.map(([t, d]) => (
              <li key={t}><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.traceSec} aria-labelledby="trace-h">
        <div className={s.secHead}>
          <h2 id="trace-h" className={s.h2}>One finding, end to end.</h2>
          <p className={s.secLead}>The orphan service page from the example audit, followed from the sitemap to a verified re-crawl. Diagnosis and remediation are one chain of evidence, and every link in it is checkable.</p>
        </div>
        <FindingTrace />
      </section>

      <section id="deliverables" className={s.deliver} aria-labelledby="deliver-h">
        <div className={s.secHead}>
          <h2 id="deliver-h" className={s.h2}>What the audit actually produces.</h2>
          <p className={s.secLead}>
            Not a PDF of warnings. Six working files for developers, editors and leadership, shown here exactly as the example audit above produced them. Every count matches the workspace.
          </p>
        </div>
        <div className={s.table}>
          <IssueRegister />
          <RedirectMap />
          <PullRequest />
          <Verification />
          <TemplateVitals />
          <QueryMap />
        </div>
      </section>

      <section className={s.tech} aria-labelledby="tech-h">
        <div className={s.techBody}>
          <div className={s.techHead}>
            <h2 id="tech-h" className={s.h2}>Where search problems actually live.</h2>
            <p className={s.secLead}>The mechanisms behind the six findings in the example crawl. Each sits upstream of any single page, and each links to its row in the issue register.</p>
          </div>
          <Considerations />
        </div>
      </section>

      <section id="process" className={s.method} aria-labelledby="method-h">
        <div className={s.secHead}>
          <h2 id="method-h" className={s.h2}>How the engagement runs.</h2>
          <p className={s.secLead}>A fixed-scope audit first, then a retainer for the work it calls for. Six-month minimum, read quarterly. The team: an SEO lead, a technical SEO, a content strategist and writers who know the subject.</p>
        </div>
        <div className={s.runsheet} role="table" aria-label="Engagement phases">
          <div className={s.rsHead} role="row">
            <span role="columnheader">Phase</span>
            <span role="columnheader">What we read</span>
            <span role="columnheader">What we decide</span>
            <span role="columnheader">What you receive</span>
          </div>
          {METHOD.map((m, k) => (
            <div key={m.t} className={s.rsRow} role="row">
              <span role="rowheader" className={s.rsPhase}><em>{String(k + 1).padStart(2, "0")}</em>{m.t}</span>
              <span role="cell"><b className={s.rsLabel}>What we read</b>{m.read}</span>
              <span role="cell"><b className={s.rsLabel}>What we decide</b>{m.decide}</span>
              <span role="cell"><b className={s.rsLabel}>What you receive</b>{m.get}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="fit" className={s.fit} aria-labelledby="fit-h">
        <h2 id="fit-h" className={s.h2}>What this work will not do.</h2>
        <div className={s.fitGrid}>
          <ul className={s.wont}>
            <li>Promise a position. Nobody controls how a search engine ranks pages.</li>
            <li>Buy links or place them in schemes. Authority comes from your own expertise and data.</li>
            <li>Call a model a forecast. Where we estimate, we say so and show the assumption.</li>
            <li>Control what an AI answer says. We make your facts easy to extract; the system decides.</li>
          </ul>
          <div className={s.fitCols}>
            <div>
              <h3>A good fit</h3>
              <ul>
                <li>Buyers research before they talk to sales</li>
                <li>A real content or catalogue footprint to organise</li>
                <li>Subject-matter access, not just a brief</li>
                <li>At least two quarters of commitment</li>
              </ul>
            </div>
            <div>
              <h3>Not a fit</h3>
              <ul>
                <li>Traffic needed next week: that is paid media</li>
                <li>Templates or hosting that cannot be changed</li>
                <li>A fixed number of links per month</li>
              </ul>
            </div>
          </div>
        </div>
        {industries.length > 0 && (
          <div className={s.byIndustry}>
            <h3>{`${p.name} by industry`}</h3>
            <ul>
              {industries.map((x) => (
                <li key={x.href}><Link href={x.href}>{`${p.name} for ${x.name}`}</Link></li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section id="faq" className={s.faq} aria-labelledby="faq-h">
        <h2 id="faq-h" className={s.h2}>Questions buyers ask first.</h2>
        <dl className={s.faqList}>
          {p.faqs.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
        {answers.length > 0 && (
          <div className={s.answers}>
            <h3>Answered at length</h3>
            <ul>
              {answers.map((a) => (
                <li key={a.slug}>
                  <Link href={`/answers/${a.slug}`}>
                    <b>{a.question}</b>
                    <span>{firstSentence(a.shortAnswer)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className={s.allAnswers}><Link href="/answers">All answers</Link></p>
          </div>
        )}
      </section>

      {shell === "preview" && (
        <section className={s.close} aria-labelledby="close-h">
          <h2 id="close-h" className={s.closeH}>Send us the domain. The first crawl shows where to start.</h2>
          <div className={s.closeSide}>
            <p>{`${brand.name} runs the audit at a fixed scope and hands over every file on this page. You decide what happens next.`}</p>
            <div className={s.ctas}>
              <Link href={start} className={s.btn}>Start a project</Link>
              <Link href="/architect" className={s.btnGhost}>Plan it with the Project Architect</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
