import localFont from "next/font/local";

/*
 * The one heavy face of Kestova's ads (src/fonts/LICENSES.md). Declared here
 * and not taken from stage3/fonts.ts: that file declares Archivo too, and its
 * preload came along to every page of the site, 89 KB nothing on them is set in.
 */
export const schibsted = localFont({
  src: [{ path: "../../../fonts/schibsted-grotesk-latin-var.woff2", style: "normal", weight: "400 900" }],
  variable: "--s3-schibsted",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
