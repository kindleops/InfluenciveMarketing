import localFont from "next/font/local";

/* Instrument Serif (SIL OFL 1.1, already in the repository: src/fonts/LICENSES.md)
   for the fictional site's display type. Loaded only on this page. */
export const instrument = localFont({
  src: [
    { path: "../../../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--x-serif",
  display: "swap",
  preload: false,
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});
