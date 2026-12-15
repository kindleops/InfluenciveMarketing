import Link from "next/link";
import { ViewTransition } from "react";
import { LabsChrome } from "../_site/LabsChrome";
import { coverOf, displayTitle, liveCollections, type Entry } from "../_site/discovery/catalog";
import { FavoritesCount } from "../_site/discovery/FavoritesCount";
import { Poster } from "../_site/discovery/Poster";
import d from "../_site/division.module.css";
import s from "../_site/discovery/collections.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/collections");

/* Collections as editorial covers: each collection is a band in its own
   register (glass, agents, drawing, motion, product), its lead piece as the
   cover picture and its contents as a numbered list. The cover picture
   carries into the collection's page where view transitions are supported. */

const LAYOUT = ["spread", "pair", "pair", "spread-r", "wide"] as const;

function Contents({ entries }: { entries: { entry: Entry }[] }) {
  return (
    <ol className={s.contents}>
      {entries.map(({ entry }, i) => (
        <li key={entry.href}>
          <span className={s.contentsNo} aria-hidden="true">
            {i + 1}
          </span>
          <Link href={entry.href}>{displayTitle(entry)}</Link>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  const cols = liveCollections();
  return (
    <LabsChrome division="explore">
      <LabsJsonLd path="/preview/labs/collections" />
      <main id="main" className={d.main} data-flush="">
        <header className={s.head}>
          <p className={s.where}>
            <Link href="/preview/labs/explore">Explore</Link> · Collections
          </p>
          <h1 className={s.title}>Collections</h1>
          <p className={s.lede}>Reading orders through Labs, chosen by the people who made it. Each one says why every piece is in it and what to look at first.</p>
        </header>

        <ol className={s.covers}>
          {cols.map((c, i) => {
            const lead = coverOf(c);
            const layout = LAYOUT[i % LAYOUT.length];
            const href = `/preview/labs/collections/${c.slug}`;
            return (
              <li key={c.slug} className={`${s.cover} ${s.toned}`} data-tone={c.tone} data-layout={layout}>
                {lead ? (
                  <Link href={href} className={s.coverPicture} tabIndex={-1} aria-hidden="true">
                    <ViewTransition name={`collection-${c.slug}`} share="labs-cover" default="none">
                      <span className={s.coverFrame}>
                        <Poster entry={lead} priority={i === 0} />
                      </span>
                    </ViewTransition>
                  </Link>
                ) : null}
                <div className={s.coverText}>
                  <p className={s.coverNo} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className={s.coverTitle}>
                    <Link href={href}>{c.title}</Link>
                  </h2>
                  <p className={s.coverLine}>{c.line}</p>
                  <Contents entries={c.entries} />
                  <p className={s.coverGo}>
                    <Link href={href}>
                      Read the collection <span aria-hidden="true">→</span>
                    </Link>
                  </p>
                </div>
              </li>
            );
          })}
          <li className={`${s.cover} ${s.toned}`} data-tone="yours" data-layout="yours">
            <div className={s.coverText}>
              <p className={s.coverNo} aria-hidden="true">
                {String(cols.length + 1).padStart(2, "0")}
              </p>
              <h2 className={s.coverTitle}>
                <Link href="/preview/labs/collections/favourites">Your favourites</Link>
              </h2>
              <p className={s.coverLine}>The collection you make. Kept on this device, never sent anywhere, no account.</p>
              <p className={s.coverIntro}>
                <FavoritesCount />
              </p>
            </div>
          </li>
        </ol>
      </main>
    </LabsChrome>
  );
}
