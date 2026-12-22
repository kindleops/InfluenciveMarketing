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
import { SocialShoot } from "./Shoot";
import { src } from "./parts";
import { shootFor } from "./shoots";
import s from "./page.module.css";

/*
 * /services/social-media. The hero, one plain argument, one day of shooting
 * (./Shoot), the same kind of day at six other businesses, what the work
 * covers set as a call sheet, the month as it runs, who it is for, and the
 * lower run the service pages share.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the hero's words; the FAQs word for
 * word; related pages, answers, own work and the industry pages; the
 * /start?need= path. The section anchors are the shared template's.
 */

const SLUG = "social-media";

/** The frame that stands for each day. */
const FACE: Record<string, [setup: string, take: "a" | "b" | "c"]> = {
  "hospitality-luxury": ["twelve", "a"],
  "home-services": ["trim", "b"],
  "law-firms": ["seat", "b"],
  ecommerce: ["trail", "b"],
  "dental-medical-practices": ["guards", "a"],
  "real-estate": ["kitchen", "a"],
};

const SHEET: { title: string; text: string }[] = [
  { title: "Channel strategy", text: "Which places matter for your audience, what each one is for, and which ones you can stop feeding." },
  { title: "Content system", text: "Formats a small team can repeat, and one shoot or one good idea turned into posts made for each place." },
  { title: "Founder and expert voice", text: "Ghostwriting and editing for the people customers would rather hear from, especially on LinkedIn." },
  { title: "Creator partnerships", text: "Creators whose audience is your audience, a brief with room in it, and rights and disclosure settled in writing." },
  { title: "Community management", text: "Who answers what, how fast, and what goes to a person. A regular digest of what people are telling you." },
  { title: "Paid social support", text: "Posts that earned attention become ads, and what we learn from the ads comes back to the next shoot." },
];

export function SocialPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const path = `/services/${p.slug}`;
  const trail = [
    { name: "Services", path: "/services" },
    { name: p.name, path },
  ];
  const start = startHref(SLUG);
  const combos = combosFor({ service: SLUG });
  const industries = combos.map((c) => ({ label: industryBySlug(c.industry)!.name, href: `/services/${c.service}/${c.industry}` }));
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
        <section className={s.problem} id="problem" aria-labelledby="problem-title">
          <div className={lower.wrap}>
            <h2 id="problem-title">{p.problem.heading}</h2>
            <p>
              A calendar full of posts is easy to buy and easy to scroll past. Your posts sit between somebody’s sister and somebody’s dog. They get shown when people stop, answer or pass them on. So we start with what each post is for, make fewer of them, and say plainly what posting cannot do.
            </p>
          </div>
        </section>

        <SocialShoot />

        <section className={s.days} aria-labelledby="days-title">
          <div className={s.daysHead}>
            <h2 id="days-title">Six other days</h2>
            <p>What you can shoot, say and show changes with the business. These six are invented too, and each has its own sheet.</p>
          </div>
          <ul role="list" className={s.wall}>
            {combos.map((c) => {
              const shoot = shootFor(c.industry);
              const [setup, take] = FACE[c.industry] ?? [shoot.setups[0]!.key, shoot.setups[0]!.cover];
              return (
                <li key={c.industry}>
                  <Link href={`/services/${c.service}/${c.industry}`}>
                    <img src={src(shoot.id, setup, take)} alt="" width={960} height={640} loading="lazy" decoding="async" />
                    <span>
                      <b>{industryBySlug(c.industry)!.name}</b>
                      <i>{shoot.business}, an example</i>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={s.included} id="included" aria-labelledby="included-title">
          <div className={s.sheet}>
            <h2 id="included-title">What’s included</h2>
            <dl>
              {SHEET.map((x) => (
                <div key={x.title}>
                  <dt>{x.title}</dt>
                  <dd>{x.text}</dd>
                </div>
              ))}
            </dl>
            <div className={s.watch}>
              <h3>What we watch</h3>
              <ul role="list">
                {p.measures.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={s.process} id="process" aria-labelledby="process-title">
          <div className={lower.wrap}>
            <h2 id="process-title">How it runs</h2>
            <ol>
              <li>
                <h3>Listen</h3>
                <p>We go through your accounts, read what your audience talks about, and ask sales and support what they get asked every day.</p>
              </li>
              <li>
                <h3>Define</h3>
                <p>We choose the channels, give each one a job, and agree what social will answer for and what it will not.</p>
              </li>
              <li>
                <h3>Shoot and publish</h3>
                <p>We make a month at a time, approve it once with you, and keep a pace you could hold for a year.</p>
              </li>
              <li>
                <h3>Learn and amplify</h3>
                <p>We judge formats and series over single posts. What fails is dropped, what works is repeated, and the best of it is tested as an ad.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className={s.fit} id="fit" aria-labelledby="fit-title">
          <div className={lower.wrap}>
            <h2 id="fit-title">Who it is for</h2>
            <div>
              <h3>A good fit</h3>
              <ul role="list">
                {p.fit.for.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Not the right fit</h3>
              <ul role="list">
                {p.fit.notFor.map((x) => (
                  <li key={x}>{x.replace(" — ", ": ")}</li>
                ))}
                <li>
                  Still comparing? Read <Link href="/guides/how-to-choose-a-marketing-agency">how to choose the right partner</Link>.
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
                What would we find on your sheet?
              </h2>
              <p className={lower.closeLead}>Send us your last month of posts. We reply with the ones we would keep, and what is missing.</p>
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
