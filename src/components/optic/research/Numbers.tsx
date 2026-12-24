"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULTS, FIELDS, KEYS, clamp, fmt, parse, top, work, type Chain, type Key, type Values } from "./model";

/*
 * One set of numbers for the whole report. The opening, the margin and the
 * close rate all read and change the same six inputs. Nothing leaves the page.
 */

type Numbers = {
  /** The last valid value of each input. Every figure runs on these, so a half-typed field never shows a zero. */
  v: Values;
  /** What is in each field, letter for letter. */
  raw: Record<Key, string>;
  /** The values on their way to `v`: a typed change counts to its place, a dragged one is simply there. */
  shown: Values;
  chain: Chain;
  changed: boolean;
  type: (k: Key, text: string) => void;
  /** On leaving a field: a number out of range is brought into it, an empty one goes back to the last good value. */
  commit: (k: Key) => void;
  /** `held`: the hand is on it, so nothing lags behind. */
  slide: (k: Key, n: number, held?: boolean) => void;
  reset: () => void;
};

const Ctx = createContext<Numbers | null>(null);
export const useNumbers = () => use(Ctx)!;

const texts = (v: Values) => Object.fromEntries(KEYS.map((k) => [k, fmt(v[k])])) as Record<Key, string>;
export const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Six values that travel together, ease-out, always toward their target. */
function useGlide(v: Values, direct: boolean, ms = 420) {
  const [shown, setShown] = useState(v);
  const at = useRef(v);
  useEffect(() => {
    const from = at.current;
    if (KEYS.every((k) => from[k] === v[k])) return;
    let raf = 0;
    const put = (x: Values) => {
      at.current = x;
      setShown(x);
    };
    if (direct || still()) {
      raf = requestAnimationFrame(() => put(v));
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      put(p === 1 ? v : (Object.fromEntries(KEYS.map((k) => [k, from[k] + (v[k] - from[k]) * e])) as Values));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v, direct, ms]);
  return direct ? v : shown;
}

export function Numbers({ children }: { children: ReactNode }) {
  const [v, setV] = useState<Values>(DEFAULTS);
  const [raw, setRaw] = useState(() => texts(DEFAULTS));
  const [direct, setDirect] = useState(false);
  const shown = useGlide(v, direct);

  const type = useCallback((k: Key, text: string) => {
    const f = FIELDS[k];
    let clean = text.replace(/[^0-9.,]/g, "");
    // A rate above its range is corrected as it is typed.
    if (!f.money && parse(clean) > f.max) clean = fmt(f.max);
    const n = parse(clean);
    setDirect(false);
    setRaw((o) => ({ ...o, [k]: clean }));
    if (Number.isFinite(n) && n >= f.min && n <= top(k)) setV((o) => ({ ...o, [k]: n }));
  }, []);
  const commit = useCallback(
    (k: Key) => {
      const n = parse(raw[k]);
      const next = Number.isFinite(n) ? clamp(k, n) : v[k];
      setV((o) => ({ ...o, [k]: next }));
      setRaw((o) => ({ ...o, [k]: fmt(next) }));
    },
    [raw, v],
  );
  const slide = useCallback((k: Key, n: number, held = false) => {
    const next = clamp(k, n);
    setDirect(held);
    setV((o) => ({ ...o, [k]: next }));
    setRaw((o) => ({ ...o, [k]: fmt(next) }));
  }, []);
  const reset = useCallback(() => {
    setDirect(false);
    setV(DEFAULTS);
    setRaw(texts(DEFAULTS));
  }, []);

  const value = useMemo<Numbers>(
    () => ({ v, raw, shown, chain: work(shown), changed: KEYS.some((k) => v[k] !== DEFAULTS[k]), type, commit, slide, reset }),
    [v, raw, shown, type, commit, slide, reset],
  );
  return <Ctx value={value}>{children}</Ctx>;
}
