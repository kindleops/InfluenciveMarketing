import localFont from "next/font/local";

/* Inter (SIL OFL 1.1, already in the repository: src/fonts/LICENSES.md) for
   the fictional product's interface, so the app reads as an app and not as
   Labs. Loaded only on this page. */
export const inter = localFont({
  src: [{ path: "../../../../../fonts/inter-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--x-inter",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
