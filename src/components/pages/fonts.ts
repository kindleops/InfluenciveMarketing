import type { CSSProperties } from "react";
import localFont from "next/font/local";

/*
 * The two serif faces the page heroes are set in. Not preloaded: Next gathers
 * the preloads of every route under one layout, so all pages would fetch these
 * 400 KB ahead of their own styles, and on a phone that held up the first
 * paint. The fallback has the faces' measures, so little moves when they land.
 */
const display = localFont({
  src: [
    { path: "../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
const reading = localFont({
  src: [
    { path: "../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

/** Sets --pg-display (Instrument Serif) and --pg-text (Newsreader) on a hero root. */
export const SERIFS = { "--pg-display": display.style.fontFamily, "--pg-text": reading.style.fontFamily } as CSSProperties;

/**
 * The same faces under the site's own names, for a hero whose styles already
 * use them: their fallback is measured to match, so the text hardly moves.
 */
export const HERO_SERIFS = { "--font-serif": display.style.fontFamily, "--font-newsreader": reading.style.fontFamily } as CSSProperties;
