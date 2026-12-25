import type { Metadata, Viewport } from "next";
import { BOOT_SCRIPT } from "@/lib/boot-script";
import localFont from "next/font/local";
import { brand } from "@/config/brand";
import "./globals.css";

/* Inter, variable with an optical-size axis: text sizes get the text cut,
   display sizes the tighter Display cut, automatically. The stand-ins that
   hold its place while it loads are in styles/base.css, one for each cut;
   tokens.css calls the family by the name of this constant, "sans". */
const sans = localFont({
  src: "../fonts/inter-latin-var.woff2",
  style: "normal",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Text stand-in", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

/* Its italic, 80 KB for a handful of words: the same family, fetched only by
   a page that sets a word in it. `preload` holds for a whole call, hence two. */
const sansItalic = localFont({
  src: "../fonts/inter-latin-var-italic.woff2",
  style: "italic",
  weight: "100 900",
  variable: "--font-inter-italic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "font-family", value: "sans" }],
});

/* The research publication's reading face. */
const text = localFont({
  src: [
    { path: "../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  // Research pages only — never on the critical path of the rest of the site.
  preload: false,
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const editorial = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--font-editorial",
  display: "swap",
  preload: false,
});

/* Geist Mono (OFL, from the geist package): labels and code. Not preloaded,
   so it never competes with Inter and the CSS for the first paint. */
const mono = localFont({
  src: "../fonts/geist-mono-var.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Liberation Mono", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.name} — ${brand.positioning}`,
    template: `%s — ${brand.name}`,
  },
  description: brand.description,
  openGraph: {
    type: "website",
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${sansItalic.variable} ${mono.variable} ${editorial.variable} ${text.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Reveal states are only applied when scripts run — no-JS visitors see everything. */}
        <script
          dangerouslySetInnerHTML={{
            __html: BOOT_SCRIPT,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
