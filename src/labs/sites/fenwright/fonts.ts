/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Fenwright type, self-hosted from ./fonts (SIL OFL 1.1, see fonts/OFL.txt).
 * Archivo carries the width axis (62 to 125) the identity depends on;
 * Newsreader is the essay face. */

import localFont from "next/font/local";

export const archivo = localFont({
  src: [{ path: "./fonts/archivo-latin-var.woff2", style: "normal", weight: "100 900" }],
  variable: "--fw-font-archivo",
  display: "swap",
  fallback: ["Arial Narrow", "ui-sans-serif", "system-ui", "sans-serif"],
});

export const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "./fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  variable: "--fw-font-newsreader",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});
