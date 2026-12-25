import Link from "next/link";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import s from "./covers.module.css";

/*
 * What an engagement covers: six areas as ruled lines, the name large, what
 * it is for and what it includes beside it; then who does the work and who it
 * is not for.
 */
const AREAS = [
  { title: "Technical", text: "What lets a search engine reach, read and trust every page.", items: ["Crawling and indexing", "Redirects and status codes", "Page speed", "Structured data"] },
  { title: "Architecture", text: "How the pages link, so the ones that matter are found and understood.", items: ["Internal links", "URL structure", "Canonicals", "Orphaned pages"] },
  { title: "Content", text: "Pages that answer what buyers search for, clearly enough to be quoted.", items: ["Query research", "Page briefs", "Rewrites", "Answers AI can cite"] },
  { title: "Local", text: "Where you work, stated the same way everywhere a search engine looks.", items: ["Business profile", "Location pages", "Listings", "Review markup"] },
  { title: "Authority", text: "Mentions and links from sites your buyers already read.", items: ["Digital PR", "Partner links", "Unlinked mentions", "Lost links reclaimed"] },
  { title: "Measurement", text: "Positions, citations and inquiries, read together in one place.", items: ["Rank tracking", "AI answer citations", "Search Console", "Analytics"] },
];

export function Covers() {
  return (
    <Room ground="porcelain" tight id="scope" aria-labelledby="scope-title">
      <div className={o.wrap}>
        <header className={s.head}>
          <h2 id="scope-title" className={o.headline}>
            What the work covers
          </h2>
          <p className={o.lede}>Six areas, taken in the order your site needs them. The workspace above is where we run and report all six.</p>
        </header>
        <ul className={s.areas} role="list">
          {AREAS.map((a) => (
            <li key={a.title}>
              <h3>{a.title}</h3>
              <p className={s.text}>{a.text}</p>
              <p className={s.items}>{a.items.join(", ")}</p>
            </li>
          ))}
        </ul>
        <div className={s.foot}>
          <p className={o.sub}>An SEO lead runs each engagement, with a technical specialist, a content strategist and writers who know your field.</p>
          <div>
            <h3 className={o.sub}>Not the right fit if you want</h3>
            <ul className={s.fit} role="list">
              <li>Promised rankings, or a set number of links.</li>
              <li>
                Traffic next week. That is{" "}
                <Link href="/services/paid-media" className={o.link}>
                  paid media
                </Link>
                .
              </li>
              <li>Results without changes to your templates or hosting.</li>
            </ul>
          </div>
        </div>
      </div>
    </Room>
  );
}
