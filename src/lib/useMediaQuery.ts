"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a media query matches, safe across hydration.
 *
 * The server can't evaluate the query, so the server render and the first
 * client render use `serverValue`; React re-renders with the real value right
 * after hydrating and again whenever it changes. Use this instead of reading
 * matchMedia in an effect and copying the result into state.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}
