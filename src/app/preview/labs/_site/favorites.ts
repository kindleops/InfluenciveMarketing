"use client";

import { useSyncExternalStore } from "react";
import { migratePath } from "./legacy";

/* Local favourites (F-14D-REFINE §07). Per device, no account, nothing sent.
   Contract (docs/labs/REFINEMENT-LANES.md): localStorage key
   "ascervon-labs:favorites", a JSON array of catalogue hrefs; every read and
   write is in try/catch. If storage is unavailable (private mode, blocked
   site data) favourites still work for this page view, in memory.

   The API is built for useSyncExternalStore: `subscribe` and `getFavorites`
   return a stable, frozen array until the stored value changes, and other
   tabs are followed through the storage event. Hrefs saved before the
   15 Dec rename of the fictional practice are rewritten to the new paths
   when read (./legacy.ts), and the stored value is updated once. */

export const FAVORITES_KEY = "ascervon-labs:favorites";

const EMPTY: readonly string[] = Object.freeze([]);
const MAX = 200;
const HREF = /^\/preview\/labs(\/[a-z0-9-]+)+$/;

let cache: { raw: string | null; list: readonly string[] } = { raw: null, list: EMPTY };
/** Set only when storage refused a write; then it is the source of truth. */
let memory: readonly string[] | null = null;
const listeners = new Set<() => void>();

function parse(raw: string | null): readonly string[] {
  if (!raw) return EMPTY;
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return EMPTY;
    const clean = [...new Set(v.filter((x): x is string => typeof x === "string").map(migratePath).filter((x) => HREF.test(x)))].slice(0, MAX);
    return Object.freeze(clean);
  } catch {
    return EMPTY;
  }
}

/** The current favourites (stable identity between changes). */
export function getFavorites(): readonly string[] {
  if (memory) return memory;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(FAVORITES_KEY);
  } catch {
    return cache.list;
  }
  if (raw !== cache.raw) {
    const list = parse(raw);
    cache = { raw, list };
    // Old hrefs were rewritten by parse: store the migrated list so the rewrite happens once.
    const migrated = JSON.stringify(list);
    if (raw && raw !== migrated && list.length) {
      try {
        const before: unknown = JSON.parse(raw);
        if (Array.isArray(before) && before.some((x) => typeof x === "string" && migratePath(x) !== x)) {
          window.localStorage.setItem(FAVORITES_KEY, migrated);
          cache = { raw: migrated, list };
        }
      } catch {}
    }
  }
  return cache.list;
}

const getServerFavorites = () => EMPTY;

function emit() {
  for (const l of listeners) l();
}

function onStorage(e: StorageEvent) {
  if (e.key === null || e.key === FAVORITES_KEY) emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function write(list: readonly string[]) {
  const next = Object.freeze([...list]);
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(FAVORITES_KEY, raw);
    cache = { raw, list: next };
    memory = null;
  } catch {
    memory = next;
  }
  emit();
}

export function isFavorite(href: string): boolean {
  return getFavorites().includes(href);
}

export function setFavorite(href: string, on: boolean) {
  if (!HREF.test(href)) return;
  const list = getFavorites();
  if (on === list.includes(href)) return;
  write(on ? [...list, href].slice(-MAX) : list.filter((h) => h !== href));
}

export function toggleFavorite(href: string) {
  setFavorite(href, !isFavorite(href));
}

export function clearFavorites() {
  write(EMPTY);
}

/** All favourites, in the order they were added. Empty on the server. */
export function useFavorites(): readonly string[] {
  return useSyncExternalStore(subscribe, getFavorites, getServerFavorites);
}

export function useIsFavorite(href: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => getFavorites().includes(href),
    () => false,
  );
}
