import type { CSSProperties } from "react";
import { DEFAULT_STATE, noticeInk, tokensFrom } from "@/labs/kits/fenholm/kit";
import { contrast, cssVars, ensureContrast } from "@/labs/sites/fenholm/tokens";

/* The Fenholm example website's custom properties in the kit's default
   settings, with the Labs fonts standing in for the site's own. Used where a
   Pro showcase draws in the free site's language (the kit spreads, the
   template's page set and adapter view). Server and client safe. */

export function fenholmStyle() {
  const t = tokensFrom(DEFAULT_STATE);
  const bw = contrast("#000000", t.paper) >= contrast("#ffffff", t.paper) ? "#000000" : "#ffffff";
  const style = {
    ...cssVars(t),
    "--fh-sans": "var(--l-archivo), Archivo, 'Arial Narrow', sans-serif",
    "--fh-serif": "var(--l-newsreader), Newsreader, Georgia, serif",
    "--fh-notice-ink": noticeInk(t),
    "--fh-text-ink": noticeInk(t),
    "--fh-text-graphite": ensureContrast(t.graphite, t.paper, 4.6, bw),
    "--fh-text-accent": ensureContrast(t.accentText, t.paper, 4.6, bw),
    "--fh-accent-deep": ensureContrast(t.accent, t.paper, 5.2, bw),
  } as CSSProperties;
  return { t, style };
}
