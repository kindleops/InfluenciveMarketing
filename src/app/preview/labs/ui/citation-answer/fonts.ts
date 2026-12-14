import localFont from "next/font/local";

/* Type for the citation answer's Experience (a fictional practice library):
   Instrument Serif for the question, Newsreader (with its italic) for the
   answer and passages. Both SIL OFL 1.1, self-hosted from src/fonts (see
   src/fonts/LICENSES.md). Archivo and Plex Mono come from the Labs site. */

export const instrument = localFont({
  src: [
    { path: "../../../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--x-instrument",
  display: "swap",
  preload: false,
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

export const newsreaderItalic = localFont({
  src: [{ path: "../../../../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" }],
  variable: "--x-newsreader-i",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
