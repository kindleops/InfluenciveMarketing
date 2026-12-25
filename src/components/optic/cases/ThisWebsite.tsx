import type { WorkItem } from "@/content/work";
import { published, publishedCombos } from "@/seo/registry";
import { Fold } from "../Fold";
import { Close, Optic, Room, Sky } from "../Optic";
import o from "../optic.module.css";
import { Brief } from "./Brief";
import { Capture, Next, Words, cx, plan, type Cut } from "./parts";
import s from "./thiswebsite.module.css";

/*
 * /work/this-website. The site under its own sky, then what a buyer would
 * want of their own: the portal a client signs in to, and an inquiry that
 * cannot get lost. The count of live pages is worked out by the registry
 * when the page is built.
 */

const own = (name: string, alt: string, at: Cut["at"]): Cut => {
  const hand = name.endsWith("-mobile");
  return { src: `/work/this-website/${name}.webp`, alt, w: hand ? 1170 : 2880, h: hand ? 1992 : 1800, at };
};

const HOME = "The home page of this website: its headline, a start button and the first lines of an agent’s run beneath it";
const PORTAL = "The client portal on demo data: a list of decisions waiting for a client and one of them open, with the reason it matters and a button to approve it";

export function ThisWebsite({ item }: { item: WorkItem }) {
  const kinds = [
    { name: "services by industry", live: publishedCombos.length },
    { name: "answers", live: published.answers.length },
    { name: "industries", live: published.industries.length },
    { name: "services", live: published.services.length },
    { name: "guides", live: published.guides.length },
  ].sort((a, b) => b.live - a.live);
  const all = kinds.reduce((n, k) => n + k.live, 0);
  return (
    <Optic className={s.page}>
      <Room as="header" ground="sky" bleed className={s.open} aria-labelledby="page-title">
        <Sky sun={50} />
        <Words
          item={item}
          className={cx(o.wrap, s.words)}
          size={o.display}
          lead="The site you are reading and the system behind it: where an inquiry goes, who approves a proposal, and the portal where a client follows the work."
          note="Internal build, made for our own use. Ongoing."
        />
        <Capture first className={s.home} wide={own("home-desktop", HOME, [0, 0, 2880, 1640])} hand={own("home-mobile", HOME, [0, 0, 1170, 1410])} />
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

      <Room ground="porcelain" aria-labelledby="brief-title">
        <div className={o.wrap}>
          <h2 id="brief-title" className={cx(o.headline, s.briefTitle)}>
            Every inquiry is saved before anyone is told
          </h2>
        </div>
        <Brief />
      </Room>

      <Room aria-labelledby="checked-title">
        <div className={cx(o.wrap, s.checked)}>
          <div className={s.count}>
            <h2 id="checked-title" className={o.headline}>
              Every page is checked before it goes live
            </h2>
            <p className={s.number}>{all}</p>
            <p className={o.lede}>
              pages have passed so far: {kinds.map((k, i) => `${i === 0 ? "" : i === kinds.length - 1 ? " and " : ", "}${k.live} ${k.name}`).join("")}.
            </p>
          </div>
          <ul className={s.signals} role="list" aria-label="What is checked">
            {item.signals.map((x) => (
              <li key={x} className={o.title}>
                {x}
              </li>
            ))}
          </ul>
        </div>
      </Room>

      <Room ground="porcelain" tight aria-labelledby="why-title">
        <div className={o.wrap}>
          <h2 id="why-title" className={o.headline}>
            Why we built it
          </h2>
          <p className={cx(o.title, s.why)}>{item.challenge}</p>
          <div className={s.runs}>
            <Fold id="system" title="What runs behind the pages" className={o.title} bare>
              <ul className={s.rows} role="list">
                {item.system.map((a) => (
                  <li key={a.name}>
                    <h3 className={o.sub}>{a.name}</h3>
                    <p>{a.detail}</p>
                  </li>
                ))}
              </ul>
            </Fold>
            <Fold id="rules" title="The rules it follows" className={o.title} bare>
              <ul className={s.rows} role="list">
                {item.approach.map((a) => (
                  <li key={a.step}>
                    <h3 className={o.sub}>{a.step}</h3>
                    <p>{a.detail}</p>
                  </li>
                ))}
              </ul>
              <p className={cx(o.body, s.shown)}>Each claim on this page was checked against the source, and we will show it to you on a call.</p>
            </Fold>
          </div>
        </div>
      </Room>

      <Next item={item} line="A concept for software companies whose product has outgrown its brand: one sentence, set once and used everywhere." />
      <Close title="Tell us what your site should run for you" lead="What visitors come for, what happens to a request today, and who has to keep the pages true." href="/start?from=work" sun={50}>
        {plan}
      </Close>
    </Optic>
  );
}
