import localFont from "next/font/local";

/* Biluxr speaks in a quiet serif, in its product and on its page. Not
   preloaded: the header links to pages that use it, and a link brings a
   page's preloads along, so all pages would fetch these 130 KB. The
   stand-in has the face's measures, so nothing moves when it arrives. */
export const quietSerif = localFont({
  src: "../../../fonts/newsreader-latin-var.woff2",
  weight: "200 800",
  variable: "--font-quiet",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
