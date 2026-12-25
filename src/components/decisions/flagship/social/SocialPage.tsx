import Link from "next/link";
import { notFound } from "next/navigation";
import lower from "@/components/bench/eng/lower.module.css";
import { RouteHero } from "@/components/heroes/RouteHero";
import { SERVICE_HERO } from "@/components/heroes/registry";
import { Page } from "@/components/kit/Kit";
import { ServicePage } from "@/components/optic/ServicePage";
import { startHref } from "@/components/optic/service";
import { ACCENT_TONE, DISCIPLINE_ACCENT, DISCIPLINE_NAME } from "@/seo/accents";
import { combosFor, industryBySlug, serviceBySlug } from "@/seo/registry";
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

/** Two ways to think it over, kept from the page this replaces. */
const PLAN = [
  { label: "Project Architect", href: "/architect" },
  { label: "Ask a question", href: "/intelligence" },
];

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

  return (
    <ServicePage
      slug={SLUG}
      reading={PLAN}
      close={{ title: "What would we find on your sheet?", lead: "Send us your last month of posts. We reply with the ones we would keep, and what is missing." }}
      opening={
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
      }
    >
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
                <p>We choose the channels, give each one a job, and agree on what social will answer for and what it will not.</p>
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
      </Page>
    </ServicePage>
  );
}
