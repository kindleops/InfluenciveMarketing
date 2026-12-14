/*
 * Ascervon Composer · React source export · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Assembles one .tsx file from a validated composition: the imports and
 * template of each part in the registry, the derived tokens as literal
 * values, and the shared section stylesheet. String assembly only; the
 * output is never evaluated here. Components import from the paths the
 * shadcn CLI creates (`@/components/ascervon/<slug>/<File>`).
 *
 * Fonts: "google" loads Archivo (and Newsreader, when chosen) with
 * next/font/google, which downloads them once during `next build` and then
 * serves them from the app itself; the build needs network access to Google
 * Fonts. "system" loads nothing: the section falls back to the platform's
 * sans-serif and serif faces, and the build needs no network beyond npm.
 */

import { findPart, shippedComponents, SLOTS, type SourceContext, type SourceImport, type SlotId } from "./registry";
import { COMPOSER_VERSION, finalProps, groundOf, type Composition } from "./schema";
import { SECTION_CSS } from "./section-css";
import { indent, lit } from "./emit";
import { deriveTokens, tokenVars } from "./tokens";
import type { FontSource } from "./Hero";

export const REGISTRY_URL = "https://ascervon.com/labs/r";
export const EXPORT_FILE = "ComposedHero.tsx";

export type ExportOptions = { fonts?: FontSource };

export function installCommands(doc: Composition): { remote: string[]; local: string[]; slugs: string[] } {
  const slugs = shippedComponents(doc.parts).map((c) => c.slug);
  return {
    slugs,
    remote: slugs.map((s) => `npx shadcn@latest add ${REGISTRY_URL}/${s}.json`),
    local: slugs.map((s) => `npx shadcn@latest add ./${s}.json`),
  };
}

/** The packages and fonts the exported file itself relies on, beyond the components. */
export function exportRequirements(doc: Composition, opts: ExportOptions = {}): { label: string; detail: string }[] {
  const fonts = opts.fonts ?? "google";
  const out = [
    { label: "Next.js App Router", detail: fonts === "google" ? "for next/font/google and the client boundary" : "for the client boundary; any React framework that supports \"use client\" works" },
    { label: "React 19", detail: "the version the export was verified with" },
    { label: "TypeScript and CSS Modules", detail: "the components ship .tsx files and .module.css styles" },
  ];
  if (fonts === "google") {
    out.push({ label: "Network at build time", detail: `next build downloads Archivo${doc.tokens.face === "newsreader" ? " and Newsreader" : ""} from Google Fonts once, then serves them from your app` });
  } else {
    out.push({ label: "No font download", detail: "the section uses the system sans-serif and serif; the width axis only moves if the system face has one" });
  }
  return out;
}

export function exportSource(doc: Composition, opts: ExportOptions = {}): string {
  const fonts = opts.fonts ?? "google";
  const serif = doc.tokens.face === "newsreader";
  const ground = groundOf(doc);
  const tokens = deriveTokens(doc.tokens.pair, doc.tokens.accent, doc.tokens.width, ground);
  const all = Object.fromEntries(SLOTS.map((s) => [s.id, { type: doc.parts[s.id].type, props: finalProps(s.id, doc.parts[s.id]) }])) as SourceContext["all"];
  const ctx: SourceContext = { tokens, ground, all };
  const frag = (slot: SlotId) => findPart(slot, all[slot].type)?.source(all[slot].props, ctx) ?? {};

  const fragments = SLOTS.map((s) => ({ slot: s.id, f: frag(s.id) }));
  const imports = new Map<string, SourceImport>();
  for (const { f } of fragments) for (const i of f.imports ?? []) imports.set(i.from, i);
  const hoists = fragments.flatMap(({ f }) => f.hoist ?? []);
  const jsx = (slot: SlotId) => fragments.find((x) => x.slot === slot)?.f.jsx;

  const { remote, local } = installCommands(doc);
  const bg = all.background;
  const texture = bg.type !== "caustic" ? String(bg.props.texture ?? "none") : "none";

  const fontNote =
    fonts === "google"
      ? [
          ` * Fonts: Archivo${serif ? " and Newsreader" : ""} (SIL OFL 1.1) from next/font/google. next build`,
          " * downloads them once and serves them from your app; the build needs network",
          " * access to Google Fonts. To build offline, export again with system fonts, or",
          " * self-host the files with next/font/local and pass the same `variable` names.",
        ]
      : [" * Fonts: none are downloaded. The section uses the system sans-serif and serif;", " * Archivo's width axis is only visible where the system face has one."];

  const header = [
    '"use client";',
    "",
    "/*",
    ` * Hero section, composed with Ascervon Composer ${COMPOSER_VERSION}, an experimental beta`,
    ` * (composition format v${doc.v}).`,
    ` * Parts: ${SLOTS.map((s) => `${s.id} ${all[s.id].type}`).join(", ")}.`,
    " *",
    ...(remote.length
      ? [
          " * Install the components first: download each item file from Labs, then run the",
          " * commands below. The shadcn CLI writes them to components/ascervon/ and the shared",
          " * runtime to your lib folder. No npm packages beyond React and Next.js:",
          ...local.map((c) => ` *   ${c}`),
          " * Planned, not yet published: the same items from the registry address,",
          ...remote.map((c) => ` *   ${c}`),
          " *",
        ]
      : []),
    ...fontNote,
    " * This generated file is provided under the MIT No Attribution licence (MIT-0). The",
    " * Ascervon components it imports are MIT licensed. Review it before you ship it, as",
    " * you would any generated code.",
    " */",
    "",
  ];

  const importLines = [`import type { CSSProperties } from "react";`];
  if (fonts === "google") importLines.push(`import { ${serif ? "Archivo, Newsreader" : "Archivo"} } from "next/font/google";`);
  for (const i of imports.values()) {
    const names = [...i.names, ...(i.type ?? []).map((t) => `type ${t}`)];
    importLines.push(`import { ${names.join(", ")} } from ${lit(i.from)};`);
  }

  const fontDecls =
    fonts === "google"
      ? [
          'const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--ac-archivo" });',
          ...(serif ? ['const newsreader = Newsreader({ subsets: ["latin"], display: "swap", variable: "--ac-serif" });'] : []),
          "",
        ]
      : [];
  const className = fonts === "google" ? (serif ? "{`ac-hero ${archivo.variable} ${newsreader.variable}`}" : "{`ac-hero ${archivo.variable}`}") : '"ac-hero"';

  const vars = Object.entries(tokenVars(tokens))
    .map(([k, v]) => `  ${lit(k)}: ${lit(v)},`)
    .join("\n");

  const body = [jsx("headline"), jsx("glass")].filter(Boolean).join("\n");
  const section = [
    `<section`,
    `  id="top"`,
    `  className=${className}`,
    `  data-background={${lit(bg.type)}}`,
    `  data-layout={${lit(all.layout.type)}}`,
    `  data-ground={${lit(ground)}}`,
    ...(texture !== "none" ? [`  data-texture={${lit(texture)}}`] : []),
    ...(serif ? [`  data-face={${lit("newsreader")}}`] : []),
    `  style={TOKENS}`,
    ">",
    "  <style>{CSS}</style>",
    ...(jsx("background") ? [indent(jsx("background")!, 2)] : []),
    ...(texture !== "none" ? ['  <div className="ac-texture" aria-hidden="true" />'] : []),
    ...(jsx("navigation") ? [indent(jsx("navigation")!, 2)] : []),
    '  <div className="ac-body">',
    indent(body, 4),
    "  </div>",
    "</section>",
  ].join("\n");

  return [
    ...header,
    ...importLines,
    "",
    ...fontDecls,
    `/* Tokens, derived by the Composer. WCAG 2 contrast: ink ${tokens.ratios.ink.toFixed(1)}:1, secondary ink ${tokens.ratios.ink2.toFixed(1)}:1, text on accent ${tokens.ratios.onAccent.toFixed(1)}:1${tokens.ratios.onAccent < 4.5 && all.glass.type === "optical" && all.glass.props.button ? " (fails WCAG AA for the button label; choose another accent)" : ""}. */`,
    `const TOKENS = {\n${vars}\n} as CSSProperties;`,
    "",
    ...hoists.flatMap((h) => [h, ""]),
    "/* The section stylesheet (static; tokens arrive as custom properties above). */",
    `const CSS = \`${SECTION_CSS.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")}\`;`,
    "",
    "export default function ComposedHero() {",
    "  return (",
    indent(section, 4),
    "  );",
    "}",
    "",
  ].join("\n");
}
