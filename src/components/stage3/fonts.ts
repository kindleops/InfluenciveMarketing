import localFont from "next/font/local";

/* Stage 3 type exploration (all SIL OFL 1.1, self-hosted; see src/fonts/LICENSES.md).
   Loaded only by the /preview routes, so the live site's critical path is unchanged. */

/** Archivo: variable width (62–125) and weight (100–900). */
export const archivo = localFont({
  src: [{ path: "../../fonts/archivo-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--s3-archivo",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

/** Schibsted Grotesk: the alternative grotesk, variable weight 400–900. */
export const schibsted = localFont({
  src: [{ path: "../../fonts/schibsted-grotesk-latin-var.woff2", style: "normal", weight: "400 900" }],
  variable: "--s3-schibsted",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** IBM Plex Mono: machine text only (code, versions, hashes, timestamps, units). */
export const plexMono = localFont({
  src: [
    { path: "../../fonts/ibm-plex-mono-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../fonts/ibm-plex-mono-latin-500-normal.woff2", style: "normal", weight: "500" },
  ],
  variable: "--s3-plex",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});
