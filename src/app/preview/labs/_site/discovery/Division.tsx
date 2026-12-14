import Link from "next/link";
import type { CSSProperties } from "react";
import { collectionsOf } from "@/content/labs/collections";
import { ENTRIES, KIND_PLURAL, fileCount, isExperimental, licenceOf, lineOf, metaLine, related, type Entry } from "./catalog";
import { FavoriteToggle } from "./FavoriteToggle";
import { Plate } from "./Gallery";
import { Poster } from "./Poster";
import s from "./showcase.module.css";

/* Division pages. Each has its own job, so none of them repeats the
   exhibition on Explore:
   - UI is the component families: each family a band, its components as
     posters with one line, the version and the install name, quick to scan.
   - Brand Studio, Websites and Playgrounds have only a few pieces each, so
     each piece gets a full showcase: the live piece large, and beside it what
     it is, what is in it and what it pairs with. */

const FAMILY_ORDER = ["Cinematic", "Motion", "Functional", "Intelligence", "Engineering"];

const FAMILY_LINE: Record<string, string> = {
  Cinematic: "Light, material and depth, for the moments a page is meant to be looked at.",
  Motion: "Type and movement that explain something, each with a designed still state.",
  Functional: "What every application needs: navigation, search and comparison.",
  Intelligence: "Interfaces for software that acts for someone: show the work, stop before acting, cite the source.",
  Engineering: "For the people who run the system: traces and timings, read with the keyboard.",
};

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

function FamilyItem({ e, lead }: { e: Entry; lead: boolean }) {
  return (
    <li className={s.comp} data-lead={lead ? "" : undefined}>
      <Link href={e.href} className={s.compPoster} tabIndex={-1} aria-hidden="true">
        <Poster entry={e} />
      </Link>
      <div className={s.compText}>
        <h3 className={s.compTitle}>
          <Link href={e.href}>{e.title}</Link>
        </h3>
        <p className={s.compLine}>{lineOf(e)}</p>
        <p className={s.compMeta}>
          v{e.version} · {e.license}
          {fileCount(e) ? ` · ${fileCount(e)} files` : ""}
          {e.code ? ` · ${e.code}` : ""}
        </p>
      </div>
      <div className={s.compFav}>
        <FavoriteToggle href={e.href} title={e.title} compact />
      </div>
    </li>
  );
}

export function FamilyIndex() {
  const comps = ENTRIES.filter((e) => e.kind === "component");
  const families = [...FAMILY_ORDER, ...new Set(comps.map((e) => e.family ?? "Other").filter((f) => !FAMILY_ORDER.includes(f)))]
    .map((f) => ({ family: f, items: comps.filter((e) => (e.family ?? "Other") === f) }))
    .filter((f) => f.items.length);
  return (
    <>
      <nav className={s.familyNav} aria-label="Families">
        <ul>
          {families.map((f) => (
            <li key={f.family}>
              <a href={`#family-${f.family.toLowerCase()}`}>
                {f.family} <span>{f.items.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {families.map((f) => (
        <section key={f.family} id={`family-${f.family.toLowerCase()}`} className={s.family} data-family={f.family.toLowerCase()} data-count={Math.min(f.items.length, 3)} aria-labelledby={`family-${f.family.toLowerCase()}-h`}>
          <header className={s.familyHead}>
            <h2 id={`family-${f.family.toLowerCase()}-h`} className={s.familyName}>
              {f.family}
            </h2>
            <p className={s.familyLine}>{FAMILY_LINE[f.family] ?? ""}</p>
            <p className={s.familyCount}>
              {WORDS[f.items.length] ?? f.items.length} {f.items.length === 1 ? "component" : "components"}
            </p>
          </header>
          <ul className={s.familyItems}>
            {f.items.map((e, i) => (
              <FamilyItem key={e.href} e={e} lead={i === 0 && f.items.length !== 2} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** A few pieces, each shown large and live where it can be, with its facts beside it. */
export function Showcase({ kind, ratio = "11 / 24" }: { kind: string; ratio?: string }) {
  const entries = ENTRIES.filter((e) => e.kind === kind);
  return (
    <div className={s.showcase}>
      {entries.map((e, i) => {
        const cols = collectionsOf(e.href);
        const pairs = related(e, 2);
        const files = fileCount(e);
        return (
          <section key={e.href} className={s.piece} data-side={i % 2 ? "r" : "l"} aria-label={e.title} style={{ "--i": i } as CSSProperties}>
            <div className={s.pieceStage}>
              <Plate entry={e} span={12} ratio={ratio} feature level={2} eager={i === 0} />
            </div>
            <aside className={s.pieceAside} aria-label={`About ${e.title}`}>
              <p className={s.pieceDesc}>{e.description}</p>
              <dl className={s.pieceFacts}>
                <div>
                  <dt>Status</dt>
                  <dd>{isExperimental(e) ? `Experimental: ${e.status}` : "In the Founding Collection"}</dd>
                </div>
                <div>
                  <dt>Version</dt>
                  <dd>{metaLine(e)}</dd>
                </div>
                <div>
                  <dt>Licence</dt>
                  <dd>{licenceOf(e)}</dd>
                </div>
                {files ? (
                  <div>
                    <dt>Download</dt>
                    <dd>{files} files</dd>
                  </div>
                ) : null}
                {cols.length ? (
                  <div>
                    <dt>Read in</dt>
                    <dd>
                      {cols.map((c, j) => (
                        <span key={c.slug}>
                          {j ? ", " : ""}
                          <Link href={`/preview/labs/collections/${c.slug}`}>{c.title}</Link>
                        </span>
                      ))}
                    </dd>
                  </div>
                ) : null}
                {pairs.length ? (
                  <div>
                    <dt>Pairs with</dt>
                    <dd>
                      {pairs.map((p, j) => (
                        <span key={p.href}>
                          {j ? ", " : ""}
                          <Link href={p.href}>{p.title}</Link>
                        </span>
                      ))}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <Link href={e.href} className={s.pieceOpen}>
                Open {e.title}
              </Link>
            </aside>
          </section>
        );
      })}
      <p className={s.indexLink}>
        <Link href={`/preview/labs/explore?view=index&kind=${kind}`}>{KIND_PLURAL[kind] ?? "These"} in the index</Link>, with search and related pieces.
      </p>
    </div>
  );
}
