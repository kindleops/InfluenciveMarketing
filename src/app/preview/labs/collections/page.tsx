import Link from "next/link";
import { LabsChrome } from "../_site/LabsChrome";
import { liveCollections, previewOf } from "../_site/discovery/catalog";
import { FavoritesCount } from "../_site/discovery/FavoritesCount";
import d from "../_site/division.module.css";
import s from "../_site/discovery/discovery.module.css";

export const metadata = { title: "Collections" };

/* Curated collections (discovery mode 3): editorial reading orders through
   the catalogue, each with an introduction and a note per item. */
export default function Page() {
  const cols = liveCollections();
  return (
    <LabsChrome division="explore">
      <main id="main" className={d.main}>
        <header className={d.head}>
          <p className={d.kicker}>Explore · Collections</p>
          <h1 className={d.title}>Collections</h1>
          <p className={d.lede}>Reading orders through Labs, chosen by the people who made it. Each collection says why every piece is in it and what to look at first.</p>
        </header>

        <ol className={s.colList}>
          {cols.map((c, i) => (
            <li key={c.slug} className={s.colBand} data-tone={c.tone}>
              <p className={s.colNo} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </p>
              <div className={s.colText}>
                <h2 className={s.colTitle}>
                  <Link href={`/preview/labs/collections/${c.slug}`}>{c.title}</Link>
                </h2>
                <p className={s.colLine}>{c.line}</p>
                <p className={s.colIntro}>{c.intro[0]}</p>
              </div>
              <ol className={s.colStrip} aria-label={`In ${c.title}`}>
                {c.entries.map(({ entry }) => (
                  <li key={entry.href}>
                    <Link href={entry.href}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
                      <img src={previewOf(entry)} alt="" width={960} height={600} loading="lazy" decoding="async" />
                      <span className={s.colCode}>{entry.code}</span>
                      <span className={s.colItem}>{entry.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </li>
          ))}
          <li className={s.colBand} data-tone="yours">
            <p className={s.colNo} aria-hidden="true">
              {String(cols.length + 1).padStart(2, "0")}
            </p>
            <div className={s.colText}>
              <h2 className={s.colTitle}>
                <Link href="/preview/labs/collections/favourites">Your favourites</Link>
              </h2>
              <p className={s.colLine}>The collection you make. Kept on this device, never sent anywhere, no account.</p>
              <p className={s.colIntro}>
                <FavoritesCount />
              </p>
            </div>
          </li>
        </ol>
      </main>
    </LabsChrome>
  );
}
