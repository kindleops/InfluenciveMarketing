"use client";

import { toggleFavorite, useIsFavorite } from "../favorites";
import s from "./discovery.module.css";

/* A favourite toggle: a native button with aria-pressed. Its name stays the
   same ("Favourite: <title>") and the pressed state carries on or off, so a
   screen reader hears "toggle button, pressed". Stored on this device only. */

export function FavoriteToggle({ href, title, compact = false }: { href: string; title: string; compact?: boolean }) {
  const on = useIsFavorite(href);
  return (
    <button type="button" className={s.fav} data-compact={compact ? "" : undefined} aria-pressed={on} aria-label={`Favourite: ${title}`} title={on ? "In your favourites on this device" : "Add to your favourites on this device"} onClick={() => toggleFavorite(href)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M4 1.5h8v13l-4-3.2-4 3.2z" />
      </svg>
      {compact ? null : <span>Favourite</span>}
    </button>
  );
}
