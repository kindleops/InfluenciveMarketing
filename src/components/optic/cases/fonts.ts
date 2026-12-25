import localFont from "next/font/local";

/* Biluxr speaks in a quiet serif, in its product and on its page. */
export const quietSerif = localFont({
  src: "../../../fonts/newsreader-latin-var.woff2",
  weight: "200 800",
  variable: "--font-quiet",
  display: "swap",
  preload: true,
});
