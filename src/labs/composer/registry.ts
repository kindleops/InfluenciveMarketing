/*
 * Ascervon Composer · registry · MIT licence · Copyright (c) 2026 Ascervon
 *
 * The controlled component registry. A composition can only contain parts
 * listed here, each in a slot it declares, with props inside the ranges and
 * enumerations it declares. Every part carries a source template that
 * assembles React source from validated values through ./emit, never from
 * visitor code. Rendering lives in ./Hero (React); this file is pure data
 * and string assembly, so it can run anywhere.
 */

import { hex, lit, num } from "./emit";
import type { DerivedTokens, Ground } from "./tokens";

/* ------------------------------------------------------------------ props */

export type NumberSpec = { kind: "number"; label: string; min: number; max: number; step: number; default: number; unit?: string; hint?: string };
export type EnumSpec = { kind: "enum"; label: string; options: readonly { v: string; label: string }[]; default: string; hint?: string };
export type TextSpec = { kind: "text"; label: string; maxLength: number; default: string; pattern?: RegExp; hint?: string; required?: boolean };
export type BoolSpec = { kind: "boolean"; label: string; default: boolean; hint?: string };
export type PropSpec = NumberSpec | EnumSpec | TextSpec | BoolSpec;
export type PropValue = string | number | boolean;
export type Props = Record<string, PropValue>;

/* --------------------------------------------------------- headline fit */

/**
 * The longest word of a headline, in em at its final width and weight.
 * Calibrated on Archivo with long real words (Transformational,
 * Rechtsanwaltskanzlei, MÜLLER): about 0.44 em a letter at width 62, 0.84 at
 * width 125, an eighth more at full weight, plus tracking, with a
 * small margin. The section stylesheet caps the headline's size so this word
 * fits its column (`--ac-word`), in the preview and in every export.
 */
export function longestWordEm(text: string, width: number, weight: number, tracking: number): number {
  const letters = Math.max(1, ...text.split(/\s+/).map((w) => Array.from(w).length));
  const perLetter = (0.44 + ((Math.min(125, Math.max(62, width)) - 62) / 63) * 0.4) * (1 + ((Math.min(900, Math.max(100, weight)) - 200) / 660) * 0.12) + tracking;
  return Math.round(letters * Math.max(0.3, perLetter) * 1.04 * 100) / 100;
}

/* ------------------------------------------------------------------ slots */

export const SLOTS = [
  { id: "background", label: "Background", optional: false },
  { id: "navigation", label: "Navigation", optional: true },
  { id: "headline", label: "Headline", optional: false },
  { id: "glass", label: "Glass panel", optional: true },
  { id: "layout", label: "Layout", optional: false },
] as const;
export type SlotId = (typeof SLOTS)[number]["id"];

/* ------------------------------------------------------------------ source */

export type SourceImport = { from: string; names: string[]; type?: string[] };
export type SourceContext = {
  tokens: DerivedTokens;
  ground: Ground;
  /** Resolved props of every slot, for parts that read a neighbour (the glass reads the ground). */
  all: Record<SlotId, { type: string; props: Props }>;
};
export type SourceFragment = {
  imports?: SourceImport[];
  /** Module-level declarations (constants), emitted once above the component. */
  hoist?: string[];
  /** JSX lines, at zero indentation. */
  jsx?: string;
};

/** Where a part's shipped component lives once installed with the shadcn CLI. */
export type ShippedComponent = { slug: string; file: string; exports: string[] };

export type PartDef = {
  /** Unique within its slot. */
  type: string;
  /** The slots this part may occupy. In this beta every part has one. */
  slots: readonly SlotId[];
  label: string;
  /** One line shown under the choice. */
  summary: string;
  component?: ShippedComponent;
  /** Runs on the GPU: mounted only when chosen, paused off screen by @/labs/lib/ascervon-gpu. */
  gpu?: boolean;
  /** Background parts decide which colour of the pair is the ground. */
  ground?: Ground;
  props: Record<string, PropSpec>;
  /** Compatibility: parts that must be present elsewhere for this one to make sense. */
  requires?: readonly { slot: SlotId; oneOf: readonly string[]; reason: string }[];
  source: (props: Props, ctx: SourceContext) => SourceFragment;
};

const INSTALL = "@/components/ascervon";
const importOf = (c: ShippedComponent, names = c.exports, type?: string[]): SourceImport => ({ from: `${INSTALL}/${c.slug}/${c.file}`, names, type });

const TEXTURES = [
  { v: "none", label: "None" },
  { v: "rules", label: "Rules" },
  { v: "grid", label: "Grid" },
  { v: "columns", label: "Columns" },
  { v: "elevation", label: "Elevation" },
  { v: "halo", label: "Halo" },
] as const;

/** What each texture is for, shown under the choice. */
export const TEXTURE_NOTES: Record<string, string> = {
  none: "A flat ground. The glass has nothing to bend here: pair it with a texture or the Overlap layout.",
  rules: "Fine horizontal rules, like a ledger. The glass bends them at its edge.",
  grid: "A drafting grid at 60 px.",
  columns: "A twelve-column page grid with a double rule at the head, as on a printed sheet.",
  elevation: "A drawn facade: a horizon, bays and a hatched ground line.",
  halo: "One ring of the accent behind the headline, lit like a product on a stage.",
};

/* ------------------------------------------------------------------ parts */

const CAUSTIC: ShippedComponent = { slug: "caustic-field", file: "CausticField", exports: ["CausticField"] };
const MEGA: ShippedComponent = { slug: "mega-menu", file: "MegaMenu", exports: ["MegaMenu"] };
const HEADLINE: ShippedComponent = { slug: "width-axis-headline", file: "WidthAxisHeadline", exports: ["WidthAxisHeadline"] };
const GLASS: ShippedComponent = { slug: "optical-glass", file: "OpticalGlass", exports: ["OpticalGlass"] };

/** The fixed navigation data set. Example data for a fictional studio. */
export const NAV_SECTIONS = [
  {
    id: "work",
    label: "Work",
    statement: "Identity, type and launch sites, made to be used.",
    href: "#work",
    groups: [
      { title: "Recent", links: [{ label: "Identity systems", href: "#identity", note: "Marks, type and colour" }, { label: "Launch sites", href: "#sites", note: "Pages built to be read" }] },
      { title: "Archive", links: [{ label: "Every project", href: "#archive", note: "Sorted by year" }] },
    ],
  },
  {
    id: "studio",
    label: "Studio",
    statement: "A small team working from first principles.",
    groups: [{ title: "About", links: [{ label: "Approach", href: "#approach", note: "How a project runs" }, { label: "People", href: "#people", note: "Who does the work" }] }],
  },
  {
    id: "journal",
    label: "Journal",
    groups: [{ title: "Notes", links: [{ label: "Process notes", href: "#notes", note: "Drafts and decisions" }, { label: "Type specimens", href: "#specimens", note: "Faces we set often" }] }],
  },
] as const;

function navSectionsSource(): string {
  // Registry constants only; still emitted through lit() so the rule has no exceptions.
  const link = (l: { label: string; href: string; note: string }) => `{ label: ${lit(l.label)}, href: ${lit(l.href)}, note: ${lit(l.note)} }`;
  const sections = NAV_SECTIONS.map((s) => {
    const head = [`id: ${lit(s.id)}`, `label: ${lit(s.label)}`];
    if ("statement" in s) head.push(`statement: ${lit(s.statement)}`);
    if ("href" in s) head.push(`href: ${lit(s.href)}`);
    const groups = s.groups.map((g) => `{ title: ${lit(g.title)}, links: [${g.links.map(link).join(", ")}] }`).join(",\n      ");
    return `  {\n    ${head.join(",\n    ")},\n    groups: [\n      ${groups},\n    ],\n  }`;
  });
  return `/* Example data: a fictional studio. Replace with your own sections. */\nconst SECTIONS: MegaSection[] = [\n${sections.join(",\n")},\n];`;
}

const solidBackground = (type: "obsidian" | "paper", ground: Ground): PartDef => ({
  type,
  slots: ["background"],
  label: type === "obsidian" ? "Solid obsidian" : "Paper",
  summary: type === "obsidian" ? "The dark of the pair, lit from the top left. No script." : "The light of the pair, flat as a printed sheet. No script.",
  ground,
  props: {
    texture: { kind: "enum", label: "Texture", options: TEXTURES, default: "none", hint: "Fine rules give the glass something to bend." },
  },
  // Solid grounds are pure CSS: the section reads data-texture.
  source: () => ({}),
});

export const PARTS: readonly PartDef[] = [
  {
    type: "caustic",
    slots: ["background"],
    label: "Caustic field",
    summary: "Light on the floor of a pool, in WebGL. Still under reduced motion.",
    component: CAUSTIC,
    gpu: true,
    ground: "dark",
    props: {
      light: {
        kind: "enum",
        label: "Light colour",
        options: [
          { v: "ink", label: "Ink" },
          { v: "accent", label: "Accent" },
        ],
        default: "ink",
      },
      intensity: { kind: "number", label: "Intensity", min: 0.2, max: 1.4, step: 0.05, default: 0.55 },
      focus: { kind: "number", label: "Focus", min: 1, max: 4, step: 0.1, default: 2.4, hint: "Depth of the floor: higher draws sharper lines." },
      speed: { kind: "number", label: "Speed", min: 0, max: 1, step: 0.05, default: 0.3 },
      seed: { kind: "number", label: "Seed", min: 0, max: 999, step: 1, default: 7 },
    },
    source: (p, { tokens }) => ({
      imports: [importOf(CAUSTIC)],
      jsx: [
        "<CausticField",
        `  ink={${hex(tokens.ground)}}`,
        `  light={${hex(p.light === "accent" ? tokens.accent : tokens.ink)}}`,
        `  intensity={${num(p.intensity as number, 2)}}`,
        `  focus={${num(p.focus as number, 1)}}`,
        `  speed={${num(p.speed as number, 2)}}`,
        `  seed={${num(p.seed as number, 0)}}`,
        "/>",
      ].join("\n"),
    }),
  },
  solidBackground("obsidian", "dark"),
  solidBackground("paper", "light"),

  {
    type: "mega-menu",
    slots: ["navigation"],
    label: "Mega-menu",
    summary: "Section panels on wide screens, a sheet below 900 px. Fixed example data.",
    component: MEGA,
    props: {
      brand: { kind: "text", label: "Brand name", maxLength: 24, default: "Harrowfield", required: true, hint: "A fictional studio. Up to 24 characters." },
    },
    source: (p) => ({
      imports: [importOf(MEGA, ["MegaMenu"], ["MegaSection"])],
      hoist: [navSectionsSource()],
      jsx: [
        '<header className="ac-nav">',
        "  <MegaMenu",
        '    label="Main"',
        "    brand={",
        '      <a href="#top" className="ac-brand">',
        `        {${lit(p.brand as string)}}`,
        "      </a>",
        "    }",
        "    sections={SECTIONS}",
        '    renderPreview={(link) => <p className="ac-preview">{link.note ?? link.label}</p>}',
        "    utilities={",
        '      <a href="#contact" className="ac-util">',
        "        Contact",
        "      </a>",
        "    }",
        "  />",
        "</header>",
      ].join("\n"),
    }),
  },
  { type: "none", slots: ["navigation"], label: "None", summary: "No navigation bar: the section starts with the headline.", props: {}, source: () => ({}) },

  {
    type: "width-axis",
    slots: ["headline"],
    label: "Width-axis headline",
    summary: "Letters travel along Archivo's width and weight axes. Final setting under reduced motion.",
    component: HEADLINE,
    props: {
      text: { kind: "text", label: "Headline", maxLength: 64, default: "Light, held in place", required: true, hint: "Up to 64 characters." },
      size: {
        kind: "enum",
        label: "Size",
        options: [
          { v: "m", label: "M" },
          { v: "l", label: "L" },
          { v: "xl", label: "XL" },
        ],
        default: "l",
      },
      case: {
        kind: "enum",
        label: "Case",
        options: [
          { v: "as-typed", label: "As typed" },
          { v: "upper", label: "Capitals" },
        ],
        default: "as-typed",
      },
      leading: { kind: "number", label: "Leading", min: 0.78, max: 1.2, step: 0.01, default: 0.9, hint: "Line height as a multiple of the size." },
      tracking: { kind: "number", label: "Tracking", min: -0.06, max: 0.06, step: 0.005, default: -0.035, unit: "em" },
      motion: {
        kind: "enum",
        label: "Motion",
        options: [
          { v: "enter", label: "On entry" },
          { v: "pointer", label: "Pointer" },
          { v: "none", label: "None" },
        ],
        default: "enter",
      },
      fromWidth: { kind: "number", label: "Start width", min: 62, max: 125, step: 1, default: 62 },
      fromWeight: { kind: "number", label: "Start weight", min: 100, max: 900, step: 10, default: 200 },
      toWidth: { kind: "number", label: "Final width", min: 62, max: 125, step: 1, default: 112 },
      toWeight: { kind: "number", label: "Final weight", min: 100, max: 900, step: 10, default: 760 },
    },
    source: (p) => ({
      imports: [importOf(HEADLINE)],
      jsx: [
        `<div`,
        `  className="ac-copy"`,
        `  data-size={${lit(p.size as string)}}`,
        `  data-case={${lit(p.case as string)}}`,
        `  style={{ "--ac-lead": ${num(p.leading as number, 2)}, "--ac-track": ${lit(`${num(p.tracking as number, 3)}em`)}, "--ac-word": ${num(longestWordEm(p.text as string, p.toWidth as number, p.toWeight as number, p.tracking as number), 2)} } as CSSProperties}`,
        `>`,
        "  <WidthAxisHeadline",
        '    as="h1"',
        '    className="ac-head"',
        `    text={${lit(p.text as string)}}`,
        `    from={{ width: ${num(p.fromWidth as number, 0)}, weight: ${num(p.fromWeight as number, 0)} }}`,
        `    to={{ width: ${num(p.toWidth as number, 0)}, weight: ${num(p.toWeight as number, 0)} }}`,
        `    trigger={${lit(p.motion as string)}}`,
        "  />",
        "</div>",
      ].join("\n"),
    }),
  },

  {
    type: "optical",
    slots: ["glass"],
    label: "Optical glass",
    summary: "A glass panel with a line and an optional button. Text contrast is enforced.",
    component: GLASS,
    props: {
      line: { kind: "text", label: "Line", maxLength: 96, default: "A studio for identities that hold up under bright light.", hint: "Up to 96 characters." },
      button: { kind: "boolean", label: "Primary button", default: true },
      label: { kind: "text", label: "Button label", maxLength: 28, default: "Start a project", required: true },
      href: {
        kind: "text",
        label: "Button link",
        maxLength: 64,
        default: "#start",
        pattern: /^(#[A-Za-z][\w-]{0,40}|\/(?!\/)[\w\-/]{0,60})$/,
        required: true,
        hint: "A fragment (#start) or a path on your site (/contact).",
      },
      refraction: { kind: "number", label: "Refraction", min: 1, max: 2.4, step: 0.01, default: 1.5, hint: "Index: crown glass is about 1.52." },
      blur: { kind: "number", label: "Frost", min: 0, max: 12, step: 0.5, default: 2, unit: "px" },
      bezel: { kind: "number", label: "Bezel", min: 4, max: 32, step: 1, default: 16, unit: "px" },
      dispersion: { kind: "number", label: "Dispersion", min: 0, max: 1, step: 0.05, default: 0.3, hint: "Blue bends further than red at the edge." },
      thickness: { kind: "number", label: "Thickness", min: 8, max: 60, step: 1, default: 22, unit: "px" },
      radius: { kind: "number", label: "Corner", min: 0, max: 40, step: 1, default: 2, unit: "px" },
      sheen: { kind: "number", label: "Sheen", min: 0, max: 1, step: 0.05, default: 0, hint: "Lights the bevel itself, so the glass reads on a flat ground. Needs Optical glass 0.2.0." },
      profile: {
        kind: "enum",
        label: "Bezel profile",
        options: [
          { v: "convex", label: "Convex" },
          { v: "squircle", label: "Squircle" },
          { v: "chamfer", label: "Chamfer" },
        ],
        default: "convex",
      },
      tone: {
        kind: "enum",
        label: "Tone",
        options: [
          { v: "ground", label: "Ground" },
          { v: "ink", label: "Ink" },
        ],
        default: "ground",
        hint: "Ground tints the glass with the ground colour; Ink inverts the panel.",
      },
    },
    source: (p, { tokens }) => {
      const inverted = p.tone === "ink";
      const lines = [
        "<OpticalGlass",
        '  className="ac-glass"',
        `  tint={${hex(inverted ? tokens.ink : tokens.ground)}}`,
        `  ink={${hex(inverted ? tokens.ground : tokens.ink)}}`,
        "  opacity={0.22}",
        `  refraction={${num(p.refraction as number, 2)}}`,
        `  blur={${num(p.blur as number, 1)}}`,
        `  bezel={${num(p.bezel as number, 0)}}`,
        `  dispersion={${num(p.dispersion as number, 2)}}`,
        `  thickness={${num(p.thickness as number, 0)}}`,
        `  profile={${lit(p.profile as string)}}`,
        `  radius={${num(p.radius as number, 0)}}`,
        // Only written when used, so files without it also build against Optical glass 0.1.x.
        ...((p.sheen as number) > 0 ? [`  sheen={${num(p.sheen as number, 2)}}`] : []),
        ">",
      ];
      if ((p.line as string).trim()) lines.push(`  <p className="ac-line">{${lit(p.line as string)}}</p>`);
      if (p.button) {
        lines.push(
          `  <a className="ac-cta" href={${lit(p.href as string)}}>`,
          `    {${lit(p.label as string)}}`,
          '    <span aria-hidden="true">→</span>',
          "  </a>",
        );
      }
      lines.push("</OpticalGlass>");
      return { imports: [importOf(GLASS)], jsx: lines.join("\n") };
    },
  },
  { type: "none", slots: ["glass"], label: "None", summary: "Headline only.", props: {}, source: () => ({}) },

  { type: "left", slots: ["layout"], label: "Left", summary: "Headline and panel down the left edge, anchored low.", props: {}, source: () => ({}) },
  { type: "centre", slots: ["layout"], label: "Centre", summary: "Everything on the centre line, set mid-height.", props: {}, source: () => ({}) },
  {
    type: "split",
    slots: ["layout"],
    label: "Split",
    summary: "Headline left, glass panel right; stacks below 880 px.",
    props: {},
    requires: [{ slot: "glass", oneOf: ["optical"], reason: "a split needs the glass panel for its second column" }],
    source: () => ({}),
  },
  {
    type: "editorial",
    slots: ["layout"],
    label: "Editorial",
    summary: "Headline across the full measure under the bar, ruled off; the panel takes the last five of twelve columns.",
    props: {},
    source: () => ({}),
  },
  {
    type: "overlap",
    slots: ["layout"],
    label: "Overlap",
    summary: "The glass crosses the foot of the headline, so the letters bend through its edge. It covers part of the words by design; no starting composition uses it.",
    props: {},
    requires: [{ slot: "glass", oneOf: ["optical"], reason: "an overlap needs the glass panel to cross the headline" }],
    source: () => ({}),
  },
];

/** Material starting points for the glass: each sets the optical props at once. */
export const GLASS_MATERIALS: { id: string; label: string; note: string; props: Props }[] = [
  { id: "clear", label: "Clear", note: "Thin window glass, a chamfered edge", props: { refraction: 1.52, blur: 0, bezel: 10, dispersion: 0.1, thickness: 14, profile: "chamfer" } },
  { id: "crown", label: "Crown", note: "The default: a rounded edge, a little frost", props: { refraction: 1.5, blur: 2, bezel: 16, dispersion: 0.3, thickness: 22, profile: "convex" } },
  { id: "flint", label: "Flint", note: "Dense, high dispersion, a deep squircle edge", props: { refraction: 1.9, blur: 0.5, bezel: 26, dispersion: 0.85, thickness: 44, profile: "squircle" } },
  { id: "etched", label: "Etched", note: "Acid-etched: heavy frost, a soft edge", props: { refraction: 1.3, blur: 9, bezel: 12, dispersion: 0.15, thickness: 16, profile: "convex" } },
];

export function partsFor(slot: SlotId): PartDef[] {
  return PARTS.filter((p) => p.slots.includes(slot));
}

export function findPart(slot: SlotId, type: string): PartDef | undefined {
  return PARTS.find((p) => p.type === type && p.slots.includes(slot));
}

export function defaultProps(part: PartDef): Props {
  return Object.fromEntries(Object.entries(part.props).map(([k, s]) => [k, s.default]));
}

/** The shadcn items a composition needs, in a stable order. */
export function shippedComponents(all: Record<SlotId, { type: string }>): ShippedComponent[] {
  const out: ShippedComponent[] = [];
  for (const slot of SLOTS) {
    const c = findPart(slot.id, all[slot.id].type)?.component;
    if (c && !out.some((x) => x.slug === c.slug)) out.push(c);
  }
  return out;
}

