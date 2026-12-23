import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { startHref } from "@/components/bench/eng/ServiceBench";
import lower from "@/components/bench/eng/lower.module.css";
import { Index, Queries } from "@/components/bench/seo/Lower";
import seoLower from "@/components/bench/seo/lower.module.css";
import { RouteHero } from "@/components/heroes/RouteHero";
import { SERVICE_HERO } from "@/components/heroes/registry";
import { CloseLight, Page } from "@/components/kit/Kit";
import pm from "@/components/premium/premium.module.css";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { WORK_KIND, workForService, workName } from "@/content/work";
import { ACCENT_TONE, DISCIPLINE_ACCENT, DISCIPLINE_NAME } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { answersForService, combosFor, industryBySlug, resolveRelated, serviceBySlug } from "@/seo/registry";
import env from "../../material/environments.module.css";
import { Web } from "./Web";
import s from "./webpage.module.css";

/*
 * /services/web-design. The hero, then the wall (./Web: every page of an
 * example site and a week of its editor's requests), then what usually goes
 * wrong, told as the second year of an ordinary site. What the work covers
 * is a sheet of the things that get handed over, each drawn as itself: a
 * sitemap, a form with the needless questions struck out, a type scale, a
 * content type, three limits, a redirect map. Then the sequence, the terms,
 * and the lower run the service pages share.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the hero's words; the FAQs word for
 * word; related pages, answers, own work and the industry pages; the
 * /start?need= path. The section anchors are the shared template's.
 */

const SLUG = "web-design";

const YEAR: [string, string][] = [
  ["Launch day", "Everyone looks at the home page. It is lovely."],
  ["Month three", "A headline needs changing. Marketing files a ticket."],
  ["Month six", "Campaign pages move to a separate tool, because the CMS cannot make them."],
  ["Month ten", "A new section arrives with styles of its own."],
  ["Month fourteen", "The pages are slower. Nobody has measured since launch."],
];

const KIT: { key: string; title: string; text: string; piece: ReactNode }[] = [
  {
    key: "map",
    title: "The structure",
    text: "Interviews, your analytics and an inventory of what you already have decide what the site says, to whom, and in what order.",
    piece: (
      <ul className={s.map} role="list">
        <li>Home</li>
        <li>
          Tools <span>five, from records</span>
        </li>
        <li>
          Workshop <span>one page, merged from three</span>
        </li>
        <li>
          Journal <span>written by the toolmaker</span>
        </li>
        <li>
          Repair week <span>comes down by itself</span>
        </li>
        <li data-cut="">
          Welcome <span>nobody opened it</span>
        </li>
      </ul>
    ),
  },
  {
    key: "form",
    title: "Pages with one job",
    text: "One clear action to a page, proof where the doubt comes up, and a form that asks only what somebody will use.",
    piece: (
      <ul className={s.form} role="list">
        <li>Name</li>
        <li>Email</li>
        <li>What do you need?</li>
        <li data-cut="">Company size</li>
        <li data-cut="">Job title</li>
        <li data-cut="">How did you hear about us?</li>
      </ul>
    ),
  },
  {
    key: "type",
    title: "A design system",
    text: "Type, color, spacing and components, the same in the design files and in the code. A new page is put together from parts that already work.",
    piece: (
      <div className={s.type}>
        <b>Aa</b>
        <dl>
          <div>
            <dt>Title</dt>
            <dd>three sizes, by length</dd>
          </div>
          <div>
            <dt>Text</dt>
            <dd>one size, one measure</dd>
          </div>
          <div>
            <dt>Button</dt>
            <dd>one kind that stands out</dd>
          </div>
        </dl>
      </div>
    ),
  },
  {
    key: "cms",
    title: "A CMS shaped like your business",
    text: "Fields named the way you talk, with roles, live previews and limits that keep a page from breaking. In Sanity, Contentful, WordPress or Webflow, whichever fits how you publish.",
    piece: (
      <dl className={s.fields}>
        <div data-top="">
          <dt>Tool</dt>
          <dd>edited by the shop manager</dd>
        </div>
        <div>
          <dt>Name</dt>
          <dd>words, 40 at most</dd>
        </div>
        <div>
          <dt>Price</dt>
          <dd>money</dd>
        </div>
        <div>
          <dt>Photograph</dt>
          <dd>needs a description</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>a number, in pounds</dd>
        </div>
        <div>
          <dt>Sharpening</dt>
          <dd>from the shared record</dd>
        </div>
      </dl>
    ),
  },
  {
    key: "speed",
    title: "Speed with a limit on it",
    text: "Accessible pages, built against Google’s own thresholds and measured on three quarters of real visits.",
    piece: (
      <dl className={s.limits}>
        <div>
          <dd>2.5 s</dd>
          <dt>for the main thing to appear (LCP)</dt>
        </div>
        <div>
          <dd>200 ms</dd>
          <dt>to answer a tap (INP)</dt>
        </div>
        <div>
          <dd>0.1</dd>
          <dt>of layout shift, so nothing jumps (CLS)</dt>
        </div>
      </dl>
    ),
  },
  {
    key: "move",
    title: "A careful move",
    text: "Every old address goes somewhere sensible. Tracking and structured data are checked, and the new site is crawled before anyone sees it.",
    piece: (
      <table className={s.moves}>
        <caption>Redirect map, first lines</caption>
        <tbody>
          <tr>
            <td>/product.php?id=4</td>
            <td>/tools/smoothing-plane</td>
          </tr>
          <tr>
            <td>/about-us-2</td>
            <td>/workshop</td>
          </tr>
          <tr>
            <td>/repairs-2019</td>
            <td>/repair-week</td>
          </tr>
        </tbody>
      </table>
    ),
  },
];

const STEPS: [string, string][] = [
  ["Discover", "We interview, read the analytics, and sit with the person who edits the site today."],
  ["Structure", "Sitemap, content model and wireframes, agreed before any visual design. Changing these later costs the most."],
  ["Design", "Key templates first, then the system. Reviewed on real phones, with real copy."],
  ["Build", "Components, templates, CMS and your content. Accessibility and speed are checked on every change."],
  ["Hand over", "A staged launch with monitoring. Your team gets training, documentation and the library."],
];

export function WebDesignPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];
  const start = startHref(SLUG);
  const industries = combosFor({ service: SLUG }).map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
  const related = resolveRelated(p.related, path).map((e) => ({ label: e.title, href: e.path }));
  const seen = new Set(related.map((r) => r.href));
  const answers = answersForService(SLUG)
    .map((a) => ({ label: a.question, href: `/answers/${a.slug}` }))
    .filter((a) => !seen.has(a.href));
  const work = workForService(SLUG).map((w) => ({ label: `${workName(w)} (${WORK_KIND[w.kind].label.toLowerCase()})`, href: `/work/${w.slug}` }));

  return (
    <>
      <JsonLd data={serviceLd({ name: p.name, description: p.metaDescription, path, serviceType: p.name })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      <JsonLd data={faqLd(p.faqs)} />
      <RouteHero
        id={SERVICE_HERO[SLUG]!}
        data={{
          crumbs: trail,
          eyebrow: `${p.hero.eyebrow} · ${DISCIPLINE_NAME[p.discipline]}`,
          title: [p.hero.title[0], p.hero.title[1]],
          lead: p.hero.lead,
          primary: { label: "Start a project", href: start },
          secondary: { label: "What’s included", href: "#included" },
          facts: [
            { label: "Engagement", value: p.engagement.model },
            { label: "Timeframe", value: p.engagement.duration },
          ],
          tone: ACCENT_TONE[DISCIPLINE_ACCENT[p.discipline]],
          name: p.name,
        }}
      />
      <Page>
        <Web />

        <section className={s.problem} id="problem" aria-labelledby="problem-title">
          <div className={lower.wrap}>
            <h2 id="problem-title" className={s.big}>
              {p.problem.heading}
            </h2>
            <ol className={s.year} role="list">
              {YEAR.map(([when, what]) => (
                <li key={when}>
                  <h3>{when}</h3>
                  <p>{what}</p>
                </li>
              ))}
            </ol>
            <p className={s.cause}>
              The cause is usually the structure. The content was fitted to the mockups, the parts were built for one page each, and nobody owned what happened after launch. <em>We design for the second year.</em>
            </p>
          </div>
        </section>

        <section className={`${env.porcelain} ${s.kit}`} id="included" aria-labelledby="included-title">
          <div className={lower.wrap}>
            <div className={s.kitHead}>
              <h2 id="included-title" className={s.big}>
                What you are handed
              </h2>
              <p>Six things, all of them yours. The examples belong to the invented tool shop above.</p>
            </div>
            <div className={s.sheet}>
              {KIT.map((k) => (
                <article key={k.key} data-piece={k.key}>
                  <div className={s.piece}>{k.piece}</div>
                  <h3>{k.title}</h3>
                  <p>{k.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={s.process} id="process" aria-labelledby="process-title">
          <div className={lower.wrap}>
            <h2 id="process-title" className={s.big}>
              Structure first. <em>It is the cheapest thing to change.</em>
            </h2>
            <ol className={s.steps} role="list">
              {STEPS.map(([name, text]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <dl className={s.terms}>
              <div>
                <dt>Engagement</dt>
                <dd>{p.engagement.model}</dd>
              </div>
              <div>
                <dt>Timeframe</dt>
                <dd>{p.engagement.duration}</dd>
              </div>
              <div>
                <dt>Skills involved</dt>
                <dd>{p.engagement.team}</dd>
              </div>
              <div>
                <dt>What we measure</dt>
                <dd>Time to publish without a developer, speed by template, conversion on the main paths, accessibility against WCAG AA, search visibility kept, forms finished and abandoned</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={s.fit} id="fit" aria-labelledby="fit-title">
          <div className={`${lower.wrap} ${s.fitGrid}`}>
            <h2 id="fit-title" className={s.big}>
              Who it is for
            </h2>
            <ul role="list">
              {p.fit.for.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div>
              <h3>Ask us for something else when</h3>
              <ul role="list">
                <li>You need a quick theme swap on a tight deadline. A site builder template will serve you better.</li>
                <li>
                  Your positioning is still unsettled. <Link href="/services/branding">That work</Link> comes first.
                </li>
                <li>You hope a new design will fix an offer or a price. It will not.</li>
                <li>
                  You are still comparing. Read <Link href="/guides/how-to-choose-a-marketing-agency">how to choose the right partner</Link>.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className={seoLower.faq} id="faq" aria-labelledby="faq-title">
          <div className={`${seoLower.wrap} ${seoLower.faqGrid}`}>
            <h2 id="faq-title" className={seoLower.faqTitle}>
              Questions
            </h2>
            <Queries faqs={p.faqs} ask={start} />
          </div>
        </section>

        <Index
          id="related"
          title="Keep reading"
          groups={[
            { label: "By industry", links: industries },
            { label: "Our work", links: work },
            { label: "Related", links: [...related, { label: "All services", href: "/services" }] },
            { label: "Answers", links: [...answers, { label: "All answers", href: "/answers" }] },
            {
              label: "Plan it",
              links: [
                { label: "Project Architect", href: "/architect" },
                { label: "Ask a question", href: "/intelligence" },
              ],
            },
          ]}
        />

        <section className={lower.close} aria-labelledby="close-title" data-page-close="" data-light="matte">
          <CloseLight />
          <div className={`${lower.wrap} ${lower.closeGrid}`}>
            <div>
              <h2 id="close-title" className={`${lower.title} ${pm.ink}`}>
                What can’t you change today?
              </h2>
              <p className={lower.closeLead}>Send the address of your site and the change you have been waiting on. We reply with why it is hard and what we would do.</p>
            </div>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </section>
      </Page>
    </>
  );
}
