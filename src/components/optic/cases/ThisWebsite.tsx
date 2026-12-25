import type { WorkItem } from "@/content/work";
import { MIN_WORDS, gate } from "@/seo/quality";
import { published, publishedCombos, serviceBySlug } from "@/seo/registry";
import { Close, Optic, Room, Sky } from "../Optic";
import o from "../optic.module.css";
import { Gate } from "./Gate";
import { Capture, Next, Words, cx, plan, type Cut } from "./parts";
import s from "./thiswebsite.module.css";

/*
 * /work/this-website. The site under its own sky, and the rule that decides
 * what it publishes, live: the counts below are worked out by the same
 * registry and the same gate when the page is built.
 */

const own = (name: string, alt: string, at: Cut["at"]): Cut => {
  const hand = name.endsWith("-mobile");
  return { src: `/work/this-website/${name}.webp`, alt, w: hand ? 1170 : 2880, h: hand ? 1992 : 1800, at };
};

const HOME = "The home page of this website: its headline, a start button and the first lines of an agent’s run beneath it";
const PORTAL = "The client portal on demo data: a list of decisions waiting for a client and one of them open, with the reason it matters and a button to approve it";

export function ThisWebsite({ item }: { item: WorkItem }) {
  const example = serviceBySlug("ai-automation");
  const read = example ? gate("service", example as unknown as Parameters<typeof gate>[1]) : undefined;
  const kinds = [
    { name: "Services", least: MIN_WORDS.service, live: published.services.length },
    { name: "Services by industry", least: MIN_WORDS.combo, live: publishedCombos.length },
    { name: "Industries", least: MIN_WORDS.industry, live: published.industries.length },
    { name: "Guides", least: MIN_WORDS.guide, live: published.guides.length },
    { name: "Answers", least: MIN_WORDS.answer, live: published.answers.length },
  ];
  const [first, ...rest] = item.challenge.split(/(?<=[.!?])\s/);
  return (
    <Optic className={s.page}>
      <Room as="header" ground="sky" bleed className={s.open} aria-labelledby="page-title">
        <Sky sun={50} />
        <Words
          item={item}
          className={cx(o.wrap, s.words)}
          size={o.display}
          lead="The site you are reading and the operating system behind it: the content, the intake, the sales records, the proposals and a client portal."
          note="Internal build, made for our own use and kept in its own repository. Ongoing."
        />
        <Capture first className={s.home} wide={own("home-desktop", HOME, [0, 0, 2880, 1640])} hand={own("home-mobile", HOME, [0, 0, 1170, 1410])} />
      </Room>

      <Room ground="porcelain" aria-labelledby="gate-title">
        <div className={cx(o.wrap, s.gateHead)}>
          <h2 id="gate-title" className={o.headline}>
            A thin page is never published
          </h2>
          <p className={o.lede}>
            Each page has to reach a number of words, a title of at most 60 characters, a description between 110 and 165 and, where something is sold, at least three questions answered. A page that fails is not shown, linked or listed.
          </p>
        </div>
        {example && read && <Gate title={example.metaTitle} description={example.metaDescription} words={read.words} least={MIN_WORDS.service} faqs={example.faqs.length} name={example.name} />}
        <div className={o.wrap}>
          <table className={s.kinds}>
            <caption className={o.title}>What has passed so far</caption>
            <thead>
              <tr>
                <th scope="col">Kind of page</th>
                <th scope="col">Words, at least</th>
                <th scope="col">Live</th>
              </tr>
            </thead>
            <tbody>
              {kinds.map((k) => (
                <tr key={k.name}>
                  <th scope="row">{k.name}</th>
                  <td>{k.least.toLocaleString("en-US")}</td>
                  <td>{k.live}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Room>

      <Room bleed className={s.portal} aria-labelledby="portal-title">
        <div className={cx(o.wrap, s.portalWords)}>
          <h2 id="portal-title" className={o.headline}>
            A client opens one place and sees what waits
          </h2>
          <p className={o.lede}>Each account sees only its own company, and the server enforces it. This is the public demo, on data made up for it.</p>
        </div>
        <Capture className={s.approvals} wide={own("portal-approvals-desktop", PORTAL, [560, 130, 2320, 1500])} hand={own("portal-approvals-mobile", PORTAL, [0, 196, 1170, 1590])} />
      </Room>

      <Room ground="porcelain" tight aria-labelledby="why-title">
        <div className={cx(o.wrap, s.why)}>
          <div>
            <h2 id="why-title" className={o.headline}>
              Why we built it
            </h2>
            <p className={o.lede}>{first}</p>
            <p className={o.body}>{rest.join(" ")}</p>
          </div>
          <ul className={s.rows} role="list" aria-label="The approach">
            {item.approach.map((a) => (
              <li key={a.step}>
                <h3 className={o.sub}>{a.step}</h3>
                <p>{a.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </Room>

      <Room tight aria-labelledby="system-title">
        <div className={o.wrap}>
          <h2 id="system-title" className={o.headline}>
            The system built
          </h2>
          <ul className={cx(s.rows, s.pairs)} role="list">
            {item.system.map((a) => (
              <li key={a.name}>
                <h3 className={o.sub}>{a.name}</h3>
                <p>{a.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </Room>

      <Room ground="porcelain" tight aria-labelledby="checked-title">
        <div className={cx(o.wrap, s.checked)}>
          <div>
            <h2 id="checked-title" className={o.headline}>
              What is checked, and where
            </h2>
            <p className={o.lede}>These checks run against the system itself. They say whether it works as described, and nothing about traffic, rankings or revenue.</p>
            <ul className={s.signals} role="list">
              {item.signals.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <dl className={s.proof}>
            {item.evidence.map((e) => (
              <div key={e.claim}>
                <dt>{e.claim}</dt>
                <dd>
                  {e.support}
                  {e.ref && <code>{e.ref}</code>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Room>

      <Next item={item} line="A concept for software companies whose product has outgrown its brand: one sentence, set once and used everywhere." />
      <Close title="Tell us what your site should run for you" lead="What visitors come for, what happens to a request today, and who has to keep the pages true." href="/start?from=work" sun={50}>
        {plan}
      </Close>
    </Optic>
  );
}
