import localFont from "next/font/local";

/*
 * Vantlow's brand face: the repository's Schibsted Grotesk, a sturdy
 * grotesque for a product that lives in back rooms and walk-in coolers.
 * Preloaded on this route only, read by the moments as --v-brand. No new
 * font files.
 */
export const vantlowFace = localFont({
  src: [{ path: "../../../fonts/schibsted-grotesk-latin-var.woff2", style: "normal", weight: "400 900" }],
  variable: "--v-brand",
  display: "swap",
  adjustFontFallback: "Arial",
});
