"use client";

import Link from "next/link";
import { useId, useMemo, useState, type ReactNode } from "react";
import { collectionsOf } from "@/content/labs/collections";
import { useUrlState } from "./url-state";
import { useFavorites } from "./favorites";
import { ENTRIES, KIND_LABEL, fileCount, kindLine, licenceOf, related, type Entry } from "./discovery/catalog";
import { FAMILIES, KINDS, acceptFilters, applyFilters, type FilterState } from "./discovery/filters";
import { FavoriteToggle } from "./discovery/FavoriteToggle";
import { Poster } from "./discovery/Poster";
import s from "./index.module.css";

/* The technical index (discovery mode 2): the catalogue as one typographic
   list, with search and facets that live in the URL (kind, family, q, fav),
   related resources on every row, local favourites, and a preview pane that
   follows focus and hover. Rows are real links; facets are buttons with
   aria-pressed; the result count is announced politely. */

const REGISTRY = "https://ascervon.com/labs/r";

export type SetFilter = <K extends keyof FilterState>(k: K, v: FilterState[K]) => void;

/** Search field and facets. Used by the index and by the explore page's gallery. */
export function Filters({ st, set, fixedKind, count, total }: { st: FilterState; set: SetFilter; fixedKind?: string; count: number; total: number }) {
  const searchId = useId();
  const kind = fixedKind ?? st.kind;
  return (
    <div className={s.filters}>
      <div className={s.searchField}>
        <label htmlFor={searchId} className={s.srOnly}>
          Search the catalogue
        </label>
        <input id={searchId} type="search" value={st.q} placeholder="Search by name, tag, family or collection" onChange={(e) => set("q", e.target.value)} maxLength={60} autoComplete="off" />
      </div>
      {fixedKind ? null : (
        <div className={s.chips} role="group" aria-label="Kind">
          {KINDS.map((k) => (
            <button key={k.id} type="button" className={s.chip} aria-pressed={st.kind === k.id} onClick={() => set("kind", k.id)}>
              {k.label}
            </button>
          ))}
        </div>
      )}
      {kind === "component" || kind === "all" ? (
        <div className={s.chips} role="group" aria-label="Component family">
          {FAMILIES.map((f) => (
            <button key={f} type="button" className={s.chip} aria-pressed={st.family === f} onClick={() => set("family", f)}>
              {f === "all" ? "All families" : f}
            </button>
          ))}
        </div>
      ) : null}
      <div className={s.chips}>
        <button type="button" className={s.chip} aria-pressed={st.fav} onClick={() => set("fav", !st.fav)}>
          Favourites only
        </button>
      </div>
      <p className={s.count} role="status" aria-live="polite">
        {count} of {total}
      </p>
    </div>
  );
}

function RelatedLine({ e }: { e: Entry }) {
  const list = related(e, 3);
  if (!list.length) return null;
  return (
    <p className={s.rowRelated}>
      <span>Related</span>
      {list.map((r) => (
        <Link key={r.href} href={r.href}>
          {r.title}
        </Link>
      ))}
    </p>
  );
}

function Pane({ e }: { e: Entry }) {
  const files = fileCount(e);
  const cols = collectionsOf(e.href);
  return (
    <div className={s.pane}>
      <div className={s.paneShot}>
        <Poster key={e.href} entry={e} className={s.paneImg} />
      </div>
      <p className={s.paneKicker}>
        {e.code ? `${e.code} · ` : ""}
        {kindLine(e)}
      </p>
      <p className={s.paneTitle}>{e.title}</p>
      <p className={s.paneDesc}>{e.description}</p>
      <dl className={s.paneFacts}>
        <dt>Version</dt>
        <dd>{e.version}</dd>
        <dt>Licence</dt>
        <dd>{licenceOf(e)}</dd>
        {files ? (
          <>
            <dt>Adds</dt>
            <dd>{files} files</dd>
          </>
        ) : null}
        {cols.length ? (
          <>
            <dt>In</dt>
            <dd>
              {cols.map((c, i) => (
                <span key={c.slug}>
                  {i ? ", " : ""}
                  <Link href={`/preview/labs/collections/${c.slug}`}>{c.title}</Link>
                </span>
              ))}
            </dd>
          </>
        ) : null}
      </dl>
      {e.kind === "component" ? (
        <>
          <pre className={s.paneCmd} tabIndex={0}>
            <code>{`npx shadcn@latest add ${REGISTRY}/${e.slug}.json`}</code>
          </pre>
          <p className={s.paneNote}>Planned registry address: nothing is published until the collection is released.</p>
        </>
      ) : null}
      <div className={s.paneActions}>
        <Link href={e.href} className={s.paneLink}>
          Open {e.title}
        </Link>
        <FavoriteToggle href={e.href} title={e.title} />
      </div>
    </div>
  );
}

/** The index list with its preview pane. */
export function IndexList({ list, empty }: { list: Entry[]; empty: ReactNode }) {
  const [hover, setHover] = useState<string | null>(null);
  const shown = list.find((e) => e.href === hover) ?? list[0];
  return (
    <div className={s.indexBody}>
      <ol className={s.rows}>
        {list.map((e) => (
          <li key={e.href} className={s.item}>
            <Link href={e.href} className={s.row} onMouseEnter={() => setHover(e.href)} onFocus={() => setHover(e.href)}>
              <span className={s.rowCode}>{e.code ?? "·"}</span>
              <span className={s.rowTitle}>
                {e.title}
                {e.fictional ? <span className={s.flag}>Fictional</span> : null}
              </span>
              <span className={s.rowKind}>
                {KIND_LABEL[e.kind]}
                {e.family ? ` · ${e.family}` : ""} · v{e.version}
              </span>
              <span className={s.rowDesc}>{e.description}</span>
            </Link>
            <RelatedLine e={e} />
            <div className={s.rowFav}>
              <FavoriteToggle href={e.href} title={e.title} compact />
            </div>
          </li>
        ))}
        {!list.length ? <li className={s.none}>{empty}</li> : null}
      </ol>
      {shown ? <Pane e={shown} /> : null}
    </div>
  );
}

export function emptyMessage(st: FilterState) {
  return st.fav ? "No favourites match. Favourites are kept on this device: use the Favourite button on any row or plate." : "Nothing matches. Clear the search or a facet to see more.";
}

/** The index as a self-contained section (division pages). */
export function ResourceIndex({ kind: fixedKind, title }: { kind?: string; title?: string }) {
  const [st, set] = useUrlState({ kind: fixedKind ?? "all", family: "all", q: "", fav: false }, acceptFilters);
  const favorites = useFavorites();
  const scope = useMemo(() => ENTRIES.filter((e) => !fixedKind || e.kind === fixedKind), [fixedKind]);
  const list = useMemo(() => applyFilters(scope, { ...st, kind: fixedKind ?? st.kind }, favorites), [scope, st, fixedKind, favorites]);
  const headingId = useId();

  return (
    <section className={s.index} aria-labelledby={headingId}>
      <div className={s.indexHead}>
        <h2 id={headingId} className={s.indexTitle}>
          {title ?? "The index"}
        </h2>
        <Filters st={st} set={set} fixedKind={fixedKind} count={list.length} total={scope.length} />
      </div>
      <IndexList list={list} empty={emptyMessage(st)} />
    </section>
  );
}
