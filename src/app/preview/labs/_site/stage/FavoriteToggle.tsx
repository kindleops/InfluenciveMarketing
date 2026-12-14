"use client";

import { toggleFavorite, useIsFavorite } from "../favorites";
import s from "./related.module.css";

/* Local favourite (F-14D-REFINE §07): stored on this device only, through
   R1's favorites.ts. A toggle button with a constant name. `compact` shows
   only the star on phones (the name stays for assistive technology). */
export function FavoriteToggle({ href, title, compact = false }: { href: string; title: string; compact?: boolean }) {
  const on = useIsFavorite(href);
  return (
    <button type="button" className={`${s.fav} ${compact ? s.favCompact : ""}`} aria-pressed={on} onClick={() => toggleFavorite(href)} title="Kept on this device only. Nothing is sent.">
      <svg viewBox="0 0 16 16" aria-hidden="true" className={s.favMark}>
        <path d="M8 1.6l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.2l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" />
      </svg>
      <span className={s.favText}>Favourite</span>
      <span className={s.sr}> {title}</span>
    </button>
  );
}
