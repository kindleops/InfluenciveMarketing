import localFont from "next/font/local";

/* Newsreader, the editorial serif, preloaded for this hero only: the h1 is
   set in it, so it should not wait behind the root layout's lazy load. The
   variable font carries an optical-size axis (6–72), which the display sizes
   use. */
export const serif = localFont({
  src: [
    { path: "../../../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../../../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  variable: "--c-serif",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});
