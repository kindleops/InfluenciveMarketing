import localFont from "next/font/local";

/*
 * The serif the hospitality hub speaks in: the repository's Instrument
 * Serif, not preloaded (see pages/fonts.ts). No new font files. The hub
 * reads it as --hub-serif.
 */
export const houseSerif = localFont({
  src: [
    { path: "../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--hub-serif",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
