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
  const defaults = initial as unknown as T;
  const [state, setState] = useState<T>(defaults);
  const loaded = useRef(false);
  // The commit that read the URL must not write it back (Strict Mode runs
  // effects twice; writing the defaults would strip the shared settings).
  const skipWrite = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = { ...defaults };
    for (const [k, d] of Object.entries(defaults) as [keyof T & string, Primitive][]) {
      const raw = q.get(k);
      if (raw === null) continue;
      if (typeof d === "number" && Number.isFinite(Number(raw))) (next as Record<string, Primitive>)[k] = Number(raw);
      else if (typeof d === "boolean") (next as Record<string, Primitive>)[k] = raw === "1";
      else if (typeof d === "string") (next as Record<string, Primitive>)[k] = raw.slice(0, 200);
    }
    loaded.current = true;
    skipWrite.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once after hydration
    setState(accept(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [state, defaults]);

  const set = useCallback(<K extends keyof T>(k: K, v: T[K]) => setState((s) => accept({ ...s, [k]: v })), [accept]);
  const reset = useCallback(() => setState(defaults), [defaults]);
  return [state, set, reset] as const;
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
