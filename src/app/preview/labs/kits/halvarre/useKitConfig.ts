"use client";

import { useEffect, useState } from "react";
import { acceptConfig, DEFAULTS, type KitConfig } from "@/labs/kits/halvarre/brand";
import { useUrlState } from "../../_site/url-state";

/* The kit's settings, shared through the URL with useUrlState.
   Workaround: in development React runs mount effects twice (Strict Mode).
   useUrlState's second effect then writes the still-default state to the URL
   before its first effect runs again, so a shared link loses its settings.
   We keep the query string as it was at first render and re-apply it after
   mount; in production this simply repeats the hook's own read. */

const accept = (n: KitConfig) => acceptConfig(n);

export function useKitConfig() {
  const [cfg, set, reset] = useUrlState<KitConfig>(DEFAULTS, accept);
  const [initial] = useState(() => (typeof window === "undefined" ? "" : window.location.search));
  useEffect(() => {
    const q = new URLSearchParams(initial);
    for (const k of Object.keys(DEFAULTS) as (keyof KitConfig)[]) {
      const raw = q.get(k);
      if (raw === null) continue;
      const d = DEFAULTS[k];
      if (typeof d === "number") {
        const v = Number(raw);
        if (Number.isFinite(v)) set(k, v as KitConfig[typeof k]);
      } else set(k, raw.slice(0, 200) as KitConfig[typeof k]);
    }
  }, [initial, set]);
  return [cfg, set, reset] as const;
}
