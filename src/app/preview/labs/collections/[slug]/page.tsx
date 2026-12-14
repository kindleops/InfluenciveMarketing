import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS } from "@/content/labs/collections";
import { LabsChrome } from "../../_site/LabsChrome";
import { liveCollections, type PlateSize } from "../../_site/discovery/catalog";
import { Plate } from "../../_site/discovery/Gallery";
import d from "../../_site/division.module.css";
import s from "../../_site/discovery/discovery.module.css";

type Props = { params: Promise<{ slug: string }> };

const get = (slug: string) => liveCollections().find((c) => c.slug === slug);

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = get((await params).slug);
  return c ? { title: c.title, description: c.line } : {};
}

/* One collection: the introduction, then each item as a live plate with the
   editor's note beside it, in reading order. Plates alternate sides. */
const SIZES: PlateSize[] = ["folio", "wide", "folio", "wide", "folio"];

export default async function Page({ params }: Props) {
  const c = get((await params).slug);
  if (!c) notFound();
  const others = liveCollections().filter((x) => x.slug !== c.slug);
  return (
    <LabsChrome division="explore">
      <main id="main" className={d.main} data-tone={c.tone}>
        <header className={d.head}>
          <p className={d.kicker}>
            <Link href="/preview/labs/collections">Collections</Link> · {c.entries.length} pieces, in reading order
          </p>
          <h1 className={d.title}>{c.title}</h1>
          {c.intro.map((p, i) => (
            <p key={i} className={d.lede}>
              {p}
            </p>
          ))}
        </header>

        <h2 className={s.srOnly}>The pieces, in reading order</h2>
        <ol className={s.reading}>
          {c.entries.map(({ entry, note }, i) => (
            <li key={entry.href} className={s.readingItem} data-side={i % 2 ? "r" : "l"}>
              <p className={s.readingNo} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </p>
              <Plate entry={entry} size={SIZES[i % SIZES.length]} level={3} eager={i === 0} note={note} />
            </li>
          ))}
        </ol>

        <nav aria-labelledby="more-collections" className={s.more}>
          <h2 id="more-collections" className={s.moreTitle}>
            Other collections
          </h2>
          <ul className={s.moreList}>
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/preview/labs/collections/${o.slug}`}>
                  <span className={s.moreName}>{o.title}</span>
                  <span className={s.moreLine}>{o.line}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/preview/labs/collections/favourites">
                <span className={s.moreName}>Your favourites</span>
                <span className={s.moreLine}>The collection you make, kept on this device.</span>
              </Link>
            </li>
          </ul>
        </nav>
      </main>
    </LabsChrome>
  );
}
