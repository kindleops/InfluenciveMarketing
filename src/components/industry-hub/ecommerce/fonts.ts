import localFont from "next/font/local";

/*
 * Quenby's brand face: the repository's Archivo, a grotesque with a width
 * axis, set a little wide for the wordmark and product names. Preloaded on
 * this route only, read by the moments as --q-brand. No new font files.
 */
export const quenbyFace = localFont({
  src: [{ path: "../../../fonts/archivo-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--q-brand",
  display: "swap",
  adjustFontFallback: "Arial",
});
