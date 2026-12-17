import localFont from "next/font/local";

/*
 * Kettlerock's brand face: the repository's Archivo, set wide and heavy
 * as it is on the trucks and the yard signs. Preloaded on this route only,
 * read by the moments as --k-brand. No new font files.
 */
export const kettlerockFace = localFont({
  src: [{ path: "../../../fonts/archivo-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--k-brand",
  display: "swap",
  adjustFontFallback: "Arial",
});
