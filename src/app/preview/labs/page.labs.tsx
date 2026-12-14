import Link from "next/link";
import { LabsChrome } from "./_site/LabsChrome";
import { HomeHero } from "./_site/HomeHero";
import { HomeLazy } from "./_site/HomeLazy";
import { Gallery } from "./_site/discovery/Gallery";
import { ENTRIES, byHref, liveCollections, previewOf, type Entry, type PlateSize } from "./_site/discovery/catalog";
import s from "./_site/home.module.css";

export const metadata = { title: { absolute: "Ascervon Labs · local preview" } };

/* The Labs front door demonstrates rather than lists (F-14D-REFINE §01):
   the optical stage, then working components on the wall, the two brand kits
   drawn live, the glass playground in brief, curated collections and the
   release record. Every full list lives one step away, in Explore. */

const EXCERPT: { href: string; size: PlateSize; offset?: boolean }[] = [
  { href: "/preview/labs/ui/optical-glass", size: "folio" },
  { href: "/preview/labs/ui/width-axis-headline", size: "column" },
  { href: "/preview/labs/ui/wipe-comparator", size: "wide" },
  { href: "/preview/labs/ui/approval-gate", size: "mid", offset: true },
  { href: "/preview/labs/ui/mega-menu", size: "wide" },
  { href: "/preview/labs/tools/oklch-palette", size: "mid", offset: true },
];

const TUTORIALS = [
  { href: "/preview/labs/ui/optical-glass", title: "How the glass bends light", line: "A displacement map drawn from the bezel's surface normals, and a contrast floor that keeps text on glass readable.", crop: "right top" },
  { href: "/preview/labs/ui/width-axis-headline", title: "Animate a typeface, not a layout", line: "Hold each letter's final width first, then move the width and weight axes inside it.", crop: "left top" },
  { href: "/preview/labs/ui/approval-gate", title: "Arm, read, then confirm", line: "Why the consequence comes before the button, and how hold-to-confirm keeps a two-press alternative.", crop: "center top" },
];

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

export default function LabsHome() {
  const wall = EXCERPT.flatMap((x) => {
    const entry = byHref(x.href);
    return entry ? [{ entry, size: x.size, offset: Boolean(x.offset) }] : [];
  });
  const collections = liveCollections();
  const c0 = ENTRIES.filter((e) => e.collection === "C0");
  const n = (k: string) => c0.filter((e) => e.kind === k).length;
  const say = (k: string, one: string, many: string) => `${WORDS[n(k)] ?? n(k)} ${n(k) === 1 ? one : many}`;

  return (
    <LabsChrome division="home">
      <main id="main">
        <HomeHero />

        <div className={s.wrap}>
          <section className={s.section} aria-labelledby="wall-title">
            <div className={s.sectionHead}>
              <p className={s.sectionKicker}>The gallery · live on this page</p>
              <h2 id="wall-title" className={s.h2}>
                Working pieces, not pictures of them
              </h2>
              <p className={s.lede}>
                Drag the glass, move across the headline, wipe the drawing, open the menu, run the gate, turn the hue. These are the shipped components, loading as you reach them. Each title opens its page, with the source.
              </p>
              <Link href="/preview/labs/explore" className={s.go}>
                Walk the whole gallery
              </Link>
            </div>
            <Gallery items={wall} label="Gallery excerpt" />
          </section>

          <section className={s.section} aria-labelledby="brand-title">
            <div className={s.sectionHead}>
              <p className={s.sectionKicker}>Brand Studio · two fictional launches</p>
              <h2 id="brand-title" className={s.h2}>
                Two brands, drawn live
              </h2>
              <p className={s.lede}>
                Fenwright, an architecture practice, and Halvarre, skincare from the north, are fictional identities made to the standard of a real launch. Switch brand and palette: the marks, swatches and applications are drawn by each kit&rsquo;s own code.
              </p>
            </div>
            <HomeLazy view="brand" />
          </section>

          <section className={s.section} aria-labelledby="play-title">
            <div className={s.sectionHead}>
              <p className={s.sectionKicker}>Playground · optical glass</p>
              <h2 id="play-title" className={s.h2}>
                Choose a material, then bend the light
              </h2>
              <p className={s.lede}>
                The playground models refraction from real indices: water, crown glass, flint and diamond. Here is its engine in brief. The playground itself adds shapes, frost, your own words, image export and a share link.
              </p>
            </div>
            <HomeLazy view="playground" />
          </section>

          <section className={s.section} id="tutorials" aria-labelledby="tut-title">
            <div className={s.sectionHead}>
              <p className={s.sectionKicker}>Academy · a tutorial beside every resource</p>
              <h2 id="tut-title" className={s.h2}>
                How they work
              </h2>
              <p className={s.lede}>Every resource ships with a short tutorial on its own page: the decisions behind it and how to use it in your project. Three to start with.</p>
            </div>
            <ol className={s.tutorials}>
              {TUTORIALS.map((x) => {
                const e = byHref(x.href);
                return e ? (
                  <li key={x.href}>
                    <Link href={`${x.href}#tutorial`} className={s.tutorial}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
                      <img src={previewOf(e)} alt="" width={960} height={600} loading="lazy" decoding="async" style={{ objectPosition: x.crop }} />
                      <span className={s.tutKicker}>
                        {e.code} · {e.title}
                      </span>
                      <span className={s.tutTitle}>{x.title}</span>
                      <span className={s.tutLine}>{x.line}</span>
                    </Link>
                  </li>
                ) : null;
              })}
            </ol>
          </section>

          <section className={s.section} aria-labelledby="col-title">
            <div className={s.sectionHead}>
              <p className={s.sectionKicker}>Collections · curated</p>
              <h2 id="col-title" className={s.h2}>
                Read Labs in order
              </h2>
              <p className={s.lede}>Short reading orders through the collection, each with a note on why every piece is there.</p>
              <Link href="/preview/labs/collections" className={s.go}>
                All collections
              </Link>
            </div>
            <ol className={s.shelf}>
              {collections.map((c, i) => (
                <li key={c.slug} className={s.shelfRow} data-tone={c.tone}>
                  <Link href={`/preview/labs/collections/${c.slug}`} className={s.shelfLink}>
                    <span className={s.shelfNo}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={s.shelfTitle}>{c.title}</span>
                    <span className={s.shelfLine}>{c.line}</span>
                    <span className={s.shelfCodes} aria-hidden="true">
                      {c.entries.map(({ entry }: { entry: Entry }) => (
                        <span key={entry.href}>{entry.code}</span>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.releaseBand} aria-labelledby="new-title">
            <p className={s.sectionKicker}>New · Collection C0 · local preview, not released</p>
            <h2 id="new-title" className={s.h2}>
              The Founding Collection
            </h2>
            <p className={s.releaseText}>
              {say("component", "component", "components")}, {say("tool", "tool", "tools")}, {say("playground", "playground", "playgrounds")}, {say("kit", "brand kit", "brand kits")} and {say("site", "complete example website", "complete example websites")}. Every component is installed into a clean app and checked in three browser engines before it is listed.
            </p>
            <nav aria-label="Collection C0" className={s.releaseLinks}>
              <Link href="/preview/labs/releases">Release notes</Link>
              <Link href="/preview/labs/explore?view=index">The index</Link>
              <Link href="/preview/labs/collections/favourites">Your favourites</Link>
            </nav>
          </section>

          <section className={s.terms} aria-labelledby="terms-title">
            <h2 id="terms-title" className={s.termsTitle}>
              Terms of Labs
            </h2>
            <dl className={s.termsList}>
              <div>
                <dt>Free</dt>
                <dd>No account, no email and no payment to use, copy or download anything here.</dd>
              </div>
              <div>
                <dt>Local</dt>
                <dd>Tools and studios run in your browser. Nothing you type or upload leaves your device; favourites stay on it too.</dd>
              </div>
              <div>
                <dt>Verified</dt>
                <dd>Each component is installed from its registry file into a clean app, built, and checked in Chromium, Firefox and WebKit.</dd>
              </div>
              <div>
                <dt>Original</dt>
                <dd>Written by Ascervon. No code, artwork or shaders copied from other libraries or sites.</dd>
              </div>
              <div>
                <dt>Honest</dt>
                <dd>Every brand is fictional and labelled so. Example data is labelled. No invented numbers, users or reviews, and nothing is counted.</dd>
              </div>
              <div>
                <dt>Licensed</dt>
                <dd>Code and tokens under MIT. Brand-kit artwork under proposed terms, pending review by counsel. Each page states its terms.</dd>
              </div>
            </dl>
          </section>

          <p className={s.service}>
            Labs is made by the people who design and engineer production software at Ascervon. When you need something like this built for real, <Link href="/start">start a project</Link>.
          </p>
        </div>
      </main>
    </LabsChrome>
  );
}
