import type { CSSProperties } from "react";
import localFont from "next/font/local";

/*
 * The two serif faces the page heroes are set in, preloaded on the routes that
 * use them. The site's own copies load lazily (they are off the critical path
 * elsewhere), which would re-flow display type set in them; these do not.
 */
const display = localFont({
  src: [
    { path: "../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const reading = localFont({
  src: [
    { path: "../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

/** Sets --pg-display (Instrument Serif) and --pg-text (Newsreader) on a hero root. */
export const SERIFS = { "--pg-display": display.style.fontFamily, "--pg-text": reading.style.fontFamily } as CSSProperties;

/**
 * The same faces under the site's own names, for a hero whose styles already
 * use them: its text is set in the preloaded copies and does not re-flow.
 */
export const HERO_SERIFS = { "--font-serif": display.style.fontFamily, "--font-newsreader": reading.style.fontFamily } as CSSProperties;
