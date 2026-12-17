import localFont from "next/font/local";

/*
 * The serif Wrenmoor House (a fictional hotel) speaks in: the repository's
 * Instrument Serif, preloaded on this route so the booking example is set in
 * it from the first paint. No new font files.
 */
export const houseSerif = localFont({
  src: [
    { path: "../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--wm-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
