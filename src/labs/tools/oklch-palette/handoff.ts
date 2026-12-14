/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Palette hand-off: turns the palette's scales into the five roles a Labs
 * brand kit accepts (primary, accent, ink, paper, neutral) and builds the
 * kit links. The contract (docs/labs/REFINEMENT-LANES.md):
 *
 *   /preview/labs/kits/<kit>?import=<role>:<hex>,<role>:<hex>,…
 *
 * Each kit maps the roles onto its own palette and checks contrast itself.
 * The mapping here is deliberately plain so the tool can explain it:
 *
 *   primary  the Primary seed, exactly (its pinned step)
 *   accent   the Accent seed; with none, the first other non-neutral seed;
 *            with none of those, the primary scale at 300
 *   ink      the Neutral scale at 950 (darkest)
 *   paper    the Neutral scale at 50 (lightest)
 *   neutral  the Neutral scale at 500 (the middle grey)
 *
 * With no Neutral seed, a near-grey scale on the primary's hue stands in
 * (chroma 0.012), built with the same scale settings.
 */
import { buildScale, type Scale, type ScaleSettings } from "./palette";

export const BRAND_ROLES = ["primary", "accent", "ink", "paper", "neutral"] as const;
export type BrandRole = (typeof BRAND_ROLES)[number];

export type RolePick = {
  role: BrandRole;
  hex: string;
  /** Scale name and step the hex came from, e.g. "titanium 950". */
  from: string;
  /** The rule that picked it, in words. */
  rule: string;
};

export type Kit = "fenwright" | "halvarre";
export const KITS: { id: Kit; title: string; href: string }[] = [
  { id: "fenwright", title: "Fenwright", href: "/preview/labs/kits/fenwright" },
  { id: "halvarre", title: "Halvarre", href: "/preview/labs/kits/halvarre" },
];

const stepAt = (sc: Scale, step: number) => sc.swatches.find((w) => w.step === step) ?? sc.swatches[sc.seedIndex];

export function brandRoles(scales: Scale[], names: string[], settings: ScaleSettings): RolePick[] {
  const idx = (r: string) => scales.findIndex((x) => x.seed.role === r);
  let pi = idx("p");
  if (pi < 0) pi = idx("a") >= 0 ? idx("a") : 0;
  const primary = scales[pi];
  const pSeed = primary.swatches[primary.seedIndex];

  let accent: RolePick;
  const ai = scales.findIndex((x, i) => i !== pi && x.seed.role === "a");
  const oi = scales.findIndex((x, i) => i !== pi && x.seed.role !== "n" && x.seed.role !== "p");
  if (ai >= 0 || oi >= 0) {
    const i = ai >= 0 ? ai : oi;
    const w = scales[i].swatches[scales[i].seedIndex];
    accent = { role: "accent", hex: w.hex, from: `${names[i]} ${w.step}`, rule: ai >= 0 ? "the Accent seed" : "no Accent seed, so the first other seed that is not Neutral" };
  } else {
    const w = stepAt(primary, 300);
    accent = { role: "accent", hex: w.hex, from: `${names[pi]} 300`, rule: "no other seed, so a light step of the primary" };
  }

  const ni = idx("n");
  const neutral = ni >= 0 ? scales[ni] : buildScale({ name: "neutral", role: "n", l: 0.55, c: 0.012, h: primary.seed.h }, settings);
  const nName = ni >= 0 ? names[ni] : "neutral (stand-in)";
  const nRule = ni >= 0 ? "the Neutral scale" : "no Neutral seed, so a near-grey on the primary's hue";

  return [
    { role: "primary", hex: pSeed.hex, from: `${names[pi]} ${pSeed.step}`, rule: idx("p") >= 0 ? "the Primary seed, exactly" : "no Primary seed, so the first seed" },
    accent,
    { role: "ink", hex: stepAt(neutral, 950).hex, from: `${nName} 950`, rule: `${nRule}, darkest step` },
    { role: "paper", hex: stepAt(neutral, 50).hex, from: `${nName} 50`, rule: `${nRule}, lightest step` },
    { role: "neutral", hex: stepAt(neutral, 500).hex, from: `${nName} 500`, rule: `${nRule}, middle step` },
  ];
}

/** The `import` value: `primary:#1965d8,accent:#…`. */
export const importValue = (roles: RolePick[]) => roles.map((r) => `${r.role}:${r.hex}`).join(",");

/** A kit link carrying the roles. `#` is escaped; `:` and `,` stay readable. */
export const kitImportHref = (kit: Kit, roles: RolePick[]) => `${KITS.find((k) => k.id === kit)!.href}?import=${importValue(roles).replace(/#/g, "%23")}`;
