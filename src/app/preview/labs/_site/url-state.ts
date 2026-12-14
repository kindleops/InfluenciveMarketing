"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Shareable configurations: a demo's settings live in the page's query
   string, so a copied link opens exactly what was made. Nothing is stored on
   a server. Values are parsed against the defaults' types and clamped by the
   caller's `accept`, so a crafted link can only select allowed settings. */

type Primitive = string | number | boolean;
/** Literal defaults (true, "rev", 1180) widen to their base types for state. */
export type Widen<T> = { [K in keyof T]: T[K] extends boolean ? boolean : T[K] extends number ? number : T[K] extends string ? string : T[K] };

export function useUrlState<D extends Record<string, Primitive>>(initial: D, accept: (next: Widen<D>) => Widen<D> = (n) => n) {
  type T = Widen<D>;
  // Defaults and the validator are captured once, so callers may pass inline
  // objects without re-running the effects on every render.
  const [defaults] = useState(() => initial as unknown as T);
  const acceptRef = useRef(accept);
  useEffect(() => {
    acceptRef.current = accept;
  });
  const [state, setState] = useState<T>(defaults);
  const loaded = useRef(false);
  // The commit that read the URL must not write it back (Strict Mode runs
  // effects twice; writing the defaults would strip the shared settings).
  const skipWrite = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = { ...defaults };
    for (const k of Object.keys(defaults) as (keyof T & string)[]) {
      const d = defaults[k] as Primitive;
      const raw = q.get(k);
      if (raw === null) continue;
      if (typeof d === "number" && Number.isFinite(Number(raw))) (next as Record<string, Primitive>)[k] = Number(raw);
      else if (typeof d === "boolean") (next as Record<string, Primitive>)[k] = raw === "1";
      else if (typeof d === "string") (next as Record<string, Primitive>)[k] = raw.slice(0, 200);
    }
    loaded.current = true;
    skipWrite.current = true;
    setState(acceptRef.current(next));
  }, [defaults]);

  useEffect(() => {
    if (!loaded.current) return;
    if (skipWrite.current) {
      skipWrite.current = false;
      return;
    }
    const q = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(state)) {
      if (v === defaults[k]) q.delete(k);
      else q.set(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v));
    }
    const qs = q.toString();
    const search = qs ? `?${qs}` : "";
    // Only touch history when the query actually changes (browsers rate-limit replaceState).
    if (search === window.location.search) return;
    replaceQuery(q);
  }, [state, defaults]);

  const set = useCallback(<K extends keyof T>(k: K, v: T[K]) => setState((s) => acceptRef.current({ ...s, [k]: v })), []);
  const reset = useCallback(() => setState(defaults), [defaults]);
  return [state, set, reset] as const;
}

/* Several hooks share one query string (a demo's settings, the stage's
   view and env, the page's mode). Every write goes through replaceQuery,
   which tells the others, so a hook whose key another one removed can put
   it back (the approval gate's demo also uses `mode`). */
const WRITE = "labs:url-write";

/** Replace the query string, keep path and hash, and tell the other URL hooks. */
export function replaceQuery(q: URLSearchParams) {
  const qs = q.toString();
  const search = qs ? `?${qs}` : "";
  if (search !== window.location.search) window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${window.location.hash}`);
  window.dispatchEvent(new Event(WRITE));
}

/** Run `fn` after any URL hook writes the query string. Returns the unsubscribe. */
export function onUrlWrite(fn: () => void): () => void {
  window.addEventListener(WRITE, fn);
  return () => window.removeEventListener(WRITE, fn);
}

/** A "Copy link" button helper. Returns false when the clipboard is unavailable. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
