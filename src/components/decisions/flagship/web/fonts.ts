import localFont from "next/font/local";

/* Two more heading faces for the example sites. Fetched only where a page sets type in them. */
export const wide = localFont({ src: "../../../../fonts/archivo-latin-var.woff2", variable: "--w-wide", display: "swap", preload: false, weight: "100 900" });
export const round = localFont({ src: "../../../../fonts/schibsted-grotesk-latin-var.woff2", variable: "--w-round", display: "swap", preload: false, weight: "400 900" });
