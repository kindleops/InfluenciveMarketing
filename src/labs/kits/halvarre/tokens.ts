/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit: design tokens in the Design Tokens Community Group format
   (2025.10: colour objects with colorSpace/components/hex, dimension objects
   with value/unit, typography composites, curly-brace aliases), and the same
   values as CSS custom properties. Fictional brand · example by Ascervon Labs. */

import { contrastPairs, derivePalette, FICTIONAL_LINE, KIT_VERSION, typeScale, type KitConfig } from "./brand";
import { hexToRgb, oklchCss } from "./color";
import { LABEL, LABEL_ZONES } from "./art";

type Json = Record<string, unknown>;

const color = (hex: string, description: string): Json => ({
  $value: { colorSpace: "srgb", components: hexToRgb(hex).map((v) => Math.round(v * 10000) / 10000), alpha: 1, hex },
  $description: description,
});
const px = (value: number) => ({ value: Math.round(value * 100) / 100, unit: "px" });

export const SPACE = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128];

export function dtcgTokens(cfg: KitConfig): Json {
  const p = derivePalette(cfg);
  const scale = typeScale(cfg);
  const sizeOf = (id: string) => scale.find((s) => s.id === id)!.px;
  const core: Json = {};
  for (const r of p.roles) core[r.id] = color(r.hex, `${r.role}. ${r.usage}`);
  core["lingonberry-night"] = color(p.accentOnNight, "Lingonberry raised for 4.6:1 on Polar night.");
  core["snow-night"] = color(p.onNight, "Text on Polar night.");
  core["birch-ink"] = color(p.boardInk, "Ink on Birch board, 7:1 or better.");
  core.hoarfrost = color(p.line, "Hairlines and dividers. Not for type.");
  const sizes: Json = { $type: "dimension" };
  for (const s of scale) sizes[s.id] = { $value: px(s.px), $description: s.use };
  const tracking = cfg.lt / 100;
  return {
    $description: `Halvarre identity tokens, v${KIT_VERSION}. ${FICTIONAL_LINE}. Not the identity of a real business. Tokens licensed MIT; Copyright (c) 2026 Ascervon.`,
    $extensions: {
      "com.ascervon.labs": {
        kit: "K5 Halvarre",
        fictional: true,
        format: "Design Tokens Community Group format 2025.10",
        version: KIT_VERSION,
        licence: "MIT",
        settings: cfg,
        contrast: contrastPairs(p).map((x) => ({ fg: x.fgName, bg: x.bgName, ratio: Math.round(x.ratio * 100) / 100, use: x.use })),
        labelGridMm: { width: LABEL.w, height: LABEL.h, bleed: LABEL.bleed, margin: LABEL.margin, columns: LABEL.cols, gutter: LABEL.gutter, zones: LABEL_ZONES.map((z) => ({ id: z.id, name: z.name, top: z.y0, bottom: z.y1 })) },
      },
    },
    color: {
      $type: "color",
      core,
      role: {
        surface: { $value: "{color.core.snow}" },
        ink: { $value: "{color.core.spruce}" },
        "ink-secondary": { $value: "{color.core.lichen}" },
        accent: { $value: "{color.core.lingonberry}" },
        material: { $value: "{color.core.birch}" },
        "ink-on-material": { $value: "{color.core.birch-ink}" },
        glass: { $value: "{color.core.frost}" },
        line: { $value: "{color.core.hoarfrost}" },
        "surface-dark": { $value: "{color.core.night}" },
        "ink-on-dark": { $value: "{color.core.snow-night}" },
        "accent-on-dark": { $value: "{color.core.lingonberry-night}" },
      },
    },
    font: {
      family: {
        $type: "fontFamily",
        serif: { $value: ["Newsreader", "Georgia", "serif"], $description: "Text and display. SIL OFL 1.1." },
        sans: { $value: ["Archivo", "Helvetica", "Arial", "sans-serif"], $description: "Labels, light and wide. SIL OFL 1.1. Width axis: wdth." },
        display: { $value: cfg.disp === "wide" ? "{font.family.sans}" : "{font.family.serif}" },
      },
      weight: {
        $type: "fontWeight",
        display: { $value: cfg.dw },
        text: { $value: 400 },
        label: { $value: cfg.lg },
      },
      size: sizes,
      "label-width": { $type: "number", $value: cfg.lw, $description: "Archivo wdth axis value for labels." },
    },
    typography: {
      $type: "typography",
      display: { $value: { fontFamily: "{font.family.display}", fontSize: "{font.size.display}", fontWeight: "{font.weight.display}", letterSpacing: px(-sizeOf("display") * 0.012), lineHeight: 1.04 } },
      title: { $value: { fontFamily: "{font.family.display}", fontSize: "{font.size.title-2}", fontWeight: "{font.weight.display}", letterSpacing: px(-sizeOf("title-2") * 0.008), lineHeight: 1.12 } },
      body: { $value: { fontFamily: "{font.family.serif}", fontSize: "{font.size.body}", fontWeight: "{font.weight.text}", letterSpacing: px(0), lineHeight: 1.5 } },
      label: { $value: { fontFamily: "{font.family.sans}", fontSize: "{font.size.small}", fontWeight: "{font.weight.label}", letterSpacing: px(sizeOf("small") * tracking), lineHeight: 1.3 }, $description: "Set in capitals at the label width." },
      count: { $value: { fontFamily: "{font.family.display}", fontSize: "{font.size.count}", fontWeight: "{font.weight.display}", letterSpacing: px(0), lineHeight: 0.9 }, $description: "The ingredient count. Always in the accent." },
    },
    space: Object.fromEntries([["$type", "dimension"], ...SPACE.map((v, i) => [String(i + 1), { $value: px(v) }])]),
    border: { $type: "dimension", hairline: { $value: px(1) }, rule: { $value: px(1.5) } },
    motion: {
      light: { $type: "duration", $value: { value: 900, unit: "ms" }, $description: "The only transition: light settling. None under reduced motion." },
      ease: { $type: "cubicBezier", $value: [0.2, 0, 0, 1] },
    },
  };
}

export function tokensJson(cfg: KitConfig): string {
  return `${JSON.stringify(dtcgTokens(cfg), null, 2)}\n`;
}

export function tokensCss(cfg: KitConfig): string {
  const p = derivePalette(cfg);
  const scale = typeScale(cfg);
  const lines: string[] = [];
  lines.push(`/* Halvarre identity, CSS custom properties, v${KIT_VERSION}`);
  lines.push(`   ${FICTIONAL_LINE}. Not the identity of a real business.`);
  lines.push(`   MIT licence · Copyright (c) 2026 Ascervon`);
  lines.push(`   Fonts (SIL OFL 1.1, not included): Newsreader; Archivo with its wdth axis. */`);
  lines.push("");
  lines.push(":root {");
  for (const r of p.roles) lines.push(`  --hv-${r.id}: ${r.hex}; /* ${oklchCss(r.hex)} · ${r.role} */`);
  lines.push(`  --hv-hoarfrost: ${p.line};`);
  lines.push(`  --hv-birch-ink: ${p.boardInk};`);
  lines.push(`  --hv-snow-night: ${p.onNight};`);
  lines.push(`  --hv-lingonberry-night: ${p.accentOnNight};`);
  lines.push("");
  lines.push("  --hv-surface: var(--hv-snow);");
  lines.push("  --hv-ink: var(--hv-spruce);");
  lines.push("  --hv-ink-secondary: var(--hv-lichen);");
  lines.push("  --hv-accent: var(--hv-lingonberry);");
  lines.push("  --hv-material: var(--hv-birch);");
  lines.push("  --hv-ink-on-material: var(--hv-birch-ink);");
  lines.push("  --hv-glass: var(--hv-frost);");
  lines.push("  --hv-line: var(--hv-hoarfrost);");
  lines.push("");
  lines.push("  --hv-font-serif: Newsreader, Georgia, serif;");
  lines.push("  --hv-font-sans: Archivo, Helvetica, Arial, sans-serif;");
  lines.push(`  --hv-font-display: var(${cfg.disp === "wide" ? "--hv-font-sans" : "--hv-font-serif"});`);
  lines.push(`  --hv-weight-display: ${cfg.dw};`);
  lines.push(`  --hv-weight-label: ${cfg.lg};`);
  lines.push(`  --hv-label-width: ${cfg.lw};`);
  lines.push(`  --hv-label-tracking: ${cfg.lt / 100}em;`);
  for (const s of scale) lines.push(`  --hv-size-${s.id}: ${s.rem}rem; /* ${s.px}px */`);
  SPACE.forEach((v, i) => lines.push(`  --hv-space-${i + 1}: ${v / 16}rem;`));
  lines.push("  --hv-hairline: 1px;");
  lines.push("  --hv-ease: cubic-bezier(0.2, 0, 0, 1);");
  lines.push("  --hv-light: 900ms;");
  lines.push("}");
  lines.push("");
  lines.push('[data-hv-theme="night"] {');
  lines.push("  --hv-surface: var(--hv-night);");
  lines.push("  --hv-ink: var(--hv-snow-night);");
  lines.push("  --hv-ink-secondary: var(--hv-snow-night);");
  lines.push("  --hv-accent: var(--hv-lingonberry-night);");
  lines.push("}");
  lines.push("");
  lines.push(".hv-display { font-family: var(--hv-font-display); font-weight: var(--hv-weight-display); font-size: var(--hv-size-display); line-height: 1.04; letter-spacing: -0.012em; }");
  lines.push(".hv-body { font-family: var(--hv-font-serif); font-size: var(--hv-size-body); line-height: 1.5; color: var(--hv-ink); }");
  lines.push('.hv-label { font-family: var(--hv-font-sans); font-weight: var(--hv-weight-label); font-variation-settings: "wdth" var(--hv-label-width); letter-spacing: var(--hv-label-tracking); text-transform: uppercase; font-size: var(--hv-size-small); }');
  lines.push(".hv-count { font-family: var(--hv-font-display); font-weight: var(--hv-weight-display); font-size: var(--hv-size-count); line-height: 0.9; color: var(--hv-accent); font-variant-numeric: lining-nums; }");
  lines.push("");
  lines.push("@media (prefers-reduced-motion: reduce) {");
  lines.push("  :root { --hv-light: 0ms; }");
  lines.push("}");
  return `${lines.join("\n")}\n`;
}
