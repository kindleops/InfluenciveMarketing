import Link from "next/link";
import { ENTRIES, KIND_PLURAL, hung, related, type PlateSize } from "./catalog";
import { Gallery } from "./Gallery";
import s from "./discovery.module.css";
import d from "../division.module.css";

/* A division's slice of the gallery, then the resources elsewhere in Labs
   that relate to it (by shared collections, family and tags). */
export function DivisionGallery({ kind, sizes }: { kind: string; sizes?: PlateSize[] }) {
  const entries = ENTRIES.filter((e) => e.kind === kind);
  const items = hung(entries).map((h, i) => (sizes?.[i] ? { ...h, size: sizes[i], offset: i % 2 === 1 } : h));
  const mine = new Set(entries.map((e) => e.href));
  const near = [...new Map(entries.flatMap((e) => related(e, 4)).filter((r) => !mine.has(r.href)).map((r) => [r.href, r])).values()].slice(0, 6);
  return (
    <>
      <section aria-labelledby={`${kind}-wall`} className={d.section}>
        <h2 id={`${kind}-wall`} className={d.sectionTitle}>
          On the wall
        </h2>
        <Gallery items={items} label={`Gallery of ${(KIND_PLURAL[kind] ?? kind).toLowerCase()}`} indexHref={`/preview/labs/explore?view=index&kind=${kind}`} />
      </section>
      {near.length ? (
        <nav aria-labelledby={`${kind}-near`} className={s.more}>
          <h2 id={`${kind}-near`} className={s.moreTitle}>
            Related elsewhere in Labs
          </h2>
          <ul className={s.moreList}>
            {near.map((r) => (
              <li key={r.href}>
                <Link href={r.href}>
                  <span className={s.moreName}>{r.title}</span>
                  <span className={s.moreLine}>{r.description.split(/(?<=\.)\s/)[0]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </>
  );
}
