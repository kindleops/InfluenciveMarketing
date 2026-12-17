import { useId } from "react";

/*
 * Product photography for the example store's bedding, drawn as SVG so the
 * order, receipt and email screens show real-looking items without shipping
 * photos: a folded linen duvet cover, a banded sateen sheet set and a pair
 * of pillowcases, each on a soft studio backdrop with a contact shadow.
 */

export type ProductKind = "duvet" | "sheets" | "pillows";

/** Which drawing an order line shows, from its name. */
export function productOf(name: string): ProductKind | null {
  const n = name.toLowerCase();
  if (n.includes("duvet")) return "duvet";
  if (n.includes("sheet")) return "sheets";
  if (n.includes("pillow")) return "pillows";
  return null;
}

export function ProductArt({ kind, size = 44, className }: { kind: ProductKind; size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const g = (k: string) => `${id}${k}`;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" focusable="false" data-product={kind}>
      <defs>
        <linearGradient id={g("bg")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f1ec" />
          <stop offset="1" stopColor="#e6e1d8" />
        </linearGradient>
        <radialGradient id={g("sh")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#5b4f3f" stopOpacity="0.32" />
          <stop offset="1" stopColor="#5b4f3f" stopOpacity="0" />
        </radialGradient>
        {/* Linen: a fine slub weave. */}
        <pattern id={g("weave")} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 .5h3M.5 0v3" stroke="#fff" strokeOpacity="0.16" strokeWidth="0.6" />
          <path d="M0 2.2h3" stroke="#6d5d48" strokeOpacity="0.08" strokeWidth="0.5" />
        </pattern>
        <linearGradient id={g("oat")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ddd0bb" />
          <stop offset="0.55" stopColor="#cdbda4" />
          <stop offset="1" stopColor="#b9a688" />
        </linearGradient>
        <linearGradient id={g("sat")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfaf7" />
          <stop offset="0.45" stopColor="#ebe7df" />
          <stop offset="0.6" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcd6cb" />
        </linearGradient>
        <linearGradient id={g("sage")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d2c3" />
          <stop offset="1" stopColor="#a4b19c" />
        </linearGradient>
        <linearGradient id={g("sage2")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe5da" />
          <stop offset="1" stopColor="#bcc7b5" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" fill={`url(#${g("bg")})`} />
      <ellipse cx="48" cy="80" rx="42" ry="7" fill={`url(#${g("sh")})`} />
      <g transform="translate(48 54) scale(1.16) translate(-48 -54)">
      {kind === "duvet" && (
        <g>
          {/* Three folded layers, the top one with its button placket. */}
          <path d="M12 66c0-4 2-6 6-6h60c4 0 6 2 6 6v6c0 2-2 4-5 4H17c-3 0-5-2-5-4Z" fill="#b3a084" />
          <path d="M12 66c0-4 2-6 6-6h60c4 0 6 2 6 6v6c0 2-2 4-5 4H17c-3 0-5-2-5-4Z" fill={`url(#${g("weave")})`} />
          <path d="M14 52c0-4 2-6 6-6h56c4 0 6 2 6 6v8c0 2-2 4-5 4H19c-3 0-5-2-5-4Z" fill="#c4b296" />
          <path d="M14 52c0-4 2-6 6-6h56c4 0 6 2 6 6v8c0 2-2 4-5 4H19c-3 0-5-2-5-4Z" fill={`url(#${g("weave")})`} />
          <path d="M16 36c0-5 3-8 8-8h48c5 0 8 3 8 8v12c0 3-2 4-5 4H21c-3 0-5-1-5-4Z" fill={`url(#${g("oat")})`} />
          <path d="M16 36c0-5 3-8 8-8h48c5 0 8 3 8 8v12c0 3-2 4-5 4H21c-3 0-5-1-5-4Z" fill={`url(#${g("weave")})`} />
          {/* Soft creases and a highlight along the fold. */}
          <path d="M22 31c14-2 36-2 52 0" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M30 40c6 3 14 3 20 1M56 44c5 2 11 2 16 0" stroke="#8c7a5f" strokeOpacity="0.35" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          <path d="M16 47h64" stroke="#8c7a5f" strokeOpacity="0.35" strokeWidth="0.8" />
          <circle cx="34" cy="49.5" r="1.4" fill="#efe7da" stroke="#8c7a5f" strokeOpacity="0.5" strokeWidth="0.4" />
          <circle cx="48" cy="49.5" r="1.4" fill="#efe7da" stroke="#8c7a5f" strokeOpacity="0.5" strokeWidth="0.4" />
          <circle cx="62" cy="49.5" r="1.4" fill="#efe7da" stroke="#8c7a5f" strokeOpacity="0.5" strokeWidth="0.4" />
          <path d="M14 60h68M12 74h72" stroke="#7a6a52" strokeOpacity="0.25" strokeWidth="0.8" />
        </g>
      )}
      {kind === "sheets" && (
        <g>
          {/* A folded stack in ivory sateen, held by a printed paper band. */}
          <path d="M14 64c0-3 2-5 5-5h58c3 0 5 2 5 5v8c0 2-2 4-4 4H18c-2 0-4-2-4-4Z" fill="#d9d3c8" />
          <path d="M16 50c0-3 2-5 5-5h54c3 0 5 2 5 5v9H16Z" fill="#e7e2d9" />
          <path d="M18 32c0-4 3-6 6-6h48c3 0 6 2 6 6v13H18Z" fill={`url(#${g("sat")})`} />
          <path d="M20 29c10-1.5 46-1.5 56 0" stroke="#fff" strokeWidth="1.4" strokeOpacity="0.9" fill="none" strokeLinecap="round" />
          <path d="M18 45h60M16 59h64" stroke="#a79e8f" strokeOpacity="0.45" strokeWidth="0.8" />
          <path d="M24 52c10 2 34 2 48 0M22 67c14 2 38 2 52 0" stroke="#fff" strokeOpacity="0.7" strokeWidth="1" fill="none" strokeLinecap="round" />
          <rect x="41" y="25" width="13" height="52" rx="1" fill="#c3ab83" />
          <rect x="41" y="25" width="2" height="52" fill="#fff" fillOpacity="0.18" />
          <rect x="43" y="38" width="9" height="1.6" rx="0.8" fill="#3d3428" />
          <rect x="44" y="42" width="7" height="1" rx="0.5" fill="#3d3428" fillOpacity="0.6" />
          <rect x="44.5" y="45" width="6" height="1" rx="0.5" fill="#3d3428" fillOpacity="0.6" />
        </g>
      )}
      {kind === "pillows" && (
        <g>
          {/* Two pillowcases, one leaning on the other. */}
          <path d="M10 70c-1-12 1-24 4-30 2-4 6-5 12-5h30c6 0 9 2 10 6 2 8 2 20 0 29-1 4-4 6-9 6H18c-5 0-8-2-8-6Z" fill={`url(#${g("sage")})`} />
          <path d="M16 40c12-3 30-3 44 0" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M14 56c8 3 22 3 30 0" stroke="#6f7f68" strokeOpacity="0.35" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          <path d="M60 37v38" stroke="#6f7f68" strokeOpacity="0.4" strokeWidth="0.9" />
          <path d="M36 74c-1-10 1-21 4-27 2-4 5-5 11-5h26c5 0 8 2 9 5 2 7 2 18 0 26-1 4-4 5-8 5H43c-4 0-7-1-7-4Z" fill={`url(#${g("sage2")})`} />
          <path d="M42 48c11-2 27-2 40 0" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <path d="M42 62c8 2 18 2 26 0" stroke="#6f7f68" strokeOpacity="0.3" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          <path d="M80 45v32" stroke="#6f7f68" strokeOpacity="0.35" strokeWidth="0.9" />
        </g>
      )}
      </g>
    </svg>
  );
}
