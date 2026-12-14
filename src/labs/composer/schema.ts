/*
 * Ascervon Composer · composition schema · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A composition is a small versioned JSON document: tokens plus one part per
 * slot. It travels in the URL as base64url JSON (`?c=`). Anything read from
 * a URL is untrusted: it is size-capped, parsed once with JSON.parse (never
 * evaluated), and rebuilt field by field from the registry. Unknown slots,
 * parts and props are dropped, enumerations are allowlisted, numbers are
 * clamped and stepped, colours must be #rrggbb, and text is stripped of
 * control and bidirectional-override characters and cut to length. The
 * result is always a complete, valid composition.
 */

import { PARTS, SLOTS, defaultProps, findPart, partsFor, type PartDef, type PropSpec, type PropValue, type Props, type SlotId } from "./registry";
import { FACES, HEX, PAIRS, type FaceId, type Ground, type PairId } from "./tokens";

export const FORMAT_VERSION = 1;
export const COMPOSER_VERSION = "0.2.0";

export type Part = { type: string; props: Props };
export type Composition = {
  v: typeof FORMAT_VERSION;
  tokens: { pair: PairId; accent: string; width: number; face: FaceId };
  parts: Record<SlotId, Part>;
};

export const TOKEN_SPECS = {
  width: { kind: "number", label: "Type width", min: 75, max: 125, step: 1, default: 100, hint: "Archivo's width axis for the navigation, line and button." },
} as const satisfies Record<string, PropSpec>;

const part = (slot: SlotId, type: string, props: Props = {}): Part => {
  const def = findPart(slot, type);
  if (!def) throw new Error(`composer: no part ${type} in ${slot}`);
  return { type, props: { ...defaultProps(def), ...props } };
};

/*
 * Starting points. Each is an ordinary composition and passes the same
 * validation. They are deliberately far apart: a printed sheet, a product
 * launch, a drawn facade, a late-night shop and the pool of light.
 */
const BROADSHEET: Composition = {
  v: FORMAT_VERSION,
  tokens: { pair: "graphite-paper", accent: "#c23a1c", width: 84, face: "newsreader" },
  parts: {
    background: part("background", "paper", { texture: "columns" }),
    navigation: part("navigation", "mega-menu", { brand: "Halden Press" }),
    headline: part("headline", "width-axis", {
      text: "Printed matter, set in daylight",
      size: "xl",
      case: "upper",
      fromWidth: 125,
      fromWeight: 300,
      toWidth: 62,
      toWeight: 860,
      leading: 0.82,
      tracking: -0.01,
    }),
    glass: part("glass", "optical", {
      line: "Catalogues, editions and the type that sets them. Halden Press is a fictional publisher.",
      label: "Read the spring list",
      href: "#spring",
      refraction: 1.3,
      blur: 9,
      bezel: 12,
      dispersion: 0.15,
      thickness: 16,
      radius: 0,
      sheen: 0.35,
    }),
    layout: part("layout", "editorial"),
  },
};

const LAUNCH: Composition = {
  v: FORMAT_VERSION,
  tokens: { pair: "ink-titanium", accent: "#f2d25c", width: 108, face: "archivo" },
  parts: {
    background: part("background", "obsidian", { texture: "halo" }),
    navigation: part("navigation", "mega-menu", { brand: "Datumvale" }),
    headline: part("headline", "width-axis", { text: "Every edge in focus", size: "xl", fromWidth: 62, fromWeight: 100, toWidth: 125, toWeight: 640, leading: 0.86, tracking: -0.045 }),
    glass: part("glass", "optical", {
      line: "The Datumvale model 4 survey scanner, a fictional product, ships in spring. Example launch copy.",
      label: "Reserve one",
      href: "#reserve",
      refraction: 1.9,
      blur: 0.5,
      bezel: 26,
      dispersion: 0.85,
      thickness: 44,
      profile: "squircle",
      radius: 28,
      sheen: 0.6,
    }),
    // Centre, not Overlap: the card sits under the headline, never over its words (review 3, R3).
    layout: part("layout", "centre"),
  },
};

const ELEVATION: Composition = {
  v: FORMAT_VERSION,
  tokens: { pair: "basalt-limestone", accent: "#9b5f2e", width: 118, face: "archivo" },
  parts: {
    background: part("background", "paper", { texture: "elevation" }),
    navigation: part("navigation", "mega-menu", { brand: "Harrowfield" }),
    headline: part("headline", "width-axis", { text: "A room for the long view", size: "m", motion: "none", fromWidth: 125, fromWeight: 200, toWidth: 125, toWeight: 260, leading: 1.02, tracking: 0.01 }),
    glass: part("glass", "optical", {
      line: "Harrowfield is a fictional studio. Four storeys of limestone, one window to the north.",
      button: false,
      refraction: 1.52,
      blur: 0,
      bezel: 10,
      dispersion: 0.1,
      thickness: 14,
      profile: "chamfer",
      radius: 0,
      sheen: 0.45,
    }),
    layout: part("layout", "left"),
  },
};

const NIGHT_DESK: Composition = {
  v: FORMAT_VERSION,
  tokens: { pair: "umber-linen", accent: "#ef7a5c", width: 110, face: "newsreader" },
  parts: {
    background: part("background", "obsidian", { texture: "rules" }),
    navigation: part("navigation", "mega-menu", { brand: "Larkspur & Vane" }),
    headline: part("headline", "width-axis", { text: "Open late, set wide", size: "l", motion: "pointer", toWidth: 125, toWeight: 680 }),
    glass: part("glass", "optical", {
      line: "Larkspur & Vane is a fictional ceramics shop, open until ten on Thursdays.",
      label: "See Thursday's table",
      href: "#thursday",
      refraction: 1.8,
      blur: 0,
      bezel: 22,
      thickness: 34,
      dispersion: 0.5,
      radius: 6,
      sheen: 0.5,
    }),
    layout: part("layout", "split"),
  },
};

const POOL: Composition = {
  v: FORMAT_VERSION,
  tokens: { pair: "obsidian-bone", accent: "#f2d25c", width: 100, face: "archivo" },
  parts: {
    background: part("background", "caustic"),
    navigation: part("navigation", "mega-menu"),
    headline: part("headline", "width-axis"),
    glass: part("glass", "optical"),
    layout: part("layout", "split"),
  },
};

/** The starting composition: shown for a bare link, after Reset, and when a link cannot be read. */
export const DEFAULT_COMPOSITION: Composition = BROADSHEET;

/**
 * Field-level fallbacks for the parser: the v1 defaults from version 0.1.0
 * (the Pool composition). A field a link gets wrong is replaced exactly as it
 * was in 0.1.0, so changing the starting composition reinterprets no link.
 */
const FALLBACK: Composition = POOL;

export const PRESETS: { id: string; label: string; note: string; doc: Composition }[] = [
  { id: "broadsheet", label: "Broadsheet", note: "Condensed capitals on a printed column grid", doc: BROADSHEET },
  { id: "launch", label: "Launch", note: "Wide type on a lit ring, flint glass beneath", doc: LAUNCH },
  { id: "elevation", label: "Elevation", note: "Wide and light, a drawn facade", doc: ELEVATION },
  { id: "night", label: "Night desk", note: "Ruled umber, type that follows the pointer", doc: NIGHT_DESK },
  { id: "pool", label: "Pool", note: "Caustic light, bent by the glass", doc: POOL },
];

/* --------------------------------------------------------------- values */

// C0 and C1 controls, line and paragraph separators, zero-width and bidi controls.
const UNSAFE_TEXT = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g;

/** Visitor text as typed: unsafe characters removed, cut to length (by code point). Does not trim, so typing a space works. */
export function cleanText(raw: unknown, maxLength: number): string {
  if (typeof raw !== "string") return "";
  return Array.from(raw.normalize("NFC").replace(UNSAFE_TEXT, "")).slice(0, maxLength).join("");
}

export function clampNumber(raw: unknown, spec: { min: number; max: number; step: number; default: number }): number {
  const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
  if (!Number.isFinite(n)) return spec.default;
  const stepped = spec.min + Math.round((Math.min(spec.max, Math.max(spec.min, n)) - spec.min) / spec.step) * spec.step;
  const digits = Math.max(0, -Math.floor(Math.log10(spec.step)));
  return Number(Math.min(spec.max, stepped).toFixed(digits));
}

/** One prop value, valid or replaced by its default. */
export function coerceProp(spec: PropSpec, raw: unknown): PropValue {
  switch (spec.kind) {
    case "number":
      return clampNumber(raw, spec);
    case "boolean":
      return typeof raw === "boolean" ? raw : spec.default;
    case "enum":
      return typeof raw === "string" && spec.options.some((o) => o.v === raw) ? raw : spec.default;
    case "text": {
      if (typeof raw !== "string") return spec.default;
      const s = cleanText(raw, spec.maxLength);
      if (spec.pattern && !spec.pattern.test(s)) return spec.default;
      return s;
    }
  }
}

const own = (o: unknown, k: string): unknown => (o && typeof o === "object" && !Array.isArray(o) && Object.prototype.hasOwnProperty.call(o, k) ? (o as Record<string, unknown>)[k] : undefined);

function coercePart(slot: SlotId, raw: unknown): Part {
  const type = own(raw, "type");
  const def = (typeof type === "string" && findPart(slot, type)) || findPart(slot, FALLBACK.parts[slot].type)!;
  const rawProps = own(raw, "props");
  const props: Props = {};
  for (const [k, spec] of Object.entries(def.props)) props[k] = coerceProp(spec, own(rawProps, k));
  return { type: def.type, props };
}

export function coerceAccent(raw: unknown): string {
  return typeof raw === "string" && HEX.test(raw.toLowerCase()) ? raw.toLowerCase() : FALLBACK.tokens.accent;
}

/** Build a valid composition from anything. Notes say what was replaced. */
export function parseComposition(raw: unknown): { doc: Composition; notes: string[] } {
  const notes: string[] = [];
  const v = own(raw, "v");
  if (v !== FORMAT_VERSION) {
    if (raw !== undefined) notes.push(`Composition format ${typeof v === "number" ? v : "unknown"} is not supported; the default composition is shown.`);
    return { doc: DEFAULT_COMPOSITION, notes };
  }
  const t = own(raw, "tokens");
  const pair = own(t, "pair");
  const tokens = {
    pair: (PAIRS.some((p) => p.id === pair) ? pair : FALLBACK.tokens.pair) as PairId,
    accent: coerceAccent(own(t, "accent")),
    width: clampNumber(own(t, "width"), TOKEN_SPECS.width),
    face: (FACES.some((f) => f.id === own(t, "face")) ? own(t, "face") : "archivo") as FaceId,
  };
  const rawParts = own(raw, "parts");
  const parts = Object.fromEntries(SLOTS.map((s) => [s.id, coercePart(s.id, own(rawParts, s.id))])) as Record<SlotId, Part>;
  const resolved = resolve({ v: FORMAT_VERSION, tokens, parts }, null);
  return { doc: resolved.doc, notes: [...notes, ...resolved.notes] };
}

/* --------------------------------------------------------- compatibility */

function unmet(def: PartDef, parts: Record<SlotId, Part>) {
  return (def.requires ?? []).filter((r) => !r.oneOf.includes(parts[r.slot].type));
}

const slotLabel = (slot: SlotId) => SLOTS.find((s) => s.id === slot)?.label ?? slot;
const partLabel = (slot: SlotId, type: string) => findPart(slot, type)?.label ?? type;

/**
 * Make a composition consistent after `changed` was set. The changed slot
 * wins: what it requires is switched on elsewhere; any other part whose
 * requirement it broke is replaced by the first compatible part of its slot.
 */
export function resolve(doc: Composition, changed: SlotId | null): { doc: Composition; notes: string[] } {
  const parts = { ...doc.parts };
  const notes: string[] = [];
  if (changed) {
    const def = findPart(changed, parts[changed].type);
    for (const r of def ? unmet(def, parts) : []) {
      const pick = findPart(r.slot, r.oneOf[0])!;
      parts[r.slot] = { type: pick.type, props: defaultProps(pick) };
      notes.push(`${slotLabel(r.slot)} set to ${pick.label}: ${r.reason}.`);
    }
  }
  for (const s of SLOTS) {
    if (s.id === changed) continue;
    const def = findPart(s.id, parts[s.id].type);
    const broken = def ? unmet(def, parts) : [];
    if (!broken.length) continue;
    const pick = partsFor(s.id).find((p) => unmet(p, parts).length === 0);
    if (!pick) continue;
    parts[s.id] = { type: pick.type, props: defaultProps(pick) };
    notes.push(`${slotLabel(s.id)} changed from ${partLabel(s.id, def!.type)} to ${pick.label}: ${broken[0].reason}.`);
  }
  return { doc: { ...doc, parts }, notes };
}

/** Why a part cannot be chosen right now without changing another slot (shown beside the choice). */
export function sideEffect(slot: SlotId, type: string, doc: Composition): string | null {
  const def = findPart(slot, type);
  if (!def) return null;
  const r = unmet(def, doc.parts)[0];
  if (r) return `Also turns on ${partLabel(r.slot, r.oneOf[0])}`;
  for (const other of PARTS) {
    if (!other.slots.some((s) => doc.parts[s]?.type === other.type && s !== slot)) continue;
    const req = (other.requires ?? []).find((q) => q.slot === slot && !q.oneOf.includes(type));
    if (req) return `Changes the ${slotLabel(other.slots[0]).toLowerCase()} from ${other.label}`;
  }
  return null;
}

export function groundOf(doc: Composition): Ground {
  return findPart("background", doc.parts.background.type)?.ground ?? "dark";
}

/** Text for output: required fields fall back to their default when left empty. Trimmed. */
export function finalProps(slot: SlotId, p: Part): Props {
  const def = findPart(slot, p.type);
  if (!def) return p.props;
  const out: Props = {};
  for (const [k, spec] of Object.entries(def.props)) {
    const v = p.props[k];
    if (spec.kind === "text") {
      const s = String(v ?? "").replace(/\s+/g, " ").trim();
      out[k] = spec.required && !s ? spec.default : spec.pattern && !spec.pattern.test(s) ? spec.default : s;
    } else out[k] = v ?? spec.default;
  }
  return out;
}

/* ---------------------------------------------------------------- the URL */

const MAX_PARAM = 3000;

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string | null {
  if (s.length > MAX_PARAM || !/^[A-Za-z0-9_-]*$/.test(s)) return null;
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

/** Only values that differ from the part's defaults are written, so links stay short. */
export function encodeComposition(doc: Composition): string {
  const parts: Record<string, { type: string; props?: Props }> = {};
  for (const s of SLOTS) {
    const p = doc.parts[s.id];
    const def = findPart(s.id, p.type);
    const changed = Object.fromEntries(Object.entries(p.props).filter(([k, v]) => def?.props[k]?.default !== v));
    parts[s.id] = Object.keys(changed).length ? { type: p.type, props: changed } : { type: p.type };
  }
  return toBase64Url(JSON.stringify({ v: doc.v, tokens: doc.tokens, parts }));
}

/** Untrusted input: a query-string value. Missing or broken input gives the default and a note. */
export function decodeComposition(param: string | null): { doc: Composition; notes: string[] } {
  if (param === null) return { doc: DEFAULT_COMPOSITION, notes: [] };
  const json = fromBase64Url(param);
  if (json === null) return { doc: DEFAULT_COMPOSITION, notes: ["The shared composition could not be read; the default composition is shown."] };
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { doc: DEFAULT_COMPOSITION, notes: ["The shared composition is not valid JSON; the default composition is shown."] };
  }
  return parseComposition(raw);
}

/** Two compositions are the same when they encode the same. */
export const sameComposition = (a: Composition, b: Composition) => encodeComposition(a) === encodeComposition(b);
