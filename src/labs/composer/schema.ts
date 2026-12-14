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
import { HEX, PAIRS, type Ground, type PairId } from "./tokens";

export const FORMAT_VERSION = 1;
export const COMPOSER_VERSION = "0.1.0";

export type Part = { type: string; props: Props };
export type Composition = {
  v: typeof FORMAT_VERSION;
  tokens: { pair: PairId; accent: string; width: number };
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

export const DEFAULT_COMPOSITION: Composition = {
  v: FORMAT_VERSION,
  tokens: { pair: "obsidian-bone", accent: "#f2d25c", width: 100 },
  parts: {
    background: part("background", "caustic"),
    navigation: part("navigation", "mega-menu"),
    headline: part("headline", "width-axis"),
    glass: part("glass", "optical"),
    layout: part("layout", "split"),
  },
};

/** Starting points. Each is an ordinary composition and passes the same validation. */
export const PRESETS: { id: string; label: string; doc: Composition }[] = [
  { id: "pool", label: "Pool", doc: DEFAULT_COMPOSITION },
  {
    id: "gallery",
    label: "Gallery",
    doc: {
      v: FORMAT_VERSION,
      tokens: { pair: "graphite-paper", accent: "#e2492b", width: 92 },
      parts: {
        background: part("background", "paper", { texture: "grid" }),
        navigation: part("navigation", "mega-menu", { brand: "Halden Press" }),
        headline: part("headline", "width-axis", { text: "Printed in daylight", size: "xl", fromWidth: 125, fromWeight: 300, toWidth: 76, toWeight: 820 }),
        glass: part("glass", "optical", { line: "Editions, catalogues and the type that sets them. A fictional press.", label: "See the catalogue", href: "#catalogue", blur: 0, refraction: 1.8 }),
        layout: part("layout", "centre"),
      },
    },
  },
  {
    id: "night",
    label: "Night desk",
    doc: {
      v: FORMAT_VERSION,
      tokens: { pair: "umber-linen", accent: "#ef7a5c", width: 110 },
      parts: {
        background: part("background", "obsidian", { texture: "rules" }),
        navigation: part("navigation", "none"),
        headline: part("headline", "width-axis", { text: "Open late, set wide", size: "l", motion: "pointer", toWidth: 125, toWeight: 680 }),
        glass: part("glass", "none"),
        layout: part("layout", "left"),
      },
    },
  },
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
  const def = (typeof type === "string" && findPart(slot, type)) || findPart(slot, DEFAULT_COMPOSITION.parts[slot].type)!;
  const rawProps = own(raw, "props");
  const props: Props = {};
  for (const [k, spec] of Object.entries(def.props)) props[k] = coerceProp(spec, own(rawProps, k));
  return { type: def.type, props };
}

export function coerceAccent(raw: unknown): string {
  return typeof raw === "string" && HEX.test(raw.toLowerCase()) ? raw.toLowerCase() : DEFAULT_COMPOSITION.tokens.accent;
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
    pair: (PAIRS.some((p) => p.id === pair) ? pair : DEFAULT_COMPOSITION.tokens.pair) as PairId,
    accent: coerceAccent(own(t, "accent")),
    width: clampNumber(own(t, "width"), TOKEN_SPECS.width),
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
