import localFont from "next/font/local";

/* Type for the trace waterfall's Experience (a fictional observability
   console): Geist Mono for names, values and timings, beside the Labs
   site's Schibsted Grotesk. SIL OFL 1.1, self-hosted from src/fonts (see
   src/fonts/LICENSES.md). */

export const geistMono = localFont({
  src: [{ path: "../../../../../fonts/geist-mono-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--x-trace-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
