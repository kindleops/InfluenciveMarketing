import Link from "next/link";
import { notFound } from "next/navigation";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Opening } from "@/components/optic/Opening";
import { Room, Scope } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";
import { photograph } from "@/components/optic/stills";
import { combosFor, industryBySlug, serviceBySlug } from "@/seo/registry";
import { Days } from "./Days";
import { SocialShoot } from "./Shoot";
import { src } from "./parts";
import { shootFor } from "./shoots";
import s from "./page.module.css";

/*
 * /services/social-media. One day of shooting: photographed on the light
 * table, then the sheet itself, the month it fills, the replies under it and
 * how far a post carries (./Shoot); what the work covers; the same kind of
 * day at six other businesses, each the door to its industry page; how the
 * work runs and whom it suits.
 *
 * From the registry entry: title, description and canonical, the structured
 * data, the questions, the links and the /start?need= path (ServicePage).
 * The section anchors are the shared template's.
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

const AREAS: { title: string; text: string }[] = [
  { title: "Channel strategy", text: "Which places matter for your audience, what each one is for, and which ones you can stop feeding." },
  { title: "Content system", text: "Formats a small team can repeat, and one shoot or one good idea turned into posts made for each place." },
  { title: "Founder and expert voice", text: "Ghostwriting and editing for the people customers would rather hear from, especially on LinkedIn." },
  { title: "Creator partnerships", text: "Creators whose audience is your audience, a brief with room in it, and rights and disclosure settled in writing." },
  { title: "Community management", text: "Who answers what, how fast, and what goes to a person. A regular digest of what people are telling you." },
  { title: "Paid social support", text: "Posts that earned attention become ads, and what we learn from the ads comes back to the next shoot." },
];

const STEPS: { title: string; text: string }[] = [
  { title: "Listen", text: "We go through your accounts, read what your audience talks about, and ask sales and support what they get asked every day." },
  { title: "Define", text: "We choose the channels, give each one a job, and agree on what social will answer for and what it will not." },
  { title: "Shoot and publish", text: "We make a month at a time, approve it once with you, and keep a pace you could hold for a year." },
  { title: "Learn and amplify", text: "We judge formats and series over single posts. What fails is dropped, what works is repeated, and the best of it is tested as an ad." },
];

/** A list, read as one sentence. */
const sentence = (list: string[]) => `${list.map((x, i) => (i ? x[0]!.toLowerCase() + x.slice(1) : x)).join("; ")}.`;

export function SocialPage() {
  const p = serviceBySlug(SLUG);
  if (!p) notFound();
  const photo = photograph("social-contacts");
  const way = {
    title: "One day of shooting, a month of posts",
    lead: "Social media marketing planned as one program: organic posts, creator partnerships and paid support, each given the job it does best.",
    trail: serviceTrail(SLUG),
    href: startHref(SLUG),
    aside: { label: "Open the contact sheet", href: "#demo" },
  };

  return (
    <ServicePage
      slug={SLUG}
      reading={PLAN}
      close={{ title: "What would we find on your sheet?", lead: "Send us your last month of posts. We reply with the ones we would keep, and what is missing.", sun: 74 }}
      opening={
        photo ? (
          <Opening {...way} {...photo} />
        ) : (
          <FilmOpening {...way} stage={false} className={s.opening}>
            <div className={s.strip} role="img" aria-label="Three frames from the page’s example shoot, large: five mended lamps lit on a dark bench, a brass lamp base polished on one side, and three light bulbs of different warmth.">
              {(["row-c", "brass-b", "bulbs-a"] as const).map((f, i) => (
                <img key={f} src={`/services/social/lamps-${f}.webp`} alt="" width={960} height={640} loading={i ? "lazy" : "eager"} fetchPriority={i ? undefined : "high"} decoding="async" />
              ))}
            </div>
          </FilmOpening>
        )
      }
    >
      <SocialShoot />

      <Room id="included" tight ground="porcelain" aria-labelledby="scope-title">
        <Scope set="beside" areas={AREAS}>
          <p className={o.body}>
            <b>What we watch.</b> {sentence(p.measures)}
          </p>
        </Scope>
      </Room>

      <Room tight aria-labelledby="days-title">
        <Days
          title="Six other days"
          lead="What you can shoot, say and show changes with the business. These six are invented too, and each has its own sheet."
          days={combosFor({ service: SLUG }).map((c) => {
            const shoot = shootFor(c.industry);
            const [setup, take] = FACE[c.industry] ?? [shoot.setups[0]!.key, shoot.setups[0]!.cover];
            return { href: `/services/${c.service}/${c.industry}`, name: industryBySlug(c.industry)!.name, business: `${shoot.business}, an example`, picture: src(shoot.id, setup, take) };
          })}
        />
      </Room>

      <Room id="process" tight ground="porcelain" aria-labelledby="process-title">
        <div className={o.wrap}>
          <div className={s.top}>
            <h2 id="process-title" className={o.headline}>
              How a month is made
            </h2>
            <p id="problem" className={o.body}>
              A calendar full of posts is easy to buy and easy to scroll past. Your posts sit between somebody’s sister and somebody’s dog. They get shown when people stop, answer or pass them on. So we start with what each post is for, make fewer of them, and say plainly what posting cannot do.
            </p>
          </div>
          <ol className={s.steps} role="list">
            {STEPS.map((x) => (
              <li key={x.title}>
                <h3 className={o.title}>{x.title}</h3>
                <p className={o.body}>{x.text}</p>
              </li>
            ))}
          </ol>
          <div className={s.fit} id="fit">
            <div>
              <h2 id="fit-title" className={o.sub}>
                A good fit
              </h2>
              <ul role="list">
                {p.fit.for.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={o.sub}>Not the right fit</h3>
              <ul role="list">
                {p.fit.notFor.map((x) => (
                  <li key={x}>{x}</li>
                ))}
                <li>
                  Still comparing? Read{" "}
                  <Link href="/guides/how-to-choose-a-marketing-agency" className={o.link}>
                    how to choose the right partner
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Room>
    </ServicePage>
  );
}
