/* MIT licence · Copyright (c) 2026 Ascervon
   The Tools directory. Each tool is shown working, in miniature, built on
   the tool's own logic modules; beside it, what it exports and what it
   hands its settings to. Then the hand-offs in one table, and what is
   planned (honestly marked as not built). */

import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import oklch from "@/labs/tools/oklch-palette/item.json";
import easing from "@/labs/tools/easing-editor/item.json";
import head from "@/labs/tools/share-ready-head/item.json";
import glass from "@/labs/playgrounds/optical-glass/item.json";
import { buildScale } from "@/labs/tools/oklch-palette/palette";
import { sampleBezier } from "@/labs/tools/easing-editor/easing";
import { LabsChrome } from "../_site/LabsChrome";
import { MiniPalette } from "./_directory/MiniPalette";
import { MiniEasing } from "./_directory/MiniEasing";
import { MiniHead } from "./_directory/MiniHead";
import { MiniGlass } from "./_directory/MiniGlass";
import d from "./_directory/directory.module.css";

export const metadata: Metadata = {
  title: "Tools",
  description: "Browser-only tools from Ascervon Labs: an OKLCH palette builder, an easing and spring editor and a share-ready head generator, each shown working, with what it exports and where its settings go next.",
};

type Tone = "booth" | "scope" | "proof" | "glass";

type Station = {
  tone: Tone;
  short: string;
  code: string;
  title: string;
  href: string;
  version: string;
  kind: string;
  does: string;
  try: string;
  mini: ReactNode;
  outputs: { file: string; what: string }[];
  links: { title: string; href: string; what: string }[];
};

const STATIONS: Station[] = [
  {
    tone: "booth",
    short: "Colour scales, gamut and contrast",
    code: oklch.code,
    title: oklch.title,
    href: oklch.href,
    version: oklch.version,
    kind: "Tool",
    does: "Builds eleven-step colour scales that look evenly spaced, from one or more seeds, maps them into sRGB with Display P3 marked, and checks every pair against WCAG 2.",
    try: "Move the hue, chroma or lightness. The scale, its gamut and its contrast are recomputed by the tool's own code.",
    mini: <MiniPalette />,
    outputs: [
      { file: "palette.css", what: "custom properties, hex first, oklch() inside @supports, optional P3 block" },
      { file: "palette.tailwind.css", what: "a Tailwind CSS v4 @theme block" },
      { file: "palette.tokens.json", what: "DTCG 2025.10 colour tokens" },
      { file: "Contrast matrix", what: "every step against every step, AA and AAA marked" },
    ],
    links: [
      { title: "Fenwright brand kit", href: "/preview/labs/kits/fenwright", what: "primary, accent, ink, paper and neutral" },
      { title: "Halvarre brand kit", href: "/preview/labs/kits/halvarre", what: "the same five roles" },
      { title: "Share-ready head", href: head.href, what: "primary as the social card accent" },
    ],
  },
  {
    tone: "scope",
    short: "Curves, springs and reduced motion",
    code: easing.code,
    title: easing.title,
    href: easing.href,
    version: easing.version,
    kind: "Tool",
    does: "One editor for cubic-bezier() curves and simulated springs. Springs and overshoots export as a simplified linear(), with a cubic-bezier() fallback and a reduced-motion alternative.",
    try: "Drag a handle, or focus it and use the arrow keys. The dot runs the curve once; the marks show its position at equal steps of time.",
    mini: <MiniEasing />,
    outputs: [
      { file: "ease-<name>.css", what: "the transition, with its prefers-reduced-motion alternative" },
      { file: "ease-<name>.js", what: "a Web Animations element.animate() snippet" },
      { file: "ease-<name>.tokens.json", what: "DTCG cubicBezier and duration tokens" },
    ],
    links: [
      { title: "Width-axis headline", href: "/preview/labs/ui/width-axis-headline", what: "opens with your curve applied" },
      { title: "Seven motion components", href: "/preview/labs/ui", what: "all move on the Out curve: swap in yours in one line of CSS" },
    ],
  },
  {
    tone: "proof",
    short: "Title, social card and JSON-LD",
    code: head.code,
    title: head.title,
    href: head.href,
    version: head.version,
    kind: "Tool",
    does: "Writes a page's head in one place: title and description with length guidance, canonical and Open Graph tags, a social card drawn in the browser, and validated JSON-LD.",
    try: "Edit the title or description. The gauges use the tool's guidance ranges; the card is drawn by the tool's canvas code.",
    mini: <MiniHead />,
    outputs: [
      { file: "head.html", what: "meta, Open Graph and JSON-LD in one block" },
      { file: "page.tsx", what: "a Next.js metadata object and a JSON-LD script" },
      { file: "structured-data.jsonld", what: "one @graph for the types you enable" },
      { file: "social-card.png", what: "1200 × 630, drawn in this browser" },
    ],
    links: [
      { title: "OKLCH palette", href: oklch.href, what: "sends its primary here as the card accent" },
      { title: "Fenwright example website", href: "/preview/labs/sites/fenwright", what: "every route carries the title and description this tool checks" },
    ],
  },
  {
    tone: "glass",
    short: "Light refracted through glass",
    code: glass.code,
    title: "Optical glass",
    href: glass.href,
    version: glass.version,
    kind: "Playground",
    does: "Light through a lens, pill or slab of glass over type you set, refracted in WebGL with a real index of refraction, bezel profile, dispersion, frost and light.",
    try: "Change the index. The section shows where each ray lands on the type; the playground computes the same bend for every pixel.",
    mini: <MiniGlass />,
    outputs: [
      { file: "optical-glass-<w>-by-<h>.png", what: "the stage as an image" },
      { file: "<OpticalGlass>", what: "JSX for the shipped component with matching optics" },
      { file: "Share link", what: "every setting, including where the glass rests" },
    ],
    links: [{ title: "Optical glass component", href: "/preview/labs/ui/optical-glass", what: "Open as a component carries the optics across" }],
  },
];

const HANDOFFS: { from: string; to: string; carries: string; form: string }[] = [
  { from: "OKLCH palette", to: "Fenwright and Halvarre brand kits", carries: "Five roles: primary, accent, ink, paper, neutral", form: "?import=primary:#…,accent:#…,ink:#…,paper:#…,neutral:#…" },
  { from: "OKLCH palette", to: "Share-ready head", carries: "The primary colour, as the social card accent", form: "?accent=#…" },
  { from: "Easing editor", to: "Width-axis headline", carries: "The CSS easing, cubic-bezier() or linear()", form: "?ease=cubic-bezier(…)" },
  { from: "Optical glass playground", to: "Optical glass component", carries: "Profile, bezel, thickness, index, dispersion, frost, radius, light, plate", form: "?profile=…&bezel=…&n=…" },
  { from: "Every tool", to: "Whoever you send it to", carries: "All of its settings", form: "Copy link to these settings" },
];

/* Doorway emblems, drawn from the tools' own code at build time. */
const EMBLEM_SCALE = buildScale({ name: "ultramarine", role: "p", l: 0.5302, c: 0.2378, h: 266.2 }, { light: 0.975, dark: 0.27, endChroma: 0.3, hueShift: 0, pin: true }).swatches.map((w) => w.hex);
const EMBLEM_CURVE = sampleBezier([0.16, 1, 0.3, 1], 48)
  .map(([x, y], i) => `${i ? "L" : "M"}${(8 + x * 104).toFixed(1)} ${(62 - y * 50).toFixed(1)}`)
  .join(" ");

function Emblem({ tone }: { tone: Tone }) {
  if (tone === "booth")
    return (
      <span className={d.emblemStrip} aria-hidden="true">
        {EMBLEM_SCALE.map((hex) => (
          <i key={hex} style={{ background: hex }} />
        ))}
      </span>
    );
  if (tone === "scope")
    return (
      <svg viewBox="0 0 120 70" className={d.emblemSvg} aria-hidden="true">
        <path d="M8 62H112M8 12H112" className={d.emblemGrid} />
        <path d="M8 62L24 12M112 12L39 12" className={d.emblemArm} />
        <path d={EMBLEM_CURVE} className={d.emblemCurve} />
        <circle cx="24" cy="12" r="3.5" className={d.emblemHandle} />
        <circle cx="39" cy="12" r="3.5" className={d.emblemHandle} />
      </svg>
    );
  if (tone === "proof")
    return (
      <span className={d.emblemProof} aria-hidden="true">
        <b>Ash Glaze Mug</b>
        <i />
        <i />
        <span className={d.emblemRuler} />
      </span>
    );
  return (
    <svg viewBox="0 0 120 70" className={d.emblemSvg} aria-hidden="true">
      <path d="M20 46A46 46 0 0 1 100 46Z" className={d.emblemLens} />
      {[30, 45, 60, 75, 90].map((x) => (
        <path key={x} d={`M${x} 4V${46 - Math.sqrt(Math.max(0, 40 * 40 - (x - 60) * (x - 60))) * 0.5}L${60 + (x - 60) * 0.55} 62`} className={d.emblemRay} />
      ))}
      <path d="M8 62H112" className={d.emblemGrid} />
    </svg>
  );
}

export default function Page() {
  return (
    <LabsChrome division="tools">
      <main id="main" className={d.main}>
        <div className={d.inner}>
          <header className={d.head}>
            <div className={d.headText}>
              <h1 className={d.title}>Tools</h1>
              <p className={d.lede}>
                Instruments for colour, motion and the head of a page, plus the optical glass playground. Each one below is working: try it here, then open the full tool with what
                you set.
              </p>
            </div>
            <dl className={d.spec}>
              <div>
                <dt>Runs in</dt>
                <dd>this browser</dd>
              </div>
              <div>
                <dt>Uploads</dt>
                <dd>none</dd>
              </div>
              <div>
                <dt>Account</dt>
                <dd>none</dd>
              </div>
              <div>
                <dt>Settings</dt>
                <dd>in the link</dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>MIT</dd>
              </div>
              <div>
                <dt>In this collection</dt>
                <dd>three tools, one playground</dd>
              </div>
            </dl>
          </header>

          <nav className={d.doors} aria-label="Tools on this page">
            <ul className={d.doorList}>
              {STATIONS.map((st) => (
                <li key={st.code}>
                  <a href={`#${st.code.toLowerCase()}`} className={d.door} data-tone={st.tone}>
                    <Emblem tone={st.tone} />
                    <span className={d.doorTitle}>{st.title}</span>
                    <span className={d.doorShort}>{st.short}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a href="#planned" className={d.doorPlanned}>
              Planned, not built <span aria-hidden="true">↓</span>
            </a>
          </nav>

          <ol className={d.bench}>
            {STATIONS.map((st) => (
              <li key={st.code} id={st.code.toLowerCase()} className={d.station} data-tone={st.tone}>
                <article className={d.stationGrid} aria-labelledby={`${st.code}-t`}>
                  <div className={d.meta}>
                    <p className={d.metaLine}>
                      {st.kind} {st.code} · v{st.version} · MIT
                    </p>
                    <h2 id={`${st.code}-t`} className={d.h2}>
                      <Link href={st.href}>{st.title}</Link>
                    </h2>
                    <p className={d.does}>{st.does}</p>
                    <Link href={st.href} className={d.open}>
                      Open the {st.kind.toLowerCase()}
                      <span aria-hidden="true"> →</span>
                    </Link>
                  </div>
                  <section className={d.instrument} aria-label={`${st.title}, working miniature`}>
                    <p className={d.try}>{st.try}</p>
                    {st.mini}
                  </section>
                  <div className={d.outputs}>
                    <h3 className={d.h3}>You get</h3>
                    <ul className={d.outList}>
                      {st.outputs.map((o) => (
                        <li key={o.file}>
                          <code className={d.file}>{o.file}</code>
                          <span>{o.what}</span>
                        </li>
                      ))}
                    </ul>
                    <h3 className={d.h3}>Hands its settings to</h3>
                    <ul className={d.linkList}>
                      {st.links.map((l) => (
                        <li key={l.href + l.title}>
                          <Link href={l.href}>{l.title}</Link>
                          <span>{l.what}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </li>
            ))}
          </ol>

          <section className={d.handoffs} aria-labelledby="handoffs-t">
            <div className={d.sectionHead}>
              <h2 id="handoffs-t" className={d.h2}>
                Settings that travel
              </h2>
              <p className={d.sectionLede}>Every hand-off is an ordinary link. Nothing is stored on a server; the receiving page checks what arrives and ignores anything it does not accept.</p>
            </div>
            <table className={d.table}>
              <thead>
                <tr>
                  <th scope="col">From</th>
                  <th scope="col">To</th>
                  <th scope="col">What travels</th>
                  <th scope="col">In the link</th>
                </tr>
              </thead>
              <tbody>
                {HANDOFFS.map((h) => (
                  <tr key={h.from + h.to}>
                    <th scope="row">{h.from}</th>
                    <td>{h.to}</td>
                    <td>{h.carries}</td>
                    <td>
                      <code>{h.form}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section id="planned" className={d.planned} aria-labelledby="planned-t">
            <div className={d.sectionHead}>
              <h2 id="planned-t" className={d.h2}>
                Planned, not built
              </h2>
              <p className={d.sectionLede}>Shown so you know what is coming and what to use meanwhile. Nothing here is available yet.</p>
            </div>
            <div className={d.plannedGrid}>
              <div className={d.plannedItem}>
                <p className={d.metaLine}>Tool T2 · collection C4 · planned</p>
                <h3 className={d.plannedTitle}>Type scale and pairing</h3>
                <p>
                  A fluid modular scale written as <code>clamp()</code> between two viewport widths, paired from a curated list of open-licence families, exporting CSS,{" "}
                  <code>@font-face</code> blocks and DTCG typography tokens.
                </p>
              </div>
              <div className={d.plannedItem}>
                <p className={d.metaLine}>Available now · component U7</p>
                <h3 className={d.plannedTitle}>
                  <Link href="/preview/labs/ui/width-axis-headline">Width-axis headline</Link>
                </h3>
                <p>
                  The kinetic type component in Labs: Archivo&apos;s width and weight axes animated letter by letter. The easing editor&apos;s &ldquo;Use in the width-axis headline&rdquo; sends
                  your curve to it.
                </p>
              </div>
              <div className={d.plannedItem}>
                <p className={d.metaLine}>Also planned in C4</p>
                <h3 className={d.plannedTitle}>Gradient studio, batch image compressor</h3>
                <p>Gradients interpolated in OKLCH and OKLab, and an image compressor that never uploads, running in Web Workers.</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </LabsChrome>
  );
}
