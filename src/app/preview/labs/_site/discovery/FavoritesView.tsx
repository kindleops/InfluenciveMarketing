"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { clearFavorites, useFavorites } from "../favorites";
import { byHref, hung, liveCollections } from "./catalog";
import { Gallery } from "./Gallery";
import { Poster } from "./Poster";
import { RandomExperiment } from "./RandomExperiment";
import s from "./discovery.module.css";

/* "Your favourites": the gallery of this device's favourites, or, with none,
   a useful empty state (collections to start from and a random experiment). */

const noop = () => () => {};

export function FavoritesView() {
  const favs = useFavorites();
  const [confirming, setConfirming] = useState(false);
  // Favourites exist only in the browser; until hydration, say nothing rather than "none".
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const entries = favs.map((h) => byHref(h)).filter((e) => e !== undefined);

  if (!hydrated) return <p className={s.empty}>Reading favourites from this browser.</p>;

  if (!entries.length) {
    // A ghosted plate with its Favourite button marked: where to press.
    const ghost = byHref("/preview/labs/kits/halvarre");
    return (
      <section className={s.zero} aria-labelledby="fav-zero">
        <h2 id="fav-zero" className={s.zeroTitle}>
          Nothing marked yet
        </h2>
        {ghost ? (
          <figure className={s.ghost} aria-hidden="true">
            <Poster entry={ghost} phone={false} eager />
            <span className={s.ghostMark}>
              <svg viewBox="0 0 16 16" focusable="false">
                <path d="M4 1.5h8v13l-4-3.2-4 3.2z" />
              </svg>
              Favourite
            </span>
          </figure>
        ) : null}
        <p className={s.zeroText}>
          Mark anything with its Favourite button, in the <Link href="/preview/labs/explore">exhibition</Link>, the{" "}
          <Link href="/preview/labs/explore?view=index">index</Link> or a collection, and it appears here. Or start from a collection:
        </p>
        <ul className={s.moreList}>
          {liveCollections().map((c) => (
            <li key={c.slug}>
              <Link href={`/preview/labs/collections/${c.slug}`}>
                <span className={s.moreName}>{c.title}</span>
                <span className={s.moreLine}>{c.line}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={s.zeroText}>
          Or let chance choose: <RandomExperiment />
        </p>
      </section>
    );
  }

  // Favourites keep their own order; plate formats come from the gallery hang.
  const formats = new Map(hung(entries).map((h) => [h.entry.href, h]));
  const items = entries.map((e) => ({ ...formats.get(e.href)!, offset: false }));
  return (
    <>
      <div className={s.favBar}>
        <p className={s.favNote} role="status">
          {entries.length === 1 ? "One favourite" : `${entries.length} favourites`} on this device.
        </p>
        <button
          type="button"
          className={s.textBtn}
          onClick={() => {
            if (!confirming) return setConfirming(true);
            setConfirming(false);
            clearFavorites();
          }}
          onBlur={() => setConfirming(false)}
        >
          {confirming ? "Press again to remove all" : "Remove all from this device"}
        </button>
      </div>
      <Gallery items={items} label="Your favourites" />
    </>
  );
}
