"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useUrlState } from "../url-state";
import { useFavorites } from "../favorites";
import { Filters, IndexList, emptyMessage, type SetFilter } from "../ResourceIndex";
import { ENTRIES, hung } from "./catalog";
import { acceptFilters, applyFilters } from "./filters";
import { Gallery } from "./Gallery";
import { RandomExperiment } from "./RandomExperiment";
import s from "./discovery.module.css";

/* /preview/labs/explore: the gallery and the index are two views of the same
   filtered catalogue. The view, the search and the facets live in one URL, so
   switching view keeps what you searched for, and any state can be shared. */

const DEFAULTS = { view: "gallery", kind: "all", family: "all", q: "", fav: false };

export function ExploreView() {
  const [st, set] = useUrlState(DEFAULTS, (n) => ({ ...acceptFilters(n), view: n.view === "index" ? "index" : "gallery" }));
  const setFilter: SetFilter = (k, v) => set(k, v as never);
  const favorites = useFavorites();
  const list = useMemo(() => applyFilters(ENTRIES, st, favorites), [st, favorites]);
  const filtered = st.kind !== "all" || st.family !== "all" || st.q !== "" || st.fav;

  return (
    <>
      <div className={s.exploreBar}>
        <div className={s.views} role="group" aria-label="View">
          <button type="button" aria-pressed={st.view === "gallery"} className={s.view} onClick={() => set("view", "gallery")}>
            <span className={s.viewName}>Gallery</span>
            <span className={s.viewLine}>Live previews, hung as an exhibition</span>
          </button>
          <button type="button" aria-pressed={st.view === "index"} className={s.view} onClick={() => set("view", "index")}>
            <span className={s.viewName}>Index</span>
            <span className={s.viewLine}>Every resource as text, with related items</span>
          </button>
          <Link href="/preview/labs/collections" className={s.view}>
            <span className={s.viewName}>Collections</span>
            <span className={s.viewLine}>Curated reading orders</span>
          </Link>
        </div>
        <RandomExperiment />
      </div>

      <div className={s.exploreFilters}>
        <Filters st={st} set={setFilter} count={list.length} total={ENTRIES.length} />
        {filtered ? (
          <button type="button" className={s.textBtn} onClick={() => {
              set("kind", "all");
              set("family", "all");
              set("q", "");
              set("fav", false);
            }}>
            Clear search and facets
          </button>
        ) : null}
      </div>

      {st.view === "index" ? (
        <section aria-labelledby="explore-index" className={s.exploreBody}>
          <h2 id="explore-index" className={s.srOnly}>
            Index
          </h2>
          <IndexList list={list} empty={emptyMessage(st)} />
        </section>
      ) : (
        <section aria-labelledby="explore-gallery" className={s.exploreBody}>
          <h2 id="explore-gallery" className={s.srOnly}>
            Gallery
          </h2>
          {list.length ? <Gallery items={hung(list)} indexHref="/preview/labs/explore?view=index" /> : <p className={s.empty}>{emptyMessage(st)}</p>}
        </section>
      )}
    </>
  );
}
