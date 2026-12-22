import type { CSSProperties } from "react";
import localFont from "next/font/local";

/*
 * The faces the example businesses' ads are set in, so no two brands on the
 * wall share the house's own voice. Self-hosted (src/fonts/LICENSES.md) and
 * never preloaded: the wall is below the fold.
 */
const archivo = localFont({
  src: [{ path: "../../../../fonts/archivo-latin-var.woff2", style: "normal", weight: "100 900" }],
  display: "swap",
  preload: false,
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const grotesk = localFont({
  src: [{ path: "../../../../fonts/schibsted-grotesk-latin-var.woff2", style: "normal", weight: "400 900" }],
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const serif = localFont({
  src: [{ path: "../../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" }],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

export const FACES = { "--f-archivo": archivo.style.fontFamily, "--f-grotesk": grotesk.style.fontFamily, "--f-serif": serif.style.fontFamily } as CSSProperties;
