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
import { Content } from "./Content";
import s from "./contentpage.module.css";

/*
 * /services/content-marketing. The hero, then the manuscript (./Content: one
 * example article, edited in place), then the pages of an issue: the same
 * headline under six names, a contents page for what the work covers, one
 * piece on two calendars (the expert's and ours), and what each kind of
 * piece is judged by. Then the terms and the lower run the service pages
 * share.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the hero's words; the FAQs word for
 * word; related pages, answers, own work and the industry pages; the
 * /start?need= path. The section anchors are the shared template's.
 */

const SLUG = "content-marketing";

/** One title, as a whole category publishes it. The last could only come from one of them. */
const SHELF: [string, string][] = [
  ["The ultimate guide to roof maintenance", "Ashgrove Roofing"],
  ["Roof maintenance: the ultimate guide", "Penloft Roofing"],
  ["Your complete guide to roof maintenance", "Marrowby Roofs"],
  ["Roof maintenance 101: a complete guide", "Fenwold Exteriors"],
  ["The only roof maintenance guide you need", "Saltbeck Roofing"],
];

const CONTENTS: { title: string; text: string; piece: string; from: string }[] = [
  {
    title: "What to say",
    text: "Editorial strategy. Who you write for, the positions you want to own, and a plan that balances search, point of view and material for sales.",
    piece: "Find out what is under the roof before you price a new one.",
    from: "A position",
  },
  {
    title: "Getting it out of your experts",
    text: "Short, prepared interviews, recorded and turned into drafts. Your experts check that it is right. They never have to write it.",
    piece: "When do you tell somebody not to replace it?",
    from: "A question",
  },
  {
    title: "Writing and editing",
    text: "Writers who can follow a technical conversation, and editors who cut what does not earn its place. Every claim has something behind it.",
    piece: "Half the roofs we see could have waited. Who counted?",
    from: "An editor’s mark",
  },
  {
    title: "More than a blog",
    text: "Guides, analysis of your own data, newsletters, webinars, video and pages for sales. We choose by where your buyers learn.",
    piece: "What we found under forty flat roofs",
    from: "An analysis of a company’s own records",
  },
  {
    title: "Getting it read",
    text: "A plan for each piece: email, social, communities, partners, paid promotion and sales. Each one gets a version made for it.",
    piece: "Rain is forecast, so here is a job for the day after.",
    from: "The newsletter version",
  },
  {
    title: "Knowing what it did",
    text: "Reading connected to your CRM, so you can see which pieces turn up in open deals and closed ones. That is influence. We never call it proof.",
    piece: "Read by three accounts with an open quote.",
    from: "A line from a report",
  },
];

/* Weeks 0 to 4 of one piece: [who, from, to, what]. */
const WEEKS: { who: "you" | "us"; from: number; to: number; what: string }[] = [
  { who: "us", from: 0, to: 22, what: "Search data, sales calls, questions prepared" },
  { who: "you", from: 23, to: 25, what: "One short interview" },
  { who: "us", from: 26, to: 52, what: "Draft and edit" },
  { who: "you", from: 53, to: 55, what: "A read, for accuracy" },
  { who: "us", from: 56, to: 76, what: "Design, and the other versions" },
  { who: "us", from: 78, to: 100, what: "Out, measured, and refreshed when it ages" },
];

const JUDGED: [string, string][] = [
  ["A guide people search for", "Organic clicks, by topic"],
  ["A newsletter", "Subscribers, and how many come back"],
  ["A page for sales", "How often it is used in a live deal"],
  ["A point of view", "Whether the companies you want to reach are reading it, and how far"],
  ["All of it together", "The pipeline and revenue it had a part in"],
];

export function ContentPage() {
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
        <Content />

        <section className={s.problem} id="problem" aria-labelledby="problem-title">
          <div className={lower.wrap}>
            <h2 id="problem-title" className={s.say}>
              {p.problem.heading}
            </h2>
            <div className={s.shelf}>
              <ul role="list" aria-label="Example headlines from invented companies">
                {SHELF.map(([title, by]) => (
                  <li key={by}>
                    <b>{title}</b>
                    <span>{by}</span>
                  </li>
                ))}
                <li data-own="">
                  <b>We cut into a nine-year-old roof and wrung water out of it</b>
                  <span>Tarrowby Roofing</span>
                </li>
              </ul>
              <div className={s.essay}>
                <p>Most programs publish steadily. Each piece is competent, and it could have come from anyone in the category. Traffic goes up a little. Sales never mentions it.</p>
                <p>Two things are usually missing. Nothing in the piece comes from your own people, and nobody planned how it would reach a reader.</p>
                <p>We start with what your experts know, and we plan where each piece is going before it is written.</p>
              </div>
            </div>
          </div>
        </section>

        <section className={`${env.porcelain} ${s.contents}`} id="included" aria-labelledby="included-title">
          <div className={lower.wrap}>
            <h2 id="included-title" className={s.masthead}>
              Contents
            </h2>
            <ol className={s.entries} role="list">
              {CONTENTS.map((c) => (
                <li key={c.title}>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <blockquote>
                    <p>{c.piece}</p>
                    <footer>{c.from}</footer>
                  </blockquote>
                </li>
              ))}
            </ol>
            <p className={s.fine}>The lines in italics are examples for the invented roofing firm.</p>
          </div>
        </section>

        <section className={s.process} id="process" aria-labelledby="process-title">
          <div className={lower.wrap}>
            <h2 id="process-title" className={s.say}>
              Your expert talks. <em>We do the writing.</em>
            </h2>
            <ol className={s.lanes} role="list" aria-label="One piece, start to finish">
              {WEEKS.map((w) => (
                <li key={w.what} data-who={w.who} style={{ gridColumn: `${w.from + 1} / ${w.to + 1}` }}>
                  <span className={s.bar} />
                  <p>
                    <b>{w.who === "you" ? "Your expert" : "Us"}</b> {w.what}
                  </p>
                </li>
              ))}
            </ol>
            <div className={s.columns}>
              <p>Before the first piece we read what you have already published, look at the search data and listen to recorded sales calls. The question a buyer asks twice is usually the first article.</p>
              <p>Then we agree the themes, the formats and the pace, and how each kind of piece will be judged. Turnaround is planned around your experts’ calendars.</p>
              <p>Every month we report on reading and on pipeline, and we refresh, merge or retire what is no longer doing its job.</p>
            </div>
          </div>
        </section>

        <section className={s.judged} id="measures" aria-labelledby="measures-title">
          <div className={lower.wrap}>
            <h2 id="measures-title" className={s.say}>
              Each kind has its own test.
            </h2>
            <dl className={s.tests}>
              {JUDGED.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={s.fit} id="fit" aria-labelledby="fit-title">
          <div className={`${lower.wrap} ${s.fitGrid}`}>
            <div>
              <h2 id="fit-title" className={s.sub}>
                It suits you if
              </h2>
              <ul role="list">
                <li>Your buyers take a long time to decide.</li>
                <li>Your people know things that are not yet public.</li>
                <li>You can lend us an expert for a short interview, regularly.</li>
                <li>You are ready to connect what people read to your CRM.</li>
              </ul>
            </div>
            <div>
              <h3 className={s.sub}>It does not if</h3>
              <ul role="list">
                <li>You want a high volume of general posts for search.</li>
                <li>You would rather not publish an opinion.</li>
                <li>It has to pay for itself within a quarter.</li>
                <li>
                  You are still comparing. Read <Link href="/guides/how-to-choose-a-marketing-agency">how to choose the right partner</Link>.
                </li>
              </ul>
            </div>
            <dl>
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
            </dl>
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
                What do your buyers keep asking?
              </h2>
              <p className={lower.closeLead}>Send us the question your sales team answers most often. We reply with who we would interview and what we would ask them.</p>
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
