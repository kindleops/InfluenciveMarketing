/* MIT licence · Copyright (c) 2026 Ascervon */
import type { Metadata } from "next";
import Link from "next/link";
import item from "@/labs/tools/oklch-palette/item.json";
import { ToolPage } from "../../_site/tool-bench/bench";
import { Tool } from "./Tool";

export const metadata: Metadata = {
  title: "OKLCH palette",
  description: item.description,
};

export default function Page() {
  return (
    <ToolPage
      variant="booth"
      lede="Perceptually even colour scales from your seeds, mapped into sRGB with Display P3 kept, checked against WCAG 2 and exported as CSS, Tailwind and DTCG tokens."
      works={[
        { kind: "Brand kit · fictional", title: "Fenholm", href: "/preview/labs/kits/fenholm", note: "Open in Fenholm sends primary, accent, ink, paper and neutral to its customiser." },
        { kind: "Brand kit · fictional", title: "Halvarre", href: "/preview/labs/kits/halvarre", note: "The same five roles, fitted to Halvarre's labels and contrast rules." },
        { kind: "Tool", title: "Share-ready head", href: "/preview/labs/tools/share-ready-head", note: "Your primary as the accent of the 1200 × 630 social card." },
        { kind: "Labs Pro · in development", title: "Design system package", href: "/preview/labs/pro/design-system-package", note: "Its OKLCH palettes and token export are built on this tool. This tool stays free." },
        { kind: "Tools", title: "All tools", href: "/preview/labs/tools", note: "What each tool exports and how they connect." },
      ]}
      info={{ code: item.code, title: item.title, version: item.version, license: item.license, description: item.description, href: item.href }}
      how={
        <>
          <p>
            Every colour is held in OKLCH: lightness L from 0 to 1, chroma C (how far from grey) and hue h in degrees. OKLCH is the polar form of OKLab, a space built so that equal
            steps look like equal steps. The conversion uses the reference matrices from{" "}
            <a href="https://bottosson.github.io/posts/oklab/">Björn Ottosson&apos;s OKLab definition</a>, the form adopted by{" "}
            <a href="https://www.w3.org/TR/css-color-4/#ok-lab">CSS Color 4</a>.
          </p>
          <ol>
            <li>
              <b>Lightness.</b> The eleven steps are spaced evenly in L from the lightest (50) to the darkest (950) setting. With pinning on, each seed takes the step nearest its own
              lightness exactly, and each side of it is spaced evenly on its own.
            </li>
            <li>
              <b>Chroma.</b> Chroma peaks at the seed and falls off quadratically towards both ends, to the share you set. Hue can drift linearly across the scale.
            </li>
            <li>
              <b>Gamut mapping.</b> Every step is mapped into sRGB by reducing chroma (bisection to a millionth) while L and h stay fixed, then rounded without leaving the gamut. The
              same is done for Display P3; where P3 holds at least 0.005 more chroma, the step is marked P3 and the exports can carry the wider value. This is simpler than the{" "}
              <a href="https://www.w3.org/TR/css-color-4/#gamut-mapping">CSS Color 4 gamut-mapping algorithm</a>, which also allows a small colour difference and clips: here hue and
              lightness never move.
            </li>
            <li>
              <b>Contrast.</b> Ratios are the <a href="https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio">WCAG 2.2 contrast ratio</a> of the hex values, using the{" "}
              <a href="https://www.w3.org/TR/WCAG22/#dfn-relative-luminance">relative luminance</a> definition, compared unrounded against 4.5:1 and 7:1 for text (
              <a href="https://www.w3.org/TR/WCAG22/#contrast-minimum">1.4.3</a>, <a href="https://www.w3.org/TR/WCAG22/#contrast-enhanced">1.4.6</a>), 3:1 for large text and for
              interface components (<a href="https://www.w3.org/TR/WCAG22/#non-text-contrast">1.4.11</a>).
            </li>
            <li>
              <b>Exports.</b> CSS custom properties with hex first and <code>oklch()</code> inside <code>@supports</code>; a Tailwind CSS v4 <code>@theme</code> block; and design
              tokens in the <a href="https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/">DTCG Format Module 2025.10</a>, using the colour value object (
              <code>colorSpace</code>, <code>components</code>, <code>hex</code>) from the{" "}
              <a href="https://www.w3.org/community/reports/design-tokens/CG-FINAL-color-20251028/">DTCG Color Module 2025.10</a>. The wide-gamut value sits in{" "}
              <code>$extensions</code> because the format allows one value per token.
            </li>
          </ol>
          <p>
            The maths is about 300 lines in <code>src/labs/tools/oklch-palette/color.ts</code>, with a self-test against Ottosson&apos;s published XYZ to OKLab pairs, the DTCG
            and CSS Color 4 examples and the WCAG black-on-white ratio.
          </p>
        </>
      }
      limits={
        <ul>
          <li>Contrast here is WCAG 2 only. APCA is not included: its reference code is published under a licence that restricts commercial use, so we have not implemented it.</li>
          <li>WCAG 2 ratios are a floor, not a judgement of readability. Thin weights, small sizes and busy backgrounds need a real look.</li>
          <li>
            Ratios use the sRGB hex values. On a wide-gamut display showing the P3 values, the colours differ slightly, and WCAG 2 does not define contrast for them.
          </li>
          <li>
            Swatches show sRGB colours. The split swatch in the inspector shows the P3 value only on a display and browser that support it; elsewhere both halves look the same.
          </li>
          <li>Hue drift and the chroma taper are simple curves. Yellows and cyans may still want a hand-tuned step or two.</li>
          <li>The DTCG output was checked against the October 2025 Final Community Group Reports. A Community Group report is not a W3C Recommendation, and tools vary in how much of it they read.</li>
        </ul>
      }
      service={
        <>
          Colour systems like this are part of how we build brands and design systems for real products: <Link href="/services/branding">Branding at Ascervon</Link>.
        </>
      }
    >
      <Tool />
    </ToolPage>
  );
}
