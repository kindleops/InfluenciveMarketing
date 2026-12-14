/* MIT licence · Copyright (c) 2026 Ascervon */
import type { Metadata } from "next";
import Link from "next/link";
import item from "@/labs/tools/share-ready-head/item.json";
import { ToolPage } from "../../_site/tool-bench/bench";
import { Tool } from "./Tool";

export const metadata: Metadata = {
  title: "Share-ready head",
  description: item.description,
};

export default function Page() {
  return (
    <ToolPage
      variant="proof"
      lede="Write a page's title, description, Open Graph tags and JSON-LD in one place, see them as a search result and a link card, and draw the 1200 × 630 social card in the browser."
      works={[
        { kind: "Tool", title: "OKLCH palette", href: "/preview/labs/tools/oklch-palette", note: "Sends its primary colour here as the social card accent." },
        { kind: "Website · fictional", title: "Fenwright", href: "/preview/labs/sites/fenwright", note: "Every route of the example site carries a title and description: the head this tool writes." },
        { kind: "Tools", title: "All tools", href: "/preview/labs/tools", note: "What each tool exports and how they connect." },
      ]}
      info={{ code: item.code, title: item.title, version: item.version, license: item.license, description: item.description, href: item.href }}
      how={
        <>
          <p>
            <b>Title and description.</b> Lengths are counted in characters and compared with guidance ranges (title 30 to 60, description 70 to 160, Open Graph a little
            longer). Search engines and apps cut text by rendered width, device and their own rules, and may rewrite it, so these ranges are guidance, not a promise of how
            anything will display. Google explains how it chooses{" "}
            <a href="https://developers.google.com/search/docs/appearance/title-link">title links</a> and{" "}
            <a href="https://developers.google.com/search/docs/appearance/snippet">snippets</a>.
          </p>
          <p>
            <b>Sharing.</b> The <a href="https://ogp.me/">Open Graph protocol</a> tags (<code>og:title</code>, <code>og:type</code>, <code>og:image</code>, <code>og:url</code>{" "}
            and the optional ones) are what most apps read when a link is pasted. The previews here are generic approximations drawn by us, not copies of any platform.
          </p>
          <p>
            <b>Social card.</b> The card is drawn on a 1200 × 630 canvas with the Labs fonts once they have loaded (Archivo&apos;s width axis is registered as a second face so the
            canvas can ask for its expanded width). The title is wrapped by measuring each word and shrunk until it fits three lines. <b>Download PNG</b> encodes the canvas in
            your browser; nothing is sent anywhere.
          </p>
          <p>
            <b>Structured data.</b> JSON-LD is built as one <code>@graph</code> for the types you enable, using{" "}
            <a href="https://schema.org/Organization">Organization</a>, <a href="https://schema.org/Product">Product</a>, <a href="https://schema.org/Article">Article</a>,{" "}
            <a href="https://schema.org/SoftwareApplication">SoftwareApplication</a>, <a href="https://schema.org/BreadcrumbList">BreadcrumbList</a> and{" "}
            <a href="https://schema.org/FAQPage">FAQPage</a>. Required and recommended properties follow Google&apos;s documentation for{" "}
            <a href="https://developers.google.com/search/docs/appearance/structured-data/organization">organisations</a>,{" "}
            <a href="https://developers.google.com/search/docs/appearance/structured-data/product-snippet">product snippets</a>,{" "}
            <a href="https://developers.google.com/search/docs/appearance/structured-data/article">articles</a>,{" "}
            <a href="https://developers.google.com/search/docs/appearance/structured-data/software-app">software apps</a> and{" "}
            <a href="https://developers.google.com/search/docs/appearance/structured-data/breadcrumb">breadcrumbs</a>, read on 13 December 2026. Formats are checked too:
            absolute URLs, ISO 8601 dates, ISO 4217 currencies, numeric prices and ratings.
          </p>
          <p>
            <b>Next.js.</b> The Next.js output is a <a href="https://nextjs.org/docs/app/api-reference/functions/generate-metadata">Metadata object</a> plus the JSON-LD script
            pattern from the <a href="https://nextjs.org/docs/app/guides/json-ld">Next.js JSON-LD guide</a>, which escapes <code>&lt;</code> so the data cannot close the script
            early.
          </p>
        </>
      }
      limits={
        <ul>
          <li>
            Valid markup does not earn a rich result. Search engines decide what to show, and test pages in their own tools: try the{" "}
            <a href="https://search.google.com/test/rich-results">Rich Results Test</a> and the <a href="https://validator.schema.org/">Schema Markup Validator</a>.
          </li>
          <li>
            Google stopped showing FAQ rich results on 7 May 2026 and removed that documentation (<a href="https://developers.google.com/search/updates">Search Central updates</a>
            ). FAQPage is still valid schema.org and is kept here for other consumers.
          </li>
          <li>Ratings must come from real reviews shown on the page. The tool never fills them in; SoftwareApplication stays incomplete for Google without one.</li>
          <li>The tool cannot read a live page: that would need a server to fetch it. Paste values in by hand.</li>
          <li>Link previews are cached by many apps. After changing tags, an app may keep showing the old card for a while.</li>
          <li>The card&apos;s fonts are drawn only after they load; the PNG uses whatever was drawn at the moment you press Download.</li>
        </ul>
      }
      service={
        <>
          Structured data, metadata and technical health are part of the ongoing SEO work we run for sites: <Link href="/services/seo">SEO at Ascervon</Link>.
        </>
      }
    >
      <Tool />
    </ToolPage>
  );
}
