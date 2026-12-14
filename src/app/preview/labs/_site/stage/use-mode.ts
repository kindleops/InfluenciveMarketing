"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { onUrlWrite, replaceQuery } from "../url-state";

/* The page mode of a component page (F-15D §3): Experience or Developer,
   kept in the URL as `mode=experience|developer` beside the stage's and the
   demo's own keys, through the same query string as useUrlState.

   Reading:
   - `mode=experience` or `mode=developer` mean what they say;
   - no `mode`, and no other settings: Experience (the default);
   - no `mode`, but settings in the link (a demo's or the stage's keys, as in
     a copied "Copy link" or a hand-off from a tool): Developer, because the
     settings only show on the live stage;
   - any other value of `mode` belongs to the demo (the approval gate's
     `mode=click`) and so also means Developer.
   Writing keeps every other key, so switching never loses the demo's
   settings. The URL is read before the first paint after hydration, so a
   Developer link does not show the Experience first once scripts run. */

export type PageMode = "experience" | "developer";

const IGNORED = /^(utm_.*|fbclid|gclid|msclkid|ref)$/;

function hasSettings(q: URLSearchParams): boolean {
  for (const k of q.keys()) if (k !== "mode" && !IGNORED.test(k)) return true;
  return false;
}

export function readMode(q: URLSearchParams): PageMode {
  const m = q.get("mode");
  if (m === "experience") return "experience";
  if (m === "developer") return "developer";
  if (m !== null) return "developer";
  return hasSettings(q) ? "developer" : "experience";
}

function writeMode(next: PageMode) {
  const q = new URLSearchParams(window.location.search);
  if (readMode(q) === next && (next === "experience" || q.has("mode"))) return;
  if (next === "developer") q.set("mode", "developer");
  else if (hasSettings(q)) q.set("mode", "experience");
  else q.delete("mode");
  replaceQuery(q);
}

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** `enabled` is false on pages without an Experience: they are Developer only and leave the URL alone. */
export function usePageMode(enabled: boolean) {
  const [mode, setState] = useState<PageMode>("experience");
  // The mode as last chosen, ahead of the render: the write listener below
  // runs inside setMode's own write, before React has the new state.
  const current = useRef<PageMode>("experience");

  useBeforePaint(() => {
    if (!enabled) return;
    // Reading the URL once after hydration, before paint.
    current.current = readMode(new URLSearchParams(window.location.search));
    setState(current.current);
  }, [enabled]);

  // Another hook rewrote the query (a demo reset, or a demo that also uses
  // `mode`): keep the page's mode in it, so the link still opens this view.
  useEffect(() => {
    if (!enabled) return;
    return onUrlWrite(() => {
      const want = current.current;
      const q = new URLSearchParams(window.location.search);
      if (readMode(q) !== want || (want === "developer" && !q.has("mode"))) writeMode(want);
    });
  }, [enabled]);

  const setMode = useCallback(
    (next: PageMode) => {
      if (!enabled) return;
      current.current = next;
      setState(next);
      writeMode(next);
    },
    [enabled],
  );

  return [enabled ? mode : "developer", setMode] as const;
}
