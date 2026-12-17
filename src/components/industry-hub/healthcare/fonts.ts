import localFont from "next/font/local";

/*
 * Tollenby Health's brand face: the repository's Instrument Serif, set
 * large and calm on signs, guides and the booking page. Preloaded on this
 * route only, read by the moments as --h-brand. No new font files.
 */
export const tollenbyFace = localFont({
  src: [{ path: "../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" }],
  variable: "--h-brand",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
