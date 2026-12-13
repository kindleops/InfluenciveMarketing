/* MIT licence · Copyright (c) 2026 Ascervon
 * Output builders for the easing and spring editor: CSS (with a fallback
 * when linear() is used), a Web Animations API snippet and a DTCG 2025.10
 * token file. Each output carries its reduced-motion alternative. */

export type Reduced = "fade" | "none";

export type SnippetInput = {
  name: string;
  /** The exact easing: cubic-bezier(...) or linear(...). */
  easing: string;
  /** For linear(): the closest cubic-bezier and its error, used as the fallback. */
  fallback?: { css: string; maxErr: number };
  bezier?: [number, number, number, number];
  durationMs: number;
  reduced: Reduced;
  reducedMs: number;
  source: string;
  spring?: { stiffness: number; damping: number; mass: number; velocity: number };
};

const isLinear = (s: string) => s.startsWith("linear(");

export function cssSnippet(o: SnippetInput): string {
  const v = `--ease-${o.name}`;
  const d = `--duration-${o.name}`;
  const L: string[] = [`/* Easing · ${o.source} */`];
  if (o.spring) L.push(`/* Spring: stiffness ${o.spring.stiffness}, damping ${o.spring.damping}, mass ${o.spring.mass}, initial velocity ${o.spring.velocity}. */`);
  L.push(`:root {`);
  if (isLinear(o.easing) && o.fallback) {
    L.push(`  /* Fallback for browsers without linear(): the closest cubic-bezier, max error ${o.fallback.maxErr.toFixed(3)}. */`);
    L.push(`  ${v}: ${o.fallback.css};`);
  } else {
    L.push(`  ${v}: ${o.easing};`);
  }
  L.push(`  ${d}: ${o.durationMs}ms;`, `}`);
  if (isLinear(o.easing)) {
    L.push(``, `/* linear() is supported in Chrome and Edge 113, Firefox 112 and Safari 17.2 onwards. */`, `@supports (transition-timing-function: linear(0, 1)) {`, `  :root {`, `    ${v}: ${o.easing};`, `  }`, `}`);
  }
  L.push(
    ``,
    `/* Example: a panel that slides into place. */`,
    `.panel {`,
    `  transition:`,
    `    transform var(${d}) var(${v}),`,
    `    opacity var(${d}) var(${v});`,
    `}`,
    ``,
  );
  if (o.reduced === "fade") {
    L.push(
      `/* Reduced motion: nothing moves; the change still shows as a ${o.reducedMs}ms fade. */`,
      `@media (prefers-reduced-motion: reduce) {`,
      `  .panel {`,
      `    transition: opacity ${o.reducedMs}ms linear;`,
      `  }`,
      `}`,
    );
  } else {
    L.push(`/* Reduced motion: the change happens at once. */`, `@media (prefers-reduced-motion: reduce) {`, `  .panel {`, `    transition: none;`, `  }`, `}`);
  }
  return L.join("\n") + "\n";
}

export function waapiSnippet(o: SnippetInput): string {
  const L: string[] = [`// Easing · ${o.source}`];
  if (isLinear(o.easing) && o.fallback) {
    L.push(
      `const easing = CSS.supports("transition-timing-function", "linear(0, 1)")`,
      `  ? "${o.easing}"`,
      `  : "${o.fallback.css}"; // closest cubic-bezier, max error ${o.fallback.maxErr.toFixed(3)}`,
    );
  } else {
    L.push(`const easing = "${o.easing}";`);
  }
  L.push(
    ``,
    `/** Plays an element into place. Returns the Animation, or null when nothing moves. */`,
    `export function enter(el) {`,
    `  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;`,
  );
  if (o.reduced === "fade") {
    L.push(`  if (reduce) {`, `    return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ${o.reducedMs}, easing: "linear", fill: "both" });`, `  }`);
  } else {
    L.push(`  if (reduce) return null; // the element is simply shown in its final state`);
  }
  L.push(
    `  return el.animate(`,
    `    [`,
    `      { opacity: 0, transform: "translateY(12px)" },`,
    `      { opacity: 1, transform: "none" },`,
    `    ],`,
    `    { duration: ${o.durationMs}, easing, fill: "both" },`,
    `  );`,
    `}`,
  );
  return L.join("\n") + "\n";
}

export function dtcgSnippet(o: SnippetInput): string {
  const easing: Record<string, unknown> = { $type: "cubicBezier" };
  if (o.bezier) {
    easing.$value = o.bezier;
  } else if (o.fallback) {
    const nums = o.fallback.css.replace(/^cubic-bezier\(|\)$/g, "").split(",").map(Number);
    easing.$value = nums;
    easing.$description = `Closest cubic-bezier to the spring (max error ${o.fallback.maxErr.toFixed(3)}). The exact curve is in $extensions as CSS linear().`;
    easing.$extensions = { "com.ascervon.labs.linear": o.easing, ...(o.spring ? { "com.ascervon.labs.spring": o.spring } : {}) };
  }
  if (o.bezier && isLinear(o.easing)) easing.$extensions = { "com.ascervon.labs.linear": o.easing };
  const out = {
    motion: {
      [o.name]: {
        easing,
        duration: { $type: "duration", $value: { value: o.durationMs, unit: "ms" } },
        "reduced-duration": {
          $type: "duration",
          $value: { value: o.reduced === "fade" ? o.reducedMs : 0, unit: "ms" },
          $description: o.reduced === "fade" ? "Under prefers-reduced-motion: an opacity fade of this length, no movement." : "Under prefers-reduced-motion: no animation.",
        },
      },
    },
  };
  return JSON.stringify(out, null, 2) + "\n";
}
