/*
 * Ascervon Composer · React source export · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Assembles one .tsx file from a validated composition: the imports and
 * template of each part in the registry, the derived tokens as literal
 * values, and the shared section stylesheet. String assembly only; the
 * output is never evaluated here. Components import from the paths the
 * shadcn CLI creates (`@/components/ascervon/<slug>/<File>`).
 */

import { findPart, shippedComponents, SLOTS, type SourceContext, type SourceImport, type SlotId } from "./registry";
import { COMPOSER_VERSION, finalProps, groundOf, type Composition } from "./schema";
import { SECTION_CSS } from "./section-css";
import { indent, lit } from "./emit";
import { deriveTokens, tokenVars } from "./tokens";

export const REGISTRY_URL = "https://ascervon.com/labs/r";
export const EXPORT_FILE = "ComposedHero.tsx";

export function installCommands(doc: Composition): { remote: string[]; local: string[]; slugs: string[] } {
  const slugs = shippedComponents(doc.parts).map((c) => c.slug);
  return {
    slugs,
    remote: slugs.map((s) => `npx shadcn@latest add ${REGISTRY_URL}/${s}.json`),
    local: slugs.map((s) => `npx shadcn@latest add ./${s}.json`),
  };
}

export function exportSource(doc: Composition): string {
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

  const header = [
    '"use client";',
    "",
    "/*",
    ` * Hero section, composed with Ascervon Composer ${COMPOSER_VERSION} (composition format v${doc.v}).`,
    ` * Parts: ${SLOTS.map((s) => `${s.id} ${all[s.id].type}`).join(", ")}.`,
    " *",
    ...(remote.length
      ? [
          " * Install the components first. The shadcn CLI writes them to components/ascervon/",
          " * and the shared runtime to your lib folder:",
          ...remote.map((c) => ` *   ${c}`),
          " * (The registry address is planned. Until it is published, download each item file",
          " * from Labs and install it locally:",
          ...local.map((c) => ` *   ${c}`),
          " * )",
          " *",
        ]
      : []),
    " * Archivo (SIL OFL 1.1) comes from next/font/google with its width axis.",
    " * The Ascervon components are MIT licensed. This file is yours to change.",
    " */",
    "",
  ];

  const importLines = [`import type { CSSProperties } from "react";`, `import { Archivo } from "next/font/google";`];
  for (const i of imports.values()) {
    const names = [...i.names, ...(i.type ?? []).map((t) => `type ${t}`)];
    importLines.push(`import { ${names.join(", ")} } from ${lit(i.from)};`);
  }

  const vars = Object.entries(tokenVars(tokens))
    .map(([k, v]) => `  ${lit(k)}: ${lit(v)},`)
    .join("\n");

  const body = [jsx("headline"), jsx("glass")].filter(Boolean).join("\n");
  const section = [
    `<section`,
    `  id="top"`,
    "  className={`ac-hero ${archivo.variable}`}",
    `  data-background={${lit(bg.type)}}`,
    `  data-layout={${lit(all.layout.type)}}`,
    `  data-ground={${lit(ground)}}`,
    ...(texture !== "none" ? [`  data-texture={${lit(texture)}}`] : []),
    `  style={TOKENS}`,
    ">",
    "  <style>{CSS}</style>",
    ...(jsx("background") ? [indent(jsx("background")!, 2)] : []),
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
    'const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--ac-archivo" });',
    "",
    `/* Tokens, derived by the Composer. WCAG 2 contrast: ink ${tokens.ratios.ink.toFixed(1)}:1, secondary ink ${tokens.ratios.ink2.toFixed(1)}:1, text on accent ${tokens.ratios.onAccent.toFixed(1)}:1. */`,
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
