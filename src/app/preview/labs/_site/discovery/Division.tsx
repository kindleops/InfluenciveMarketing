import Link from "next/link";
import { collectionsOf } from "@/content/labs/collections";
import { ENTRIES, displayTitle, fileCount, licenceOf, lineOf, metaLine, phonePreviewOf, previewOf, tabletPreviewOf, type Entry } from "./catalog";
import { FavoriteToggle } from "./FavoriteToggle";
import { Plate } from "./Gallery";
import { Poster } from "./Poster";
import s from "./showcase.module.css";

/* Division pages. Each has its own job and its own composition, so none
   repeats the exhibition on Explore or another division:
   - UI: the component families, each a band, components as posters with one
     line, the version and the install name, quick to scan.
   - Brand Studio: the two kits side by side, live, each in its own palette.
   - Websites: each site at the three widths it was built for.
   - Playgrounds: each a working stage, full width.
   Facts are one line, never a table. */

const FAMILY_ORDER = ["Cinematic", "Motion", "Functional", "Intelligence", "Engineering"];

const FAMILY_LINE: Record<string, string> = {
  Cinematic: "Light, material and depth, for the moments a page is meant to be looked at.",
  Motion: "Type and movement that explain something, each with a designed still state.",
  Functional: "What every application needs: navigation, search and comparison.",
  Intelligence: "Interfaces for software that acts for someone: show the work, stop before acting, cite the source.",
  Engineering: "For the people who run the system: traces and timings, read with the keyboard.",
};

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/* The first poster of the first family is the page's largest first-screen image (its LCP element at desktop width), so it loads eagerly at high priority. The rest stay lazy, so they do not compete with fonts and CSS on a slow connection. */
function FamilyItem({ e, lead, priority = false }: { e: Entry; lead: boolean; priority?: boolean }) {
  return (
    <li className={s.comp} data-lead={lead ? "" : undefined}>
      <Link href={e.href} className={s.compPoster} tabIndex={-1} aria-hidden="true">
        <Poster entry={e} priority={priority} />
      </Link>
      <div className={s.compText}>
        <h3 className={s.compTitle}>
          <Link href={e.href}>{displayTitle(e)}</Link>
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
      {families.map((f, fi) => (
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
              <FamilyItem key={e.href} e={e} lead={i === 0 && f.items.length !== 2} priority={fi === 0 && i === 0} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** One line of facts, in place of a table. */
function Facts({ e }: { e: Entry }) {
  const cols = collectionsOf(e.href);
  return (
    <p className={s.facts}>
      {metaLine(e)} · {licenceOf(e)}
      {fileCount(e) ? ` · ${fileCount(e)} files` : ""}
      {cols.length ? (
        <>
          {" · read in "}
          <Link href={`/preview/labs/collections/${cols[0].slug}`}>{cols[0].title}</Link>
        </>
      ) : null}
    </p>
  );
}

/** Brand Studio: the kits side by side, each live in its own palette, one line each. */
export function KitsDiptych() {
  const kits = ENTRIES.filter((e) => e.kind === "kit");
  return (
    <div className={s.diptych}>
      <div className={s.diptychRow}>
        {kits.map((e, i) => (
          <Plate key={e.href} entry={e} span={12 / Math.min(2, kits.length)} ratio="13 / 24" level={2} eager={i === 0} />
        ))}
      </div>
    </div>
  );
}

/** Websites: each site at the three widths it was built for. */
export function SiteSpread() {
  const sites = ENTRIES.filter((e) => e.kind === "site");
  return (
    <div className={s.spreads}>
      {sites.map((e, i) => (
        <section key={e.href} className={s.spread} aria-labelledby={`site-${e.slug}`}>
          <Link href={e.href} className={s.devices} tabIndex={-1} aria-hidden="true">
            <figure className={s.device} data-device="desktop">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
              <img src={previewOf(e)} alt="" width={1600} height={1000} loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined} decoding="async" />
              <figcaption>1440</figcaption>
            </figure>
            <figure className={s.device} data-device="tablet">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
              <img src={tabletPreviewOf(e)} alt="" width={900} height={1200} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
              <figcaption>768</figcaption>
            </figure>
            <figure className={s.device} data-device="phone">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
              <img src={phonePreviewOf(e)} alt="" width={800} height={1000} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
              <figcaption>390</figcaption>
            </figure>
          </Link>
          <div className={s.spreadText}>
            <h2 id={`site-${e.slug}`} className={s.spreadTitle}>
              <Link href={e.href}>{displayTitle(e)}</Link>
              {e.fictional ? <span className={s.tag}>Fictional</span> : null}
            </h2>
            <p className={s.spreadLine}>{lineOf(e)}</p>
            <Facts e={e} />
          </div>
          <div className={s.spreadFav}>
            <FavoriteToggle href={e.href} title={e.title} />
          </div>
        </section>
      ))}
    </div>
  );
}

/** Playgrounds: each a working stage, full width; the plate's label is the one line of facts. */
export function PlaygroundStages() {
  const items = ENTRIES.filter((e) => e.kind === "playground");
  return (
    <div className={s.stages}>
      {items.map((e, i) => (
        <section key={e.href} className={s.stage} aria-label={displayTitle(e)}>
          <div className={s.stageWall}>
            <Plate entry={e} span={12} ratio={i === 0 ? "9 / 21" : "8 / 21"} feature level={2} eager={i === 0} />
          </div>
        </section>
      ))}
    </div>
  );
}
