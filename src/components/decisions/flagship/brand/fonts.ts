import localFont from "next/font/local";

/*
 * The three identities' type, loaded only where the identities are shown and
 * never preloaded: Archivo (width and weight axes, already in the repo),
 * Besley (weight) and Bodoni Moda (optical size and weight, with its
 * italic). All SIL Open Font License 1.1 (openfontlicense.org); Latin subsets
 * from Fontsource. Besley: The Besley Project Authors. Bodoni Moda: The
 * Bodoni Moda Project Authors.
 */

const archivo = localFont({
  src: "../../../../fonts/archivo-latin-var.woff2",
  variable: "--br-archivo",
  weight: "100 900",
  display: "swap",
  preload: false,
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const besley = localFont({ src: "./fonts/besley-latin-wght-normal.woff2", variable: "--br-besley", weight: "400 900", display: "swap", preload: false });

const bodoni = localFont({
  src: [
    { path: "./fonts/bodoni-moda-latin-opsz-normal.woff2", style: "normal", weight: "400 900" },
    { path: "./fonts/bodoni-moda-latin-opsz-italic.woff2", style: "italic", weight: "400 900" },
  ],
  variable: "--br-bodoni",
  display: "swap",
  preload: false,
});

export const brandFonts = `${archivo.variable} ${besley.variable} ${bodoni.variable}`;
