import Link from "next/link";
import { heading } from "@/components/reading/typeset";
import { published, resolveRelated } from "@/seo/registry";
import { Close, Crumbs, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Horizon } from "./Horizon";
import { Numbers } from "./Numbers";
import { Opening } from "./Opening";
import { Questions } from "./Questions";
import { Report } from "./Report";
import p from "./page.module.css";
import s from "./opening.module.css";

/*
 * /research/paid-search-economics-high-ticket-services
 *
 * A click is worth twenty-seven dollars, and here is why: five figures, each
 * made from the one above it, are the opening, the instrument and the spine
 * of the report. The text is the registry entry's, word for word.
 */

const SLUG = "paid-search-economics-high-ticket-services";
export const report = published.research.find((r) => r.slug === SLUG)!;
export const path = `/research/${SLUG}`;

/* Words of the title that stay on one line, so its lines fall the same in whichever typeface arrives first. */
const PHRASES = /(The Economics|of Paid Search|High-Ticket Services)/;

/* The three pages that work on the rates in the chain; the rest follow as a line. */
const NEXT = [
  { path: "/playbooks/speed-to-lead", name: "Speed to lead", why: "How to get every inbound lead to a named owner quickly, so more of the leads you pay for qualify." },
  { path: "/guides/landing-page-optimization", name: "Landing page optimization", why: "How to turn more of the visitors you pay for into leads, starting with a page that keeps the promise in the ad." },
  { path: "/guides/marketing-attribution-models", name: "Marketing attribution models", why: "What each of six models assumes about credit, and which decisions it can support." },
];

export function PaidSearch() {
  const related = resolveRelated(report.related, path);
  const next = NEXT.filter((n) => related.some((e) => e.path === n.path));
  const rest = related.filter((e) => !NEXT.some((n) => n.path === e.path));
  return (
    <Optic className={p.page}>
      <Numbers>
        <div className={p.mast} />
        <Room as="article" ground="porcelain" bleed className={p.article}>
          <Opening>
            <div className={s.where}>
              <Crumbs
                trail={[
                  { name: "Home", path: "/" },
                  { name: "Research", path: "/research" },
                  { name: report.title, path },
                ]}
              />
            </div>
            <h1 className={`${o.display} ${s.heading}`}>
              {report.title.split(PHRASES).map((words, i) => (i % 2 ? <span key={words}>{heading(words)}</span> : heading(words)))}
            </h1>
          </Opening>
          <Report report={report} questions={<Questions faqs={report.faqs ?? []} />} />
        </Room>
        <Room as="section" ground="void" tight aria-labelledby="next-title" data-wide="">
          <div className={o.wrap}>
            <h2 id="next-title" className={o.small}>
              Read next
            </h2>
            <ul className={p.next} role="list">
              {next.map((e) => (
                <li key={e.path}>
                  <Link href={e.path}>
                    <strong className={o.headline}>{e.name}</strong>
                    <span className={o.body}>{e.why}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className={p.rest}>
              {rest.map((e) => (
                <Link key={e.path} href={e.path} className={o.link}>
                  {e.title}
                </Link>
              ))}
              <Link href="/research" className={o.link}>
                All research
              </Link>
            </p>
          </div>
        </Room>
        <Close title="Bring us your real numbers" lead="Deal value, margin, close rates and what a click costs you now. They show where to look first." href="/start" sun={74} object={<Horizon />} />
      </Numbers>
    </Optic>
  );
}
