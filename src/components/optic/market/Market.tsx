import Link from "next/link";
import { fmtDate } from "@/components/editorial/Article";
import type { LocationPage } from "@/content/commercial/types";
import { industryBySlug, serviceBySlug } from "@/seo/registry";
import { Room } from "../Optic";
import o from "../optic.module.css";
import m from "./market.module.css";
import { heading, listed, sentences, set, whole } from "./words";

/* The market on paper, its rules, and who the work is for. Every word is the market entry's. */

type Note = LocationPage["landscape"][number];

/** The market as reading: set as the library's pages are, a note in the margin beside the paragraph it belongs to. */
export function Reading({ title, paragraphs }: { title: string; paragraphs: { text: string; note: Note }[] }) {
  return (
    <Room ground="porcelain" aria-labelledby="market-title">
      <div className={o.wrap}>
        <h2 id="market-title" className={`${o.display} ${m.title}`}>
          {heading(title)}
        </h2>
        <div className={m.column}>
          {paragraphs.map((p) => (
            <div key={p.text} className={m.beside}>
              <p>{set(p.text)}</p>
              <div className={m.aside}>
                <h3 className={o.sub}>{heading(p.note.title)}</h3>
                <p className={o.small}>{whole(p.note.detail)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Room>
  );
}

/** The rules, as a page of law: what it says, then what it changes. The heading stays beside them as they pass. */
export function Rules({ title, rules, updated }: { title: string; rules: LocationPage["rules"]; updated: string }) {
  return (
    <Room aria-labelledby="rules-title">
      <div className={`${o.wrap} ${m.law}`}>
        <h2 id="rules-title" className={o.headline}>
          {title}
        </h2>
        <div className={m.rules}>
          {rules.map((r) => {
            const all = sentences(r.detail);
            return (
              <section key={r.title}>
                <h3 className={o.title}>{heading(r.title)}</h3>
                <p className={m.says}>{all.slice(0, -1).join(" ")}</p>
                <p className={m.changes}>{whole(all[all.length - 1])}</p>
              </section>
            );
          })}
          <p className={o.small}>
            Last updated <time dateTime={updated}>{fmtDate(updated)}</time>. General information, not legal or tax advice.
          </p>
        </div>
      </div>
    </Room>
  );
}

/** One list: the industries, with what is particular to them here, and the services as the sentence they make. Each is linked once. */
export function Work({ title, sectors, services, area }: { title: string; sectors: LocationPage["sectors"]; services: string[]; area: string[] }) {
  return (
    <Room ground="porcelain" aria-labelledby="work-title">
      <div className={o.wrap}>
        <h2 id="work-title" className={`${o.headline} ${m.workTitle}`}>
          {title}
        </h2>
        <ul className={m.sectors} role="list">
          {sectors.map((x) => (
            <li key={x.industry}>
              <h3 className={o.title}>
                <Link href={`/industries/${x.industry}`}>{industryBySlug(x.industry)!.name}</Link>
              </h3>
              <p className={o.body}>{whole(x.note)}</p>
            </li>
          ))}
        </ul>
        <ul className={`${o.headline} ${m.services}`} role="list" aria-label="Services">
          {services.map((slug) => (
            <li key={slug}>
              <Link href={`/services/${slug}`}>{serviceBySlug(slug)!.name}</Link>
            </li>
          ))}
        </ul>
        <p className={`${o.small} ${m.area}`}>We work remotely, for companies in {listed(area)}.</p>
      </div>
    </Room>
  );
}
