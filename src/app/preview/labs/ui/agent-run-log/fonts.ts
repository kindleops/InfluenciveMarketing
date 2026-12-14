import localFont from "next/font/local";

/* Type for the agent run log's Experience (a fictional operations
   workspace): Inter for the interface, Geist Mono for names and values.
   Both SIL OFL 1.1, self-hosted from src/fonts (see src/fonts/LICENSES.md). */

export const inter = localFont({
  src: [{ path: "../../../../../fonts/inter-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--x-inter",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const geistMono = localFont({
  src: [{ path: "../../../../../fonts/geist-mono-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--x-geist-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
