import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { COLLECTIONS } from "@/content/labs/collections";
import { LabsChrome } from "../../_site/LabsChrome";
import { coverOf, liveCollections } from "../../_site/discovery/catalog";
import { Plate } from "../../_site/discovery/Gallery";
import { Poster } from "../../_site/discovery/Poster";
import d from "../../_site/division.module.css";
import { LabsJsonLd } from "../../_site/LabsSeo";
import { labsMetadata } from "../../_site/seo";
import s from "../../_site/discovery/collections.module.css";

type Props = { params: Promise<{ slug: string }> };

const get = (slug: string) => liveCollections().find((c) => c.slug === slug);

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = get((await params).slug);
  return c ? labsMetadata(`/preview/labs/collections/${c.slug}`) : {};
}

/* One collection, read in order: the cover and introduction, then each
   piece across the full width of the page with the editor's note set beside
   it (sides alternate), then the next collection. */
export default async function Page({ params }: Props) {
  const c = get((await params).slug);
  if (!c) notFound();
  const all = liveCollections();
  const at = all.findIndex((x) => x.slug === c.slug);
  const next = all[(at + 1) % all.length];
  const others = all.filter((x) => x.slug !== c.slug && x.slug !== next.slug);
  const lead = coverOf(c);
  return (
    <LabsChrome division="explore">
      <LabsJsonLd path={`/preview/labs/collections/${c.slug}`} />
      <main id="main" className={d.main} data-flush="">
        <header className={`${s.colHead} ${s.toned}`} data-tone={c.tone}>
          <p className={s.where}>
            <Link href="/preview/labs/collections">Collections</Link> · {c.entries.length} pieces, in reading order
          </p>
          <h1 className={s.colTitle}>{c.title}</h1>
          <div className={s.colIntro}>
            {c.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {lead ? (
            <ViewTransition name={`collection-${c.slug}`} share="labs-cover" default="none">
              <div className={s.colBanner} aria-hidden="true">
                <Poster entry={lead} priority />
              </div>
            </ViewTransition>
          ) : null}
        </header>

        <h2 className={s.srOnly}>The pieces, in reading order</h2>
        <ol className={`${s.reading} ${s.toned}`} data-tone={c.tone}>
          {c.entries.map(({ entry, note }, i) => (
            <li key={entry.href} className={s.readingItem} data-side={i % 2 ? "r" : "l"}>
              <div className={s.readingNote}>
                <p className={s.readingNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p className={s.readingText}>{note}</p>
              </div>
              <div className={s.readingPiece}>
                <Plate entry={entry} size="folio" level={3} />
              </div>
            </li>
          ))}
        </ol>

        <nav aria-labelledby="next-collection" className={`${s.next} ${s.toned}`} data-tone={next.tone}>
          <h2 id="next-collection" className={s.nextLabel}>
            Next collection
          </h2>
          <Link href={`/preview/labs/collections/${next.slug}`} className={s.nextLink}>
            <span className={s.nextTitle}>{next.title}</span>
            <span className={s.nextLine}>{next.line}</span>
          </Link>
          <ul className={s.otherList}>
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/preview/labs/collections/${o.slug}`}>{o.title}</Link>
              </li>
            ))}
            <li>
              <Link href="/preview/labs/collections/favourites">Your favourites</Link>
            </li>
            <li>
              <Link href="/preview/labs/collections">All collections</Link>
            </li>
          </ul>
        </nav>
      </main>
    </LabsChrome>
  );
}
