import Link from "next/link";
import { notFound } from "next/navigation";
import { Room } from "@/components/optic/Optic";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Opening } from "@/components/optic/Opening";
import { ServicePage } from "@/components/optic/ServicePage";
import o from "@/components/optic/optic.module.css";
import { serviceTrail, startHref } from "@/components/optic/service";
import { photograph } from "@/components/optic/stills";
import { serviceBySlug } from "@/seo/registry";
import { Handed, type Piece } from "./Handed";
import { Web } from "./Web";
import k from "./kit.module.css";
import s from "./webpage.module.css";

/*
 * /services/web-design. A page is typography first, so a word pressed into
 * paper opens it. Then the wall (./Web: every page of an example site and a
 * week of its editor's requests), the largest room. Then what is handed over,
 * one thing at a time and each drawn as itself, how an ordinary site wears
 * out in fourteen months, and how the work runs.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the hero's words; the FAQs word for
 * word; related pages, answers, own work and the industry pages; the
 * /start?need= path. The section anchors are the shared template's.
 */

const SLUG = "web-design";

const LEAD = "We build marketing sites as working systems: a content model that matches how you publish, and templates that stay fast as pages multiply.";

/** Two ways to think it over, kept from the page this replaces. */
const PLAN = [
  { label: "Project Architect", href: "/architect" },
  { label: "Ask a question", href: "/intelligence" },
];

const YEAR: [string, string][] = [
  ["Launch day", "Everyone looks at the home page. It is lovely."],
  ["Month three", "A headline needs changing. Marketing files a ticket."],
  ["Month six", "Campaign pages move to a separate tool, because the CMS cannot make them."],
  ["Month ten", "A new section arrives with styles of its own."],
  ["Month fourteen", "The pages are slower. Nobody has measured since launch."],
];

const KIT: Piece[] = [
  {
    key: "map",
    title: "The structure",
    text: "Interviews, your analytics and an inventory of what you already have decide what the site says, to whom, and in what order.",
    piece: (
      <ul className={k.map} role="list">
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
          <s>Welcome</s> <span>nobody opened it</span>
        </li>
      </ul>
    ),
  },
  {
    key: "form",
    title: "Pages with one job",
    text: "One clear action to a page, proof where the doubt comes up, and a form that asks only what somebody will use.",
    piece: (
      <ul className={k.form} role="list">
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
      <div className={k.type}>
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
      <dl className={k.fields}>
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
      <dl className={k.limits}>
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
      <table className={k.moves}>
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
  const title = p.hero.title.join(" ");
  const aside = { label: "What you get", href: "#included" };
  const photo = photograph("web-design-caret");
  return (
    <ServicePage
      slug={SLUG}
      reading={PLAN}
      close={{ title: "Show us the site you want to change", lead: "Send the address of your site and the change you have been waiting on. We reply with why it is hard and what we would do.", sun: 76 }}
      opening={
        photo ? (
          <Opening
            {...photo}
            className={s.way}
            measure={[11, 8.8]}
            title={title}
            lead={LEAD}
            trail={serviceTrail(SLUG)}
            href={startHref(SLUG)}
            aside={aside}
          />
        ) : (
          <FilmOpening title={title} lead={LEAD} trail={serviceTrail(SLUG)} href={startHref(SLUG)} aside={aside} stage={false}>
            {null}
          </FilmOpening>
        )
      }
    >
      <Web />

      <Room ground="porcelain" id="included" aria-labelledby="included-title">
        <div className={o.wrap}>
          <div className={s.head}>
            <h2 id="included-title" className={o.headline}>
              What you are handed
            </h2>
            <p className={o.lede}>Six things, all of them yours. The examples belong to the invented tool shop above.</p>
          </div>
          <Handed pieces={KIT} />
        </div>
      </Room>

      <Room id="problem" aria-labelledby="problem-title">
        <div className={o.wrap}>
          <div className={s.why}>
            <h2 id="problem-title" className={`${o.headline} ${s.wear}`}>
              {p.problem.heading.replace(/\.$/, "")}
            </h2>
            <p className={o.lede}>
              The cause is usually the structure. The content was fitted to the mockups, the parts were built for one page each, and nobody owned what happened after launch. We design for the second year.
            </p>
          </div>
          <ol className={s.year} role="list">
            {YEAR.map(([when, what]) => (
              <li key={when}>
                <h3 className={o.title}>{when}</h3>
                <p className={o.body}>{what}</p>
              </li>
            ))}
            <li className={s.fall} aria-hidden="true">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0 0Q50 0 100 100" />
              </svg>
            </li>
          </ol>
        </div>
      </Room>

      <Room ground="porcelain" id="process" aria-labelledby="process-title">
        <div className={`${o.wrap} ${s.run}`}>
          <div className={s.terms}>
            <h2 id="process-title" className={o.headline}>
              Structure comes first
            </h2>
            <p className={o.lede}>It is the cheapest thing to change.</p>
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
              <div>
                <dt>What we measure</dt>
                <dd>Time to publish without a developer, speed by template, conversion on the main paths, accessibility against WCAG AA, search visibility kept, forms finished and abandoned</dd>
              </div>
            </dl>
          </div>
          <ol className={s.steps} role="list">
            {STEPS.map(([name, text]) => (
              <li key={name}>
                <h3 className={o.title}>{name}</h3>
                <p className={o.body}>{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <section className={`${o.wrap} ${s.fit}`} id="fit" aria-labelledby="fit-title">
          <div>
            <h2 id="fit-title" className={o.title}>
              Who it is for
            </h2>
            <ul className={o.body} role="list">
              {p.fit.for.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={o.title}>Ask us for something else when</h3>
            <ul className={o.body} role="list">
              <li>You need a quick theme swap on a tight deadline. A site builder template will serve you better.</li>
              <li>
                Your positioning is still unsettled.{" "}
                <Link href="/services/branding" className={o.link}>
                  That work
                </Link>{" "}
                comes first.
              </li>
              <li>You hope a new design will fix an offer or a price. It will not.</li>
              <li>
                You are still comparing. Read{" "}
                <Link href="/guides/how-to-choose-a-marketing-agency" className={o.link}>
                  how to choose the right partner
                </Link>
                .
              </li>
            </ul>
          </div>
        </section>
      </Room>
    </ServicePage>
  );
}
