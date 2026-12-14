"use client";

import { useFavorites } from "../favorites";
import { byHref } from "./catalog";

/* A sentence about this device's own favourites (never a popularity figure). */
export function FavoritesCount() {
  const favs = useFavorites().filter((h) => byHref(h));
  if (!favs.length) return <>Nothing saved yet. Use the Favourite button on any plate or index row.</>;
  const names = favs.map((h) => byHref(h)!.title);
  return <>Saved on this device: {names.length > 3 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : names.join(", ")}.</>;
}
