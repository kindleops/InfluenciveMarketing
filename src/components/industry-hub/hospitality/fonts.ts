import localFont from "next/font/local";

/*
 * The serif the hospitality hub speaks in: the repository's Instrument
 * Serif, preloaded on this route so the moments and the offer's headings
 * are set in it from the first paint. No new font files. The hub reads it
 * as --hub-serif.
 */
export const houseSerif = localFont({
  src: [
    { path: "../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--hub-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
