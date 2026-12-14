"use client";

import Link from "next/link";
import { startTransition, useId, useMemo, ViewTransition } from "react";
import { useUrlState } from "../url-state";
import { useFavorites } from "../favorites";
import { Filters, IndexList, emptyMessage, type SetFilter } from "../ResourceIndex";
import { CODE_NOTE, ENTRIES, ROOMS, byHref, roomHrefs } from "./catalog";
import { acceptFilters, applyFilters } from "./filters";
import { Exhibition } from "./Exhibition";
import { RandomExperiment } from "./RandomExperiment";
import s from "./discovery.module.css";

/* /preview/labs/explore has two modes, kept apart on purpose.
   - The exhibition (default) is for looking: the collection hung in rooms,
     most pieces running, no filters in the way.
   - The index is for finding: every resource as text, with search, facets,
     versions, licences and related pieces.
   Typing in the search field always takes you to the index. The mode, the
   search and the facets live in one URL (view, q, kind, family, fav), so any
   state can be shared; older links with view=gallery still open the
   exhibition. Switching mode cross-fades where the browser supports view
   transitions, and simply swaps where it does not. */

const DEFAULTS = { view: "gallery", kind: "all", family: "all", q: "", fav: false };

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export function ExploreView() {
  const [st, set] = useUrlState(DEFAULTS, (n) => ({ ...acceptFilters(n), view: n.view === "index" ? "index" : "gallery" }));
  const setFilter: SetFilter = (k, v) => set(k, v as never);
  const favorites = useFavorites();
  const list = useMemo(() => applyFilters(ENTRIES, st, favorites), [st, favorites]);
  const filtered = st.kind !== "all" || st.family !== "all" || st.q !== "" || st.fav;
  // A filtered link always opens the index: the exhibition is never filtered.
  const view = st.view === "index" || filtered ? "index" : "gallery";
  const searchId = useId();

  const rooms = ROOMS.filter((r) => roomHrefs(r).some((h) => byHref(h)));
  const total = ENTRIES.length;

  const show = (v: "gallery" | "index") =>
    startTransition(() => {
      if (v === "gallery") {
        set("kind", "all");
        set("family", "all");
        set("q", "");
        set("fav", false);
      }
      set("view", v);
    });

  const search = (q: string) => {
    set("q", q);
    if (view !== "index") startTransition(() => set("view", "index"));
  };

  return (
    <>
      <header className={s.exploreHead}>
        <p className={s.exploreWhere}>Explore</p>
        <ViewTransition key={view} enter="labs-enter" exit="labs-exit" default="none">
          {view === "gallery" ? (
            <div className={s.exploreTitleBlock}>
              <h1 className={s.exploreTitle}>
                The Founding <span>Collection</span>
              </h1>
              <p className={s.exploreLede}>
                {cap(WORDS[total] ?? String(total))} pieces, hung in {WORDS[rooms.length] ?? rooms.length} rooms.{" "}
                <span className={s.ledeMore}>Most of them are running: drag, type and press them where they hang, then open any piece for its source.</span>
              </p>
            </div>
          ) : (
            <div className={s.exploreTitleBlock}>
              <h1 className={s.exploreTitle}>Index</h1>
              <p className={s.exploreLede}>Every resource as text, for finding rather than browsing: search by name, tag or family, narrow by kind, and compare versions, licences and related pieces.</p>
              <p className={s.exploreNote}>{CODE_NOTE}</p>
            </div>
          )}
        </ViewTransition>
      </header>

      <div className={s.modeBar}>
        <div className={s.modes} role="group" aria-label="Mode">
          <button type="button" aria-pressed={view === "gallery"} className={s.mode} onClick={() => show("gallery")}>
            <span className={s.modeName}>Exhibition</span>
            <span className={s.modeLine}>For looking: the pieces, live, in rooms</span>
          </button>
          <button type="button" aria-pressed={view === "index"} className={s.mode} onClick={() => show("index")}>
            <span className={s.modeName}>Index</span>
            <span className={s.modeLine}>For finding: search, facets, versions</span>
          </button>
        </div>
        <div className={s.modeTools}>
          <div className={s.modeSearch}>
            <label htmlFor={searchId}>Search the index</label>
            <input id={searchId} type="search" value={st.q} placeholder="Name, tag, family or collection" onChange={(e) => search(e.target.value)} maxLength={60} autoComplete="off" />
          </div>
          <div className={s.modeLinks}>
            <Link href="/preview/labs/collections" className={s.modeLink}>
              Collections
            </Link>
            <RandomExperiment />
          </div>
        </div>
      </div>

      <ViewTransition key={view} enter="labs-enter" exit="labs-exit" default="none">
        {view === "index" ? (
          <section aria-labelledby="explore-index" className={s.indexBody}>
            <h2 id="explore-index" className={s.srOnly}>
              Results
            </h2>
            <div className={s.indexFilters}>
              <Filters st={st} set={setFilter} count={list.length} total={ENTRIES.length} search={false} />
              {filtered ? (
                <button
                  type="button"
                  className={s.textBtn}
                  onClick={() =>
                    startTransition(() => {
                      set("kind", "all");
                      set("family", "all");
                      set("q", "");
                      set("fav", false);
                      set("view", "index");
                    })
                  }
                >
                  Clear search and facets
                </button>
              ) : null}
            </div>
            <IndexList list={list} empty={emptyMessage(st)} />
          </section>
        ) : (
          <div>
            <Exhibition />
          </div>
        )}
      </ViewTransition>
    </>
  );
}
