import localFont from "next/font/local";

/*
 * Wexcombe's brand face: the repository's Newsreader, a reading serif for
 * a firm whose product is the letter, the memo and the return. Preloaded
 * on this route only, read by the moments as --w-brand. No new font files.
 */
export const wexcombeFace = localFont({
  src: [{ path: "../../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" }],
  variable: "--w-brand",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
