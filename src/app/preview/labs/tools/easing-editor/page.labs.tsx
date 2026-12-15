/* MIT licence · Copyright (c) 2026 Ascervon */
import type { Metadata } from "next";
import Link from "next/link";
import item from "@/labs/tools/easing-editor/item.json";
import { ToolPage } from "../../_site/tool-bench/bench";
import { Tool } from "./Tool";

export const metadata: Metadata = {
  title: "Easing and spring editor",
  description: item.description,
};

export default function Page() {
  return (
    <ToolPage
      variant="scope"
      lede="Shape a cubic-bezier() or a spring, watch it move a real interface, and export CSS, Web Animations and DTCG tokens with a reduced-motion alternative for each."
      works={[
        { kind: "Component · kinetic type", title: "Width-axis headline", href: "/preview/labs/ui/width-axis-headline", note: "Use in the width-axis headline opens it with this curve applied." },
        { kind: "Components · motion", title: "Mega-menu, wipe comparator and more", href: "/preview/labs/ui", note: "Seven components move on the Out curve, this editor's default. Swap in yours in one line of CSS." },
        { kind: "Labs Pro · in development", title: "Design system package", href: "/preview/labs/pro/design-system-package", note: "Its motion tokens are built on this editor's curves. This editor stays free." },
        { kind: "Tools", title: "All tools", href: "/preview/labs/tools", note: "What each tool exports and how they connect." },
      ]}
      info={{ code: item.code, title: item.title, version: item.version, license: item.license, description: item.description, href: item.href }}
      how={
        <>
          <p>
            <b>Cubic Bézier.</b> A CSS <a href="https://www.w3.org/TR/css-easing-1/#cubic-bezier-easing-functions">cubic-bezier()</a> fixes its ends at (0, 0) and (1, 1); you
            move the two inner control points. To read progress at a moment in time, the editor solves the curve&apos;s x polynomial for its parameter (Newton&apos;s method, with
            bisection as a fallback) and evaluates y there. x must stay between 0 and 1; y may overshoot, which is how a curve springs past its target.
          </p>
          <p>
            <b>Spring.</b> The spring is a damped harmonic oscillator, <code>m·x″ = −k·(x − 1) − c·x′</code>, starting at rest position 0 with your initial velocity. It is
            integrated numerically (fourth-order Runge–Kutta, 1 ms steps) until it stays within 0.001 of its target; that moment is the duration. The damping ratio{" "}
            <code>ζ = c / (2√(k·m))</code> tells you the character: below 1 it overshoots and rings, at 1 it arrives as fast as it can without overshoot, above 1 it creeps in.
          </p>
          <p>
            <b>linear().</b> A spring cannot be written as one Bézier, but CSS <a href="https://www.w3.org/TR/css-easing-2/#the-linear-easing-function">linear()</a> can follow
            any shape through a list of points. The curve is sampled finely, then simplified with the Ramer–Douglas–Peucker algorithm using vertical distance, so every point
            removed lies within your tolerance of the straight segment that replaces it. The point count and the largest gap are shown, so you can trade precision for length.
          </p>
          <p>
            <b>Fallback.</b> For browsers without linear(), the CSS output keeps a cubic-bezier() in the custom property and swaps in linear() inside{" "}
            <code>@supports</code>. For a spring that fallback is the closest Bézier by least squares, with its largest error stated. <code>linear()</code> is supported from
            Chrome and Edge 113, Firefox 112 and Safari 17.2 (
            <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear">MDN compatibility table</a>).
          </p>
          <p>
            <b>Reduced motion.</b> Every output carries an alternative for{" "}
            <a href="https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion">prefers-reduced-motion</a>: a short opacity fade with no movement, or no animation at all. WCAG
            2.2 <a href="https://www.w3.org/TR/WCAG22/#animation-from-interactions">2.3.3 Animation from Interactions</a> is the criterion behind it. The token export uses the{" "}
            <a href="https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/">DTCG Format Module 2025.10</a> <code>cubicBezier</code> and{" "}
            <code>duration</code> types.
          </p>
        </>
      }
      limits={
        <ul>
          <li>
            linear() has no support in browsers older than the versions above. They get the Bézier fallback, which cannot bounce: a ringing spring becomes a single smooth
            arrival.
          </li>
          <li>A linear() curve is a set of straight segments. Very low tolerances give smooth motion and long strings; very high ones can look faceted on large movements.</li>
          <li>
            Springs here have a fixed duration once exported. A spring in a physics library can also start from the current velocity of an interrupted animation; a CSS
            transition cannot.
          </li>
          <li>The preview uses the Web Animations API in this browser; frame timing on slow devices will differ.</li>
          <li>The DTCG format has no spring or linear() type, so springs export as their closest cubicBezier with the exact curve in $extensions.</li>
        </ul>
      }
      service={
        <>
          We specify, build and test interface motion, reduced-motion states included, in production front ends: <Link href="/services/frontend-development">Front-end development at Ascervon</Link>.
        </>
      }
    >
      <Tool />
    </ToolPage>
  );
}
