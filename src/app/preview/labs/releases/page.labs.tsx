import Link from "next/link";
import { LabsChrome } from "../_site/LabsChrome";
import { CODE_NOTE, ENTRIES, KIND_ORDER, KIND_PLURAL, displayTitle, fileCount, licenceOf, lineOf, type Entry } from "../_site/discovery/catalog";
import { Poster } from "../_site/discovery/Poster";
import d from "../_site/division.module.css";
import s from "../_site/discovery/discovery.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/releases");

/* Release notes, generated from the catalogue. Collection C0 has not been
   released: it is a local preview until the founder authorises a release
   (docs/labs/13-DISTRIBUTION.md), so the notes say so where a date would be. */

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const count = (n: number, one: string, many: string) => `${WORDS[n] ?? n} ${n === 1 ? one : many}`;

const NOUN: Record<string, [string, string]> = {
  component: ["component", "components"],
  tool: ["tool", "tools"],
  playground: ["playground", "playgrounds"],
  kit: ["brand kit", "brand kits"],
  site: ["example website", "example websites"],
};

function revised(e: Entry) {
  const [, , patch] = e.version.split(".").map(Number);
  return patch > 0;
}

export default function Page() {
  const c0 = ENTRIES.filter((e) => e.collection === "C0");
  const groups = KIND_ORDER.map((k) => ({ kind: k, items: c0.filter((e) => e.kind === k) })).filter((g) => g.items.length);
  const summary = groups.map((g) => count(g.items.length, ...NOUN[g.kind])).join(", ").replace(/, ([^,]*)$/, " and $1");

  return (
    <LabsChrome division="explore">
      <LabsJsonLd path="/preview/labs/releases" />
      <main id="main" className={d.main}>
        <header className={d.head}>
          <p className={d.kicker}>
            <Link href="/preview/labs/explore">Explore</Link> · Releases
          </p>
          <h1 className={d.title}>Release notes</h1>
          <p className={d.lede}>What each collection adds, piece by piece, written from the catalogue itself. Nothing on this page has been published yet.</p>
        </header>

        <article className={s.release} aria-labelledby="c0">
          <div className={s.releaseHead}>
            <p className={s.releaseCode} aria-hidden="true">
              0.1
            </p>
            <div>
              <h2 id="c0" className={s.releaseTitle}>
                The Founding Collection, version 0.1
              </h2>
              <dl className={s.releaseMeta}>
                <div>
                  <dt>Date</dt>
                  <dd>Local preview, not released</dd>
                </div>
                <div>
                  <dt>Contents</dt>
                  <dd>{summary}</dd>
                </div>
                <div>
                  <dt>Licence</dt>
                  <dd>Code and tokens MIT; brand artwork under proposed terms, pending legal review.</dd>
                </div>
                <div>
                  <dt>Numbering</dt>
                  <dd>{CODE_NOTE}</dd>
                </div>
              </dl>
            </div>
          </div>

          <p className={s.releaseLede}>
            The first collection that can be released on its own. Every component is installed from its registry file into a clean app, built and checked in Chromium, Firefox and WebKit before it is listed. Items revised during review carry a patch version above 0.1.0.
          </p>

          {groups.map((g) => (
            <section key={g.kind} className={s.notes} aria-labelledby={`notes-${g.kind}`}>
              <h3 id={`notes-${g.kind}`} className={s.notesTitle}>
                {KIND_PLURAL[g.kind]}
              </h3>
              <ul className={s.notesList}>
                {g.items.map((e) => {
                  const files = fileCount(e);
                  return (
                    <li key={e.href} className={s.noteItem}>
                      <Link href={e.href} className={s.notePoster} tabIndex={-1} aria-hidden="true">
                        <Poster entry={e} />
                      </Link>
                      <div className={s.noteMain}>
                        <h4 className={s.noteHead}>
                          <Link href={e.href}>{displayTitle(e)}</Link>
                        </h4>
                        <p className={s.noteTags}>
                          <span className={s.noteTag}>{e.status === "founding collection" ? "New" : e.status.charAt(0).toUpperCase() + e.status.slice(1)}</span>
                          {revised(e) ? <span className={s.noteRev}>Revised during review</span> : null}
                          {e.fictional ? <span className={s.noteRev}>Fictional</span> : null}
                        </p>
                        <p className={s.noteLine}>{lineOf(e)}</p>
                        <p className={s.noteFacts}>
                          v{e.version} · {licenceOf(e)}
                          {files ? ` · adds ${files} files` : ""}
                          {e.family ? ` · ${e.family}` : ""}
                          {e.code ? ` · ${e.code}` : ""}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </article>

        <section className={s.announce} aria-labelledby="announce">
          <h2 id="announce" className={s.notesTitle}>
            Release announcements
          </h2>
          <p>
            When a collection is released, its notes appear here with a date, and an RSS feed will carry each release. Email notices come later, and only if you ask for them: nothing in Labs ever needs an email address. Until then, this page is the record.
          </p>
          <p>
            <Link href="/preview/labs/explore">Explore the collection</Link> · <Link href="/preview/labs/collections">Collections</Link>
          </p>
        </section>
      </main>
    </LabsChrome>
  );
}
