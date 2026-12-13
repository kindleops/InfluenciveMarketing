import localFont from "next/font/local";

/* Labs type (all SIL OFL 1.1, self-hosted; see src/fonts/LICENSES.md). */

/** Archivo: width 62–125, weight 100–900. Display, interface, specs. */
export const archivo = localFont({
  src: [{ path: "../../../../fonts/archivo-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--l-archivo",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Newsreader: editorial and Brand Studio. */
export const newsreader = localFont({
  src: [{ path: "../../../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" }],
  variable: "--l-newsreader",
  display: "swap",
  preload: false,
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

/** Schibsted Grotesk: Tools division. */
export const schibsted = localFont({
  src: [{ path: "../../../../fonts/schibsted-grotesk-latin-var.woff2", style: "normal", weight: "400 900" }],
  variable: "--l-schibsted",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** IBM Plex Mono: code and values only. */
export const plexMono = localFont({
  src: [
    { path: "../../../../fonts/ibm-plex-mono-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../../fonts/ibm-plex-mono-latin-500-normal.woff2", style: "normal", weight: "500" },
  ],
  variable: "--l-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
