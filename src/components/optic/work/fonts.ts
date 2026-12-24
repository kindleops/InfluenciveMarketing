import localFont from "next/font/local";

/*
 * The sample contract's own face, as the product's captures show it: a small
 * Latin subset of Liberation Serif, renamed as its license asks (fonts/OFL.txt).
 * The italic holds only the letters of the signer's name.
 */
export const agreementSerif = localFont({
  src: [
    { path: "./fonts/agreement-serif-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/agreement-serif-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/agreement-serif-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-agreement",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
  fallback: ["Times New Roman", "Times", "serif"],
});
