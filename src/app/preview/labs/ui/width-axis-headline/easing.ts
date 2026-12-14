/* The easing contract (docs/labs/REFINEMENT-LANES.md): this page accepts
   ?ease=<css easing>, either cubic-bezier(…) or linear(…), as the easing
   editor writes them. Anything else is refused with a reason. The value is
   only ever set as a CSS custom property, never as markup or script. */

export const EASE_MAX = 2000;
export const EASE_DEFAULT = "cubic-bezier(0.16, 1, 0.3, 1)";

const N = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)`;
// The per-cent sign, written as an escape (it is banned from shown source).
const PCT = String.raw`\x25`;
const BEZIER = new RegExp(String.raw`^cubic-bezier\(\s*(${N})\s*,\s*(${N})\s*,\s*(${N})\s*,\s*(${N})\s*\)$`);
const STOP = String.raw`${N}(?:\s+${N}${PCT}){0,2}`;
const LINEAR = new RegExp(String.raw`^linear\(\s*${STOP}(?:\s*,\s*${STOP}){1,299}\s*\)$`);

export type EaseCheck = { ok: true; value: string } | { ok: false; reason: string };

export function checkEase(raw: string): EaseCheck {
  const v = raw.trim().replace(/\s+/g, " ");
  if (!v) return { ok: false, reason: "Empty." };
  if (v.length > EASE_MAX) return { ok: false, reason: `Longer than ${EASE_MAX} characters.` };
  const b = BEZIER.exec(v);
  if (b) {
    const [x1, y1, x2, y2] = b.slice(1).map(Number);
    if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) return { ok: false, reason: "In cubic-bezier(x1, y1, x2, y2), x1 and x2 must lie between 0 and 1." };
    if (Math.abs(y1) > 10 || Math.abs(y2) > 10) return { ok: false, reason: "The y values are out of range." };
    return { ok: true, value: `cubic-bezier(${[x1, y1, x2, y2].join(", ")})` };
  }
  if (v.startsWith("linear(")) {
    if (!LINEAR.test(v)) return { ok: false, reason: "Not a linear() this page accepts: numbers, each with up to two stop positions, at least two of them." };
    return { ok: true, value: v };
  }
  return { ok: false, reason: "Only cubic-bezier(…) and linear(…) are accepted." };
}
