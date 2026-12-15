"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { flushSync } from "react-dom";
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
   exhibition. Both modes stay mounted (the one not shown is hidden), so
   switching is immediate and the exhibition keeps its state; the switch
   cross-fades where the browser supports view transitions and simply swaps
   where it does not (or under reduced motion, see labs.css). */

/** Runs a state change inside a view transition where supported. */
function swap(change: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (typeof d.startViewTransition !== "function") return change();
  d.startViewTransition(() => flushSync(change));
}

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
  const panelId = useId();
  // On phones the facets fold behind one button, so the first result is in the first screen.
  const [facetsOpen, setFacetsOpen] = useState(false);
  const active = (st.kind !== "all" ? 1 : 0) + (st.family !== "all" ? 1 : 0) + (st.fav ? 1 : 0);

  const rooms = ROOMS.filter((r) => roomHrefs(r).some((h) => byHref(h)));
  const total = ENTRIES.length;

  const show = (v: "gallery" | "index") =>
    swap(() => {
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
    if (view !== "index") swap(() => set("view", "index"));
  };

  return (
    <>
      <header className={s.exploreHead}>
        <p className={s.exploreWhere}>Explore</p>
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

      <section aria-labelledby="explore-index" className={s.indexBody} hidden={view !== "index"}>
        <h2 id="explore-index" className={s.srOnly}>
          Results
        </h2>
        <button type="button" className={s.facetToggle} aria-expanded={facetsOpen} aria-controls={panelId} onClick={() => setFacetsOpen((o) => !o)}>
          <span>
            Filter{active ? ` (${active} on)` : ""} · {list.length} of {ENTRIES.length}
          </span>
          <span aria-hidden="true">{facetsOpen ? "−" : "+"}</span>
        </button>
        <div id={panelId} className={s.indexFilters} data-open={facetsOpen ? "" : undefined}>
          <Filters st={st} set={setFilter} count={list.length} total={ENTRIES.length} search={false} />
          {filtered ? (
            <button
              type="button"
              className={s.textBtn}
              onClick={() =>
                swap(() => {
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
      <div hidden={view === "index"}>
        <Exhibition />
        <p className={s.exitLine}>
          After the exhibition: larger work built from these pieces, for production use, is in development as <Link href="/preview/labs/pro">Labs Pro</Link>. Nothing here moves behind it.
        </p>
      </div>
    </>
  );
}
